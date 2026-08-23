import { describe, expect, it } from 'vitest'
import type { GameState } from '../domain/GameState'
import { startNewLife } from '../application/services/NewLifeService'
import { enrollInEducation, simulateEducationProgress } from '../application/services/EducationService'
import { canApplyForJob, requestPromotion, simulateCareer, workHarder } from '../application/services/CareerService'
import { answerJobInterview, beginJobApplication, refreshJobMarket } from '../application/services/LaborMarketService'
import { JOBS_SEED } from '../data/careers/jobs-seed'

const atAge = (state: GameState, age: number): GameState => ({
  ...state,
  simulation: {
    ...state.simulation,
    currentDate: { year: state.character.birthDate.year + age, month: 1, day: 1 },
    exactAge: { years: age, months: 0, days: 0 },
  },
})

describe('Dedicated medical life', () => {
  it('requires a real medical education and supports a clinical career path', () => {
    const doctor = JOBS_SEED.find(item => item.id === 'doctor')!
    let state = atAge(startNewLife({ modeId: 'normal', eraId: 'contemporary_age', birthYear: 2000, countryId: 'brazil', random: () => .5 }), 18)

    const untrained = canApplyForJob(doctor, atAge(state, 26))
    expect(untrained.canApply).toBe(false)
    expect(untrained.reason).toContain('science')

    state = enrollInEducation(state, 'medicine').newState!
    state = simulateEducationProgress(
      { ...state, routine: { ...state.routine, study: 40 }, education: { ...state.education, performance: 90 } },
      365 * 8,
    )
    state = atAge(state, 26)
    expect(canApplyForJob(doctor, state).canApply).toBe(true)

    state = refreshJobMarket({ ...state, world: { ...state.world, jobMarket: { vacancies: [], lastRefreshYear: -1 } } }, () => 0)
    const vacancy = state.world.jobMarket.vacancies.find(item => item.jobId === 'doctor')
    expect(vacancy).toBeDefined()
    if (!vacancy) throw new Error('Doctor vacancy was not generated')

    state = beginJobApplication(state, vacancy.id).state
    state = answerJobInterview(state, 'a').state
    state = answerJobInterview(state, 'a').state
    state = answerJobInterview(state, 'a', () => 0).state
    expect(state.career.jobId).toBe('doctor')

    const exhausted = { ...state, character: { ...state.character, attributes: { ...state.character.attributes, energy: 10 } } }
    expect(workHarder(exhausted)).toBe(exhausted)

    const beforeEnergy = state.character.attributes.energy
    state = workHarder(state)
    expect(state.timeline.at(-1)?.metadata?.action).toBe('clinical_shift')
    expect(state.skills.skills.healing?.level).toBeGreaterThan(50)
    expect(state.character.attributes.energy).toBeLessThan(beforeEnergy)

    state = simulateCareer(state, 365)
    state = { ...state, career: { ...state.career, performance: 90 } }
    const promotion = requestPromotion(state, () => 0)
    expect(promotion.success).toBe(true)
    expect(promotion.state.career.jobTitle).toBe('specialist')
  })

  it('connects historical medical education to an ancient physician path', () => {
    const physician = JOBS_SEED.find(item => item.id === 'ancient_physician')!
    let state = atAge(startNewLife({ modeId: 'normal', eraId: 'ancient_age', birthYear: -500, random: () => .5 }), 18)
    state = enrollInEducation(state, 'medicine').newState!
    state = simulateEducationProgress({ ...state, routine: { ...state.routine, study: 40 } }, 365 * 8)
    state = atAge(state, 26)
    expect(state.skills.skills.literacy?.level).toBeGreaterThanOrEqual(30)
    expect(canApplyForJob(physician, state).canApply).toBe(true)
  })
})
