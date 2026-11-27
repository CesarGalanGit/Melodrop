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
      <section className="game-console">
        <div className="console-ruler" aria-hidden="true">
          <span>MD-01</span>
          <i />
          <span>PLAY MODE</span>
        </div>
        <div className="game-frame">
        <div className="game-intro">
          <h1>IDENTIFICA<br /><em>LA PISTA</em></h1>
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
              <span>AMPLIAR MUESTRA</span>
              <button type="button" onClick={() => { audio.stop(); game.skip() }} disabled={isFinished}>
                <SkipForward size={18} />Saltar <b>(+{game.currentTurn < 5 ? TURN_DURATIONS[game.currentTurn + 1] - TURN_DURATIONS[game.currentTurn] : 0}s)</b>
              </button>
            </div>
            <AttemptList attempts={game.attempts} activeTurn={game.currentTurn} />
          </div>
        )}
        </div>
      </section>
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
