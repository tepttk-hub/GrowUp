import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { processEconomicCycle } from '../application/services/CompanySimulationService'
import { requestPromotion, requestRaise, retireFromCareer, simulateCareer, workHarder } from '../application/services/CareerService'
import { answerJobInterview, beginJobApplication, refreshJobMarket } from '../application/services/LaborMarketService'
import type { GameState } from '../domain/GameState'

describe('Dedicated programmer life', () => {
  it('progresses from preparation through interview, delivery, promotion and retirement', () => {
    const newborn = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', birthYear: 2000, countryId: 'brazil', random: () => .5 })
    let state: GameState = {
      ...newborn,
      simulation: { ...newborn.simulation, currentDate: { year: 2018, month: 1, day: 1 }, exactAge: { years: 18, months: 0, days: 0 } },
      skills: { skills: { programming: { level: 35, xp: 0 } } },
      world: { ...newborn.world, jobMarket: { vacancies: [], lastRefreshYear: -1 } },
    }

    state = refreshJobMarket(state, () => 0)
    const vacancy = state.world.jobMarket.vacancies.find(item => item.jobId === 'programmer')
    expect(vacancy).toBeDefined()
    if (!vacancy) throw new Error('Programmer vacancy was not generated')

    state = beginJobApplication(state, vacancy.id).state
    state = answerJobInterview(state, 'a').state
    state = answerJobInterview(state, 'a').state
    state = answerJobInterview(state, 'a', () => 0).state
    expect(state.career.jobId).toBe('programmer')

    state = workHarder(state)
    expect(state.timeline.at(-1)?.metadata?.action).toBe('technical_delivery')

    state = simulateCareer(state, 365)
    state = processEconomicCycle(state, 365)
    state = { ...state, career: { ...state.career, performance: 90 } }
    const promoted = requestPromotion(state, () => 0)
    expect(promoted.success).toBe(true)
    const raised = requestRaise(promoted.state, () => 0)
    expect(raised.success).toBe(true)
    state = raised.state

    for (let year = 0; year < 20; year++) {
      state = processEconomicCycle(simulateCareer(state, 365), 365)
    }
    state = { ...state, simulation: { ...state.simulation, exactAge: { years: 60, months: 0, days: 0 } } }
    const retirement = retireFromCareer(state)
    expect(retirement.success).toBe(true)
    expect(retirement.state.career.pension).toBeGreaterThan(0)
    expect(retirement.state.career.lifetimeEarnings).toBeGreaterThan(0)
    expect(retirement.state.finances.balance).toBeGreaterThan(0)
  })
})
