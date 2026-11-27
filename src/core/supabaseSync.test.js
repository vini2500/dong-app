import { createClient } from '@supabase/supabase-js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ACTIVE_MISSION_STORAGE_KEY } from './activeMission.js'
import { SRS_STORAGE_KEY, getCardStats, recordCardResult } from './srsEngine.js'
import {
  SUPABASE_TABLE,
  createSupabaseClient,
  describeError,
  getSupabaseConfig,
  parseRemotePayload,
  syncProgress,
} from './supabaseSync.js'

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({ isFakeClient: true })),
}))

const USER_ID = 'user-1'
const OLD = '2026-01-01T00:00:00.000Z'
const NEW = '2026-01-03T00:00:00.000Z'

function remoteEntry(lastReviewedAt, lastResult = 'wrong') {
  const isCorrect = lastResult === 'correct'
  return {
    attempts: 1,
    correct: isCorrect ? 1 : 0,
    wrong: isCorrect ? 0 : 1,
    lastResult,
    lastReviewedAt,
  }
}

function fakeSupabase({ remotePayload = null, readError = null, writeError = null } = {}) {
  const upsert = vi.fn(async () => ({ error: writeError }))
  const maybeSingle = vi.fn(async () => ({
    data: remotePayload === null ? null : { payload: remotePayload },
    error: readError,
  }))
  const eq = vi.fn(() => ({ maybeSingle }))
  const select = vi.fn(() => ({ eq }))
  const from = vi.fn(() => ({ select, upsert }))
  return { client: { from }, from, upsert }
}

describe('getSupabaseConfig', () => {
  it('returns null when a variable is missing or empty', () => {
    expect(getSupabaseConfig({ VITE_SUPABASE_URL: '', VITE_SUPABASE_ANON_KEY: 'k' })).toBeNull()
    expect(getSupabaseConfig({ VITE_SUPABASE_URL: 'https://x.supabase.co' })).toBeNull()
  })

  it('returns the URL and key when both are set', () => {
    expect(
      getSupabaseConfig({ VITE_SUPABASE_URL: 'https://x.supabase.co', VITE_SUPABASE_ANON_KEY: 'k' }),
    ).toEqual({ url: 'https://x.supabase.co', anonKey: 'k' })
  })
})

describe('createSupabaseClient', () => {
  beforeEach(() => {
    vi.mocked(createClient).mockClear()
  })

  it('returns null without creating a client when there is no configuration', () => {
    expect(createSupabaseClient(null)).toBeNull()
    expect(createClient).not.toHaveBeenCalled()
  })

  it('creates the client with the URL and the publishable key', () => {
    createSupabaseClient({ url: 'https://x.supabase.co', anonKey: 'k' })

    expect(createClient).toHaveBeenCalledWith('https://x.supabase.co', 'k', expect.any(Object))
  })
})

describe('parseRemotePayload', () => {
  it('ignores a cloud payload that is not an object', () => {
    expect(parseRemotePayload('basura')).toEqual({ srs: {}, activeMissionId: null })
  })

  it('keeps only well-formed progress entries', () => {
    const payload = {
      srs: { good: remoteEntry(OLD), bad: { attempts: 'muchos' } },
      activeMissionId: 'm1_comida',
    }

    expect(parseRemotePayload(payload)).toEqual({
      srs: { good: remoteEntry(OLD) },
      activeMissionId: 'm1_comida',
    })
  })
})

describe('syncProgress', () => {
  it('merges local and cloud progress and saves the result in both places', async () => {
    recordCardResult('local-card', true, OLD)
    const { client, upsert } = fakeSupabase({
      remotePayload: { srs: { 'remote-card': remoteEntry(NEW) } },
    })

    await syncProgress(client, USER_ID)

    expect(getCardStats('remote-card').wrong).toBe(1)
    expect(getCardStats('local-card').correct).toBe(1)
    expect(upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: USER_ID,
        payload: expect.objectContaining({
          srs: expect.objectContaining({
            'local-card': expect.any(Object),
            'remote-card': expect.any(Object),
          }),
        }),
      }),
      { onConflict: 'user_id' },
    )
  })

  it('keeps the newest entry when the same card changed on two devices', async () => {
    recordCardResult('shared', true, OLD)
    const { client } = fakeSupabase({
      remotePayload: { srs: { shared: remoteEntry(NEW, 'wrong') } },
    })

    await syncProgress(client, USER_ID)

    expect(getCardStats('shared').lastResult).toBe('wrong')
  })

  it('takes the cloud mission when this device has none yet', async () => {
    const { client } = fakeSupabase({ remotePayload: { srs: {}, activeMissionId: 'm1_comida' } })

    await syncProgress(client, USER_ID)

    expect(localStorage.getItem(ACTIVE_MISSION_STORAGE_KEY)).toBe('m1_comida')
  })

  it('keeps the mission chosen on this device', async () => {
    localStorage.setItem(ACTIVE_MISSION_STORAGE_KEY, 'm0_cimientos')
    const { client } = fakeSupabase({ remotePayload: { srs: {}, activeMissionId: 'm1_comida' } })

    await syncProgress(client, USER_ID)

    expect(localStorage.getItem(ACTIVE_MISSION_STORAGE_KEY)).toBe('m0_cimientos')
  })

  it('reads and writes only the progress table', async () => {
    const { client, from } = fakeSupabase()

    await syncProgress(client, USER_ID)

    expect(from).toHaveBeenCalledWith(SUPABASE_TABLE)
    expect(SUPABASE_TABLE).toBe('dong_progress')
  })

  it('rejects when the cloud read fails, so the app can show the error', async () => {
    const { client } = fakeSupabase({ readError: new Error('sin red') })

    await expect(syncProgress(client, USER_ID)).rejects.toThrow('sin red')
    expect(localStorage.getItem(SRS_STORAGE_KEY)).toBeNull()
  })
})

describe('describeError', () => {
  it('uses the message of an Error', () => {
    expect(describeError(new Error('sin red'))).toBe('sin red')
  })

  it('falls back to a generic message for unknown errors', () => {
    expect(describeError('algo raro')).toBe('Error desconocido de sincronización')
  })
})
