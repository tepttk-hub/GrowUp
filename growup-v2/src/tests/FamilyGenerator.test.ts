import { describe, it, expect } from 'vitest'
import { generateFamily } from '../application/services/FamilyGeneratorService'

const BASE_INPUT = {
  lifeId: 'test-life-abc-123',
  characterName: 'Carlos',
  characterGender: 'male' as const,
  characterBirthYear: 1990,
  countryId: 'brazil',
}

describe('FamilyGeneratorService', () => {
  it('generates at least 4 NPCs (parents + grandparents)', () => {
    const family = generateFamily(BASE_INPUT)
    expect(family.length).toBeGreaterThanOrEqual(4)
  })

  it('generates parents with correct relations', () => {
    const family = generateFamily(BASE_INPUT)
    const parents = family.filter(n => n.relation === 'parent')
    expect(parents).toHaveLength(2)
    const father = parents.find(p => p.gender === 'male')
    const mother = parents.find(p => p.gender === 'female')
    expect(father).toBeDefined()
    expect(mother).toBeDefined()
  })

  it('generates grandparents', () => {
    const family = generateFamily(BASE_INPUT)
    const grandparents = family.filter(n => n.relation === 'grandparent')
    expect(grandparents.length).toBeGreaterThanOrEqual(2)
  })

  it('avoids name collision between character and NPCs', () => {
    const family = generateFamily(BASE_INPUT)
    const npcNames = family.map(n => n.name)
    expect(npcNames).not.toContain('Carlos')
  })

  it('avoids repeated first names within same family', () => {
    const family = generateFamily(BASE_INPUT)
    const names = family.map(n => n.name)
    const unique = new Set(names)
    // Allow at most 1 repeat in large families
    expect(unique.size).toBeGreaterThanOrEqual(names.length - 1)
  })

  it('is deterministic given same lifeId', () => {
    const family1 = generateFamily(BASE_INPUT)
    const family2 = generateFamily(BASE_INPUT)
    expect(family1.map(n => n.name)).toEqual(family2.map(n => n.name))
    expect(family1.map(n => n.birthYear)).toEqual(family2.map(n => n.birthYear))
  })

  it('produces different results for different lifeIds', () => {
    const family1 = generateFamily(BASE_INPUT)
    const family2 = generateFamily({ ...BASE_INPUT, lifeId: 'different-life-xyz-999' })
    // Very unlikely same family structure
    const names1 = family1.map(n => n.name).join()
    const names2 = family2.map(n => n.name).join()
    expect(names1).not.toBe(names2)
  })

  it('generates NPCs with valid personality (0-100)', () => {
    const family = generateFamily(BASE_INPUT)
    for (const npc of family) {
      expect(npc.personality.openness).toBeGreaterThanOrEqual(0)
      expect(npc.personality.openness).toBeLessThanOrEqual(100)
      expect(npc.personality.agreeableness).toBeGreaterThanOrEqual(0)
    }
  })

  it('generates NPCs with correct countryId', () => {
    const family = generateFamily(BASE_INPUT)
    for (const npc of family) {
      expect(npc.countryId).toBe('brazil')
    }
  })

  it('generates NPCs from culture-appropriate name pool (latin culture = no Germanic names)', () => {
    const family = generateFamily(BASE_INPUT)
    const germanicNames = ['Hans', 'Wilhelm', 'Klaus', 'Helmut', 'Gerda']
    for (const npc of family) {
      expect(germanicNames).not.toContain(npc.name)
    }
  })
})
