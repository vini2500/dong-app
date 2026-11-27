import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App.jsx'
import { ACTIVE_MISSION_STORAGE_KEY } from './core/activeMission.js'
import vocab from './data/vocab.json'

const MISSION_0_TITLE = 'Misión 0: El Motor del Tiempo y los Bloques'
const MISSION_1_TITLE = 'Misión 1: Pedir Comida, Café y Cuenta'

describe('App shell', () => {
  it('opens on the first mission with its title', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: MISSION_0_TITLE })).toBeInTheDocument()
  })

  it('opens the games view with the four game pickers', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Juegos' }))

    expect(screen.getByRole('heading', { name: 'Juegos' })).toBeInTheDocument()
    for (const label of [
      'Escucha',
      'Armar frase',
      'Trampa de contexto',
      'Pregunta y respuesta',
      'Contrarreloj',
    ]) {
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument()
    }
  })

  it('switches to mission 1 from the mission selector and remembers the choice', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Misión 1' }))

    expect(screen.getByRole('heading', { name: MISSION_1_TITLE })).toBeInTheDocument()
    expect(localStorage.getItem(ACTIVE_MISSION_STORAGE_KEY)).toBe('m1_comida')
  })

  it('restarts the card counter when the mission changes', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Misión 1' }))
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(screen.getByText('2 / 8')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Misión 0' }))
    fireEvent.click(screen.getByRole('button', { name: 'Misión 1' }))

    expect(screen.getByText('1 / 8')).toBeInTheDocument()
  })

  it('opens the vocab view from the navigation bar', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Vocab' }))

    expect(screen.getByRole('heading', { name: 'Vocab' })).toBeInTheDocument()
    expect(screen.getByText(`0 / ${vocab.items.length} aprendidas`)).toBeInTheDocument()
  })

  it('opens the map view with the cloud backup panel', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Mapa' }))

    expect(screen.getByRole('heading', { name: 'Mapa' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Nube / Respaldo' })).toBeInTheDocument()
  })

  it('opens the mission that was active on the previous visit', () => {
    localStorage.setItem(ACTIVE_MISSION_STORAGE_KEY, 'm1_comida')

    render(<App />)

    expect(screen.getByRole('heading', { name: MISSION_1_TITLE })).toBeInTheDocument()
  })
})
