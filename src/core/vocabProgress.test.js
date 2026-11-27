import { describe, expect, it } from 'vitest'
import {
  VOCAB_MASTERED_STORAGE_KEY,
  readMasteredIds,
  updateMasteredIds,
  writeMasteredIds,
} from './vocabProgress.js'

describe('readMasteredIds', () => {
  it('returns an empty list when nothing is stored', () => {
    expect(readMasteredIds()).toEqual([])
  })

  it('returns an empty list when the stored value is corrupt', () => {
    localStorage.setItem(VOCAB_MASTERED_STORAGE_KEY, '{not json')

    expect(readMasteredIds()).toEqual([])
  })

  it('returns an empty list when the stored value is not an array', () => {
    localStorage.setItem(VOCAB_MASTERED_STORAGE_KEY, JSON.stringify({ v_u0_01: true }))

    expect(readMasteredIds()).toEqual([])
  })

  it('drops non-string entries and duplicates', () => {
    localStorage.setItem(
      VOCAB_MASTERED_STORAGE_KEY,
      JSON.stringify(['v_u0_01', 42, 'v_u0_01', null, '']),
    )

    expect(readMasteredIds()).toEqual(['v_u0_01'])
  })
})

describe('writeMasteredIds', () => {
  it('stores the ids under the vocab key, separate from mission progress', () => {
    writeMasteredIds(['v_u0_01', 'v_u1_02'])

    expect(VOCAB_MASTERED_STORAGE_KEY).toBe('dong_vocab_mastered_v1')
    expect(JSON.parse(localStorage.getItem(VOCAB_MASTERED_STORAGE_KEY))).toEqual([
      'v_u0_01',
      'v_u1_02',
    ])
    expect(readMasteredIds()).toEqual(['v_u0_01', 'v_u1_02'])
  })
})

describe('updateMasteredIds', () => {
  it('adds an id without mutating the original list', () => {
    const original = ['v_u0_01']

    const next = updateMasteredIds(original, 'v_u0_02', true)

    expect(next).toEqual(['v_u0_01', 'v_u0_02'])
    expect(original).toEqual(['v_u0_01'])
  })

  it('removes an id without mutating the original list', () => {
    const original = ['v_u0_01', 'v_u0_02']

    const next = updateMasteredIds(original, 'v_u0_01', false)

    expect(next).toEqual(['v_u0_02'])
    expect(original).toEqual(['v_u0_01', 'v_u0_02'])
  })

  it('does not duplicate an id that is marked twice', () => {
    expect(updateMasteredIds(['v_u0_01'], 'v_u0_01', true)).toEqual(['v_u0_01'])
  })
})
