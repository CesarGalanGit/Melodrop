import { Headphones, Search, Sparkles, X } from 'lucide-react'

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
        <h2 id="how-title">Adivina antes de que suba el volumen.</h2>
        <div className="how-steps">
          <div><span><Headphones size={21} /></span><h3>1. Escucha</h3><p>Empiezas con solo un segundo. Dale play todas las veces que necesites.</p></div>
          <div><span><Search size={21} /></span><h3>2. Apuesta</h3><p>Busca título o artista. Una respuesta equivocada desbloquea más audio.</p></div>
          <div><span><Sparkles size={21} /></span><h3>3. Encuéntrala</h3><p>Tienes seis oportunidades para identificar la canción.</p></div>
        </div>
        <button className="primary-action wide-action" type="button" onClick={onClose}>Entendido, vamos</button>
      </section>
    </div>
  )
}
