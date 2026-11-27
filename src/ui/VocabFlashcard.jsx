import { useState } from 'react'
import { DIRECTION } from '../core/vocabDeck.js'
import SpeakButton from './SpeakButton.jsx'

// El audio vive dentro de la tarjeta: su clic no debe voltearla.
const stopCardFlip = (event) => event.stopPropagation()

function MandarinFace({ item }) {
  return (
    <>
      <p className="font-zh text-6xl leading-none font-black">{item.traditional}</p>
      <p className="text-xl font-bold">{item.pinyin}</p>
      <div onClick={stopCardFlip}>
        <SpeakButton text={item.traditional} label="Audio" />
      </div>
    </>
  )
}

function SpanishFace({ item }) {
  return (
    <>
      <p className="text-3xl leading-tight font-black">{item.spanish}</p>
      <p className="text-lg text-neutral-700">{item.english}</p>
    </>
  )
}

export default function VocabFlashcard({ item, direction }) {
  const [revealed, setRevealed] = useState(false)
  // Al frente se muestra el idioma de origen; al voltear, el de destino.
  const showingMandarin = (direction === DIRECTION.ZH_TO_ES) !== revealed

  function handleKeyDown(event) {
    if (event.target !== event.currentTarget) {
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setRevealed((current) => !current)
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Voltear tarjeta"
      onClick={() => setRevealed((current) => !current)}
      onKeyDown={handleKeyDown}
      className="flex min-h-64 cursor-pointer flex-col justify-center gap-3 rounded-3xl border-2 border-black bg-white p-6 shadow-[5px_5px_0_0_#000]"
    >
      {showingMandarin ? <MandarinFace item={item} /> : <SpanishFace item={item} />}
    </div>
  )
}
