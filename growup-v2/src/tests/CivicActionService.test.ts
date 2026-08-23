import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { performCivicAction, simulateLegalConsequences } from '../application/services/CivicActionService'
import { getTravelEligibility } from '../application/services/TravelService'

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

  it('offers deeper crimes with different requirements and consequences', () => {
    const state = adult()
    const burglary = performCivicAction(state, 'burglary', () => .99)
    expect(burglary.success).toBe(true)
    expect(burglary.state.eventFlags).toContain('law_action_burglary')
    expect(performCivicAction({ ...state, character: { ...state.character, attributes: { ...state.character.attributes, intelligence: 20 } } }, 'cybercrime').success).toBe(false)
  })

  it('turns a serious arrest into a persistent record, sentence and opportunity restrictions', () => {
    const state = adult()
    const result = performCivicAction(state, 'fraud', () => 0)
    expect(result.state.legal.criminalRecord).toBe(true)
    expect(result.state.legal.convictions).toHaveLength(1)
    expect(result.state.legal.incarceratedUntilDay).toBeGreaterThan(state.simulation.dayOfSimulation)
    expect(getTravelEligibility(result.state).allowed).toBe(false)

    const served = simulateLegalConsequences({ ...result.state, simulation: { ...result.state.simulation, dayOfSimulation: result.state.legal.incarceratedUntilDay! } }, 180)
    expect(served.legal.incarceratedUntilDay).toBeUndefined()
    expect(served.legal.criminalRecord).toBe(true)
    expect(served.timeline.at(-1)?.titleKey).toBe('Sentença concluída')
  })

  it('makes repeated offending more likely to be detected', () => {
    const state = { ...adult(), legal: { heat: 80, underInvestigation: true, criminalRecord: false, convictions: [] } }
    const result = performCivicAction(state, 'vandalism', () => .45)
    expect(result.state.eventFlags).toContain('caught_in_crime')
  })
})
