import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import lesson from '../data/lessons/m0_cimientos.json'
import App from '../App.jsx'
import { getCardStats } from '../core/srsEngine.js'

const card = lesson.cards[0]

class FakeUtterance {
  constructor(text) {
    this.text = text
  }
}

describe('HomeMissions', () => {
  let synth

  beforeEach(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    })
    synth = { speak: vi.fn(), cancel: vi.fn() }
    vi.stubGlobal('speechSynthesis', synth)
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows the pinyin and the Spanish meaning by default', () => {
    render(<App />)

    expect(screen.getByText(card.pinyin)).toBeInTheDocument()
    expect(screen.getByText(card.spanish)).toBeInTheDocument()
  })

  it('keeps English hidden until the EN layer is turned on', () => {
    render(<App />)

    expect(screen.queryByText(card.english)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'EN' }))

    expect(screen.getByText(card.english)).toBeInTheDocument()
  })

  it('keeps traditional characters hidden until the 繁體 layer is turned on', () => {
    render(<App />)

    expect(screen.queryByText(card.traditional)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '繁體' }))

    expect(screen.getByText(card.traditional)).toBeInTheDocument()
  })

  it('plays the phrase at slow speed from the audio pill', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /lento/i }))

    const utterance = synth.speak.mock.calls[0][0]
    expect(utterance.text).toBe(card.audio_text)
    expect(utterance.rate).toBe(0.7)
  })

  it('plays only the tapped block, in zh-TW at normal speed', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Escuchar nǐ' }))

    const utterance = synth.speak.mock.calls.at(-1)[0]
    expect(utterance.text).toBe('你')
    expect(utterance.lang).toBe('zh-TW')
    expect(utterance.rate).toBe(1)
  })

  it('shows the card position and disables navigation when the mission has one card', () => {
    render(<App />)

    expect(screen.getByText('1 / 1')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled()
  })

  it('records the self-check of a card in the spaced repetition engine', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'La recordé' }))

    expect(getCardStats(card.id)).toMatchObject({ attempts: 1, correct: 1 })
  })

  it('copies a doubt prompt from inside the context sheet', async () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /ver contexto/i }))
    const sheet = screen.getByRole('dialog')
    fireEvent.click(within(sheet).getByRole('button', { name: /copiar duda/i }))

    await waitFor(() =>
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
        expect.stringContaining(card.pinyin),
      ),
    )
  })
})
