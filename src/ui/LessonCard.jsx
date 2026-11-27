import AudioPill from './AudioPill.jsx'
import CopyDoubtButton from './CopyDoubtButton.jsx'
import PopCard from './PopCard.jsx'

function BlockItem({ block, layers }) {
  return (
    <li className="rounded-xl border-2 border-black bg-white px-3 py-2">
      {layers.pinyin && <span className="block font-bold">{block.pinyin}</span>}
      {layers.traditional && <span className="font-zh block">{block.traditional}</span>}
      {layers.spanish && <span className="block text-sm">{block.role_es}</span>}
      {layers.english && <span className="block text-sm text-neutral-600">{block.literal}</span>}
    </li>
  )
}

export default function LessonCard({ card, layers }) {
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

      <CopyDoubtButton card={card} />
    </PopCard>
  )
}
