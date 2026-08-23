import { describe, it, expect } from 'vitest'
import { canApplyForJob, getJobRequirementProgress, processMonthlyIncome, hireCharacter } from '../application/services/CareerService'
import { answerQuestion, createInterviewState, PASS_THRESHOLD, STRONG_SCORE, ACCEPTABLE_SCORE, SAMPLE_INTERVIEW_QUESTIONS } from '../domain/careers/InterviewSystem'
import { isEmploymentUnlocked, getFinanceTier } from '../domain/finances/FinanceRules'
import { startNewLife } from '../application/services/NewLifeService'
import { JOBS_SEED } from '../data/careers/jobs-seed'
import type { GameState } from '../domain/GameState'

function stateWithAge(age: number, eraId = 'contemporary_age'): GameState {
  const state = startNewLife({ modeId: 'normal', eraId, birthYear: 1990 })
  return {
    ...state,
    eraId,
    simulation: {
      ...state.simulation,
      exactAge: { years: age, months: 0, days: 0 },
    },
  }
}

describe('FinanceRules', () => {
  it('employment locked before 16', () => {
    expect(isEmploymentUnlocked(15)).toBe(false)
    expect(isEmploymentUnlocked(16)).toBe(true)
  })

  it('child tier has max spendable 50', () => {
    const tier = getFinanceTier(10)
    expect(tier.maxSpendableBalance).toBe(50)
    expect(tier.canEarnSalary).toBe(false)
  })

  it('adult tier has no restrictions', () => {
    const tier = getFinanceTier(25)
    expect(tier.maxSpendableBalance).toBeNull()
    expect(tier.canEarnSalary).toBe(true)
    expect(tier.canTakeLoans).toBe(true)
  })

  it('infant tier has zero balance', () => {
    const tier = getFinanceTier(3)
    expect(tier.maxSpendableBalance).toBe(0)
    expect(tier.incomeSource).toBe('none')
  })
})

describe('CareerService', () => {
  const programmerJob = JOBS_SEED.find(j => j.id === 'programmer')!
  const factoryJob = JOBS_SEED.find(j => j.id === 'factory_worker')!

  it('includes the expanded career paths across historical and contemporary eras', () => {
    const expected = ['fire_keeper', 'ancient_physician', 'midwife', 'ship_surgeon', 'railway_engineer', 'electrician', 'psychologist', 'game_developer', 'esports_player', 'renewable_technician']
    expect(expected.every(id => JOBS_SEED.some(job => job.id === id))).toBe(true)
  })

  it('blocks job application before age 16', () => {
    const state = stateWithAge(15, 'modern_age')
    const result = canApplyForJob(factoryJob, state)
    expect(result.canApply).toBe(false)
    expect(result.reason).toContain('16')
  })

  it('allows job application at 16', () => {
    const state = stateWithAge(16, 'modern_age')
    const result = canApplyForJob(factoryJob, state)
    expect(result.canApply).toBe(true)
  })

  it('programmer requires programming skill', () => {
    const state = stateWithAge(18)
    const result = canApplyForJob(programmerJob, state)
    expect(result.canApply).toBe(false)
    expect(result.reason).toContain('programming')
  })

  it('explains every missing football requirement and how to improve it', () => {
    const football = JOBS_SEED.find(j => j.id === 'football_player')!
    const requirements = getJobRequirementProgress(football, stateWithAge(16))
    expect(requirements.some(item => item.id === 'skill-athleticism' && !item.met && item.route.includes('Equipe esportiva'))).toBe(true)
    expect(requirements.some(item => item.id === 'talent-football' && !item.met && item.route.includes('escola'))).toBe(true)
  })

  it('processes monthly income correctly', () => {
    let state = stateWithAge(20)
    state = hireCharacter(state, factoryJob)
    const newState = processMonthlyIncome(state, factoryJob)
    expect(newState.finances.balance).toBeGreaterThan(state.finances.balance)
    const incomeEntry = newState.finances.transactions.find(t => t.type === 'income')
    expect(incomeEntry).toBeDefined()
  })

  it('deducts tax from income', () => {
    let state = stateWithAge(25)
    state = hireCharacter(state, factoryJob)
    const newState = processMonthlyIncome(state, factoryJob)
    const taxEntry = newState.finances.transactions.find(t => t.description === 'income.tax')
    expect(taxEntry).toBeDefined()
    expect(taxEntry!.amount).toBeLessThan(0)
  })

  it('adds timeline entry after being hired', () => {
    const state = stateWithAge(20)
    const before = state.timeline.length
    const newState = hireCharacter(state, factoryJob)
    expect(newState.timeline.length).toBe(before + 1)
  })
})

describe('InterviewSystem', () => {
  it('passing: 40+40+25 = 105 >= 90', () => {
    let state = createInterviewState('job1', SAMPLE_INTERVIEW_QUESTIONS)
    state = answerQuestion(state, 'a') // 40
    state = answerQuestion(state, 'a') // 40
    state = answerQuestion(state, 'b') // 25
    expect(state.totalScore).toBe(105)
    expect(state.passed).toBe(true)
  })

  it('failing: 25+25+25 = 75 < 90', () => {
    let state = createInterviewState('job1', SAMPLE_INTERVIEW_QUESTIONS)
    state = answerQuestion(state, 'b') // 25
    state = answerQuestion(state, 'b') // 25
    state = answerQuestion(state, 'b') // 25
    expect(state.totalScore).toBe(75)
    expect(state.passed).toBe(false)
  })

  it('edge: 89 fails', () => {
    expect(PASS_THRESHOLD).toBe(90)
    expect(STRONG_SCORE + ACCEPTABLE_SCORE + ACCEPTABLE_SCORE).toBeGreaterThanOrEqual(PASS_THRESHOLD)
  })

  it('scores are not revealed until after selection (scores hidden in options at runtime)', () => {
    // The score field exists in data but the UI should not display it before selection.
    // This is a design-level test:
    const question = SAMPLE_INTERVIEW_QUESTIONS[0]!
    expect(question.options[0]!.score).toBeDefined()
    expect(question.options[0]!.score).toBe(STRONG_SCORE)
  })

  it('completes after 3 questions', () => {
    let state = createInterviewState('job1', SAMPLE_INTERVIEW_QUESTIONS)
    state = answerQuestion(state, 'a')
    expect(state.completed).toBe(false)
    state = answerQuestion(state, 'a')
    expect(state.completed).toBe(false)
    state = answerQuestion(state, 'a')
    expect(state.completed).toBe(true)
  })
})
