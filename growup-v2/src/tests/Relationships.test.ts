import { describe, it, expect } from 'vitest'
import { performFriendAction, addFriendFromSchool } from '../application/services/RelationshipService'
import { isNewsUnlocked } from '../domain/news/NewsDefinition'
import { startNewLife } from '../application/services/NewLifeService'
import { generateFamily } from '../application/services/FamilyGeneratorService'

const BASE_LIFE = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', birthYear: 1990 })

const SAMPLE_NPC = generateFamily({
  lifeId: BASE_LIFE.lifeId,
  characterName: 'Carlos',
  characterGender: 'male',
  characterBirthYear: 1990,
  countryId: 'brazil',
}).find(n => n.relation === 'friend')!

describe('RelationshipService', () => {
  it('talk action adds timeline entry', () => {
    const before = BASE_LIFE.timeline.length
    const result = performFriendAction(BASE_LIFE, SAMPLE_NPC, 'talk')
    expect(result.newState.timeline.length).toBe(before + 1)
  })

  it('talk action is positive affinity', () => {
    const result = performFriendAction(BASE_LIFE, SAMPLE_NPC, 'talk')
    expect(result.affinityDelta).toBeGreaterThanOrEqual(0)
  })

  it('ignore action is negative affinity', () => {
    const result = performFriendAction(BASE_LIFE, SAMPLE_NPC, 'ignore')
    expect(result.affinityDelta).toBeLessThan(0)
  })

  it('school friend persists after adding', () => {
    const newState = addFriendFromSchool(BASE_LIFE, SAMPLE_NPC)
    expect(newState.relationships.friends).toContain(SAMPLE_NPC.id)
  })

  it('school friend origin is in timeline metadata', () => {
    const newState = addFriendFromSchool(BASE_LIFE, SAMPLE_NPC)
    const entry = newState.timeline.at(-1)!
    expect(entry.metadata?.['origin']).toBe('school')
  })
})

describe('NewsService', () => {
  it('news locked before age 6', () => {
    expect(isNewsUnlocked(5)).toBe(false)
  })

  it('news unlocked at age 6', () => {
    expect(isNewsUnlocked(6)).toBe(true)
  })

  it('news unlocked at any age above 6', () => {
    expect(isNewsUnlocked(30)).toBe(true)
  })
})
