import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import lesson from '../data/lessons/m0_cimientos.json'
import { DEFAULT_LAYERS } from '../config/appConfig.js'
import QAPingPong from './QAPingPong.jsx'

const card = lesson.cards[0]

class FakeUtterance {
  constructor(text) {
    this.text = text
  }
}

describe('QAPingPong', () => {
  let synth

  beforeEach(() => {
    synth = { speak: vi.fn(), cancel: vi.fn() }
    vi.stubGlobal('speechSynthesis', synth)
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function renderGame() {
    return render(<QAPingPong cards={lesson.cards} visibleLayers={DEFAULT_LAYERS} onResult={vi.fn()} />)
  }

  it('shows the partner answer with its Pinyin and Spanish', () => {
    renderGame()

    expect(screen.getByText(card.qa_pair.partner_pinyin)).toBeInTheDocument()
    expect(screen.getByText(card.qa_pair.partner_spanish)).toBeInTheDocument()
  })

  it('plays the main phrase and the partner answer with their own buttons', () => {
    renderGame()

    fireEvent.click(screen.getByRole('button', { name: 'Escuchar frase' }))
    expect(synth.speak.mock.calls.at(-1)[0].text).toBe(card.audio_text)

    fireEvent.click(screen.getByRole('button', { name: 'Escuchar respuesta' }))
    expect(synth.speak.mock.calls.at(-1)[0].text).toBe(card.qa_pair.partner_traditional)
  })

  it('shows the Taiwan street version only when its toggle is pressed', () => {
    renderGame()

    expect(screen.queryByText(card.taiwan_local.street_version_pinyin)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Giro en Taiwán / Tamsui' }))

    expect(screen.getByText(card.taiwan_local.street_version_pinyin)).toBeInTheDocument()
    expect(screen.getByText(card.taiwan_local.tamsui_note)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Escuchar giro' }))
    expect(synth.speak.mock.calls.at(-1)[0].text).toBe(card.taiwan_local.street_version_traditional)
  })
})
