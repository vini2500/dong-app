import { describe, expect, it } from 'vitest'
import roadmap from '../roadmap.json'

const LESSONS = import.meta.glob('./*.json', { eager: true, import: 'default' })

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
// Signos que no forman parte de los bloques: cierre de frase y comas (ASCII y de ancho completo).
const PUNCTUATION_PATTERN = /[?？.。!！,，]/g
// Los espacios y los signos no son caracteres: "Seven 嗎" y "Seven嗎" son la misma frase.
const comparable = (text) => text.replace(PUNCTUATION_PATTERN, '').replace(/\s+/g, '')

describe('lesson files and roadmap.json', () => {
  it('lists every lesson JSON in the folder in roadmap.json', () => {
    const listedFiles = roadmap.missions.map((mission) => `./${mission.file}`).sort()

    expect(Object.keys(LESSONS).sort()).toEqual(listedFiles)
  })
})

describe.each(roadmap.missions)('mission $id', (mission) => {
  const lesson = LESSONS[`./${mission.file}`]

  it('has a lesson file that matches its roadmap entry', () => {
    expect(lesson).toBeDefined()
    expect(lesson.mission_id).toBe(mission.id)
    expect(lesson.title_es).toBe(mission.title_es)
  })

  it('has at least one card', () => {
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
      expect(comparable(joined)).toBe(comparable(card.pinyin))
    }
  })

  it('builds the full traditional sentence by joining the block characters in order', () => {
    for (const card of lesson.cards) {
      const joined = card.blocks.map((block) => block.traditional).join('')
      expect(comparable(joined)).toBe(comparable(card.traditional))
    }
  })

  it('points each cloze target at an existing block', () => {
    for (const card of lesson.cards) {
      const { block_index: blockIndex } = card.context_note.cloze_target
      expect(blockIndex).toBeGreaterThanOrEqual(0)
      expect(blockIndex).toBeLessThan(card.blocks.length)
    }
  })
})
