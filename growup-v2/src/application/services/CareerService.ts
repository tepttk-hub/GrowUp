import type { GameState } from '../../domain/GameState'
import type { JobDefinition } from '../../domain/careers/JobDefinition'
import { isEmploymentUnlocked, calculateMonthlyTax } from '../../domain/finances/FinanceRules'
import { v4 as uuidv4 } from 'uuid'

export interface JobApplicationResult {
  canApply: boolean
  reason?: string
}

export function canApplyForJob(
  job: JobDefinition,
  state: GameState,
): JobApplicationResult {
  const age = state.simulation.exactAge.years

  if (!isEmploymentUnlocked(age)) {
    return { canApply: false, reason: 'career.locked.under_16' }
  }

  if (age < job.minimumAge) {
    return { canApply: false, reason: `career.locked.min_age_${job.minimumAge}` }
  }

  if (job.countryIds.length > 0 && !job.countryIds.includes(state.character.countryId)) {
    return { canApply: false, reason: 'career.locked.wrong_country' }
  }

  if (job.eraIds.length > 0 && state.eraId && !job.eraIds.includes(state.eraId)) {
    return { canApply: false, reason: 'career.locked.wrong_era' }
  }

  if (job.skillsRequired) {
    for (const [skillId, required] of Object.entries(job.skillsRequired)) {
      const current = state.skills.skills[skillId]?.level ?? 0
      if (current < required) {
        return { canApply: false, reason: `career.locked.skill_${skillId}` }
      }
    }
  }

  return { canApply: true }
}

export function processMonthlyIncome(
  state: GameState,
  job: JobDefinition,
): GameState {
  if (!state.career.jobId) return state

  const tax = calculateMonthlyTax(job.monthlySalary, state.eraId ?? 'contemporary_age')
  const netIncome = job.monthlySalary - tax

  const transaction = {
    date: { ...state.simulation.currentDate },
    description: `income.monthly.${job.id}`,
    amount: netIncome,
    type: 'income' as const,
  }

  const taxTransaction = tax > 0 ? {
    date: { ...state.simulation.currentDate },
    description: 'income.tax',
    amount: -tax,
    type: 'expense' as const,
  } : null

  const timelineEntry = {
    id: uuidv4(),
    lifeId: state.lifeId,
    occurredAt: { ...state.simulation.currentDate },
    category: 'career',
    titleKey: 'timeline.income.received',
    descriptionKey: 'timeline.income.received.desc',
    metadata: { jobId: job.id, gross: job.monthlySalary, tax, net: netIncome },
  }

  return {
    ...state,
    finances: {
      ...state.finances,
      balance: state.finances.balance + netIncome,
      transactions: [
        ...state.finances.transactions,
        transaction,
        ...(taxTransaction ? [taxTransaction] : []),
      ],
    },
    timeline: [...state.timeline, timelineEntry],
  }
}

export function hireCharacter(
  state: GameState,
  job: JobDefinition,
): GameState {
  const entry = {
    id: uuidv4(),
    lifeId: state.lifeId,
    occurredAt: { ...state.simulation.currentDate },
    category: 'career',
    titleKey: 'timeline.hired',
    descriptionKey: 'timeline.hired.desc',
    metadata: { jobId: job.id },
  }
  return {
    ...state,
    career: {
      ...state.career,
      jobId: job.id,
      jobTitle: job.titleKey,
      salary: job.monthlySalary,
      performance: 50,
      cooldownDays: 30,
    },
    timeline: [...state.timeline, entry],
  }
}
