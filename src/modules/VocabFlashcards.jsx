import { useState } from 'react'
import PopCard from '../ui/PopCard.jsx'
import VocabFlashcard from '../ui/VocabFlashcard.jsx'
import { shuffle } from '../core/shuffle.js'
import { buildFlashcardDeck, DIRECTION } from '../core/vocabDeck.js'

const DIRECTION_OPTIONS = Object.freeze([
  { value: DIRECTION.ZH_TO_ES, label: 'Mandarín → ES/EN' },
  { value: DIRECTION.ES_TO_ZH, label: 'ES/EN → Mandarín' },
])

export default function VocabFlashcards({ items, masteredIds, onSetMastered }) {
  const [direction, setDirection] = useState(DIRECTION.ZH_TO_ES)
  const [onlyReview, setOnlyReview] = useState(false)
  const [orderIds, setOrderIds] = useState(null)
  const [index, setIndex] = useState(0)

  const deck = buildFlashcardDeck({ items, onlyReview, masteredIds, orderIds })
  // El índice se ajusta en el render por si la baraja cambió de tamaño.
  const currentIndex = Math.min(index, Math.max(deck.length - 1, 0))
  const current = deck[currentIndex]

  function markCurrent(isMastered) {
    if (!current) {
      return
    }
    onSetMastered(current.id, isMastered)
    // Con "Solo por repasar" activo, una tarjeta aprendida sale de la baraja y la siguiente ocupa su lugar.
    const removesCurrent = onlyReview && isMastered
    const remainingLength = deck.length - (removesCurrent ? 1 : 0)
    const nextIndex = removesCurrent ? currentIndex : currentIndex + 1
    setIndex(remainingLength > 0 ? nextIndex % remainingLength : 0)
  }

  function handleShuffle() {
    setOrderIds(shuffle(items.map((item) => item.id)))
    setIndex(0)
  }

  function handleToggleOnlyReview() {
    setOnlyReview((value) => !value)
    setIndex(0)
  }

  return (
    <section className="flex flex-col gap-4">
      <div role="group" aria-label="Dirección" className="flex flex-wrap gap-2">
        {DIRECTION_OPTIONS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={direction === value}
            onClick={() => setDirection(value)}
            className={`min-h-11 rounded-full border-2 border-black px-4 text-sm font-bold ${
              direction === value ? 'bg-black text-white' : 'bg-white text-black'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <button
        type="button"
        aria-pressed={onlyReview}
        onClick={handleToggleOnlyReview}
        className={`min-h-11 self-start rounded-full border-2 border-black px-4 text-sm font-bold ${
          onlyReview ? 'bg-[#FFE135] text-black' : 'bg-white text-black'
        }`}
      >
        Solo por repasar
      </button>

      {current ? (
        <>
          <p className="text-sm font-bold">{`${currentIndex + 1} / ${deck.length}`}</p>
          <VocabFlashcard
            key={`${current.id}-${direction}`}
            item={current}
            direction={direction}
          />
          <p className="text-xs font-bold">Toca la tarjeta para voltearla</p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setIndex(Math.max(currentIndex - 1, 0))}
              className="min-h-11 rounded-full border-2 border-black bg-white px-4 text-sm font-bold disabled:opacity-40"
            >
              Anterior
            </button>
            <button
              type="button"
              onClick={() => markCurrent(false)}
              className="min-h-11 rounded-full border-2 border-black bg-white px-4 text-sm font-bold"
            >
              Repasar después
            </button>
            <button
              type="button"
              onClick={() => markCurrent(true)}
              className="min-h-11 rounded-full border-2 border-black bg-[#B8F2E6] px-4 text-sm font-bold shadow-[2px_2px_0_0_#000]"
            >
              ¡Ya me la sé!
            </button>
            <button
              type="button"
              onClick={handleShuffle}
              className="min-h-11 rounded-full border-2 border-black bg-white px-4 text-sm font-bold"
            >
              Mezclar
            </button>
          </div>
        </>
      ) : (
        <PopCard className="p-5">
          <p>¡No quedan palabras por repasar en esta unidad!</p>
        </PopCard>
      )}
    </section>
  )
}
