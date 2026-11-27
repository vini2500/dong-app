import { useState } from 'react'
import lesson from '../data/lessons/m0_cimientos.json'
import { DEFAULT_LAYERS } from '../config/appConfig.js'
import CardStepper from '../ui/CardStepper.jsx'
import LayerPills from '../ui/LayerPills.jsx'
import LessonCard from '../ui/LessonCard.jsx'

const LAST_CARD_INDEX = lesson.cards.length - 1

export default function HomeMissions() {
  const [layers, setLayers] = useState(DEFAULT_LAYERS)
  const [cardIndex, setCardIndex] = useState(0)
  const card = lesson.cards[cardIndex]

  function handleToggleLayer(key) {
    setLayers((current) => ({ ...current, [key]: !current[key] }))
  }

  function moveCard(step) {
    setCardIndex((current) => Math.min(Math.max(current + step, 0), LAST_CARD_INDEX))
  }

  return (
    <section className="flex flex-col gap-5 px-4 pt-8 pb-32">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-bold tracking-widest uppercase">Hoy</p>
        <h1 className="text-2xl leading-tight font-black">{lesson.title_es}</h1>
      </header>

      <LayerPills layers={layers} onToggle={handleToggleLayer} />

      <CardStepper
        position={cardIndex + 1}
        total={lesson.cards.length}
        onPrevious={() => moveCard(-1)}
        onNext={() => moveCard(1)}
      />

      <LessonCard key={card.id} card={card} layers={layers} />
    </section>
  )
}
