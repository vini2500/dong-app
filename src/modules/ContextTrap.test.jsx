import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import lesson from '../data/lessons/m0_cimientos.json'
import { DEFAULT_LAYERS } from '../config/appConfig.js'
import ContextTrap from './ContextTrap.jsx'

const card = lesson.cards[0]
const [firstDistractor] = card.distractors

describe('ContextTrap', () => {
  function renderGame(onResult = vi.fn()) {
    render(<ContextTrap cards={lesson.cards} visibleLayers={DEFAULT_LAYERS} onResult={onResult} />)
    return onResult
  }

  it('shows the Spanish intention and the correct Pinyin plus its three distractors as options', () => {
    renderGame()

    expect(screen.getByText(card.spanish)).toBeInTheDocument()
    for (const pinyin of [card.pinyin, ...card.distractors.map((item) => item.pinyin)]) {
      expect(screen.getByRole('button', { name: pinyin })).toBeInTheDocument()
    }
  })

  it('reports success when the correct Pinyin is chosen', () => {
    const onResult = renderGame()

    fireEvent.click(screen.getByRole('button', { name: card.pinyin }))

    expect(onResult).toHaveBeenCalledWith(card.id, true)
    expect(screen.getByText('¡Correcto!')).toBeInTheDocument()
  })

  it('reports an error and explains why when a distractor is chosen', () => {
    const onResult = renderGame()

    fireEvent.click(screen.getByRole('button', { name: firstDistractor.pinyin }))

    expect(onResult).toHaveBeenCalledWith(card.id, false)
    expect(screen.getByText(firstDistractor.reason_es)).toBeInTheDocument()
  })
})
