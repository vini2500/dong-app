import { useState } from 'react'

export default function SelfCheck({ cardId, onResult }) {
  const [answer, setAnswer] = useState(null)

  function handleAnswer(isCorrect) {
    if (answer !== null) {
      return
    }
    setAnswer(isCorrect ? 'remembered' : 'forgot')
    onResult(cardId, isCorrect)
  }

  if (answer) {
    return (
      <p role="status" className="text-sm font-bold">
        {answer === 'remembered'
          ? 'Guardado: la recordaste.'
          : 'Guardado: repasa esta tarjeta en Errores.'}
      </p>
    )
  }

  return (
    <div role="group" aria-label="Autoevaluación" className="flex flex-col gap-2">
      <p className="text-sm font-bold">¿La recordaste?</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => handleAnswer(true)}
          className="min-h-11 flex-1 rounded-xl border-2 border-black bg-[#C6F68D] px-3 font-bold"
        >
          La recordé
        </button>
        <button
          type="button"
          onClick={() => handleAnswer(false)}
          className="min-h-11 flex-1 rounded-xl border-2 border-black bg-[#FFA6C9] px-3 font-bold"
        >
          Se me olvidó
        </button>
      </div>
    </div>
  )
}
