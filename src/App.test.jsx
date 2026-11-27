import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App.jsx'

describe('App shell', () => {
  it('opens on the missions view with the M0 title', () => {
    render(<App />)

    expect(screen.getByText('Misión 0: El Motor del Tiempo y los Bloques')).toBeInTheDocument()
  })

  it('switches to a placeholder view from the bottom navigation', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Juegos' }))

    expect(screen.getByRole('heading', { name: 'Juegos' })).toBeInTheDocument()
    expect(screen.getByText(/llega en la siguiente fase/i)).toBeInTheDocument()
  })
})
