import { useState } from 'react'
import lesson from '../data/lessons/m0_cimientos.json'
import { DEFAULT_LAYERS } from '../config/appConfig.js'
import LayerPills from '../ui/LayerPills.jsx'
import LessonCard from '../ui/LessonCard.jsx'

export default function HomeMissions() {
  const [layers, setLayers] = useState(DEFAULT_LAYERS)

  function handleToggleLayer(key) {
    setLayers((current) => ({ ...current, [key]: !current[key] }))
  }

  return (
    <section className="flex flex-col gap-5 px-4 pt-8">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-bold tracking-widest uppercase">Hoy</p>
        <h1 className="text-2xl leading-tight font-black">{lesson.title_es}</h1>
      </header>

      <LayerPills layers={layers} onToggle={handleToggleLayer} />

      {lesson.cards.map((card) => (
        <LessonCard key={card.id} card={card} layers={layers} />
      ))}
    </section>
  )
}
