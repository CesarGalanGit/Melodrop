import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { artistHistoryKey, getRandomSong, songHistoryKey, songsMatch } from '../services/itunesApi'
import { createKeyedSingleFlight } from '../utils/createKeyedSingleFlight'
import { TURN_DURATIONS, type GameMode, type GameStats, type GameStatus, type GuessAttempt, type Song, type StoredGameData } from '../types/music'

const STORAGE_KEY = 'melodrop:game-data:v2'
const LEGACY_STORAGE_KEY = 'melodrop:game-data:v1'
const EMPTY_STATS: GameStats = { played: 0, wins: 0, currentStreak: 0, bestStreak: 0, distribution: [0, 0, 0, 0, 0, 0] }

const getStoredData = (): StoredGameData => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY)
    if (!raw) return { stats: EMPTY_STATS }
    const parsed = JSON.parse(raw) as Partial<StoredGameData>
    return {
      stats: parsed.stats?.distribution?.length === 6 ? parsed.stats : EMPTY_STATS,
    }
  } catch {
    return { stats: EMPTY_STATS }
  }
}

export function useGameState() {
  const initial = useMemo(getStoredData, [])
  const [mode, setMode] = useState<GameMode>('historic-mixed')
  const [song, setSong] = useState<Song | null>(null)
  const [attempts, setAttempts] = useState<GuessAttempt[]>([])
  const [status, setStatus] = useState<GameStatus>('loading')
  const [stats, setStats] = useState<GameStats>(initial.stats)
  const [seenTrackIds, setSeenTrackIds] = useState<number[]>([])
  const [seenSongKeys, setSeenSongKeys] = useState<string[]>([])
  const [recentArtistKeys, setRecentArtistKeys] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const loadedInitially = useRef(false)
  const loadRequestId = useRef(0)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ stats }))
  }, [stats])

  const finishRound = useCallback((didWin: boolean, winningAttempt?: number) => {
    setStats((current) => {
      const distribution = [...current.distribution]
      if (didWin && winningAttempt !== undefined) distribution[winningAttempt] += 1
      const nextStreak = didWin ? current.currentStreak + 1 : 0
      return {
        played: current.played + 1,
        wins: current.wins + (didWin ? 1 : 0),
        currentStreak: nextStreak,
        bestStreak: Math.max(current.bestStreak, nextStreak),
        distribution,
      }
    })
  }, [])

  const loadNextSongAction = useCallback(async (nextMode: GameMode) => {
    const requestId = ++loadRequestId.current
    setStatus('loading')
    setAttempts([])
    setSong(null)
    setError(null)
    try {
      const nextSong = await getRandomSong(nextMode, seenTrackIds, seenSongKeys, recentArtistKeys)
      if (requestId !== loadRequestId.current) return
      setSong(nextSong)
      setSeenTrackIds((current) => current.includes(nextSong.trackId) ? current : [...current, nextSong.trackId])
      setSeenSongKeys((current) => {
        const key = songHistoryKey(nextSong)
        return current.includes(key) ? current : [...current, key]
      })
      setRecentArtistKeys((current) => [
        ...current.filter((key) => key !== artistHistoryKey(nextSong.artistName)),
        artistHistoryKey(nextSong.artistName),
      ].slice(-5))
      setStatus('ready')
    } catch (reason) {
      if (requestId !== loadRequestId.current) return
      setStatus('error')
      setError(reason instanceof Error ? reason.message : 'Algo salió mal al elegir la canción.')
    }
  }, [seenTrackIds, seenSongKeys, recentArtistKeys])

  const loadActionRef = useRef(loadNextSongAction)
  loadActionRef.current = loadNextSongAction
  const loadSingleFlightRef = useRef<((nextMode: GameMode) => Promise<void>) | null>(null)
  if (!loadSingleFlightRef.current) {
    loadSingleFlightRef.current = createKeyedSingleFlight((nextMode) => loadActionRef.current(nextMode))
  }
  const loadNextSong = useCallback((nextMode = mode) => {
    return loadSingleFlightRef.current?.(nextMode) ?? Promise.resolve()
  }, [mode])

  useEffect(() => {
    if (!loadedInitially.current) {
      loadedInitially.current = true
      void loadNextSong()
    }
  }, [loadNextSong])

  const changeMode = useCallback((nextMode: GameMode) => {
    setMode(nextMode)
    void loadNextSong(nextMode)
  }, [loadNextSong])

  const submitGuess = useCallback((guess: Song) => {
    if (!song || status !== 'ready') return
    const isCorrect = songsMatch(song, guess)
    const newAttempt: GuessAttempt = {
      status: isCorrect ? 'correct' : 'wrong',
      label: guess.trackName,
      artist: guess.artistName,
    }
    const attemptNumber = attempts.length
    setAttempts((current) => [...current, newAttempt])
    if (isCorrect) {
      setStatus('won')
      finishRound(true, attemptNumber)
    } else if (attemptNumber === TURN_DURATIONS.length - 1) {
      setStatus('lost')
      finishRound(false)
    }
  }, [attempts.length, finishRound, song, status])

  const skip = useCallback(() => {
    if (status !== 'ready') return
    const attemptNumber = attempts.length
    setAttempts((current) => [...current, { status: 'skipped' }])
    if (attemptNumber === TURN_DURATIONS.length - 1) {
      setStatus('lost')
      finishRound(false)
    }
  }, [attempts.length, finishRound, status])

  return {
    song,
    attempts,
    status,
    stats,
    error,
    mode,
    currentTurn: Math.min(attempts.length, TURN_DURATIONS.length - 1),
    loadNextSong,
    submitGuess,
    skip,
    changeMode,
  }
}
