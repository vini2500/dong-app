import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import lesson from '../data/lessons/m0_cimientos.json'
import { DEFAULT_LAYERS } from '../config/appConfig.js'
import { SRS_STORAGE_KEY, recordCardResult } from '../core/srsEngine.js'
import ErrorsRescue from './ErrorsRescue.jsx'

const card = lesson.cards[0]

class FakeUtterance {
  constructor(text) {
    this.text = text
  }
}

describe('ErrorsRescue', () => {
  beforeEach(() => {
    vi.stubGlobal('speechSynthesis', { speak: vi.fn(), cancel: vi.fn() })
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function renderPage() {
    return render(
      <ErrorsRescue allCards={lesson.cards} layers={DEFAULT_LAYERS} onResult={vi.fn()} />,
    )
  }

  it('lists the enemy cards with their Pinyin and why the trap catches learners', () => {
    recordCardResult(card.id, false)

    renderPage()

    expect(screen.getByText(card.pinyin)).toBeInTheDocument()
    expect(screen.getByText(card.context_note.why_not_literal)).toBeInTheDocument()
  })

  it('shows an empty message when there are no enemies yet', () => {
    renderPage()

    expect(screen.getByText(/todavía no tienes enemigos/i)).toBeInTheDocument()
  })

  it('marks a card as reviewed and removes it from the enemies list', () => {
    recordCardResult(card.id, false)
    renderPage()

    fireEvent.click(screen.getByRole('button', { name: 'Marcar como repasada' }))

    expect(screen.queryByText(card.pinyin)).not.toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(SRS_STORAGE_KEY))[card.id].lastResult).toBe('correct')
  })

  it('shows the progress summary of the whole collection', () => {
    recordCardResult(card.id, true)

    renderPage()

    expect(screen.getByText('Practicadas: 1 · Dominadas: 0 · Pendientes: 1')).toBeInTheDocument()
  })

  it('opens Modo 5 Minutos with the queued cards', () => {
    recordCardResult(card.id, false)
    renderPage()

    fireEvent.click(screen.getByRole('button', { name: 'Modo 5 Minutos' }))

    expect(screen.getByRole('heading', { name: 'Modo 5 Minutos' })).toBeInTheDocument()
    expect(screen.getByText('1 / 1')).toBeInTheDocument()
  })
})
