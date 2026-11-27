import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import HomeMissions from './HomeMissions.jsx'

vi.mock('../data/lessons/m0_cimientos.json', () => {
  const makeCard = (number) => ({
    id: `card_${number}`,
    pinyin: `pinyin ${number}`,
    traditional: `字${number}`,
    audio_text: `字${number}`,
    spanish: `Frase ${['uno', 'dos', 'tres'][number - 1]}`,
    english: `Phrase ${number}`,
    blocks: [],
    context_note: {},
    taiwan_local: {},
    qa_pair: {},
  })
  return {
    default: {
      title_es: 'Misión de prueba',
      cards: [makeCard(1), makeCard(2), makeCard(3)],
    },
  }
})

describe('HomeMissions navigation between cards', () => {
  beforeEach(() => {
    vi.stubGlobal('speechSynthesis', { speak: vi.fn(), cancel: vi.fn() })
    vi.stubGlobal('SpeechSynthesisUtterance', class {})
  })

  it('starts on the first card with Anterior disabled', () => {
    render(<HomeMissions />)

    expect(screen.getByText('1 / 3')).toBeInTheDocument()
    expect(screen.getByText('Frase uno')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()
  })

  it('moves forward and shows only the next card', () => {
    render(<HomeMissions />)

    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    expect(screen.getByText('2 / 3')).toBeInTheDocument()
    expect(screen.getByText('Frase dos')).toBeInTheDocument()
    expect(screen.queryByText('Frase uno')).not.toBeInTheDocument()
  })

  it('moves back to the previous card', () => {
    render(<HomeMissions />)

    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    fireEvent.click(screen.getByRole('button', { name: 'Anterior' }))

    expect(screen.getByText('Frase uno')).toBeInTheDocument()
  })

  it('disables Siguiente on the last card', () => {
    render(<HomeMissions />)

    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    expect(screen.getByText('3 / 3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled()
  })
})
