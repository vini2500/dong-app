import { useState } from 'react'
import { shuffle } from '../core/shuffle.js'
import CardStepper from '../ui/CardStepper.jsx'
import PopCard from '../ui/PopCard.jsx'
import { useCardNavigation } from './useCardNavigation.js'

export default function ContextTrap({ cards, visibleLayers, onResult }) {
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
      <ContextTrapCard key={card.id} card={card} visibleLayers={visibleLayers} onResult={onResult} />
    </section>
  )
}

export function ContextTrapCard({ card, visibleLayers, onResult }) {
  const [options] = useState(() =>
    shuffle([
      { pinyin: card.pinyin, isCorrect: true, reason: '' },
      ...card.distractors.map((distractor) => ({
        pinyin: distractor.pinyin,
        isCorrect: false,
        reason: distractor.reason_es,
      })),
    ]),
  )
  const [chosen, setChosen] = useState(null)

  function handleChoose(option) {
    if (chosen) {
      return
    }
    setChosen(option)
    onResult(card.id, option.isCorrect)
  }

  return (
    <PopCard className="flex flex-col gap-4 p-5">
      {visibleLayers.spanish && <p className="text-lg font-bold">{card.spanish}</p>}
      {visibleLayers.english && <p className="text-base text-neutral-700 italic">{card.english}</p>}

      <div className="flex flex-col gap-2">
        {options.map((option) => {
          const stateClass = optionStateClass(option, chosen)
          return (
            <button
              key={option.pinyin}
              type="button"
              disabled={chosen !== null}
              onClick={() => handleChoose(option)}
              className={`min-h-11 rounded-xl border-2 border-black px-4 py-2 text-left text-lg font-bold disabled:opacity-100 ${stateClass}`}
            >
              {option.pinyin}
            </button>
          )
        })}
      </div>

      {chosen?.isCorrect && <p role="status" className="font-bold">¡Correcto!</p>}
      {chosen && !chosen.isCorrect && (
        <p role="status" className="rounded-xl border-2 border-black bg-[#FFA6C9] p-3">
          {chosen.reason}
        </p>
      )}
    </PopCard>
  )
}

function optionStateClass(option, chosen) {
  if (!chosen) {
    return 'bg-white'
  }
  if (option.isCorrect) {
    return 'bg-[#C6F68D]'
  }
  return chosen === option ? 'bg-[#FFA6C9]' : 'bg-white opacity-60'
}
