import { Pause, Play, Volume2 } from 'lucide-react'
import type { CSSProperties } from 'react'
import { TURN_DURATIONS } from '../types/music'

interface AudioVisualizerPlayerProps {
  currentTurn: number
  currentTime: number
  isPlaying: boolean
  isReady: boolean
  disabled: boolean
  onToggle: () => void
}

const BARS = [34, 58, 42, 76, 50, 90, 62, 38, 72, 48, 84, 56, 40, 68, 52]

export function AudioVisualizerPlayer({
  currentTurn, currentTime, isPlaying, isReady, disabled, onToggle,
}: AudioVisualizerPlayerProps) {
  const limit = TURN_DURATIONS[currentTurn]
  const progress = Math.min((currentTime / limit) * 100, 100)

  return (
    <section className="player-panel" aria-label="Reproductor de preview">
      <div className="player-heading">
        <span className="live-dot" />
        {isPlaying && <span>SONANDO AHORA</span>}
        <span className="turn-label">INTENTO {currentTurn + 1} / 6</span>
      </div>
      <div className={`visualizer ${isPlaying ? 'is-playing' : ''}`} aria-hidden="true">
        {BARS.map((height, index) => (
          <span key={index} style={{ '--bar-height': `${height}%`, '--delay': `${index * 0.07}s` } as CSSProperties} />
        ))}
      </div>
      <div className="player-controls">
        <button
          className="play-button"
          type="button"
          disabled={disabled || !isReady}
          onClick={onToggle}
          aria-label={isPlaying ? 'Pausar preview' : `Reproducir ${limit} segundos`}
        >
          {isPlaying ? <Pause fill="currentColor" size={24} /> : <Play fill="currentColor" size={24} />}
        </button>
        <div className="playback-readout">
          <div className="time-row">
            <span>{isReady ? `${currentTime.toFixed(1)}s` : 'Cargando preview'}</span>
            <span>{limit.toFixed(1)}s</span>
          </div>
          <div className="time-track"><span style={{ width: `${progress}%` }} /></div>
        </div>
        <Volume2 className="volume-icon" size={19} aria-hidden="true" />
      </div>
      <div className="segments" aria-label={`Progreso: intento ${currentTurn + 1} de 6`}>
        {TURN_DURATIONS.map((seconds, index) => (
          <span key={seconds} className={index < currentTurn ? 'complete' : index === currentTurn ? 'active' : ''}>
            <b>{seconds}s</b>
            <i />
          </span>
        ))}
      </div>
    </section>
  )
}
