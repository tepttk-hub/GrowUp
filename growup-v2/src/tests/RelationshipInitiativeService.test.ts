import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { resolveEventChoice } from '../application/services/EventEngine'
import { simulateRelationshipInitiative } from '../application/services/RelationshipInitiativeService'
import { simulateSocialDevelopment } from '../application/services/SocialDevelopmentService'

function relationshipState() {
  const initial = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', birthYear: 1990, random: () => .5 })
  const adult = { ...initial, simulation: { ...initial.simulation, currentDate: { year: 2015, month: 1, day: 1 }, exactAge: { years: 25, months: 0, days: 0 } } }
  const social = simulateSocialDevelopment(adult, 0, () => .5)
  const candidate = social.npcs.find(npc => npc.relation === 'friend')!
  const memories = Array.from({ length: 5 }, (_, index) => ({ eventId: `friend.action.talk.${index}`, sentiment: 'positive' as const, occurredAt: social.simulation.currentDate }))
  return { candidate, state: { ...social, npcs: social.npcs.map(npc => npc.id === candidate.id ? { ...npc, affinity: 80, memories } : npc) } }
}

describe('NPC relationship initiative', () => {
  it('lets an eligible NPC initiate a relationship', () => {
    const { state } = relationshipState()
    expect(simulateRelationshipInitiative(state, 365, () => 0).pendingEvent?.eventId).toContain('npc_romance_invite')
  })

  it('can move a mature dating relationship into marriage through a choice', () => {
    const { state, candidate } = relationshipState()
    const dating = { ...state, routine: { ...state.routine, relationship: 20 }, relationships: { ...state.relationships, datingPartnerId: candidate.id, datingStartedAt: { year: 2014, month: 1, day: 1 }, romanticAffinity: 80 } }
    const proposed = simulateRelationshipInitiative(dating, 365, () => 0)
    expect(proposed.pendingEvent?.eventId).toContain('npc_proposal')
    const married = resolveEventChoice(proposed, 'accept')
    expect(married.relationships.romanticPartnerId).toBe(candidate.id)
    expect(married.family.marriedAt).toBeDefined()
  })
})
