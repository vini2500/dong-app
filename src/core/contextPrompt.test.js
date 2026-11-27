import { describe, expect, it } from 'vitest'
import lesson from '../data/lessons/m0_cimientos.json'
import { buildDoubtPrompt } from './contextPrompt.js'

const card = lesson.cards[0]

describe('buildDoubtPrompt', () => {
  it('includes the phrase in pinyin and in traditional characters', () => {
    const prompt = buildDoubtPrompt(card)

    expect(prompt).toContain(card.pinyin)
    expect(prompt).toContain(card.traditional)
  })

  it('includes the Spanish and English meanings', () => {
    const prompt = buildDoubtPrompt(card)

    expect(prompt).toContain(card.spanish)
    expect(prompt).toContain(card.english)
  })

  it('includes the scene and the Taiwan street version for context', () => {
    const prompt = buildDoubtPrompt(card)

    expect(prompt).toContain(card.context_note.scene)
    expect(prompt).toContain(card.taiwan_local.street_version_pinyin)
  })

  it('asks for an answer in Spanish and ends so the learner can type a doubt', () => {
    const prompt = buildDoubtPrompt(card)

    expect(prompt).toContain('español')
    expect(prompt.trimEnd()).toMatch(/Mi duda es:$/)
  })

  it('fails fast when the card has no pinyin', () => {
    expect(() => buildDoubtPrompt({})).toThrow(TypeError)
  })
})
