import { useState } from 'react'
import { ACTIVE_GAMES } from '../config/gamesRegistry.js'
import LayerPills from '../ui/LayerPills.jsx'

const DEFAULT_GAME = ACTIVE_GAMES[0]

export default function GamesHub({ lesson, allCards, layers, onToggleLayer, onResult }) {
  const [gameId, setGameId] = useState(DEFAULT_GAME.id)
  const [score, setScore] = useState({ correct: 0, wrong: 0 })
  const game = ACTIVE_GAMES.find((candidate) => candidate.id === gameId) ?? DEFAULT_GAME
  const GameComponent = game.Component
  const gameCards = game.usesAllMissions ? allCards : lesson.cards

  function recordResult(cardId, isCorrect) {
    onResult(cardId, isCorrect)
    setScore((current) =>
      isCorrect
        ? { ...current, correct: current.correct + 1 }
        : { ...current, wrong: current.wrong + 1 },
    )
  }

  return (
    <section className="flex flex-col gap-5 px-4 pt-8 pb-32">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-bold tracking-widest uppercase">{lesson.title_es}</p>
        <h1 className="text-2xl leading-tight font-black">Juegos</h1>
      </header>

      <LayerPills layers={layers} onToggle={onToggleLayer} />

      <div role="group" aria-label="Elegir juego" className="flex flex-wrap gap-2">
        {ACTIVE_GAMES.map((candidate) => {
          const isActive = candidate.id === game.id
          const stateClass = isActive ? 'bg-black text-white' : 'bg-white text-black'

          return (
            <button
              key={candidate.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setGameId(candidate.id)}
              className={`min-h-11 rounded-full border-2 border-black px-4 text-sm font-bold ${stateClass}`}
            >
              {candidate.label}
            </button>
          )
        })}
      </div>

      <p className="text-sm font-bold">
        {`Aciertos: ${score.correct} · Errores: ${score.wrong} en esta sesión`}
      </p>

      <GameComponent
        key={`${lesson.mission_id}-${game.id}`}
        cards={gameCards}
        visibleLayers={layers}
        onResult={recordResult}
      />
    </section>
  )
}
