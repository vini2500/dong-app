import { describe, expect, it } from 'vitest'
import lesson from './m0_cimientos.json'

const REQUIRED_CARD_FIELDS = [
  'id',
  'pinyin',
  'traditional',
  'audio_text',
  'spanish',
  'english',
  'blocks',
  'context_note',
  'taiwan_local',
  'qa_pair',
  'distractors',
]
const PUNCTUATION_PATTERN = /[?？.。!！]/g

describe('m0_cimientos lesson data', () => {
  it('declares a mission id and at least one card', () => {
    expect(lesson.mission_id).toBe('m0_cimientos')
    expect(lesson.cards.length).toBeGreaterThan(0)
  })

  it('gives every card all the fields the UI relies on', () => {
    for (const card of lesson.cards) {
      for (const field of REQUIRED_CARD_FIELDS) {
        expect(card, `card ${card.id} is missing ${field}`).toHaveProperty(field)
      }
    }
  })

  it('builds the full pinyin sentence by joining the block pinyin in order', () => {
    for (const card of lesson.cards) {
      const joined = card.blocks.map((block) => block.pinyin).join(' ')
      expect(joined).toBe(card.pinyin.replace(PUNCTUATION_PATTERN, ''))
    }
  })

  it('builds the full traditional sentence by joining the block characters in order', () => {
    for (const card of lesson.cards) {
      const joined = card.blocks.map((block) => block.traditional).join('')
      expect(joined).toBe(card.traditional.replace(PUNCTUATION_PATTERN, ''))
    }
  })

  it('points the cloze target at an existing block', () => {
    for (const card of lesson.cards) {
      const { block_index: blockIndex } = card.context_note.cloze_target
      expect(blockIndex).toBeGreaterThanOrEqual(0)
      expect(blockIndex).toBeLessThan(card.blocks.length)
    }
  })
})
