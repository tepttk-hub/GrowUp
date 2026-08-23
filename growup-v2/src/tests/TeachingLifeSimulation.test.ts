import { describe, expect, it } from 'vitest'
import type { GameState } from '../domain/GameState'
import { startNewLife } from '../application/services/NewLifeService'
import { enrollInEducation, simulateEducationProgress } from '../application/services/EducationService'
import { canApplyForJob, hireCharacter, requestPromotion, simulateCareer, workHarder } from '../application/services/CareerService'
import { JOBS_SEED } from '../data/careers/jobs-seed'

const atAge = (state: GameState, age: number): GameState => ({
  ...state,
  simulation: { ...state.simulation, currentDate: { year: state.character.birthDate.year + age, month: 1, day: 1 }, exactAge: { years: age, months: 0, days: 0 } },
})

describe('Dedicated teaching life', () => {
  it('connects teacher education, classroom practice and promotion', () => {
    const teacher = JOBS_SEED.find(job => job.id === 'teacher')!
    let state = atAge(startNewLife({ modeId: 'normal', eraId: 'contemporary_age', countryId: 'brazil', birthYear: 2000, random: () => .5 }), 18)
    expect(canApplyForJob(teacher, atAge(state, 22)).canApply).toBe(false)

    state = enrollInEducation(state, 'education').newState!
    state = simulateEducationProgress({ ...state, routine: { ...state.routine, study: 40 }, education: { ...state.education, performance: 90 } }, 365 * 5)
    state = atAge(state, 23)
    expect(state.skills.skills.literacy?.level).toBeGreaterThanOrEqual(60)
    expect(canApplyForJob(teacher, state).canApply).toBe(true)

    state = hireCharacter(state, teacher)
    const beforeCommunication = state.skills.skills.communication?.level ?? 0
    state = workHarder(state)
    expect(state.timeline.at(-1)?.metadata?.action).toBe('teaching_session')
    expect(state.skills.skills.communication?.level).toBeGreaterThan(beforeCommunication)
    expect(state.reputations.academic).toBeGreaterThan(0)

    state = simulateCareer(state, 365)
    const promoted = requestPromotion({ ...state, career: { ...state.career, performance: 90 } }, () => 0)
    expect(promoted.success).toBe(true)
    expect(promoted.state.career.jobTitle).toBe('headmaster')
  })
})
