import { describe, expect, it } from 'vitest'
import { findMission, getLesson, getMissions } from './missionCatalog.js'

describe('getMissions', () => {
  it('returns the roadmap missions sorted by their order', () => {
    expect(getMissions().map((mission) => mission.id)).toEqual([
      'm0_cimientos',
      'm1_comida',
      'm2_transporte',
      'm3_7eleven',
    ])
  })
})

describe('getLesson', () => {
  it('loads the lesson file that belongs to a mission', () => {
    const lesson = getLesson(getMissions()[1])

    expect(lesson.mission_id).toBe('m1_comida')
    expect(lesson.cards).toHaveLength(8)
  })

  it('fails with a clear error when the lesson file is not in the lessons folder', () => {
    expect(() => getLesson({ id: 'fantasma', file: 'no_existe.json' })).toThrow(/no_existe\.json/)
  })
})

describe('findMission', () => {
  it('returns the mission with the given id', () => {
    expect(findMission(getMissions(), 'm1_comida').order).toBe(1)
  })

  it('returns undefined when no mission has the given id', () => {
    expect(findMission(getMissions(), 'm9_nope')).toBeUndefined()
  })
})
