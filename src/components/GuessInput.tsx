import { LoaderCircle, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { searchErrorMessage, searchSongs } from '../services/itunesApi'
import type { Song } from '../types/music'

interface GuessInputProps {
  disabled: boolean
  onSubmit: (song: Song) => void
}

export function GuessInput({ disabled, onSubmit }: GuessInputProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Song[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([])
      setError('')
      setIsLoading(false)
      return undefined
    }
    let active = true
    setResults([])
    setError('')
    const timer = window.setTimeout(() => {
      setIsLoading(true)
      void searchSongs(query)
        .then((songs) => {
          if (active) {
            setResults(songs)
            setError(songs.length ? '' : 'No encontramos coincidencias. Prueba con otro término.')
          }
        })
        .catch((reason: unknown) => active && setError(searchErrorMessage(reason)))
        .finally(() => active && setIsLoading(false))
    }, 450)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [query, retryKey])

  const choose = (song: Song) => {
    onSubmit(song)
    setQuery('')
    setResults([])
  }

  return (
    <section className="guess-section" aria-label="Enviar una respuesta">
      <label htmlFor="song-search">¿Qué canción es?</label>
      <div className="search-shell">
        <Search aria-hidden="true" size={20} />
        <input
          id="song-search"
          value={query}
          disabled={disabled}
          autoComplete="off"
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && results[0]) choose(results[0])
          }}
          placeholder="Busca por título o artista"
        />
        {isLoading && <LoaderCircle className="spin" aria-label="Buscando" size={19} />}
        {!isLoading && query && (
          <button className="clear-search" type="button" onClick={() => setQuery('')} aria-label="Limpiar búsqueda">
            <X size={17} />
          </button>
        )}
      </div>
      {(results.length > 0 || error) && (
        <div className="suggestions" role="listbox" aria-label="Sugerencias de canciones">
          {results.map((song) => (
            <button key={song.trackId} type="button" role="option" onClick={() => choose(song)}>
              <strong>{song.trackName}</strong>
              <span>{song.artistName}</span>
            </button>
          ))}
          {error && (
            <div className="suggestion-error">
              <p>{error}</p>
              {error !== 'No encontramos coincidencias. Prueba con otro término.' && (
                <button type="button" onClick={() => setRetryKey((current) => current + 1)}>Reintentar</button>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
