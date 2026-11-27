import { useEffect, useRef, useState } from 'react'
import { AUDIO_RATES } from '../config/appConfig.js'
import { speak, stopSpeech } from '../core/audioEngine.js'

const SPEED_OPTIONS = Object.freeze([
  { rate: AUDIO_RATES.normal, label: 'Normal 1.0x' },
  { rate: AUDIO_RATES.slow, label: 'Lento 0.7x' },
])
const WAVE_HEIGHTS = Object.freeze(['40%', '75%', '55%', '90%', '60%'])

export default function AudioPill({ text }) {
  const [playingRate, setPlayingRate] = useState(null)
  const playRequestRef = useRef(0)

  useEffect(() => () => stopSpeech(), [])

  function handlePlay(rate) {
    playRequestRef.current += 1
    const requestId = playRequestRef.current
    const started = speak(text, {
      rate,
      onEnd: () => {
        // Ignora el "end" de un audio que fue reemplazado por otro.
        if (playRequestRef.current === requestId) {
          setPlayingRate(null)
        }
      },
    })
    setPlayingRate(started ? rate : null)
  }

  const waveClass = playingRate ? 'animate-pulse' : 'opacity-60'

  return (
    <div className="flex items-center gap-2 rounded-full border-2 border-black bg-[#93E1FF] p-1.5 text-black shadow-[3px_3px_0_0_#000]">
      <span aria-hidden="true" className="flex h-6 items-end gap-0.5 px-2">
        {WAVE_HEIGHTS.map((height, index) => (
          <span
            key={index}
            className={`w-1 rounded-full bg-black ${waveClass}`}
            style={{ height }}
          />
        ))}
      </span>
      {SPEED_OPTIONS.map(({ rate, label }) => (
        <button
          key={label}
          type="button"
          onClick={() => handlePlay(rate)}
          className="min-h-11 rounded-full border-2 border-black bg-white px-3 text-sm font-bold text-black"
        >
          {label}
        </button>
      ))}
    </div>
  )
}
