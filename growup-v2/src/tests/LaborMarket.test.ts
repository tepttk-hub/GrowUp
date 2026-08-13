import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { applyToVacancy, quitCurrentJob, refreshJobMarket } from '../application/services/LaborMarketService'

const adultState = () => {
  const state = startNewLife({ modeId: 'normal', birthYear: 1990, random: () => .5 })
  return { ...state, simulation: { ...state.simulation, exactAge: { years: 25, months: 0, days: 0 } }, skills: { skills: { programming: { level: 50, xp: 0 } } }, world: { ...state.world, jobMarket: { vacancies: [], lastRefreshYear: -1 } } }
}

describe('Labor market', () => {
  it('creates economy-adjusted vacancies', () => {
    const result = refreshJobMarket(adultState(), () => .5)
    expect(result.world.jobMarket.vacancies.length).toBeGreaterThan(0)
    expect(result.world.jobMarket.vacancies.every(vacancy => vacancy.salary >= 0 && vacancy.openings > 0)).toBe(true)
  })

  it('hires an eligible character at the offered salary', () => {
    const market = refreshJobMarket(adultState(), () => .5)
    const vacancy = market.world.jobMarket.vacancies.find(item => item.jobId === 'programmer')!
    const result = applyToVacancy(market, vacancy.id)
    expect(result.success).toBe(true)
    expect(result.state.career.jobId).toBe('programmer')
    expect(result.state.career.salary).toBe(vacancy.salary)
  })

  it('rejects underage applicants', () => {
    const state = refreshJobMarket(startNewLife({ modeId: 'normal', random: () => .5 }), () => .5)
    const result = applyToVacancy(state, state.world.jobMarket.vacancies[0]!.id)
    expect(result.success).toBe(false)
  })

  it('clears employment when the character quits', () => {
    const state = { ...adultState(), career: { jobId: 'programmer', jobTitle: 'Programador', salary: 500, performance: 60, cooldownDays: 0, experience: 5 } }
    expect(quitCurrentJob(state).career.jobId).toBeNull()
  })
})
