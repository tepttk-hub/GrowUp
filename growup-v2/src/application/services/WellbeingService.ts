import type { GameState, RoutineState, WellbeingState } from '../../domain/GameState'

const clamp = (value: number) => Math.max(0, Math.min(100, value))

export type RoutinePresetId = 'balanced' | 'ambitious' | 'connected' | 'recovery'

export const ROUTINE_PRESETS: Record<RoutinePresetId, RoutineState> = {
  balanced: { work: 20, study: 10, family: 12, relationship: 8, friends: 10, sports: 10, hobbies: 10, rest: 15, personalProjects: 5 },
  ambitious: { work: 32, study: 16, family: 6, relationship: 4, friends: 4, sports: 8, hobbies: 5, rest: 15, personalProjects: 10 },
  connected: { work: 15, study: 8, family: 20, relationship: 15, friends: 15, sports: 5, hobbies: 8, rest: 10, personalProjects: 4 },
  recovery: { work: 8, study: 5, family: 12, relationship: 8, friends: 8, sports: 12, hobbies: 15, rest: 28, personalProjects: 4 },
}

export function createInitialWellbeing(): WellbeingState {
  return { physical: 88, mental: 82, belonging: 72, security: 68, purpose: 60, lastUpdatedDay: 0 }
}

export function applyRoutinePreset(state: GameState, presetId: RoutinePresetId): GameState {
  return { ...state, routine: { ...ROUTINE_PRESETS[presetId] } }
}

export function getWellbeingAverage(wellbeing: WellbeingState): number {
  return (wellbeing.physical + wellbeing.mental + wellbeing.belonging + wellbeing.security + wellbeing.purpose) / 5
}

export function getLifePressure(state: GameState): 'stable' | 'strained' | 'critical' {
  const values = Object.entries(state.wellbeing).filter(([key]) => key !== 'lastUpdatedDay').map(([, value]) => Number(value))
  const average = values.reduce((sum, value) => sum + value, 0) / values.length
  const minimum = Math.min(...values)
  if (minimum < 20 || average < 35) return 'critical'
  if (minimum < 40 || average < 55) return 'strained'
  return 'stable'
}

export function simulateWellbeing(state: GameState, days: number): GameState {
  const months = days / 30
  const routine = state.routine
  const age = state.simulation.exactAge.years
  const employed = !!state.career.jobId
  const workLoad = employed ? (state.career.weeklyHours ?? 40) / 40 : 0
  const debtPressure = state.finances.balance < 0 ? Math.min(12, Math.abs(state.finances.balance) / 100) : 0
  const agePressure = age > 55 ? (age - 55) / 18 : 0

  const next: WellbeingState = {
    physical: clamp(state.wellbeing.physical + ((routine.sports + routine.rest - 22) / 12 - workLoad * .7 - agePressure) * months),
    mental: clamp(state.wellbeing.mental + ((routine.rest + routine.hobbies - 22) / 13 - state.character.attributes.stress / 85 - workLoad * .45) * months),
    belonging: clamp(state.wellbeing.belonging + ((routine.family + routine.relationship + routine.friends - 25) / 14 - .4) * months),
    security: clamp(state.wellbeing.security + ((employed ? 1.2 : -.7) + (state.finances.balance > 500 ? .6 : 0) - debtPressure) * months),
    purpose: clamp(state.wellbeing.purpose + ((routine.work + routine.study + routine.personalProjects - 24) / 16 + (state.narrative.dreams.some(dream => dream.status === 'active') ? .5 : 0)) * months),
    lastUpdatedDay: state.simulation.dayOfSimulation,
  }

  const average = getWellbeingAverage(next)
  const criticalCount = [next.physical, next.mental, next.belonging, next.security, next.purpose].filter(value => value < 25).length
  const healthDelta = (next.physical < 30 ? -1.6 : next.physical > 75 ? .2 : 0) * months
  const happinessDelta = ((average - 50) / 40 - criticalCount * .8) * months
  const stressDelta = ((60 - next.mental) / 25 + (50 - next.security) / 35 + workLoad * 1.05 - routine.rest / 80) * months

  return {
    ...state,
    wellbeing: next,
    character: {
      ...state.character,
      attributes: {
        ...state.character.attributes,
        health: clamp(state.character.attributes.health + healthDelta),
        happiness: clamp(state.character.attributes.happiness + happinessDelta),
        stress: clamp(state.character.attributes.stress + stressDelta),
        energy: clamp(state.character.attributes.energy + (next.physical - 50) / 15 * months),
      },
    },
    career: employed && (next.mental < 35 || next.physical < 30)
      ? { ...state.career, performance: clamp(state.career.performance - 1.5 * months) }
      : state.career,
  }
}
