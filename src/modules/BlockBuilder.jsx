import { useState } from 'react'
import { speak } from '../core/audioEngine.js'
import { shuffle } from '../core/shuffle.js'
import CardStepper from '../ui/CardStepper.jsx'
import PopCard from '../ui/PopCard.jsx'
import { useCardNavigation } from './useCardNavigation.js'

const TILE_CLASS =
  'min-h-14 rounded-xl border-2 border-[#18181B] bg-white px-4 py-2 text-left shadow-[3px_3px_0px_#18181B] font-bold'

export default function BlockBuilder({ cards, visibleLayers, onResult }) {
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
      <BlockBuilderCard key={card.id} card={card} visibleLayers={visibleLayers} onResult={onResult} />
    </section>
  )
}

export function BlockBuilderCard({ card, visibleLayers, onResult }) {
  const [tiles] = useState(() =>
    shuffle(card.blocks.map((block, blockIndex) => ({ block, blockIndex }))),
  )
  const [armedIndexes, setArmedIndexes] = useState([])
  const [verdict, setVerdict] = useState(null)
  const poolTiles = tiles.filter((tile) => !armedIndexes.includes(tile.blockIndex))

  function handlePoolTap(blockIndex) {
    if (verdict !== null) {
      return
    }
    const nextArmed = [...armedIndexes, blockIndex]
    setArmedIndexes(nextArmed)
    if (nextArmed.length === card.blocks.length) {
      checkArrangement(nextArmed)
    }
  }

  function checkArrangement(arrangement) {
    const isCorrect = arrangement.every((blockIndex, position) => blockIndex === position)
    setVerdict(isCorrect ? 'correct' : 'wrong')
    if (isCorrect) {
      speak(card.audio_text)
    }
    onResult(card.id, isCorrect)
  }

  function handleArmedTap(blockIndex) {
    if (verdict === 'correct') {
      return
    }
    setArmedIndexes(armedIndexes.filter((index) => index !== blockIndex))
    setVerdict(null)
  }

  return (
    <PopCard className="flex flex-col gap-4 p-5">
      {visibleLayers.spanish && <p className="text-lg font-bold">{card.spanish}</p>}
      {visibleLayers.english && <p className="text-base text-neutral-700 italic">{card.english}</p>}

      <div
        aria-label="Zona de armado"
        className="flex min-h-16 flex-wrap gap-2 rounded-xl border-2 border-dashed border-black/40 p-2"
      >
        {armedIndexes.map((blockIndex) => (
          <Tile
            key={blockIndex}
            block={card.blocks[blockIndex]}
            visibleLayers={visibleLayers}
            onTap={() => handleArmedTap(blockIndex)}
          />
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {poolTiles.map(({ block, blockIndex }) => (
          <Tile
            key={blockIndex}
            block={block}
            visibleLayers={visibleLayers}
            onTap={() => handlePoolTap(blockIndex)}
          />
        ))}
      </div>

      {verdict === 'correct' && (
        <p role="status" className="font-bold">
          ¡Muy bien! Escucha la frase completa.
        </p>
      )}
      {verdict === 'wrong' && (
        <p role="status" className="font-bold">
          Ese orden no suena natural. Toca una ficha armada para devolverla.
        </p>
      )}
    </PopCard>
  )
}

function Tile({ block, visibleLayers, onTap }) {
  return (
    <button type="button" onClick={onTap} className={TILE_CLASS}>
      <span className="block text-xl">{block.pinyin}</span>
      {visibleLayers.traditional && <span className="font-zh block text-sm">{block.traditional}</span>}
    </button>
  )
}
