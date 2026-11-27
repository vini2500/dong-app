import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_LAYERS } from '../config/appConfig.js'
import HomeMissions from './HomeMissions.jsx'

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

const MISSION = { id: 'mock', order: 0, badge_es: 'Prueba', title_es: 'Misión de prueba' }
const LESSON = {
  mission_id: 'mock',
  title_es: 'Misión de prueba',
  cards: [makeCard(1), makeCard(2), makeCard(3)],
}

function renderHome() {
  return render(
    <HomeMissions
      missions={[MISSION]}
      mission={MISSION}
      lesson={LESSON}
      layers={DEFAULT_LAYERS}
      onToggleLayer={vi.fn()}
      onSelectMission={vi.fn()}
    />,
  )
}

describe('HomeMissions navigation between cards', () => {
  it('starts on the first card with Anterior disabled', () => {
    renderHome()

    expect(screen.getByText('1 / 3')).toBeInTheDocument()
    expect(screen.getByText('Frase uno')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()
  })

  it('moves forward and shows only the next card', () => {
    renderHome()

    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    expect(screen.getByText('2 / 3')).toBeInTheDocument()
    expect(screen.getByText('Frase dos')).toBeInTheDocument()
    expect(screen.queryByText('Frase uno')).not.toBeInTheDocument()
  })

  it('moves back to the previous card', () => {
    renderHome()

    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    fireEvent.click(screen.getByRole('button', { name: 'Anterior' }))

    expect(screen.getByText('Frase uno')).toBeInTheDocument()
  })

  it('disables Siguiente on the last card', () => {
    renderHome()

    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    expect(screen.getByText('3 / 3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled()
  })
})
