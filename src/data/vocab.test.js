import { describe, expect, it } from 'vitest'
import vocab from './vocab.json'

const REQUIRED_UNIT_FIELDS = ['id', 'badge_es', 'title_es', 'title_en']
const REQUIRED_ITEM_FIELDS = ['id', 'unit', 'traditional', 'pinyin', 'spanish', 'english']

const unitIds = vocab.units.map((unit) => unit.id)

describe('vocab.json units', () => {
  it('has unique unit ids', () => {
    expect(new Set(unitIds).size).toBe(unitIds.length)
  })

  it('numbers units consecutively from 0', () => {
    const orders = vocab.units.map((unit) => unit.order).sort((a, b) => a - b)

    expect(orders).toEqual(vocab.units.map((_, index) => index))
  })

  it.each(vocab.units.map((unit) => [unit.id, unit]))('fills every field of unit %s', (_id, unit) => {
    for (const field of REQUIRED_UNIT_FIELDS) {
      expect(unit[field], `unit ${unit.id} is missing ${field}`).toBeTruthy()
    }
  })

  it('gives every unit at least one item', () => {
    for (const unitId of unitIds) {
      expect(vocab.items.some((item) => item.unit === unitId), unitId).toBe(true)
    }
  })
})

describe('vocab.json items', () => {
  it('has unique item ids', () => {
    const ids = vocab.items.map((item) => item.id)

    expect(new Set(ids).size).toBe(ids.length)
  })

  it('points every item to an existing unit', () => {
    for (const item of vocab.items) {
      expect(unitIds, `item ${item.id}`).toContain(item.unit)
    }
  })

  it('gives every item non-empty text in all required fields', () => {
    for (const item of vocab.items) {
      for (const field of REQUIRED_ITEM_FIELDS) {
        expect(typeof item[field], `item ${item.id} field ${field}`).toBe('string')
        expect(item[field].trim(), `item ${item.id} is missing ${field}`).not.toBe('')
      }
    }
  })
})
