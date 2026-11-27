import { useEffect, useState } from 'react'
import { AUDIO_RATES } from '../config/appConfig.js'
import { speak, stopSpeech } from '../core/audioEngine.js'
import AudioPill from '../ui/AudioPill.jsx'
import BlockItem from '../ui/BlockItem.jsx'
import CardStepper from '../ui/CardStepper.jsx'
import PopCard from '../ui/PopCard.jsx'
import { useCardNavigation } from './useCardNavigation.js'

const SHADOWING_PAUSE_MS = 3000
const SHADOW_MESSAGES = Object.freeze({
  slow: 'Escucha con atención…',
  pause: 'Repite en voz alta ahora',
  normal: 'Ahora a velocidad normal',
})

export default function AudioLab({ cards, visibleLayers }) {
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
      <AudioLabCard key={card.id} card={card} visibleLayers={visibleLayers} />
    </section>
  )
}

function AudioLabCard({ card, visibleLayers }) {
  const [isRevealed, setIsRevealed] = useState(false)
  const [shadowPhase, setShadowPhase] = useState('idle')
  const shownLayers = {
    pinyin: isRevealed && visibleLayers.pinyin,
    traditional: isRevealed && visibleLayers.traditional,
    spanish: isRevealed && visibleLayers.spanish,
    english: isRevealed && visibleLayers.english,
  }

  useEffect(() => () => stopSpeech(), [])

  useEffect(() => {
    if (shadowPhase !== 'pause') {
      return undefined
    }
    const timerId = setTimeout(() => {
      setShadowPhase('normal')
      speak(card.audio_text, { rate: AUDIO_RATES.normal, onEnd: () => setShadowPhase('idle') })
    }, SHADOWING_PAUSE_MS)
    return () => clearTimeout(timerId)
  }, [shadowPhase, card.audio_text])

  function handleShadowing() {
    const started = speak(card.audio_text, {
      rate: AUDIO_RATES.slow,
      onEnd: () => setShadowPhase('pause'),
    })
    setShadowPhase(started ? 'slow' : 'idle')
  }

  return (
    <PopCard className="flex flex-col gap-4 p-5">
      {isRevealed ? (
        <div className="flex flex-col gap-1">
          {shownLayers.pinyin && <p className="text-2xl leading-snug font-bold">{card.pinyin}</p>}
          {shownLayers.traditional && <p className="font-zh text-2xl font-bold">{card.traditional}</p>}
          {shownLayers.spanish && <p className="text-lg">{card.spanish}</p>}
          {shownLayers.english && <p className="text-base text-neutral-700 italic">{card.english}</p>}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsRevealed(true)}
          className="min-h-11 rounded-xl border-2 border-black bg-white px-4 py-2 font-bold"
        >
          Revelar
        </button>
      )}

      <AudioPill text={card.audio_text} />

      <button
        type="button"
        onClick={handleShadowing}
        className="min-h-11 rounded-xl border-2 border-black bg-[#FFE135] px-4 py-2 font-bold shadow-[2px_2px_0_0_#000]"
      >
        Shadowing
      </button>

      {shadowPhase !== 'idle' && (
        <p role="status" className="rounded-xl border-2 border-black bg-white px-3 py-2 font-bold">
          {SHADOW_MESSAGES[shadowPhase]}
        </p>
      )}

      <ol className="flex flex-col gap-2">
        {card.blocks.map((block) => (
          <BlockItem key={block.pinyin} block={block} layers={shownLayers} />
        ))}
      </ol>

      {isRevealed && (
        <p className="text-sm">
          <span className="font-bold">Truco de tonos: </span>
          <span>{card.context_note.pronunciation_tip}</span>
        </p>
      )}
    </PopCard>
  )
}
