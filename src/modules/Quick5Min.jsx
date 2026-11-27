import { useState } from 'react'
import PopCard from '../ui/PopCard.jsx'
import SpeakButton from '../ui/SpeakButton.jsx'
import { BlockBuilderCard } from './BlockBuilder.jsx'
import { ContextTrapCard } from './ContextTrap.jsx'

export default function Quick5Min({ queue, visibleLayers, onResult, onClose }) {
  const [step, setStep] = useState(0)
  const [isAnswered, setIsAnswered] = useState(false)
  const [tally, setTally] = useState({ correct: 0, wrong: 0 })
  const isFinished = step >= queue.length

  function handleResult(cardId, isCorrect) {
    onResult(cardId, isCorrect)
    setIsAnswered(true)
    setTally((current) =>
      isCorrect
        ? { ...current, correct: current.correct + 1 }
        : { ...current, wrong: current.wrong + 1 },
    )
  }

  function handleNext() {
    setStep((current) => current + 1)
    setIsAnswered(false)
  }

  if (isFinished) {
    return (
      <PopCard className="flex flex-col gap-4 p-5">
        <h2 className="text-xl font-black">Resumen</h2>
        <p className="text-lg font-bold">{`Aciertos: ${tally.correct} · Errores: ${tally.wrong}`}</p>
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 rounded-xl border-2 border-black bg-white px-4 font-bold"
        >
          Volver a Errores
        </button>
      </PopCard>
    )
  }

  const card = queue[step]
  const isChoiceStep = step % 2 === 0

  return (
    <section className="flex flex-col gap-4">
      <header className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-black">Modo 5 Minutos</h2>
        <span className="font-bold tabular-nums">{`${step + 1} / ${queue.length}`}</span>
      </header>

      <SpeakButton text={card.audio_text} label="Escuchar frase" />

      {isChoiceStep ? (
        <ContextTrapCard
          key={card.id}
          card={card}
          visibleLayers={visibleLayers}
          onResult={handleResult}
        />
      ) : (
        <BlockBuilderCard
          key={card.id}
          card={card}
          visibleLayers={visibleLayers}
          onResult={handleResult}
        />
      )}

      <button
        type="button"
        disabled={!isAnswered}
        onClick={handleNext}
        className="min-h-14 rounded-2xl border-2 border-black bg-[#FFE135] px-4 py-3 text-lg font-black shadow-[3px_3px_0_0_#000] disabled:opacity-40"
      >
        Siguiente
      </button>
    </section>
  )
}
