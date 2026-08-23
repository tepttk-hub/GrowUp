import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { getContextualVirtualEvents, getVirtualEventCatalogCapacity, getVirtualEventCatalogSummary } from '../application/services/VirtualEventCatalog'
import { validateEventDefinition } from '../domain/events/EventDefinition'
import { getEligibleEvents } from '../application/services/EventEngine'

describe('VirtualEventCatalog', () => {
  it('offers at least one thousand slots for every age and era and exceeds two million contexts', () => {
    const summary = getVirtualEventCatalogSummary()
    expect(summary.eventsPerAgePerEra).toBe(1_000)
    expect(summary.ages).toBe(121)
    expect(summary.eras).toBe(7)
    expect(getVirtualEventCatalogCapacity()).toBeGreaterThan(2_000_000)
  })

  it('generates only valid, age-specific and context-specific event objects on demand', () => {
    const state = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', gender: 'female', birthYear: 2000 })
    const adult = { ...state, simulation: { ...state.simulation, currentDate: { year: 2025, month: 1, day: 1 }, exactAge: { years: 25, months: 0, days: 0 }, dayOfSimulation: 9_125 } }
    const events = getContextualVirtualEvents(adult, 24)
    expect(events).toHaveLength(24)
    expect(new Set(events.map(event => event.id)).size).toBe(24)
    expect(events.every(event => validateEventDefinition(event).valid)).toBe(true)
    expect(events.every(event => event.minimumAge === 25 && event.maximumAge === 25)).toBe(true)
    expect(events.every(event => event.id.includes('_female_'))).toBe(true)
    expect(getEligibleEvents(events, adult).eligible).toHaveLength(24)
  })

  it('creates different catalogs for gender and career context', () => {
    const base = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', gender: 'male', birthYear: 2000 })
    const female = { ...base, character: { ...base.character, gender: 'female' as const } }
    const employed = { ...base, career: { ...base.career, jobId: 'programmer', jobTitle: 'Programador' } }
    expect(getContextualVirtualEvents(base, 4).map(event => event.id)).not.toEqual(getContextualVirtualEvents(female, 4).map(event => event.id))
    expect(getContextualVirtualEvents(base, 4).map(event => event.id)).not.toEqual(getContextualVirtualEvents(employed, 4).map(event => event.id))
  })

  it('never gives babies work scenarios or adult career language', () => {
    const state = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', birthYear: 2026 })
    const events = getContextualVirtualEvents(state, 64)
    expect(events.every(event => event.category !== 'trabalho')).toBe(true)
    expect(events.every(event => !event.descriptionKey.includes('carreira definida'))).toBe(true)
  })
})
