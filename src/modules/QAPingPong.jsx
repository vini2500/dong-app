import { useState } from 'react'
import CardStepper from '../ui/CardStepper.jsx'
import PopCard from '../ui/PopCard.jsx'
import SpeakButton from '../ui/SpeakButton.jsx'
import { useCardNavigation } from './useCardNavigation.js'

export default function QAPingPong({ cards, visibleLayers }) {
  const navigation = useCardNavigation(cards.length)
  const card = cards[navigation.index]
  if (!card) {
    return null
  }

  return (
    <section className="flex flex-col gap-4">
      <CardStepper
        position={navigation.position}
        total={navigation.total}
        onPrevious={navigation.previous}
        onNext={navigation.next}
      />
      <QAPingPongCard key={card.id} card={card} visibleLayers={visibleLayers} />
    </section>
  )
}

function QAPingPongCard({ card, visibleLayers }) {
  const [isTaiwanOpen, setIsTaiwanOpen] = useState(false)
  const { qa_pair: pair, taiwan_local: local } = card

  return (
    <PopCard className="flex flex-col gap-4 p-5">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-bold tracking-widest uppercase">Tú</p>
        {visibleLayers.pinyin && <p className="text-xl font-bold">{card.pinyin}</p>}
        {visibleLayers.traditional && <p className="font-zh">{card.traditional}</p>}
        {visibleLayers.spanish && <p>{card.spanish}</p>}
        <SpeakButton text={card.audio_text} label="Escuchar frase" />
      </div>

      <div className="flex flex-col gap-1 rounded-xl border-2 border-black bg-[#FFF3B0] p-3">
        <p className="text-xs font-bold tracking-widest uppercase">Pareja</p>
        {visibleLayers.pinyin && <p className="font-bold">{pair.partner_pinyin}</p>}
        {visibleLayers.traditional && <p className="font-zh">{pair.partner_traditional}</p>}
        {visibleLayers.spanish && <p>{pair.partner_spanish}</p>}
        {visibleLayers.english && <p className="text-sm text-neutral-700">{pair.partner_english}</p>}
        <SpeakButton text={pair.partner_traditional} label="Escuchar respuesta" />
      </div>

      <button
        type="button"
        aria-expanded={isTaiwanOpen}
        onClick={() => setIsTaiwanOpen((current) => !current)}
        className="min-h-11 rounded-xl border-2 border-black bg-[#93E1FF] px-4 py-2 text-left font-bold"
      >
        Giro en Taiwán / Tamsui
      </button>

      {isTaiwanOpen && (
        <div className="flex flex-col gap-2">
          {visibleLayers.pinyin && <p className="font-bold">{local.street_version_pinyin}</p>}
          {visibleLayers.traditional && <p className="font-zh">{local.street_version_traditional}</p>}
          <p className="text-sm text-neutral-700">{local.tamsui_note}</p>
          <SpeakButton text={local.street_version_traditional} label="Escuchar giro" />
        </div>
      )}
    </PopCard>
  )
}
