import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { formatMoney, getCurrencyProfile } from '../application/services/EconomyPresentationService'
import { getEligibleEvents } from '../application/services/EventEngine'
import { CONTEMPORARY_EVENTS } from '../data/events/EventDatabase'
import { EARLY_LIFE_EVENTS } from '../data/events/early-life-events'
import { SAMPLE_EVENTS } from '../data/events/sample-events'
import { ACTIVITIES_SEED } from '../data/activities/activities-seed'
import { performActivity } from '../application/services/ActivityService'
import { haveChild, marryNpc, startDating } from '../application/services/FamilyLifeService'
import { simulateSocialDevelopment } from '../application/services/SocialDevelopmentService'

const ageTo = (state: ReturnType<typeof startNewLife>, years: number) => ({
  ...state,
  simulation: { ...state.simulation, currentDate: { year: state.character.birthDate.year + years, month: 1, day: 1 }, exactAge: { years, months: 0, days: 0 } },
})

describe('Coherence update', () => {
  it('uses the currency of the current residence and resources in prehistory', () => {
    const brazil = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', countryId: 'brazil' })
    expect(getCurrencyProfile(brazil).code).toBe('BRL')
    expect(formatMoney(brazil, 1250)).toContain('R$')
    const stone = startNewLife({ modeId: 'normal', eraId: 'stone_age', countryId: 'generic', birthYear: -8000 })
    expect(getCurrencyProfile(stone).code).toBeUndefined()
    expect(formatMoney(stone, 8)).toContain('recursos')
  })

  it('never presents modern dollars or euros as ancient and wartime local currency', () => {
    const ancient = startNewLife({ modeId: 'normal', eraId: 'ancient_age', countryId: 'persia', birthYear: -500 })
    expect(formatMoney(ancient, 100)).toContain('moedas e metais')
    expect(formatMoney(ancient, 100)).not.toContain('$')
    const wartime = startNewLife({ modeId: 'ww2', countryId: 'germany' })
    expect(formatMoney(wartime, 100)).toContain('reichsmarks')
    expect(formatMoney(wartime, 100)).not.toContain('€')
  })

  it('only offers curated developmentally appropriate events to an infant', () => {
    const infant = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', birthYear: 2020 })
    const { eligible } = getEligibleEvents([...EARLY_LIFE_EVENTS, ...CONTEMPORARY_EVENTS], infant)
    expect(eligible.length).toBeGreaterThan(0)
    expect(eligible.every(event => !event.id.startsWith('contemporary_'))).toBe(true)
  })

  it('blocks formal school events and literacy activities in prehistory', () => {
    const stone = ageTo(startNewLife({ modeId: 'normal', eraId: 'stone_age', countryId: 'generic', birthYear: -8000 }), 10)
    expect(getEligibleEvents(SAMPLE_EVENTS, stone).eligible.some(event => event.category === 'escola')).toBe(false)
    expect(performActivity(ACTIVITIES_SEED.find(activity => activity.id === 'reading')!, stone).success).toBe(false)
    expect(performActivity(ACTIVITIES_SEED.find(activity => activity.id === 'writing')!, stone).success).toBe(false)
  })

  it('requires shared interactions before dating and time before marriage', () => {
    const adult = simulateSocialDevelopment(ageTo(startNewLife({ modeId: 'normal', eraId: 'contemporary_age' }), 25), 0, () => .5)
    const candidate = adult.npcs.find(npc => npc.relation === 'friend')!
    expect(startDating(adult, candidate.id).success).toBe(false)
    const memories = Array.from({ length: 5 }, (_, index) => ({ eventId: `friend.action.talk.${index}`, sentiment: 'positive' as const, occurredAt: adult.simulation.currentDate }))
    const connected = { ...adult, npcs: adult.npcs.map(npc => npc.id === candidate.id ? { ...npc, affinity: 80, memories } : npc) }
    const dating = startDating(connected, candidate.id)
    expect(dating.success).toBe(true)
    expect(marryNpc(dating.state, candidate.id).success).toBe(false)
  })

  it('uses the chosen child name and blocks rapid repeated births', () => {
    const adult = simulateSocialDevelopment(ageTo(startNewLife({ modeId: 'normal', eraId: 'contemporary_age' }), 25), 0, () => .5)
    const candidate = adult.npcs.find(npc => npc.relation === 'friend')!
    const memories = Array.from({ length: 5 }, (_, index) => ({ eventId: `friend.action.talk.${index}`, sentiment: 'positive' as const, occurredAt: adult.simulation.currentDate }))
    const ready = { ...adult, relationships: { ...adult.relationships, datingPartnerId: candidate.id, datingStartedAt: { year: adult.simulation.currentDate.year - 1, month: 1, day: 1 } }, npcs: adult.npcs.map(npc => npc.id === candidate.id ? { ...npc, affinity: 80, memories } : npc) }
    const married = marryNpc(ready, candidate.id).state
    const first = haveChild(married, 'Aurora', () => .25)
    expect(first.success).toBe(true)
    expect(first.state.npcs.some(npc => npc.relation === 'child' && npc.name === 'Aurora')).toBe(true)
    expect(haveChild(first.state, 'Caio', () => .25).success).toBe(false)
  })
})
