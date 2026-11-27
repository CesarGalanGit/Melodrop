import { BarChart3, CircleHelp, Settings2 } from 'lucide-react'

interface HeaderProps {
  onShowHelp: () => void
  onShowStats: () => void
  onShowSettings: () => void
}

export function Header({ onShowHelp, onShowStats, onShowSettings }: HeaderProps) {
  return (
    <header className="app-header">
      <a className="brand" href="/" aria-label="Melodrop: nueva canción">
        <img className="brand-mark" src="/melodrop-icon.png" alt="" aria-hidden="true" />
        <span>MELODROP</span>
      </a>
      <nav aria-label="Utilidades">
        <button className="icon-button" type="button" onClick={onShowHelp} aria-label="Cómo jugar">
          <CircleHelp size={20} />
        </button>
        <button className="icon-button" type="button" onClick={onShowStats} aria-label="Ver estadísticas">
          <BarChart3 size={20} />
        </button>
        <button className="icon-button" type="button" onClick={onShowSettings} aria-label="Cambiar modo">
          <Settings2 size={20} />
        </button>
      </nav>
    </header>
  )
}
