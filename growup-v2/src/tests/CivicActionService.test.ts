import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { performCivicAction } from '../application/services/CivicActionService'

const adult = () => {
  const state = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', countryId: 'brazil', birthYear: 1990, random: () => .5 })
  return { ...state, simulation: { ...state.simulation, currentDate: { year: 2020, month: 1, day: 2 }, exactAge: { years: 30, months: 0, days: 0 } } }
}

describe('Law and underworld choices', () => {
  it('applies legal and reputational consequences when a crime is caught', () => {
    const state = adult()
    const result = performCivicAction(state, 'fraud', () => 0)
    expect(result.success).toBe(true)
    expect(result.state.eventFlags).toContain('caught_in_crime')
    expect(result.state.reputations.public).toBeLessThan(state.reputations.public)
    expect(result.state.timeline.at(-1)?.category).toBe('law')
  })
})
