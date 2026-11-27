import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import lesson from '../data/lessons/m0_cimientos.json'
import { DEFAULT_LAYERS } from '../config/appConfig.js'
import AudioLab from './AudioLab.jsx'

const cards = lesson.cards
const card = cards[0]

class FakeUtterance {
  constructor(text) {
    this.text = text
  }
}

describe('AudioLab', () => {
  let synth

  beforeEach(() => {
    vi.useFakeTimers()
    synth = { speak: vi.fn(), cancel: vi.fn() }
    vi.stubGlobal('speechSynthesis', synth)
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  function renderGame() {
    return render(<AudioLab cards={cards} visibleLayers={DEFAULT_LAYERS} onResult={vi.fn()} />)
  }

  it('hides the Pinyin and the Spanish until Revelar is pressed', () => {
    renderGame()

    expect(screen.queryByText(card.pinyin)).not.toBeInTheDocument()
    expect(screen.queryByText(card.spanish)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Revelar' }))

    expect(screen.getByText(card.pinyin)).toBeInTheDocument()
    expect(screen.getByText(card.spanish)).toBeInTheDocument()
  })

  it('shows the pronunciation tip once the card is revealed', () => {
    renderGame()

    fireEvent.click(screen.getByRole('button', { name: 'Revelar' }))

    expect(screen.getByText(card.context_note.pronunciation_tip)).toBeInTheDocument()
  })

  it('plays slow, asks the learner to repeat, then plays at normal speed', () => {
    renderGame()

    fireEvent.click(screen.getByRole('button', { name: 'Shadowing' }))
    expect(synth.speak.mock.calls[0][0].rate).toBe(0.7)
    expect(synth.speak.mock.calls[0][0].text).toBe(card.audio_text)

    act(() => synth.speak.mock.calls[0][0].onend())
    expect(screen.getByText('Repite en voz alta ahora')).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(3000))
    expect(synth.speak.mock.calls[1][0].rate).toBe(1)
  })

  it('plays only the tapped block when its button is pressed', () => {
    renderGame()

    fireEvent.click(screen.getByRole('button', { name: 'Escuchar nǐ' }))

    const utterance = synth.speak.mock.calls.at(-1)[0]
    expect(utterance.text).toBe('你')
    expect(utterance.lang).toBe('zh-TW')
  })
})
