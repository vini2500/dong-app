import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  SRS_STORAGE_KEY,
  getCardStats,
  getPersonalEnemies,
  getProgressSummary,
  getQuick5MinQueue,
  markCardReviewed,
  recordCardResult,
} from './srsEngine.js'

const card = (id) => ({ id })

describe('recordCardResult and getCardStats', () => {
  it('counts attempts, hits and misses per card', () => {
    recordCardResult('a', true)
    recordCardResult('a', false)

    expect(getCardStats('a')).toMatchObject({
      attempts: 2,
      correct: 1,
      wrong: 1,
      lastResult: 'wrong',
    })
  })

  it('saves the progress in localStorage under its own key', () => {
    recordCardResult('a', true)

    expect(JSON.parse(localStorage.getItem(SRS_STORAGE_KEY)).a.attempts).toBe(1)
  })

  it('starts from empty progress when the saved data is corrupt', () => {
    localStorage.setItem(SRS_STORAGE_KEY, '{roto')

    recordCardResult('a', true)

    expect(getCardStats('a').attempts).toBe(1)
  })

  it('keeps working without throwing when localStorage is blocked', () => {
    const blocked = () => {
      throw new Error('blocked')
    }
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)

    expect(() => recordCardResult('a', false)).not.toThrow()
    expect(getCardStats('a').attempts).toBe(0)

    vi.restoreAllMocks()
  })
})

describe('getPersonalEnemies', () => {
  afterEach(() => {
    localStorage.clear()
  })

  it('lists cards that were failed and whose last answer was not correct', () => {
    recordCardResult('a', false)

    expect(getPersonalEnemies([card('a')]).map((enemy) => enemy.card.id)).toEqual(['a'])
  })

  it('removes a card from the enemies once it is answered correctly afterwards', () => {
    recordCardResult('a', false)
    recordCardResult('a', true)

    expect(getPersonalEnemies([card('a')])).toHaveLength(0)
  })

  it('sorts enemies from the lowest accuracy to the highest', () => {
    recordCardResult('a', true)
    recordCardResult('a', false)
    recordCardResult('b', false)
    recordCardResult('b', false)

    expect(getPersonalEnemies([card('a'), card('b')]).map((enemy) => enemy.card.id)).toEqual([
      'b',
      'a',
    ])
  })

  it('ignores cards that were never failed', () => {
    recordCardResult('a', true)

    expect(getPersonalEnemies([card('a'), card('c')])).toHaveLength(0)
  })

  it('drops a card from the enemies when it is marked as reviewed', () => {
    recordCardResult('a', false)

    markCardReviewed('a')

    expect(getPersonalEnemies([card('a')])).toHaveLength(0)
    expect(getCardStats('a').lastResult).toBe('correct')
  })
})

describe('getQuick5MinQueue', () => {
  afterEach(() => {
    localStorage.clear()
  })

  it('starts with failed cards and then cards never practiced', () => {
    const all = ['a', 'b', 'c', 'd', 'e', 'f'].map(card)
    recordCardResult('c', false)

    const queue = getQuick5MinQueue(all, 5).map((item) => item.id)

    expect(queue).toEqual(['c', 'a', 'b', 'd', 'e'])
  })

  it('fills the rest of the queue with the least recently reviewed cards', () => {
    const all = ['a', 'b', 'c'].map(card)
    recordCardResult('b', true, '2026-01-02T00:00:00.000Z')
    recordCardResult('a', true, '2026-01-01T00:00:00.000Z')
    recordCardResult('c', true, '2026-01-03T00:00:00.000Z')

    expect(getQuick5MinQueue(all, 2).map((item) => item.id)).toEqual(['a', 'b'])
  })

  it('never returns more cards than exist', () => {
    expect(getQuick5MinQueue([card('a'), card('b')], 5)).toHaveLength(2)
  })
})

describe('getProgressSummary', () => {
  afterEach(() => {
    localStorage.clear()
  })

  it('counts practiced, mastered and pending cards', () => {
    recordCardResult('a', true)
    recordCardResult('a', true)
    recordCardResult('a', true)
    recordCardResult('b', false)

    expect(getProgressSummary(['a', 'b', 'c', 'd'].map(card))).toEqual({
      total: 4,
      practiced: 2,
      mastered: 1,
      pending: 3,
    })
  })
})
