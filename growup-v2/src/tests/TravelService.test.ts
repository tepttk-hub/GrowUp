import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { calculateTripCost, getTravelState, takeTrip } from '../application/services/TravelService'
import { destinationsForEra } from '../domain/travel/TravelDefinition'

const fundedLife = () => {
  const state = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', countryId: 'brazil', birthYear: 1990, random: () => .5 })
  return { ...state, finances: { ...state.finances, balance: 10_000 } }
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
})
