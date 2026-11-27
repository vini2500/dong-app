import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import vocab from '../data/vocab.json'
import { VOCAB_MASTERED_STORAGE_KEY } from '../core/vocabProgress.js'
import VocabView from './VocabView.jsx'

const speak = vi.hoisted(() => vi.fn())

vi.mock('../core/audioEngine.js', () => ({
  speak,
  stopSpeech: vi.fn(),
}))

const TOTAL_ITEMS = vocab.items.length

function getCard() {
  return screen.getByRole('button', { name: 'Voltear tarjeta' })
}

describe('VocabView flashcards', () => {
  beforeEach(() => {
    speak.mockClear()
  })

  it('renders the first word with pinyin, characters and the progress counter', () => {
    render(<VocabView />)

    expect(screen.getByText(`0 / ${TOTAL_ITEMS} aprendidas`)).toBeInTheDocument()
    expect(screen.getByText('měi tiān')).toBeInTheDocument()
    expect(screen.getByText('每天')).toBeInTheDocument()
    expect(screen.queryByText('todos los días')).not.toBeInTheDocument()
  })

  it('reveals Spanish and English when the card is tapped', () => {
    render(<VocabView />)

    fireEvent.click(getCard())

    expect(screen.getByText('todos los días')).toBeInTheDocument()
    expect(screen.getByText('every day')).toBeInTheDocument()
    expect(screen.queryByText('měi tiān')).not.toBeInTheDocument()
  })

  it('plays audio through the shared speaker helper without flipping the card', () => {
    render(<VocabView />)

    fireEvent.click(screen.getByRole('button', { name: 'Audio' }))

    expect(speak).toHaveBeenCalledWith('每天')
    expect(screen.getByText('měi tiān')).toBeInTheDocument()
    expect(screen.queryByText('todos los días')).not.toBeInTheDocument()
  })

  it('marks a word as learned, saves it and advances to the next card', () => {
    render(<VocabView />)

    fireEvent.click(screen.getByRole('button', { name: '¡Ya me la sé!' }))

    expect(screen.getByText(`1 / ${TOTAL_ITEMS} aprendidas`)).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(VOCAB_MASTERED_STORAGE_KEY))).toEqual(['v_u0_01'])
    expect(screen.getByText('cháng cháng')).toBeInTheDocument()
  })

  it('shows Spanish first and characters after flipping in ES/EN → Mandarín', () => {
    render(<VocabView />)

    fireEvent.click(screen.getByRole('button', { name: 'ES/EN → Mandarín' }))

    expect(screen.getByText('todos los días')).toBeInTheDocument()
    expect(screen.queryByText('每天')).not.toBeInTheDocument()

    fireEvent.click(getCard())

    expect(screen.getByText('每天')).toBeInTheDocument()
    expect(screen.getByText('měi tiān')).toBeInTheDocument()
  })
})

describe('VocabView glossary', () => {
  it('filters the list with the search box', () => {
    render(<VocabView />)

    fireEvent.click(screen.getByRole('button', { name: 'Lista' }))
    fireEvent.change(screen.getByLabelText('Buscar'), { target: { value: 'gustar' } })

    expect(screen.getByText('喜歡')).toBeInTheDocument()
    expect(screen.queryByText('每天')).not.toBeInTheDocument()
  })

  it('marks and unmarks a word as learned from its checkbox', () => {
    render(<VocabView />)

    fireEvent.click(screen.getByRole('button', { name: 'Lista' }))
    const checkbox = screen.getByRole('checkbox', { name: 'Marcar 每天 como aprendida' })
    fireEvent.click(checkbox)

    expect(checkbox).toBeChecked()
    expect(screen.getByText(`1 / ${TOTAL_ITEMS} aprendidas`)).toBeInTheDocument()

    fireEvent.click(checkbox)

    expect(checkbox).not.toBeChecked()
    expect(screen.getByText(`0 / ${TOTAL_ITEMS} aprendidas`)).toBeInTheDocument()
  })
})
