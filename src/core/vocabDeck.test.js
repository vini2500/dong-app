import { describe, expect, it } from 'vitest'
import vocab from '../data/vocab.json'
import {
  ALL_UNITS_ID,
  buildFlashcardDeck,
  countMastered,
  getVocabItems,
  getVocabUnits,
  searchVocab,
  unitShortLabel,
} from './vocabDeck.js'

const UNIT_0_ID = 'u0_fundamentos'

describe('getVocabItems', () => {
  it('returns every item for the all-units option', () => {
    expect(getVocabItems(ALL_UNITS_ID)).toHaveLength(vocab.items.length)
  })

  it('returns only the items of the requested unit', () => {
    const items = getVocabItems(UNIT_0_ID)

    expect(items).toHaveLength(12)
    expect(items.every((item) => item.unit === UNIT_0_ID)).toBe(true)
  })
})

describe('getVocabUnits and unitShortLabel', () => {
  it('sorts units by their order field', () => {
    const orders = getVocabUnits().map((unit) => unit.order)

    expect(orders).toEqual([0, 1, 2, 3, 4, 5, 6])
  })

  it('builds a short label without the "Unidad N:" prefix', () => {
    expect(unitShortLabel(getVocabUnits()[1])).toBe('U1 · Comida y Restaurantes')
  })
})

describe('countMastered', () => {
  it('counts only the mastered items that belong to the given list', () => {
    const items = getVocabItems(UNIT_0_ID)

    expect(countMastered(items, ['v_u0_01', 'v_u0_02', 'v_u1_01'])).toBe(2)
  })
})

describe('buildFlashcardDeck', () => {
  const items = getVocabItems(UNIT_0_ID)

  it('keeps the original order when no filter or shuffle is applied', () => {
    const deck = buildFlashcardDeck({ items, onlyReview: false, masteredIds: [] })

    expect(deck.map((item) => item.id)).toEqual(items.map((item) => item.id))
  })

  it('hides mastered items when only-review is on', () => {
    const deck = buildFlashcardDeck({
      items,
      onlyReview: true,
      masteredIds: ['v_u0_01', 'v_u0_02'],
    })

    expect(deck).toHaveLength(10)
    expect(deck.some((item) => item.id === 'v_u0_01')).toBe(false)
  })

  it('follows the shuffled order when one is provided', () => {
    const orderIds = items.map((item) => item.id).reverse()

    const deck = buildFlashcardDeck({ items, onlyReview: false, masteredIds: [], orderIds })

    expect(deck[0].id).toBe(orderIds[0])
    expect(deck.map((item) => item.id)).toEqual(orderIds)
  })
})

describe('searchVocab', () => {
  const items = getVocabItems(ALL_UNITS_ID)

  it('returns everything for an empty query', () => {
    expect(searchVocab(items, '   ')).toHaveLength(items.length)
  })

  it('matches Spanish, English, pinyin and characters', () => {
    expect(searchVocab(items, 'gustar').map((item) => item.traditional)).toEqual(['喜歡'])
    expect(searchVocab(items, 'every day').map((item) => item.traditional)).toEqual(['每天'])
    expect(searchVocab(items, 'cháng cháng').map((item) => item.traditional)).toEqual(['常常'])
    expect(searchVocab(items, '喜歡').map((item) => item.traditional)).toEqual(['喜歡'])
  })

  it('ignores tone marks and accents when matching', () => {
    expect(searchVocab(items, 'xi huan').map((item) => item.traditional)).toEqual(['喜歡'])
    expect(searchVocab(items, 'pronostico').map((item) => item.traditional)).toEqual(['看氣象預報'])
  })
})
