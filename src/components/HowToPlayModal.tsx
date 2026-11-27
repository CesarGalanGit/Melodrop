import { Check, Headphones, Search, X } from 'lucide-react'

interface HowToPlayModalProps {
  isOpen: boolean
  onClose: () => void
}

export function HowToPlayModal({ isOpen, onClose }: HowToPlayModalProps) {
  if (!isOpen) return null
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="modal how-to-modal" role="dialog" aria-modal="true" aria-labelledby="how-title" onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-close" type="button" onClick={onClose} aria-label="Cerrar ayuda"><X size={20} /></button>
        <p className="modal-kicker">GUÍA RÁPIDA</p>
        <h2 id="how-title">MANUAL</h2>
        <div className="how-steps">
          <div><span><Headphones size={21} /></span><h3>01 · ESCUCHA</h3><p>Repite el fragmento las veces que necesites.</p></div>
          <div><span><Search size={21} /></span><h3>02 · REGISTRA</h3><p>Busca por título o artista. Un fallo abre más audio.</p></div>
          <div><span><Check size={21} /></span><h3>03 · RESUELVE</h3><p>Dispones de seis intentos por pista.</p></div>
        </div>
        <button className="primary-action wide-action" type="button" onClick={onClose}>INICIAR</button>
      </section>
    </div>
  )
}
