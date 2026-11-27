import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_LAYERS } from '../config/appConfig.js'
import Speed60 from './Speed60.jsx'

const POOL = [
  { id: 'c1', pinyin: 'nǐ hǎo', traditional: '你好', audio_text: '你好', spanish: 'Hola', english: 'Hello' },
  { id: 'c2', pinyin: 'xiè xie', traditional: '謝謝', audio_text: '謝謝', spanish: 'Gracias', english: 'Thanks' },
  { id: 'c3', pinyin: 'zài jiàn', traditional: '再見', audio_text: '再見', spanish: 'Adiós', english: 'Bye' },
]
const SPANISH_OPTIONS = POOL.map((item) => item.spanish)

class FakeUtterance {
  constructor(text) {
    this.text = text
  }
}

describe('Speed60', () => {
  let synth
  let onResult

  beforeEach(() => {
    vi.useFakeTimers()
    synth = { speak: vi.fn(), cancel: vi.fn() }
    onResult = vi.fn()
    vi.stubGlobal('speechSynthesis', synth)
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  function renderGame() {
    render(<Speed60 cards={POOL} visibleLayers={DEFAULT_LAYERS} onResult={onResult} />)
  }

  function startRound() {
    fireEvent.click(screen.getByRole('button', { name: 'Empezar' }))
  }

  function currentCard() {
    return POOL.find((item) => screen.queryByText(item.pinyin) !== null)
  }

  function answer(isCorrect) {
    const question = currentCard()
    const target = isCorrect
      ? question.spanish
      : SPANISH_OPTIONS.find((text) => text !== question.spanish)
    fireEvent.click(screen.getByRole('button', { name: target }))
    return question
  }

  it('shows the two round modes and a start button before the timer runs', () => {
    renderGame()

    expect(screen.getByRole('button', { name: 'Pinyin → Español/Inglés' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Escuchar → Elegir sentido' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Empezar' })).toBeInTheDocument()
    expect(screen.queryByText('60 s')).not.toBeInTheDocument()
  })

  it('starts a 60 second round with a question and a live score', () => {
    renderGame()

    startRound()

    expect(screen.getByText('60 s')).toBeInTheDocument()
    expect(currentCard()).toBeDefined()
    expect(screen.getByText('Aciertos: 0 · Errores: 0')).toBeInTheDocument()
  })

  it('reports a correct answer and scores it', () => {
    renderGame()
    startRound()

    const question = answer(true)

    expect(onResult).toHaveBeenCalledWith(question.id, true)
    expect(screen.getByText('Aciertos: 1 · Errores: 0')).toBeInTheDocument()
  })

  it('reports a wrong answer and scores it', () => {
    renderGame()
    startRound()

    const question = answer(false)

    expect(onResult).toHaveBeenCalledWith(question.id, false)
    expect(screen.getByText('Aciertos: 0 · Errores: 1')).toBeInTheDocument()
  })

  it('plays the question audio and hides the Pinyin in listen mode', () => {
    renderGame()
    fireEvent.click(screen.getByRole('button', { name: 'Escuchar → Elegir sentido' }))

    startRound()

    const spoken = synth.speak.mock.calls.at(-1)[0].text
    const question = POOL.find((item) => item.audio_text === spoken)
    expect(question).toBeDefined()
    expect(screen.queryByText(question.pinyin)).not.toBeInTheDocument()
  })

  it('ends after 60 seconds with a summary and lets the learner play another round', () => {
    renderGame()
    startRound()
    answer(true)

    act(() => {
      vi.advanceTimersByTime(60000)
    })

    expect(screen.getByRole('heading', { name: 'Resumen de la ronda' })).toBeInTheDocument()
    expect(screen.getByText('Aciertos: 1 · Errores: 0')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Jugar otra ronda' }))

    expect(screen.getByText('60 s')).toBeInTheDocument()
    expect(screen.getByText('Aciertos: 0 · Errores: 0')).toBeInTheDocument()
  })
})
