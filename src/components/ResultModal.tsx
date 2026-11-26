import { Copy, ExternalLink, RotateCcw, Share2, X } from 'lucide-react'
import { useState } from 'react'
import { artworkUrl } from '../services/itunesApi'
import type { GameStatus, Song } from '../types/music'

interface ResultModalProps {
  song: Song | null
  status: Extract<GameStatus, 'won' | 'lost'>
  attemptsUsed: number
  onClose: () => void
  onNext: () => void
}

export function ResultModal({ song, status, attemptsUsed, onClose, onNext }: ResultModalProps) {
  const [copied, setCopied] = useState(false)
  if (!song) return null
  const won = status === 'won'
  const year = song.releaseDate ? new Date(song.releaseDate).getFullYear() : undefined
  const share = async () => {
    const marks = Array.from({ length: 6 }, (_, index) => {
      if (index >= attemptsUsed) return '⬜'
      return won && index === attemptsUsed - 1 ? '🟩' : '🟥'
    }).join('')
    const message = `🎧 Melodrop ${won ? '— acerté' : '— casi'}\n🔊 ${marks}`
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(message)
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = message
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.append(textarea)
        textarea.select()
        document.execCommand('copy')
        textarea.remove()
      }
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }
  return (
    <div className="modal-backdrop result-backdrop" role="presentation">
      <section className={`modal result-modal ${won ? 'won' : 'lost'}`} role="dialog" aria-modal="true" aria-labelledby="result-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Cerrar resultado"><X size={20} /></button>
        <div className="result-copy">
          <span className="result-chip">{won ? 'EL OÍDO LO SABÍA' : 'LA PRÓXIMA CAE'}</span>
          <h2 id="result-title">{won ? '¡La encontraste!' : 'Era esta canción'}</h2>
          <p>{won ? `La reconociste en ${attemptsUsed} intento${attemptsUsed === 1 ? '' : 's'}.` : 'Escucha el preview completo y vuelve a intentarlo.'}</p>
        </div>
        <div className="reveal">
          {artworkUrl(song) ? <img src={artworkUrl(song)} alt={`Carátula de ${song.trackName}`} /> : <div className="artwork-fallback">M</div>}
          <div><h3>{song.trackName}</h3><p>{song.artistName}</p><span>{[year, song.primaryGenreName].filter(Boolean).join(' · ')}</span></div>
        </div>
        <audio className="full-preview" controls preload="metadata" src={song.previewUrl}>Tu navegador no puede reproducir el preview.</audio>
        <div className="result-actions">
          <button type="button" className="secondary-action" onClick={() => void share()}><Share2 size={18} />Compartir</button>
          <button type="button" className="primary-action" onClick={onNext}><RotateCcw size={18} />Siguiente canción</button>
        </div>
        <p className="copy-confirm"><Copy size={14} />{copied ? 'Resultado copiado al portapapeles.' : 'El resultado se copia al compartir.'}</p>
        <a href={`https://music.apple.com/search?term=${encodeURIComponent(`${song.trackName} ${song.artistName}`)}`} target="_blank" rel="noreferrer"><ExternalLink size={14} />Ver en el catálogo</a>
      </section>
    </div>
  )
}
