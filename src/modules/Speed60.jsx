import { useEffect, useState } from 'react'
import { speak, stopSpeech } from '../core/audioEngine.js'
import { buildMeaningOptions } from '../core/quizBuilder.js'
import { shuffle } from '../core/shuffle.js'
import PopCard from '../ui/PopCard.jsx'

const ROUND_SECONDS = 60
const TICK_MS = 1000
const MIN_POOL_SIZE = 3
const MODES = Object.freeze({
  pinyin: { id: 'pinyin', label: 'Pinyin → Español/Inglés' },
  listen: { id: 'listen', label: 'Escuchar → Elegir sentido' },
})

export default function Speed60({ cards, visibleLayers, onResult }) {
  const [mode, setMode] = useState(MODES.pinyin.id)
  const [phase, setPhase] = useState('ready')
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS)
  const [score, setScore] = useState({ correct: 0, wrong: 0 })
  const [question, setQuestion] = useState(null)
  const [lastAnswer, setLastAnswer] = useState(null)
  const answerLanguage = visibleLayers.english && !visibleLayers.spanish ? 'english' : 'spanish'
  const canPlay = cards.length >= MIN_POOL_SIZE

  useEffect(() => () => stopSpeech(), [])

  useEffect(() => {
    if (phase !== 'playing') {
      return undefined
    }
    const intervalId = setInterval(
      () => setSecondsLeft((current) => Math.max(current - 1, 0)),
      TICK_MS,
    )
    return () => clearInterval(intervalId)
  }, [phase])

  useEffect(() => {
    if (phase !== 'playing') {
      return undefined
    }
    const endTimerId = setTimeout(() => {
      stopSpeech()
      setPhase('finished')
    }, ROUND_SECONDS * TICK_MS)
    return () => clearTimeout(endTimerId)
  }, [phase])

  useEffect(() => {
    if (phase === 'playing' && mode === MODES.listen.id && question) {
      speak(question.card.audio_text)
    }
  }, [question, phase, mode])

  function startRound() {
    setScore({ correct: 0, wrong: 0 })
    setSecondsLeft(ROUND_SECONDS)
    setLastAnswer(null)
    setQuestion(createQuestion(cards, null, answerLanguage))
    setPhase('playing')
  }

  function handleAnswer(option) {
    if (phase !== 'playing' || !question) {
      return
    }
    onResult(question.card.id, option.isCorrect)
    setScore((current) =>
      option.isCorrect
        ? { ...current, correct: current.correct + 1 }
        : { ...current, wrong: current.wrong + 1 },
    )
    setLastAnswer(option.isCorrect ? 'correct' : 'wrong')
    setQuestion(createQuestion(cards, question.card.id, answerLanguage))
  }

  return (
    <PopCard className="flex flex-col gap-4 p-5">
      {phase === 'ready' && (
        <ReadyPanel mode={mode} onModeChange={setMode} canPlay={canPlay} onStart={startRound} />
      )}
      {phase === 'playing' && question && (
        <PlayingPanel
          mode={mode}
          question={question}
          secondsLeft={secondsLeft}
          score={score}
          lastAnswer={lastAnswer}
          visibleLayers={visibleLayers}
          onAnswer={handleAnswer}
        />
      )}
      {phase === 'finished' && <SummaryPanel score={score} onPlayAgain={startRound} />}
    </PopCard>
  )
}

function createQuestion(pool, previousCardId, language) {
  const candidates = pool.length > 1 ? pool.filter((card) => card.id !== previousCardId) : pool
  const card = shuffle(candidates)[0]
  return { card, options: buildMeaningOptions(card, pool, language) }
}

function ReadyPanel({ mode, onModeChange, canPlay, onStart }) {
  return (
    <>
      <h2 className="text-xl font-black">Contrarreloj de 60 s</h2>
      <div role="group" aria-label="Modo de ronda" className="flex flex-col gap-2">
        {Object.values(MODES).map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={mode === option.id}
            onClick={() => onModeChange(option.id)}
            className={`min-h-11 rounded-xl border-2 border-black px-4 py-2 text-left font-bold ${
              mode === option.id ? 'bg-black text-white' : 'bg-white text-black'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      {!canPlay && <p className="text-sm">Necesitas al menos 3 frases para jugar.</p>}
      <button
        type="button"
        disabled={!canPlay}
        onClick={onStart}
        className="min-h-14 rounded-2xl border-2 border-black bg-[#FFE135] px-4 py-3 text-lg font-black shadow-[3px_3px_0_0_#000] disabled:opacity-40"
      >
        Empezar
      </button>
    </>
  )
}

function PlayingPanel({ mode, question, secondsLeft, score, lastAnswer, visibleLayers, onAnswer }) {
  const { card, options } = question
  const isListenMode = mode === MODES.listen.id

  return (
    <>
      <div className="flex items-center justify-between gap-2 font-black">
        <span className="text-2xl tabular-nums">{`${secondsLeft} s`}</span>
        <span className="text-sm">{`Aciertos: ${score.correct} · Errores: ${score.wrong}`}</span>
      </div>

      {isListenMode ? (
        <div className="flex flex-col gap-2">
          <p className="font-bold">Escucha y elige el sentido</p>
          <button
            type="button"
            onClick={() => speak(card.audio_text)}
            className="min-h-11 self-start rounded-full border-2 border-black bg-[#93E1FF] px-4 font-bold"
          >
            Escuchar otra vez
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          <p className="text-3xl font-bold">{card.pinyin}</p>
          {visibleLayers.traditional && <p className="font-zh text-xl">{card.traditional}</p>}
        </div>
      )}

      <div className="flex flex-col gap-2">
        {options.map((option) => (
          <button
            key={option.text}
            type="button"
            onClick={() => onAnswer(option)}
            className="min-h-11 rounded-xl border-2 border-black bg-white px-4 py-2 text-left font-bold"
          >
            {option.text}
          </button>
        ))}
      </div>

      {lastAnswer && (
        <p role="status" className="font-bold">
          {lastAnswer === 'correct' ? '¡Acierto!' : 'Fallo'}
        </p>
      )}
    </>
  )
}

function SummaryPanel({ score, onPlayAgain }) {
  return (
    <>
      <h2 className="text-xl font-black">Resumen de la ronda</h2>
      <p className="text-lg font-bold">{`Aciertos: ${score.correct} · Errores: ${score.wrong}`}</p>
      <button
        type="button"
        onClick={onPlayAgain}
        className="min-h-14 rounded-2xl border-2 border-black bg-[#FFE135] px-4 py-3 text-lg font-black shadow-[3px_3px_0_0_#000]"
      >
        Jugar otra ronda
      </button>
    </>
  )
}
