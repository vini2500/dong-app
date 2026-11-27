import { useState } from 'react'
import AudioPill from './AudioPill.jsx'
import BlockItem from './BlockItem.jsx'
import ContextSheet from './ContextSheet.jsx'
import PopCard from './PopCard.jsx'
import SelfCheck from './SelfCheck.jsx'

export default function LessonCard({ card, layers, onResult }) {
  const [isSheetOpen, setIsSheetOpen] = useState(false)

  return (
    <PopCard className="flex flex-col gap-4 p-5">
      {layers.pinyin && <p className="text-2xl leading-snug font-bold">{card.pinyin}</p>}
      {layers.traditional && <p className="font-zh text-3xl font-bold">{card.traditional}</p>}
      {layers.spanish && <p className="text-lg">{card.spanish}</p>}
      {layers.english && <p className="text-base text-neutral-700 italic">{card.english}</p>}

      <AudioPill text={card.audio_text} />

      <ol className="flex flex-col gap-2">
        {card.blocks.map((block) => (
          <BlockItem key={block.pinyin} block={block} layers={layers} />
        ))}
      </ol>

      <button
        type="button"
        onClick={() => setIsSheetOpen(true)}
        className="min-h-11 rounded-xl border-2 border-black bg-[#D8C7FF] px-4 py-2 text-left font-bold shadow-[2px_2px_0_0_#000]"
      >
        Ver contexto y giro en Taiwán
      </button>

      <SelfCheck cardId={card.id} onResult={onResult} />

      {isSheetOpen && (
        <ContextSheet
          card={card}
          layers={layers}
          onClose={() => setIsSheetOpen(false)}
        />
      )}
    </PopCard>
  )
}
