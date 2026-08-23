import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { getEligibleEvents, pickAndTriggerEvent, resolveEventChoice } from '../application/services/EventEngine'
import { WORLD_WAR_TWO_COUNTRY_EVENTS } from '../data/events/WorldWarTwoCountryEvents'

const PATHS = [
  ['germany', 1939, 'ww2_germany_conscription'],
  ['italy', 1940, 'ww2_italy_regime_pressure'],
  ['brazil', 1944, 'ww2_brazil_feb'],
  ['uk', 1940, 'ww2_uk_blitz'],
  ['usa', 1941, 'ww2_usa_after_pearl_harbor'],
  ['china', 1939, 'ww2_china_displacement'],
  ['ussr', 1941, 'ww2_ussr_invasion'],
  ['japan', 1943, 'ww2_japan_rationing'],
  ['france', 1940, 'ww2_france_occupation'],
] as const

describe('World War II country paths', () => {
  for (const [country, year, eventId] of PATHS) {
    it(`offers ${country}'s own dated decision path`, () => {
      const start = startNewLife({ modeId: 'ww2', countryId: country, random: () => .5 })
      const state = { ...start, simulation: { ...start.simulation, currentDate: { year, month: 6, day: 1 } } }
      const eligible = getEligibleEvents(WORLD_WAR_TWO_COUNTRY_EVENTS, state).eligible
      expect(eligible.map(event => event.id)).toContain(eventId)
      expect(eligible.every(event => event.countryIds.includes(country))).toBe(true)
    })
  }

  it('does not reveal future milestones before their historical year', () => {
    const brazil = startNewLife({ modeId: 'ww2', countryId: 'brazil', random: () => .5 })
    expect(getEligibleEvents(WORLD_WAR_TWO_COUNTRY_EVENTS, brazil).eligible).toHaveLength(0)
    expect(brazil.timeline.some(entry => entry.titleKey.includes('Concluiu'))).toBe(false)
  })

  it('persists a national decision as a flag and narrative memory', () => {
    const start = startNewLife({ modeId: 'ww2', countryId: 'germany', random: () => .5 })
    const triggered = pickAndTriggerEvent(WORLD_WAR_TWO_COUNTRY_EVENTS, start, () => 0)
    expect(triggered.triggered).toBe(true)
    const resolved = resolveEventChoice(triggered.newState, 'resist')
    expect(resolved.eventFlags).toContain('ww2_de_resistance')
    expect(resolved.narrative.memories.some(memory => memory.description.includes('rede clandestina'))).toBe(true)
  })

  it('keeps every national decision isolated to WW2 mode', () => {
    const normal = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', countryId: 'germany', birthYear: 1921, random: () => .5 })
    const state = { ...normal, simulation: { ...normal.simulation, currentDate: { year: 1939, month: 6, day: 1 }, exactAge: { years: 18, months: 0, days: 0 } } }
    expect(getEligibleEvents(WORLD_WAR_TWO_COUNTRY_EVENTS, state).eligible).toHaveLength(0)
  })
})
