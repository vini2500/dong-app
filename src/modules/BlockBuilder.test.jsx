import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import lesson from '../data/lessons/m0_cimientos.json'
import { DEFAULT_LAYERS } from '../config/appConfig.js'
import BlockBuilder from './BlockBuilder.jsx'

const card = lesson.cards[0]
const CORRECT_ORDER = ['nǐ', 'měi tiān wǎn shàng', 'jǐ diǎn', 'chī fàn']

class FakeUtterance {
  constructor(text) {
    this.text = text
  }
}

describe('BlockBuilder', () => {
  let synth
  let onResult

  beforeEach(() => {
    synth = { speak: vi.fn(), cancel: vi.fn() }
    onResult = vi.fn()
    vi.stubGlobal('speechSynthesis', synth)
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function renderGame() {
    return render(<BlockBuilder cards={lesson.cards} visibleLayers={DEFAULT_LAYERS} onResult={onResult} />)
  }

  function tapInOrder(labels) {
    for (const label of labels) {
      fireEvent.click(screen.getByRole('button', { name: label }))
    }
  }

  it('shows the Spanish sentence as the prompt and never the Pinyin sentence', () => {
    renderGame()

    expect(screen.getByText(card.spanish)).toBeInTheDocument()
    expect(screen.queryByText(card.pinyin)).not.toBeInTheDocument()
  })

  it('plays the full sentence and reports success when the tiles are in the right order', () => {
    renderGame()

    tapInOrder(CORRECT_ORDER)

    expect(onResult).toHaveBeenCalledWith(card.id, true)
    expect(synth.speak.mock.calls.at(-1)[0].text).toBe(card.audio_text)
  })

  it('reports a wrong answer when the full sentence is arranged in the wrong order', () => {
    renderGame()

    tapInOrder([...CORRECT_ORDER].reverse())

    expect(onResult).toHaveBeenCalledWith(card.id, false)
    expect(onResult).toHaveBeenCalledTimes(1)
  })

  it('returns an armed tile to the pool when it is tapped again', () => {
    renderGame()

    fireEvent.click(screen.getByRole('button', { name: 'nǐ' }))
    fireEvent.click(screen.getByRole('button', { name: 'nǐ' }))

    expect(screen.getAllByRole('button', { name: 'nǐ' })).toHaveLength(1)
  })
})
