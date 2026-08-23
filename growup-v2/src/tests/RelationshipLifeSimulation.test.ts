import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { marryNpc, planChild, separateFromPartner, simulateFamilyLife, startDating } from '../application/services/FamilyLifeService'
import { continueAsHeir } from '../application/services/LegacyService'
import { simulateSocialDevelopment } from '../application/services/SocialDevelopmentService'

describe('Integrated relationship and family life', () => {
  it('builds a relationship gradually, raises a child, separates and preserves the next generation', () => {
    const born = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', countryId: 'brazil', random: () => .5 })
    const adult = simulateSocialDevelopment({
      ...born,
      simulation: {
        ...born.simulation,
        currentDate: { year: born.character.birthDate.year + 25, month: 1, day: 1 },
        exactAge: { years: 25, months: 0, days: 0 },
      },
      finances: { ...born.finances, balance: 80_000 },
    }, 0, () => .5)
    const candidate = adult.npcs.find(npc => npc.relation === 'friend')!

    expect(startDating(adult, candidate.id).success).toBe(false)
    const memories = Array.from({ length: 5 }, (_, index) => ({
      eventId: `friend.action.talk.${index}`,
      sentiment: 'positive' as const,
      occurredAt: { ...adult.simulation.currentDate, day: index + 1 },
    }))
    const connected = {
      ...adult,
      npcs: adult.npcs.map(npc => npc.id === candidate.id ? { ...npc, affinity: 82, memories } : npc),
    }
    const dating = startDating(connected, candidate.id)
    expect(dating.success).toBe(true)
    expect(marryNpc(dating.state, candidate.id).success).toBe(false)

    const oneYearLater = {
      ...dating.state,
      simulation: {
        ...dating.state.simulation,
        currentDate: { year: dating.state.simulation.currentDate.year + 1, month: 1, day: 1 },
        exactAge: { years: 26, months: 0, days: 0 },
      },
    }
    const married = marryNpc(oneYearLater, candidate.id)
    expect(married.success).toBe(true)
    const planned = planChild(married.state, 'Esperança')
    expect(planned.success).toBe(true)
    expect(planned.state.npcs.some(npc => npc.relation === 'child')).toBe(false)

    const due = planned.state.family.expectingChildAt!
    const parent = simulateFamilyLife({ ...planned.state, simulation: { ...planned.state.simulation, currentDate: due } }, 30, () => .25)
    expect(parent.npcs.some(npc => npc.relation === 'child' && npc.name === 'Esperança')).toBe(true)
    const separated = separateFromPartner(parent)
    expect(separated.state.family.custodyArrangement).toBe('shared')

    const ended = { ...separated.state, status: 'dead' as const }
    const legacy = continueAsHeir(ended)
    expect(legacy.success).toBe(true)
    expect(legacy.state.character.name).toBe('Esperança')
    expect(legacy.state.family.generation).toBe(2)
    expect(legacy.state.timeline[0]?.titleKey).toBe('Uma nova geração começa')
  })
})
