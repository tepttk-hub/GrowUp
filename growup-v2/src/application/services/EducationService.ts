import type { GameState } from '../../domain/GameState'
import { getEducationModel, getAgeStage } from '../../domain/education/EducationDefinition'
import { v4 as uuidv4 } from 'uuid'

export interface EducationEnrollResult {
  success: boolean
  reason?: string
}

export function getAvailableActivitiesForAge(
  state: GameState,
): string[] {
  const eraId = state.eraId ?? 'contemporary_age'
  const model = getEducationModel(eraId)
  const age = state.simulation.exactAge.years
  const stage = getAgeStage(model, age)
  return stage.activities
}

export function isActivityAllowedByAge(
  activityId: string,
  state: GameState,
): { allowed: boolean; reason?: string } {
  const available = getAvailableActivitiesForAge(state)
  if (available.includes(activityId)) return { allowed: true }

  const age = state.simulation.exactAge.years
  if (age < 3) return { allowed: false, reason: 'edu.locked.too_young' }

  // Find which stage has this activity
  const eraId = state.eraId ?? 'contemporary_age'
  const model = getEducationModel(eraId)
  const futureStage = model.stages.find(
    s => s.activities.includes(activityId) && s.minAge > age
  )
  if (futureStage) {
    return { allowed: false, reason: `edu.locked.available_at_age_${futureStage.minAge}` }
  }

  return { allowed: false, reason: 'edu.locked.not_in_era' }
}

export function processExam(
  state: GameState,
  score: number,
): { passed: boolean; newState: GameState; timelineEntry?: object } {
  const passed = score >= 70
  const entry = {
    id: uuidv4(),
    lifeId: state.lifeId,
    occurredAt: { ...state.simulation.currentDate },
    category: 'education',
    titleKey: passed ? 'timeline.exam.passed' : 'timeline.exam.failed',
    descriptionKey: passed ? 'timeline.exam.passed.desc' : 'timeline.exam.failed.desc',
    metadata: { score },
  }
  const newState: GameState = {
    ...state,
    timeline: [...state.timeline, entry],
  }
  return { passed, newState, timelineEntry: entry }
}
