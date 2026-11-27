import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import lesson from '../data/lessons/m0_cimientos.json'
import { DEFAULT_LAYERS } from '../config/appConfig.js'
import ContextSheet from './ContextSheet.jsx'

const card = lesson.cards[0]

class FakeUtterance {
  constructor(text) {
    this.text = text
  }
}

describe('ContextSheet', () => {
  let synth
  let onClose

  beforeEach(() => {
    synth = { speak: vi.fn(), cancel: vi.fn() }
    onClose = vi.fn()
    vi.stubGlobal('speechSynthesis', synth)
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function renderSheet() {
    return render(<ContextSheet card={card} layers={DEFAULT_LAYERS} onClose={onClose} />)
  }

  it('opens as a dialog with the scene, the non-literal note and the pronunciation tip', () => {
    renderSheet()

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText(card.context_note.scene)).toBeInTheDocument()
    expect(screen.getByText(card.context_note.why_not_literal)).toBeInTheDocument()
    expect(screen.getByText(card.context_note.pronunciation_tip)).toBeInTheDocument()
  })

  it('plays the Taiwan street version in zh-TW when its button is pressed', () => {
    renderSheet()

    fireEvent.click(screen.getByRole('button', { name: 'Escuchar versión de calle' }))

    const utterance = synth.speak.mock.calls.at(-1)[0]
    expect(utterance.text).toBe(card.taiwan_local.street_version_traditional)
    expect(utterance.lang).toBe('zh-TW')
  })

  it('plays the conversation partner answer when its button is pressed', () => {
    renderSheet()

    fireEvent.click(screen.getByRole('button', { name: 'Escuchar respuesta' }))

    expect(synth.speak.mock.calls.at(-1)[0].text).toBe(card.qa_pair.partner_traditional)
  })

  it('closes when the close button is pressed', () => {
    renderSheet()

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes when Escape is pressed', () => {
    renderSheet()

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
