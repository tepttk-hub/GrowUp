import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { calculateTripCost, getTravelState, takeTrip } from '../application/services/TravelService'
import { destinationsForEra } from '../domain/travel/TravelDefinition'

const fundedLife = () => {
  const state = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', countryId: 'brazil', birthYear: 1990, random: () => .5 })
  return { ...state, simulation: { ...state.simulation, currentDate: { year: 2015, month: 1, day: 1 }, exactAge: { years: 25, months: 0, days: 0 } }, finances: { ...state.finances, balance: 100_000 } }
}

describe('Travel 1.0', () => {
  it('only exposes destinations available in the current era', () => {
    expect(destinationsForEra('stone_age').every(item => item.eraIds.includes('stone_age'))).toBe(true)
    expect(destinationsForEra('contemporary_age').some(item => item.id === 'tokyo')).toBe(true)
  })

  it('calculates higher prices for luxury travel', () => {
    const state = fundedLife()
    expect(calculateTripCost(state, 'tokyo', 'luxury', 14)).toBeGreaterThan(calculateTripCost(state, 'tokyo', 'budget', 14))
  })

  it('records a trip, cost, distance and visited country', () => {
    const state = fundedLife()
    const result = takeTrip(state, { destinationId: 'tokyo', purpose: 'vacation', comfort: 'standard', durationDays: 7 }, () => .8)
    expect(result.success).toBe(true)
    expect(getTravelState(result.state).history).toHaveLength(1)
    expect(getTravelState(result.state).countriesVisited).toContain('japan')
    expect(getTravelState(result.state).totalDistance).toBeGreaterThan(0)
    expect(result.state.finances.balance).toBeLessThan(state.finances.balance)
    expect(result.state.simulation.dayOfSimulation).toBe(state.simulation.dayOfSimulation + 7)
    expect(result.state.timeline.some(item => item.category === 'travel')).toBe(true)
  })

  it('connects companions to relationship consequences', () => {
    const state = fundedLife()
    const companion = state.npcs.find(npc => npc.status === 'alive')!
    const result = takeTrip(state, { destinationId: 'rio', purpose: 'family', comfort: 'premium', durationDays: 7, companionNpcId: companion.id }, () => .8)
    expect(result.success).toBe(true)
    expect(result.state.npcs.find(npc => npc.id === companion.id)!.affinity).toBeGreaterThan(companion.affinity)
  })

  it('blocks unaffordable trips and enforces a cooldown', () => {
    const poor = { ...fundedLife(), finances: { ...fundedLife().finances, balance: 0 } }
    expect(takeTrip(poor, { destinationId: 'tokyo', purpose: 'vacation', comfort: 'luxury', durationDays: 30 }).success).toBe(false)
    const first = takeTrip(fundedLife(), { destinationId: 'rio', purpose: 'vacation', comfort: 'standard', durationDays: 7 }, () => .5).state
    expect(takeTrip(first, { destinationId: 'paris', purpose: 'vacation', comfort: 'standard', durationDays: 7 }).success).toBe(false)
  })

  it('charges more when the stay is longer in every era', () => {
    const contemporary = fundedLife()
    expect(calculateTripCost(contemporary, 'lisbon', 'standard', 7)).toBeGreaterThan(calculateTripCost(contemporary, 'lisbon', 'standard', 3))
    const exploration = startNewLife({ modeId: 'normal', eraId: 'exploration_age', countryId: 'portugal', birthYear: 1500, random: () => .5 })
    expect(calculateTripCost(exploration, 'lisbon', 'standard', 7)).toBeGreaterThan(calculateTripCost(exploration, 'lisbon', 'standard', 3))
  })

  it('blocks independent travel for newborns', () => {
    const newborn = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', countryId: 'brazil', birthYear: 2020 })
    const result = takeTrip({ ...newborn, finances: { ...newborn.finances, balance: 100_000 } }, { destinationId: 'lisbon', purpose: 'vacation', comfort: 'standard', durationDays: 7 })
    expect(result.success).toBe(false)
    expect(result.reason).toContain('Bebês')
  })

  it('prices a contemporary Brazil-Lisbon trip in a realistic multi-thousand range', () => {
    const price = calculateTripCost(fundedLife(), 'lisbon', 'standard', 7)
    expect(price).toBeGreaterThan(4_000)
    expect(price).toBeLessThan(8_000)
  })
})
