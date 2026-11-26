import { Check, Minus, X } from 'lucide-react'
import { TURN_DURATIONS, type GuessAttempt } from '../types/music'

interface AttemptListProps {
  attempts: GuessAttempt[]
  activeTurn: number
}

export function AttemptList({ attempts, activeTurn }: AttemptListProps) {
  return (
    <ol className="attempt-list" aria-label="Historial de intentos">
      {TURN_DURATIONS.map((seconds, index) => {
        const attempt = attempts[index]
        const state = attempt?.status ?? (index === activeTurn ? 'current' : 'future')
        const Icon = attempt?.status === 'correct' ? Check : attempt?.status === 'wrong' ? X : Minus
        return (
          <li className={state} key={seconds}>
            <span className="attempt-index">{index + 1}</span>
            <span className="attempt-time">{seconds}s</span>
            <span className="attempt-answer">
              {attempt?.status === 'skipped' ? 'Turno saltado' : attempt?.label ? (
                <><b>{attempt.label}</b><small>{attempt.artist}</small></>
              ) : index === activeTurn ? 'Escuchando...' : '—'}
            </span>
            <span className="attempt-state"><Icon size={17} aria-hidden="true" /></span>
          </li>
        )
      })}
    </ol>
  )
}
