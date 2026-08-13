import type { GameState } from '../../domain/GameState'
import { getEducationModel, getAgeStage } from '../../domain/education/EducationDefinition'
import { v4 as uuidv4 } from 'uuid'

export interface EducationEnrollResult {
  success: boolean
  reason?: string
  newState?: GameState
}

function levelForAge(age: number): GameState['education']['level'] {
  if (age < 4) return 'none'
  if (age < 6) return 'early_childhood'
  if (age < 13) return 'primary'
  if (age < 18) return 'secondary'
  return 'higher'
}

export function enrollInEducation(state: GameState): EducationEnrollResult {
  if (state.education.isEnrolled) return { success: false, reason: 'edu.already_enrolled' }
  const level = levelForAge(state.simulation.exactAge.years)
  if (level === 'none') return { success: false, reason: 'edu.too_young' }
  const entry = {
    id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate },
    category: 'education', titleKey: 'edu.timeline.enrolled', descriptionKey: `edu.level.${level}`,
  }
  return {
    success: true,
    newState: {
      ...state,
      education: { ...state.education, isEnrolled: true, level, progress: 0, performance: Math.max(50, state.education.performance) },
      timeline: [...state.timeline, entry],
    },
  }
}

export function leaveEducation(state: GameState): EducationEnrollResult {
  if (!state.education.isEnrolled) return { success: false, reason: 'edu.not_enrolled' }
  return { success: true, newState: { ...state, education: { ...state.education, isEnrolled: false } } }
}

export function studyAtSchool(state: GameState): EducationEnrollResult {
  if (!state.education.isEnrolled) return { success: false, reason: 'edu.not_enrolled' }
  if (state.character.attributes.energy < 10) return { success: false, reason: 'edu.not_enough_energy' }
  const performanceGain = Math.max(2, Math.round((state.character.attributes.discipline - state.character.attributes.stress / 2) / 20))
  const progress = Math.min(100, state.education.progress + 8)
  const graduated = progress >= 100
  const entry = {
    id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate },
    category: 'education', titleKey: graduated ? 'edu.timeline.completed' : 'edu.timeline.studied',
    descriptionKey: graduated ? `edu.level.${state.education.level}` : 'edu.timeline.studied.desc',
  }
  return {
    success: true,
    newState: {
      ...state,
      character: { ...state.character, attributes: {
        ...state.character.attributes,
        energy: Math.max(0, state.character.attributes.energy - 10),
        stress: Math.min(100, state.character.attributes.stress + 2),
        intelligence: Math.min(100, state.character.attributes.intelligence + 1),
        discipline: Math.min(100, state.character.attributes.discipline + 1),
      } },
      education: {
        ...state.education,
        progress,
        performance: Math.min(100, state.education.performance + performanceGain),
        isEnrolled: graduated ? false : state.education.isEnrolled,
      },
      timeline: [...state.timeline, entry],
    },
  }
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
