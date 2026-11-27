import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useCloudSync } from './useCloudSync.js'
import { syncProgress } from './supabaseSync.js'

vi.mock('./supabaseSync.js', async (importOriginal) => ({
  ...(await importOriginal()),
  syncProgress: vi.fn(async () => ({ syncedAt: '2026-01-05T10:00:00.000Z' })),
}))

function fakeAuthClient({ userId = null } = {}) {
  return {
    auth: {
      getSession: vi.fn(async () => ({
        data: { session: userId ? { user: { id: userId } } : null },
      })),
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
      signInWithOtp: vi.fn(async () => ({ error: null })),
      signOut: vi.fn(async () => ({ error: null })),
    },
  }
}

describe('useCloudSync', () => {
  beforeEach(() => {
    vi.mocked(syncProgress).mockClear()
  })

  it('reports the cloud as disabled when there is no client', () => {
    const { result } = renderHook(() => useCloudSync(null))

    expect(result.current.status.kind).toBe('disabled')
    expect(result.current.isSignedIn).toBe(false)
  })

  it('stays signed out and does not sync without a session', async () => {
    const client = fakeAuthClient()
    const { result } = renderHook(() => useCloudSync(client))

    await waitFor(() => expect(client.auth.getSession).toHaveBeenCalled())

    expect(result.current.status.kind).toBe('signed-out')
    expect(syncProgress).not.toHaveBeenCalled()
  })

  it('syncs automatically on load when a session exists', async () => {
    const client = fakeAuthClient({ userId: 'user-1' })
    const { result } = renderHook(() => useCloudSync(client))

    await waitFor(() => expect(result.current.status.kind).toBe('synced'))

    expect(syncProgress).toHaveBeenCalledWith(client, 'user-1')
    expect(result.current.status.syncedAt).toBe('2026-01-05T10:00:00.000Z')
  })

  it('sends a magic link to the given email', async () => {
    const client = fakeAuthClient()
    const { result } = renderHook(() => useCloudSync(client))

    await act(async () => {
      await result.current.sendMagicLink('alumno@example.com')
    })

    expect(client.auth.signInWithOtp).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'alumno@example.com' }),
    )
    expect(result.current.status.kind).toBe('link-sent')
  })

  it('shows the error when the sync fails', async () => {
    vi.mocked(syncProgress).mockRejectedValueOnce(new Error('sin red'))
    const client = fakeAuthClient({ userId: 'user-1' })
    const { result } = renderHook(() => useCloudSync(client))

    await waitFor(() => expect(result.current.status.kind).toBe('error'))

    expect(result.current.status.message).toBe('sin red')
  })
})
