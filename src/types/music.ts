export const TURN_DURATIONS = [1, 2, 4, 7, 11, 16] as const

export type GameMode = 'current-es' | 'historic-es' | 'historic-en' | 'historic-mixed'
export type AttemptStatus = 'correct' | 'wrong' | 'skipped'
export type GameStatus = 'loading' | 'ready' | 'won' | 'lost' | 'error'

export interface CatalogSong {
  title: string
  artist: string
  market: 'es' | 'en'
}

export interface Song {
  trackId: number
  trackName: string
  artistName: string
  collectionName?: string
  artworkUrl100?: string
  previewUrl: string
  releaseDate?: string
  primaryGenreName?: string
}

export interface GuessAttempt {
  status: AttemptStatus
  label?: string
  artist?: string
}

export interface GameStats {
  played: number
  wins: number
  currentStreak: number
  bestStreak: number
  distribution: number[]
}

export interface StoredGameData {
  stats: GameStats
}
