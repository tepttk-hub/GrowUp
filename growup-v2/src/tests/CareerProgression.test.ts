import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { hireCharacter, requestPromotion, requestRaise, retireFromCareer, setWorkHours, simulateCareer, workHarder } from '../application/services/CareerService'
import { answerJobInterview, beginJobApplication, refreshJobMarket } from '../application/services/LaborMarketService'
import { JOBS_SEED } from '../data/careers/jobs-seed'

const adultLife = () => {
  const state = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', birthYear: 1990, random: () => .5 })
  return { ...state, simulation: { ...state.simulation, exactAge: { years: 30, months: 0, days: 0 } } }
}

describe('Career Progression 2.0', () => {
  it('runs a three-question interview before hiring', () => {
    let state = refreshJobMarket({ ...adultLife(), world: { ...adultLife().world, jobMarket: { vacancies: [], lastRefreshYear: -1 } } }, () => 0)
    const vacancy = state.world.jobMarket.vacancies.find(item => item.jobId === 'atendente')!
    state = beginJobApplication(state, vacancy.id).state
    expect(state.career.pendingInterview).toBeDefined()
    state = answerJobInterview(state, 'a').state
    state = answerJobInterview(state, 'a').state
    const final = answerJobInterview(state, 'a', () => 0)
    expect(final.hired).toBe(true)
    expect(final.state.career.jobId).toBe('atendente')
  })

  it('accrues experience, role time and lifetime earnings', () => {
    const job = JOBS_SEED.find(item => item.id === 'atendente')!
    const hired = hireCharacter(adultLife(), job)
    const afterYear = simulateCareer(hired, 365)
    expect(afterYear.career.experience).toBeGreaterThan(12)
    expect(afterYear.career.monthsInRole).toBeGreaterThan(12)
    expect(afterYear.career.lifetimeEarnings).toBeGreaterThan(job.monthlySalary * 11)
  })

  it('supports working harder and changing weekly hours', () => {
    const job = JOBS_SEED.find(item => item.id === 'atendente')!
    const hired = hireCharacter(adultLife(), job)
    const harder = workHarder(hired)
    expect(harder.career.performance).toBeGreaterThan(hired.career.performance)
    expect(harder.character.attributes.energy).toBeLessThan(hired.character.attributes.energy)
    expect(setWorkHours(harder, 60).career.weeklyHours).toBe(60)
  })

  it('turns a programmer work action into visible technical progression', () => {
    const job = JOBS_SEED.find(item => item.id === 'programmer')!
    const prepared = { ...adultLife(), skills: { skills: { programming: { level: 30, xp: 0 } } } }
    const hired = hireCharacter(prepared, job)
    const result = workHarder(hired)
    expect(result.skills.skills.programming?.level).toBe(31)
    expect(result.skills.skills.programming?.xp).toBe(12)
    expect(result.reputations.professional).toBeGreaterThan(hired.reputations.professional)
    expect(result.timeline.at(-1)?.metadata?.action).toBe('technical_delivery')
  })

  it('promotes qualified workers and raises salary', () => {
    const job = JOBS_SEED.find(item => item.id === 'atendente')!
    const hired = hireCharacter(adultLife(), job)
    const qualified = { ...hired, career: { ...hired.career, monthsInRole: 14, performance: 90 } }
    const promoted = requestPromotion(qualified, () => 0)
    expect(promoted.success).toBe(true)
    expect(promoted.state.career.rankIndex).toBe(1)
    expect(promoted.state.career.salary).toBeGreaterThan(hired.career.salary)
    expect(requestRaise(promoted.state, () => 0).success).toBe(true)
  })

  it('creates a pension after a long career', () => {
    const job = JOBS_SEED.find(item => item.id === 'atendente')!
    const hired = hireCharacter(adultLife(), job)
    const veteran = { ...hired, simulation: { ...hired.simulation, exactAge: { years: 62, months: 0, days: 0 } }, career: { ...hired.career, experience: 240 } }
    const retired = retireFromCareer(veteran)
    expect(retired.success).toBe(true)
    expect(retired.state.career.pension).toBeGreaterThan(0)
    expect(retired.state.career.jobId).toBeNull()
  })
})
