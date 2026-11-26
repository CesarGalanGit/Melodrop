import { AlertCircle, LoaderCircle, SkipForward } from 'lucide-react'
import { useEffect, useState } from 'react'
import { AttemptList } from './components/AttemptList'
import { AudioVisualizerPlayer } from './components/AudioVisualizerPlayer'
import { GuessInput } from './components/GuessInput'
import { Header } from './components/Header'
import { HowToPlayModal } from './components/HowToPlayModal'
import { ResultModal } from './components/ResultModal'
import { SettingsFilter } from './components/SettingsFilter'
import { StatsModal } from './components/StatsModal'
import { useAudioPlayer } from './hooks/useAudioPlayer'
import { useGameState } from './hooks/useGameState'
import { TURN_DURATIONS } from './types/music'

const HELP_KEY = 'melodrop:seen-help:v1'
const MODE_LABELS = {
  'current-es': 'actualidad urbana',
  'historic-es': 'históricas España',
  'historic-en': 'históricas en inglés',
  'historic-mixed': 'históricas mixtas',
} as const

function App() {
  const game = useGameState()
  const [showStats, setShowStats] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showHelp, setShowHelp] = useState(() => !localStorage.getItem(HELP_KEY))
  const isFinished = game.status === 'won' || game.status === 'lost'
  const finalStatus = game.status === 'won' || game.status === 'lost' ? game.status : null
  const limit = TURN_DURATIONS[game.currentTurn]
  const audio = useAudioPlayer(game.song?.previewUrl, limit)

  useEffect(() => {
    if (audio.error && game.status === 'ready') {
      const timeout = window.setTimeout(() => game.loadNextSong(), 900)
      return () => window.clearTimeout(timeout)
    }
    return undefined
  }, [audio.error, game.loadNextSong, game.status])

  const closeHelp = () => {
    localStorage.setItem(HELP_KEY, 'true')
    setShowHelp(false)
  }

  const nextSong = () => {
    audio.stop()
    game.loadNextSong()
  }

  return (
    <main className="app-shell">
      <Header onShowHelp={() => setShowHelp(true)} onShowSettings={() => setShowSettings(true)} onShowStats={() => setShowStats(true)} />
      <div className="ambient-orb orb-one" aria-hidden="true" />
      <div className="ambient-orb orb-two" aria-hidden="true" />
      <section className="game-frame">
        <div className="game-intro">
            <p>Ronda sin límites · {MODE_LABELS[game.mode]}</p>
          <h1>¿La reconoces<br /><em>en un segundo?</em></h1>
          <span>6 oportunidades. Cero pistas visuales.</span>
        </div>

        {game.status === 'loading' && (
          <section className="loading-state" aria-live="polite">
            <div className="loading-pulse"><LoaderCircle className="spin" size={29} /></div>
            <h2>Buscando un buen drop...</h2>
            <p>Estamos preparando un preview jugable.</p>
          </section>
        )}

        {game.status === 'error' && (
          <section className="error-state" aria-live="assertive">
            <AlertCircle size={26} />
            <div><h2>El catálogo se perdió un compás.</h2><p>{game.error}</p></div>
            <button type="button" className="primary-action" onClick={() => game.loadNextSong()}>Intentar otra</button>
          </section>
        )}

        {(game.status === 'ready' || isFinished) && (
          <div className="play-area">
            <AudioVisualizerPlayer
              currentTurn={game.currentTurn}
              currentTime={audio.currentTime}
              isPlaying={audio.isPlaying}
              isReady={audio.isReady}
              disabled={isFinished}
              onToggle={audio.playPause}
            />
            <GuessInput disabled={isFinished} onSubmit={(guess) => { audio.stop(); game.submitGuess(guess) }} />
            <div className="turn-action">
              <span>¿Necesitas un poco más?</span>
              <button type="button" onClick={() => { audio.stop(); game.skip() }} disabled={isFinished}>
                <SkipForward size={18} />Saltar <b>(+{game.currentTurn < 5 ? TURN_DURATIONS[game.currentTurn + 1] - TURN_DURATIONS[game.currentTurn] : 0}s)</b>
              </button>
            </div>
            <AttemptList attempts={game.attempts} activeTurn={game.currentTurn} />
          </div>
        )}
      </section>
      <footer>Los previews y metadatos proceden de iTunes Search API. Melodrop no está afiliada a ninguna marca musical.</footer>
      <HowToPlayModal isOpen={showHelp} onClose={closeHelp} />
      <StatsModal isOpen={showStats} stats={game.stats} onClose={() => setShowStats(false)} />
      <SettingsFilter
        isOpen={showSettings}
        mode={game.mode}
        onClose={() => setShowSettings(false)}
        onChange={game.changeMode}
      />
      {finalStatus && <ResultModal song={game.song} status={finalStatus} attemptsUsed={game.attempts.length} onClose={nextSong} onNext={nextSong} />}
    </main>
  )
}

export default App
