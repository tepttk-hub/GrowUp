import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { haveChild, marryNpc, simulateFamilyLife } from '../application/services/FamilyLifeService'
import { simulateSocialDevelopment } from '../application/services/SocialDevelopmentService'

const adult = () => {
  const state = startNewLife({ modeId: 'normal', random: () => .5 })
  const aged = { ...state, simulation: { ...state.simulation, currentDate: { year: state.character.birthDate.year + 25, month: 1, day: 1 }, exactAge: { years: 25, months: 0, days: 0 } } }
  return simulateSocialDevelopment(aged, 0, () => .5)
}

const readyToMarry = () => {
  const state = adult()
  const candidate = state.npcs.find(npc => npc.relation === 'friend')!
  const memories = Array.from({ length: 5 }, (_, index) => ({ eventId: `friend.action.talk.${index}`, sentiment: 'positive' as const, occurredAt: { ...state.simulation.currentDate } }))
  return {
    candidate,
    state: {
      ...state,
      relationships: { ...state.relationships, datingPartnerId: candidate.id, datingStartedAt: { year: state.simulation.currentDate.year - 1, month: 1, day: 1 } },
      npcs: state.npcs.map(npc => npc.id === candidate.id ? { ...npc, affinity: 80, memories } : npc),
    },
  }
}

describe('Family life', () => {
  it('starts a life with persistent relatives', () => {
    const state = startNewLife({ modeId: 'normal', random: () => .5 })
    expect(state.npcs.filter(npc => npc.relation === 'parent')).toHaveLength(2)
    expect(state.family.members.length).toBeGreaterThanOrEqual(4)
  })

  it('marries an adult to a high-affinity friend', () => {
    const { state, candidate } = readyToMarry()
    const result = marryNpc(state, candidate.id)
    expect(result.success).toBe(true)
    expect(result.state.relationships.romanticPartnerId).toBe(candidate.id)
  })

  it('creates a persistent child and chooses the first heir', () => {
    const { state, candidate } = readyToMarry()
    const married = marryNpc(state, candidate.id).state
    const result = haveChild(married, 'Lia', () => .25)
    const child = result.state.npcs.find(npc => npc.relation === 'child')
    expect(result.success).toBe(true)
    expect(child).toBeDefined()
    expect(result.state.family.heirId).toBe(child?.id)
    expect(child?.name).toBe('Lia')
    expect(haveChild(result.state, 'Nina', () => .25).success).toBe(false)
  })

  it('prevents children without a partner', () => {
    expect(haveChild(adult()).success).toBe(false)
  })

  it('transfers inheritance when an elderly relative dies', () => {
    const state = adult()
    const oldFamily = { ...state, npcs: state.npcs.map(npc => npc.relation === 'grandparent' ? { ...npc, birthYear: 1800, status: 'alive' as const } : npc) }
    const result = simulateFamilyLife(oldFamily, 365, () => 0)
    expect(result.family.inheritanceReceived).toBeGreaterThan(0)
    expect(result.finances.balance).toBeGreaterThan(state.finances.balance)
  })
})
