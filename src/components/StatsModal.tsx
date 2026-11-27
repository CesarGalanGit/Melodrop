import { Flame, Trophy, X } from 'lucide-react'
import type { GameStats } from '../types/music'

interface StatsModalProps {
  isOpen: boolean
  stats: GameStats
  onClose: () => void
}

export function StatsModal({ isOpen, stats, onClose }: StatsModalProps) {
  if (!isOpen) return null
  const winRate = stats.played ? Math.round((stats.wins / stats.played) * 100) : 0
  const highest = Math.max(1, ...stats.distribution)
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="modal stats-modal" role="dialog" aria-modal="true" aria-labelledby="stats-title" onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-close" type="button" onClick={onClose} aria-label="Cerrar estadísticas"><X size={20} /></button>
        <p className="modal-kicker">MEMORIA LOCAL</p>
        <h2 id="stats-title">REGISTRO</h2>
        <p className="modal-intro">RESULTADOS DE PARTIDA</p>
        <div className="stat-grid">
          <div><b>{stats.played}</b><span>Partidas</span></div>
          <div><b>{winRate}%</b><span>Victorias</span></div>
          <div><b><Flame size={18} />{stats.currentStreak}</b><span>Racha</span></div>
          <div><b><Trophy size={17} />{stats.bestStreak}</b><span>Mejor</span></div>
        </div>
        <h3>ACIERTOS / INTENTO</h3>
        <div className="distribution" aria-label="Distribución de aciertos">
          {stats.distribution.map((count, index) => (
            <div key={index}><span>{index + 1}</span><i><em style={{ width: `${(count / highest) * 100}%` }} /></i><b>{count}</b></div>
          ))}
        </div>
      </section>
    </div>
  )
}
