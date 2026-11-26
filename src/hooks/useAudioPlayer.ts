import { useCallback, useEffect, useRef, useState } from 'react'

interface AudioPlayerState {
  isReady: boolean
  isPlaying: boolean
  currentTime: number
  error: string | null
  playPause: () => void
  stop: () => void
  playFullPreview: () => void
}

export function useAudioPlayer(src: string | undefined, limitSeconds: number): AudioPlayerState {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const frameRef = useRef<number | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const cancelFrame = useCallback(() => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    frameRef.current = null
  }, [])

  const stop = useCallback(() => {
    const audio = audioRef.current
    cancelFrame()
    if (audio) {
      audio.pause()
      audio.currentTime = 0
    }
    setIsPlaying(false)
    setCurrentTime(0)
  }, [cancelFrame])

  useEffect(() => {
    stop()
    setIsReady(false)
    setError(null)
    if (!src) return undefined

    const audio = new Audio(src)
    audio.preload = 'auto'
    audioRef.current = audio
    const ready = () => setIsReady(true)
    const failed = () => {
      setError('El preview no se pudo cargar. Estamos buscando otra canción.')
      setIsReady(false)
    }
    audio.addEventListener('canplaythrough', ready)
    audio.addEventListener('error', failed)
    audio.load()

    return () => {
      cancelFrame()
      audio.pause()
      audio.src = ''
      audioRef.current = null
    }
  }, [src, stop, cancelFrame])

  useEffect(() => stop(), [limitSeconds, stop])

  const playPause = useCallback(() => {
    const audio = audioRef.current
    if (!audio || !isReady) return

    if (isPlaying) {
      audio.pause()
      cancelFrame()
      setIsPlaying(false)
      return
    }

    if (audio.currentTime >= limitSeconds - 0.03) audio.currentTime = 0
    const tick = () => {
      const time = audio.currentTime
      if (time >= limitSeconds) {
        audio.pause()
        audio.currentTime = 0
        setCurrentTime(0)
        setIsPlaying(false)
        frameRef.current = null
        return
      }
      setCurrentTime(time)
      frameRef.current = requestAnimationFrame(tick)
    }

    void audio.play().then(() => {
      setIsPlaying(true)
      cancelFrame()
      frameRef.current = requestAnimationFrame(tick)
    }).catch(() => setError('No pudimos reproducir el preview en este navegador.'))
  }, [cancelFrame, isPlaying, isReady, limitSeconds])

  const playFullPreview = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.currentTime = 0
    void audio.play()
    setIsPlaying(true)
  }, [])

  return { isReady, isPlaying, currentTime, error, playPause, stop, playFullPreview }
}
