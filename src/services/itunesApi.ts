import { getCatalogCandidates, getCurrentSpainAppleCandidates } from './songCatalog'
import type { CatalogSong, GameMode, Song } from '../types/music'

interface ITunesResult {
  trackId?: number
  trackName?: string
  artistName?: string
  collectionName?: string
  artworkUrl100?: string
  previewUrl?: string
  releaseDate?: string
  primaryGenreName?: string
  kind?: string
}

interface ITunesResponse {
  results?: ITunesResult[]
  errorMessage?: string
}

const API_URL = import.meta.env.PROD ? '/api/itunes' : 'https://itunes.apple.com/search'
// Blocked terms in English and Spanish to avoid non-studio versions
const BLOCKED_TERMS = /\b(karaoke|instrumental|remix|tribute|cover|8d audio|slowed|sped up|version|live|en vivo|directo|acustico|acústico)\b/i
const CACHE_TTL_MS = 10 * 60 * 1000
const MAX_CACHE_SIZE = 160
const RETRY_COOLDOWN_MS = 30 * 1000
const CURRENT_SEARCH_TERMS = ['exitos', 'novedades', 'reggaeton', 'musica urbana']
const CURRENT_ARTIST_SEEDS = [
  'Bad Bunny', 'Quevedo', 'Aitana', 'Feid', 'KAROL G', 'Rauw Alejandro',
  'Myke Towers', 'Saiko', 'Lola Indigo', 'Bad Gyal', 'Mora', 'Beéle',
  'Omar Courtz', 'Dei V', 'J Balvin', 'ROSALÍA',
]
let currentArtistCursor = 0

type SearchErrorKind = 'rate-limit' | 'network' | 'invalid-response'

export class ItunesApiError extends Error {
  constructor(public readonly kind: SearchErrorKind, message: string) {
    super(message)
    this.name = 'ItunesApiError'
  }
}

const clean = (value: string) =>
  value
    .toLocaleLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/\b(feat|ft)\.?\s.*$/i, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

export const normalizeSongText = clean

function primaryArtist(value: string): string {
  return value
    .split(/\s*(?:,|&|\band\b|\bfeat(?:uring)?\b|\bft\.?\b)\s*/i)[0]
    .trim()
}

export function songHistoryKey(song: Pick<Song, 'trackName' | 'artistName'>): string {
  return `${clean(song.trackName)}::${clean(primaryArtist(song.artistName))}`
}

export function artistHistoryKey(artistName: string): string {
  return clean(primaryArtist(artistName))
}

const toSong = (result: ITunesResult, requirePreview: boolean): Song | null => {
  if (
    !result.trackId ||
    !result.trackName ||
    !result.artistName ||
    result.kind !== 'song' ||
    (requirePreview && (!result.previewUrl || BLOCKED_TERMS.test(`${result.trackName} ${result.collectionName ?? ''}`)))
  ) {
    return null
  }

  return {
    trackId: result.trackId,
    trackName: result.trackName,
    artistName: result.artistName,
    collectionName: result.collectionName,
    artworkUrl100: result.artworkUrl100,
    previewUrl: result.previewUrl ?? '',
    releaseDate: result.releaseDate,
    primaryGenreName: result.primaryGenreName,
  }
}

interface CachedSongs {
  songs: Song[]
  expiresAt: number
}

const requestCache = new Map<string, CachedSongs>()
const inFlightRequests = new Map<string, Promise<Song[]>>()
let itunesCooldownUntil = 0

function putInCache(key: string, songs: Song[], ttl: number) {
  requestCache.set(key, { songs, expiresAt: Date.now() + ttl })
  while (requestCache.size > MAX_CACHE_SIZE) {
    const oldest = requestCache.keys().next().value
    if (!oldest) break
    requestCache.delete(oldest)
  }
}

function getCached(key: string): Song[] | undefined {
  const cached = requestCache.get(key)
  if (!cached) return undefined
  if (cached.expiresAt > Date.now()) return cached.songs
  requestCache.delete(key)
  return undefined
}

function applyRateLimit(response: Response, body = '') {
  const retryAfter = response.headers.get('Retry-After')
  const retrySeconds = retryAfter ? Number(retryAfter) : NaN
  const cooldown = Number.isFinite(retrySeconds) && retrySeconds > 0
    ? retrySeconds * 1000
    : RETRY_COOLDOWN_MS
  itunesCooldownUntil = Date.now() + cooldown
  if (/rate.?limit|too many requests/i.test(body)) {
    itunesCooldownUntil = Math.max(itunesCooldownUntil, Date.now() + RETRY_COOLDOWN_MS)
  }
}

async function getJson(url: URL, message: string): Promise<unknown> {
  let response: Response
  try {
    response = await fetch(url)
  } catch {
    throw new ItunesApiError('network', message)
  }

  let body: string
  try {
    body = await response.text()
  } catch {
    throw new ItunesApiError('network', message)
  }

  if (response.status === 429 || /rate.?limit has been exceeded|too many requests/i.test(body)) {
    applyRateLimit(response, body)
    throw new ItunesApiError('rate-limit', 'iTunes ha limitado temporalmente las búsquedas.')
  }
  if (!response.ok) {
    throw new ItunesApiError('network', `${message} (${response.status}).`)
  }

  try {
    return JSON.parse(body) as unknown
  } catch {
    throw new ItunesApiError('invalid-response', 'iTunes devolvió una respuesta que no pudimos leer.')
  }
}

async function queryItunes(
  term: string,
  limit = 5,
  country?: string,
  requirePreview = true,
): Promise<Song[]> {
  const url = new URL(API_URL, window.location.origin)
  url.searchParams.set('term', term)
  url.searchParams.set('media', 'music')
  url.searchParams.set('entity', 'song')
  url.searchParams.set('limit', String(limit))
  if (country) url.searchParams.set('country', country)

  const cacheKey = `${url.toString()}|preview:${requirePreview}`
  const cached = getCached(cacheKey)
  if (cached) return cached
  const pending = inFlightRequests.get(cacheKey)
  if (pending) return pending
  if (itunesCooldownUntil > Date.now()) {
    throw new ItunesApiError('rate-limit', 'iTunes ha limitado temporalmente las búsquedas.')
  }

  const request = (async () => {
    const data = await getJson(url, 'No se pudo conectar con iTunes.') as ITunesResponse
    if (data.errorMessage) {
      if (/rate.?limit|too many requests/i.test(data.errorMessage)) {
        applyRateLimit(new Response(null, { status: 429 }), data.errorMessage)
        throw new ItunesApiError('rate-limit', 'iTunes ha limitado temporalmente las búsquedas.')
      }
      throw new ItunesApiError('network', data.errorMessage)
    }

    const unique = new Map<number, Song>()
    data.results?.forEach((result) => {
      const song = toSong(result, requirePreview)
      if (song) unique.set(song.trackId, song)
    })
    const songs = [...unique.values()]
    putInCache(cacheKey, songs, CACHE_TTL_MS)
    return songs
  })()

  inFlightRequests.set(cacheKey, request)
  try {
    return await request
  } finally {
    inFlightRequests.delete(cacheKey)
  }
}

function isRemixOrLive(title: string, collectionName?: string): boolean {
  const text = `${title} ${collectionName ?? ''}`.toLowerCase()
  return BLOCKED_TERMS.test(text)
}

// Check if the result artist matches the expected artist (ignoring case and accents)
function artistMatches(expectedArtist: string, resultArtist: string): boolean {
  const cleanExpected = clean(expectedArtist)
  const cleanResult = clean(resultArtist)
  // Check if expected artist name is contained in result (handles "Artist feat. X" cases)
  return cleanResult.includes(cleanExpected) || cleanExpected.includes(cleanResult)
}

async function findPreviewInItunes(
  candidate: CatalogSong,
): Promise<Song | null> {
  const searchTerm = `${candidate.artist} ${candidate.title}`
  const findMatchingPreview = (songs: Song[]): Song | null => {
    for (const track of songs) {
      if (
        track.previewUrl &&
        !isRemixOrLive(track.trackName, track.collectionName) &&
        artistMatches(candidate.artist, track.artistName)
      ) {
        return track
      }
    }

    return null
  }

  const findInCountry = async (country: 'ES' | 'US'): Promise<Song | null> => {
    const initialResults = await queryItunes(searchTerm, 1, country, false)
    const firstTrack = initialResults[0]

    if (firstTrack?.previewUrl) {
      return findMatchingPreview(initialResults)
    }

    // Some catalog entries omit the preview in their top result. In that case,
    // a larger result set commonly exposes a playable compilation or remaster.
    const fallbackResults = await queryItunes(searchTerm, 5, country, false)
    return findMatchingPreview(fallbackResults)
  }

  const spanishResult = await findInCountry('ES')
  if (spanishResult || candidate.market !== 'en') return spanishResult

  // Historic English songs can be absent from the Spanish storefront.
  return findInCountry('US')
}

export async function getRandomSong(
  mode: GameMode,
  excludedIds: number[],
  excludedSongKeys: string[] = [],
  recentArtistKeys: string[] = [],
): Promise<Song> {
  const excluded = new Set(excludedIds)
  const excludedKeys = new Set(excludedSongKeys)
  const currentYear = new Date().getFullYear()
  const isRecent = (song: Song) => {
    const year = song.releaseDate ? new Date(song.releaseDate).getFullYear() : NaN
    return Number.isFinite(year) && year >= currentYear - 1
  }

  if (mode === 'current-es') {
    const yearTerms = [currentYear, currentYear - 1]
    const artistTerms = Array.from({ length: 4 }, () => {
      const artist = CURRENT_ARTIST_SEEDS[currentArtistCursor % CURRENT_ARTIST_SEEDS.length]
      currentArtistCursor += 1
      return artist
    })
    const [appleCandidates, ...searches] = await Promise.all([
      getCurrentSpainAppleCandidates(excludedSongKeys, recentArtistKeys),
      ...CURRENT_SEARCH_TERMS.slice(0, 2).flatMap((term) => yearTerms.map((year) => queryItunes(`${term} ${year}`, 25, 'ES', true))),
      ...artistTerms.slice(0, 2).map((artist) => queryItunes(artist, 25, 'ES', true)),
    ])
    const dynamicCandidates = searches
      .flat()
      .filter((song) => isRecent(song) && !excluded.has(song.trackId) && !excludedKeys.has(songHistoryKey(song)))
    const preferDynamic = Math.random() < 0.5
    const groups: Array<Array<Song | CatalogSong>> = preferDynamic
      ? [dynamicCandidates, appleCandidates]
      : [appleCandidates, dynamicCandidates]

    for (const group of groups) {
      for (const candidate of group.slice(0, 35)) {
        try {
          const song = 'trackId' in candidate ? candidate : await findPreviewInItunes(candidate)
          if (!song || !isRecent(song) || excluded.has(song.trackId) || excludedKeys.has(songHistoryKey(song))) continue
          return song
        } catch (error) {
          console.warn('[iTunes] Search failed:', error)
        }
      }
    }
    throw new Error('No encontramos una novedad de 2025 o posterior con preview. Vuelve a intentarlo en un momento.')
  }

  const candidates = getCatalogCandidates(mode, excludedSongKeys, recentArtistKeys)
  for (const candidate of candidates.slice(0, 20)) {
    try {
      const song = await findPreviewInItunes(candidate)
      if (!song || excluded.has(song.trackId)) continue
      if (excludedKeys.has(songHistoryKey(song))) continue
      return song
    } catch (error) {
      console.warn('[iTunes] Search failed:', error)
    }
  }

  throw new Error('No encontramos una canción nueva con preview. Vuelve a intentarlo en un momento.')
}

export async function searchSongs(term: string): Promise<Song[]> {
  if (normalizeSongText(term).length < 2) return []
  return (await queryItunes(term.trim(), 25, undefined, false)).slice(0, 8)
}

export function artworkUrl(song: Song, size = 600): string | undefined {
  return song.artworkUrl100?.replace(/\/\d+x\d+bb(?:\.(?:png|jpg))?$/i, `/${size}x${size}bb.jpg`)
}

export function songsMatch(answer: Song, guess: Song): boolean {
  if (answer.trackId === guess.trackId) return true
  return (
    normalizeSongText(answer.trackName) === normalizeSongText(guess.trackName) &&
    normalizeSongText(answer.artistName) === normalizeSongText(guess.artistName)
  )
}

export function searchErrorMessage(error: unknown): string {
  if (error instanceof ItunesApiError) {
    if (error.kind === 'rate-limit') return 'iTunes está recibiendo muchas búsquedas. Espera un poco y vuelve a intentarlo.'
    if (error.kind === 'network') return 'No pudimos conectar con iTunes. Comprueba tu conexión e inténtalo de nuevo.'
    return 'iTunes respondió con un formato inesperado. Vuelve a intentarlo.'
  }
  return 'No pudimos buscar ahora. Vuelve a intentarlo.'
}
