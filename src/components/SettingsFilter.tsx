import { Check, Languages, Shuffle } from 'lucide-react'
import type { GameMode } from '../types/music'

interface SettingsFilterProps {
  isOpen: boolean
  mode: GameMode
  onClose: () => void
  onChange: (mode: GameMode) => void
}

const OPTIONS: Array<{ value: GameMode; title: string; description: string }> = [
  { value: 'current-es', title: 'Actualidad urbana', description: 'Hits 2025–actualidad de España y Latinoamérica.' },
  { value: 'historic-es', title: 'Históricas España', description: 'Grandes éxitos españoles y latinos globales.' },
  { value: 'historic-en', title: 'Históricas en inglés', description: 'Rap, pop, rock, R&B y dance internacionales.' },
  { value: 'historic-mixed', title: 'Históricas mixtas', description: 'España e inglés, grandes hits de todas las épocas.' },
]

export function SettingsFilter({ isOpen, mode, onClose, onChange }: SettingsFilterProps) {
  if (!isOpen) return null

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <aside className="settings-sheet" role="dialog" aria-modal="true" aria-label="Ajustes de partida" onMouseDown={(event) => event.stopPropagation()}>
        <div className="sheet-title"><span className="sheet-icon"><Languages size={19} /></span><div><h2>Elige tu ronda</h2><p>El cambio carga una canción nueva.</p></div></div>
        <div className="mode-options">
          {OPTIONS.map((option) => (
            <button key={option.value} type="button" onClick={() => onChange(option.value)} className={mode === option.value ? 'selected' : ''}>
              {option.value === 'historic-mixed' ? <Shuffle size={19} /> : <Languages size={19} />}
              <span><b>{option.title}</b><small>{option.description}</small></span>
              {mode === option.value && <Check size={19} />}
            </button>
          ))}
        </div>
        <button type="button" className="settings-confirm" onClick={onClose}>Listo</button>
      </aside>
    </div>
  )
}
