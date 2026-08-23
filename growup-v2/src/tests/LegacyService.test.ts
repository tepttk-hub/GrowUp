import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { haveChild } from '../application/services/FamilyLifeService'
import { continueAsHeir } from '../application/services/LegacyService'

describe('Family legacy', () => {
  it('continues as a living child while preserving the world and advancing the generation', () => {
    const initial = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', countryId: 'brazil', birthYear: 1980, random: () => .4 })
    const partner = { ...initial.npcs[0]!, relation: 'partner' as const, affinity: 90, status: 'alive' as const }
    const adult = { ...initial, simulation: { ...initial.simulation, currentDate: { year: 2010, month: 1, day: 1 }, exactAge: { years: 30, months: 0, days: 0 } }, relationships: { ...initial.relationships, romanticPartnerId: partner.id }, npcs: initial.npcs.map(npc => npc.id === partner.id ? partner : npc) }
    const parent = haveChild(adult, 'Lia', () => .2).state
    const ended = { ...parent, status: 'dead' as const, finances: { ...parent.finances, balance: 10_000 }, lifeEnd: { date: { ...parent.simulation.currentDate }, age: 30, cause: 'event' as const, description: 'Fim da primeira geração.' } }
    const result = continueAsHeir(ended)
    expect(result.success).toBe(true)
    expect(result.state.character.name).toBe('Lia')
    expect(result.state.family.generation).toBe(2)
    expect(result.state.finances.balance).toBe(6_000)
    expect(result.state.world).toEqual(ended.world)
    expect(result.state.status).toBe('active')
    expect(result.state.timeline[0]?.titleKey).toBe('Uma nova geração começa')
  })
})
