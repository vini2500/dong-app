import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import lesson from '../data/lessons/m1_comida.json'
import { DEFAULT_LAYERS } from '../config/appConfig.js'
import Quick5Min from './Quick5Min.jsx'

const cards = lesson.cards

class FakeUtterance {
  constructor(text) {
    this.text = text
  }
}

describe('Quick5Min', () => {
  let onResult
  let onClose

  beforeEach(() => {
    onResult = vi.fn()
    onClose = vi.fn()
    vi.stubGlobal('speechSynthesis', { speak: vi.fn(), cancel: vi.fn() })
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
  })

  function renderRound(queue) {
    return render(
      <Quick5Min queue={queue} visibleLayers={DEFAULT_LAYERS} onResult={onResult} onClose={onClose} />,
    )
  }

  it('shows the round title and progress, with Siguiente locked until the card is answered', () => {
    renderRound(cards.slice(0, 5))

    expect(screen.getByRole('heading', { name: 'Modo 5 Minutos' })).toBeInTheDocument()
    expect(screen.getByText('1 / 5')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled()
  })

  it('alternates a choice task and a block task from one card to the next', () => {
    renderRound(cards.slice(0, 5))

    fireEvent.click(screen.getByRole('button', { name: cards[0].pinyin }))
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    expect(screen.getByText('2 / 5')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: cards[1].blocks[0].pinyin })).toBeInTheDocument()
  })

  it('reports every answer and shows a summary when the round ends', () => {
    renderRound(cards.slice(0, 1))

    fireEvent.click(screen.getByRole('button', { name: cards[0].pinyin }))
    expect(onResult).toHaveBeenCalledWith(cards[0].id, true)

    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    expect(screen.getByRole('heading', { name: 'Resumen' })).toBeInTheDocument()
    expect(screen.getByText('Aciertos: 1 · Errores: 0')).toBeInTheDocument()
  })

  it('closes back to the errors view from the summary', () => {
    renderRound(cards.slice(0, 1))
    fireEvent.click(screen.getByRole('button', { name: cards[0].pinyin }))
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    fireEvent.click(screen.getByRole('button', { name: 'Volver a Errores' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
