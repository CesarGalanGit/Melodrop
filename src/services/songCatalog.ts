import songs from '../data/songs.json'
import type { CatalogSong, GameMode } from '../types/music'

const clean = (value: string) => value.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\([^)]*\)/g, '').replace(/\b(feat|ft)\.?\s.*$/i, '').replace(/[^a-z0-9]+/g, ' ').trim()
const primaryArtist = (value: string) => value.split(/\s*(?:,|&|\band\b|\bfeat(?:uring)?\b|\bft\.?\b)\s*/i)[0].trim()
const songKey = (song: Pick<CatalogSong, 'title' | 'artist'>) => `${clean(song.title)}::${clean(primaryArtist(song.artist))}`
const artistKey = (artist: string) => clean(primaryArtist(artist))

const shuffle = <T,>(items: T[]) => {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[randomIndex]] = [result[randomIndex], result[index]]
  }
  return result
}

const historicSpain = songs.historicSpain.map((song) => ({ ...song, market: 'es' as const }))
const historicEnglish = songs.historicEnglish.map((song) => ({ ...song, market: 'en' as const }))
const APPLE_SPAIN_RSS = import.meta.env.PROD
  ? '/api/itunes?source=chart'
  : 'https://rss.marketingtools.apple.com/api/v2/es/music/most-played/100/songs.json'
let currentSpainCache: CatalogSong[] | undefined
let currentSpainRequest: Promise<CatalogSong[]> | undefined

function forMode(mode: GameMode): CatalogSong[] {
  if (mode === 'historic-es') return historicSpain
  if (mode === 'historic-en') return historicEnglish
  return Math.random() < 0.5 ? historicSpain : historicEnglish
}

export function getCatalogCandidates(mode: Exclude<GameMode, 'current-es'>, excludedSongKeys: string[], recentArtistKeys: string[]): CatalogSong[] {
  const excluded = new Set(excludedSongKeys)
  const recent = new Set(recentArtistKeys)
  const unseen = forMode(mode).filter((song) => !excluded.has(songKey(song)))
  const varied = unseen.filter((song) => !recent.has(artistKey(song.artist)))
  return shuffle(varied.length ? varied : unseen)
}

export async function getCurrentSpainAppleCandidates(excludedSongKeys: string[], recentArtistKeys: string[]): Promise<CatalogSong[]> {
  if (!currentSpainCache) {
    currentSpainRequest ??= fetch(APPLE_SPAIN_RSS)
      .then(async (response) => {
        if (!response.ok) throw new Error('Apple Music RSS no disponible')
        const data = await response.json() as { feed?: { results?: Array<{ name?: string; artistName?: string }> } }
        const unique = new Map<string, CatalogSong>()
        data.feed?.results?.forEach((result) => {
          if (!result.name?.trim() || !result.artistName?.trim()) return
          const song = { title: result.name.trim(), artist: result.artistName.trim(), market: 'es' as const }
          unique.set(songKey(song), song)
        })
        return [...unique.values()]
      })
      .catch(() => [])
    currentSpainCache = await currentSpainRequest
  }

  const excluded = new Set(excludedSongKeys)
  const recent = new Set(recentArtistKeys)
  const unseen = currentSpainCache.filter((song) => !excluded.has(songKey(song)))
  const varied = unseen.filter((song) => !recent.has(artistKey(song.artist)))
  return shuffle(varied.length ? varied : unseen)
}
