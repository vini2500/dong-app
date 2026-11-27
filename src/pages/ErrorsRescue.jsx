import { useState } from 'react'
import PopCard from '../ui/PopCard.jsx'
import SpeakButton from '../ui/SpeakButton.jsx'
import Quick5Min from '../modules/Quick5Min.jsx'
import {
  getPersonalEnemies,
  getProgressSummary,
  getQuick5MinQueue,
  markCardReviewed,
} from '../core/srsEngine.js'

export default function ErrorsRescue({ allCards, layers, onResult }) {
  const visibleLayers = layers
  const [quickQueue, setQuickQueue] = useState(null)
  const [, setReviewVersion] = useState(0)

  if (quickQueue) {
    return (
      <section className="flex flex-col gap-5 px-4 pt-8 pb-32">
        <Quick5Min
          queue={quickQueue}
          visibleLayers={visibleLayers}
          onResult={onResult}
          onClose={() => setQuickQueue(null)}
        />
      </section>
    )
  }

  const enemies = getPersonalEnemies(allCards)
  const summary = getProgressSummary(allCards)

  function handleMarkReviewed(cardId) {
    markCardReviewed(cardId)
    setReviewVersion((current) => current + 1)
  }

  return (
    <section className="flex flex-col gap-5 px-4 pt-8 pb-32">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-bold tracking-widest uppercase">Enemigos personales</p>
        <h1 className="text-2xl leading-tight font-black">Errores</h1>
        <p className="text-sm font-bold">
          {`Practicadas: ${summary.practiced} · Dominadas: ${summary.mastered} · Pendientes: ${summary.pending}`}
        </p>
      </header>

      <button
        type="button"
        onClick={() => setQuickQueue(getQuick5MinQueue(allCards))}
        className="min-h-14 rounded-2xl border-2 border-black bg-[#FFE135] px-4 py-3 text-lg font-black shadow-[3px_3px_0_0_#000]"
      >
        Modo 5 Minutos
      </button>

      {enemies.length === 0 ? (
        <PopCard className="p-5">
          <p>Todavía no tienes enemigos personales. Cuando falles una tarjeta, aparecerá aquí.</p>
        </PopCard>
      ) : (
        enemies.map(({ card, stats }) => (
          <EnemyCard
            key={card.id}
            card={card}
            wrong={stats.wrong}
            attempts={stats.attempts}
            visibleLayers={visibleLayers}
            onMarkReviewed={handleMarkReviewed}
          />
        ))
      )}
    </section>
  )
}

function EnemyCard({ card, wrong, attempts, visibleLayers, onMarkReviewed }) {
  return (
    <PopCard className="flex flex-col gap-3 p-5">
      {visibleLayers.pinyin && <p className="text-xl font-bold">{card.pinyin}</p>}
      {visibleLayers.traditional && <p className="font-zh">{card.traditional}</p>}
      {visibleLayers.spanish && <p>{card.spanish}</p>}
      {visibleLayers.english && <p className="text-sm text-neutral-700">{card.english}</p>}

      <p className="text-sm">
        <span className="font-bold">Trampa: </span>
        <span>{card.context_note.why_not_literal}</span>
      </p>
      <p className="text-xs">{`Fallos: ${wrong} de ${attempts} intentos`}</p>

      <div className="flex flex-wrap gap-2">
        <SpeakButton text={card.audio_text} label="Escuchar" />
        <button
          type="button"
          onClick={() => onMarkReviewed(card.id)}
          className="min-h-11 rounded-full border-2 border-black bg-white px-4 text-sm font-bold"
        >
          Marcar como repasada
        </button>
      </div>
    </PopCard>
  )
}
