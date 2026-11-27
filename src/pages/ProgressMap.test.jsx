import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import lesson from '../data/lessons/m0_cimientos.json'
import ProgressMap from './ProgressMap.jsx'

function cloudStub(overrides = {}) {
  return {
    status: { kind: 'disabled', message: '', syncedAt: null },
    isSignedIn: false,
    sendMagicLink: vi.fn(),
    signOut: vi.fn(),
    syncNow: vi.fn(),
    ...overrides,
  }
}

describe('ProgressMap', () => {
  it('shows the progress summary of the whole collection', () => {
    render(<ProgressMap allCards={lesson.cards} cloud={cloudStub()} />)

    expect(screen.getByText('Practicadas: 0 · Dominadas: 0 · Pendientes: 1')).toBeInTheDocument()
  })

  it('explains that progress stays on this device when the cloud is not configured', () => {
    render(<ProgressMap allCards={lesson.cards} cloud={cloudStub()} />)

    expect(screen.getByRole('heading', { name: 'Nube / Respaldo' })).toBeInTheDocument()
    expect(screen.getByText(/solo en este dispositivo/i)).toBeInTheDocument()
  })

  it('sends a magic link to the email typed by the learner', () => {
    const cloud = cloudStub({ status: { kind: 'signed-out', message: '', syncedAt: null } })
    render(<ProgressMap allCards={lesson.cards} cloud={cloud} />)

    fireEvent.change(screen.getByLabelText('Correo'), { target: { value: 'alumno@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enviar enlace mágico' }))

    expect(cloud.sendMagicLink).toHaveBeenCalledWith('alumno@example.com')
  })

  it('offers a manual sync and a sign-out when signed in', () => {
    const cloud = cloudStub({
      status: { kind: 'synced', message: 'Sincronizado', syncedAt: '2026-01-05T10:00:00.000Z' },
      isSignedIn: true,
    })
    render(<ProgressMap allCards={lesson.cards} cloud={cloud} />)

    expect(screen.getByText(/Sincronizado/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Sincronizar ahora' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

    expect(cloud.syncNow).toHaveBeenCalledTimes(1)
    expect(cloud.signOut).toHaveBeenCalledTimes(1)
  })
})
