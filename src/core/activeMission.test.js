import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  ACTIVE_MISSION_STORAGE_KEY,
  readActiveMissionId,
  writeActiveMissionId,
} from './activeMission.js'

const MISSIONS = [{ id: 'primera' }, { id: 'segunda' }]

describe('active mission storage', () => {
  afterEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('starts on the first mission when nothing is stored', () => {
    expect(readActiveMissionId(MISSIONS)).toBe('primera')
  })

  it('restores the stored mission when it still exists', () => {
    localStorage.setItem(ACTIVE_MISSION_STORAGE_KEY, 'segunda')

    expect(readActiveMissionId(MISSIONS)).toBe('segunda')
  })

  it('ignores a stored mission id that no longer exists in the roadmap', () => {
    localStorage.setItem(ACTIVE_MISSION_STORAGE_KEY, 'borrada')

    expect(readActiveMissionId(MISSIONS)).toBe('primera')
  })

  it('saves the chosen mission so it survives a reload', () => {
    writeActiveMissionId('segunda')

    expect(localStorage.getItem(ACTIVE_MISSION_STORAGE_KEY)).toBe('segunda')
  })

  it('keeps working for the session when localStorage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })

    expect(readActiveMissionId(MISSIONS)).toBe('primera')
    expect(() => writeActiveMissionId('segunda')).not.toThrow()
  })
})
