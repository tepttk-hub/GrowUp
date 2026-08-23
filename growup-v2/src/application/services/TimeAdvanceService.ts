import type { GameState } from '../../domain/GameState'
import {
  addDays,
  compareDates,
} from '../../domain/time/SimulationDate'
import { calculateExactAge } from '../../domain/time/ExactAge'
import type { GameModeId } from '../../domain/modes/ModeDefinition'
import { MODE_DEFINITIONS } from '../../domain/modes/ModeDefinition'
import { simulatePersistentWorld } from './WorldSimulationService'
import { simulateLifeDevelopment } from './LifeDevelopmentService'
import { processEconomicCycle, simulateCompanies } from './CompanySimulationService'
import { refreshJobMarket } from './LaborMarketService'
import { simulateFamilyLife } from './FamilyLifeService'
import { evaluateMortality } from './MortalityService'
import { simulateCareer } from './CareerService'
import { simulateWellbeing } from './WellbeingService'
import { simulateSocialDevelopment } from './SocialDevelopmentService'
import { simulateDevelopment } from './DevelopmentService'
import { simulateRelationshipInitiative } from './RelationshipInitiativeService'
import { simulateEducationProgress } from './EducationService'
import { simulateLegalConsequences } from './CivicActionService'

export type TimeAdvanceResult =
  | { advanced: true; daysProcessed: number }
  | { advanced: false; reason: 'pending_event' | 'character_dead' | 'ww2_ended' | 'ww2_control_blocked' | 'non_ww2_control_blocked' }

/**
 * Validates that the time control button is valid for the current mode.
 * WWII: only day(1), week(7), month(~30) controls.
 * Non-WWII: only 6-month(180) and 1-year(365) controls.
 */
export function isTimeControlAllowed(modeId: GameModeId, days: number): boolean {
  const mode = MODE_DEFINITIONS[modeId]
  if (!mode) return false

  if (mode.timeControlGranularity === 'fine') {
    // WW2 mode: fine controls only (up to ~30 days)
    return days <= 31
  } else {
    // All other modes: coarse controls only (>= 180 days)
    return days >= 180
  }
}

export function advanceTime(
  state: GameState,
  days: number,
  internalSlice = false,
): { newState: GameState; result: TimeAdvanceResult } {
  if (state.status !== 'active') {
    return { newState: state, result: { advanced: false, reason: 'character_dead' } }
  }

  if (state.pendingEvent) {
    return { newState: state, result: { advanced: false, reason: 'pending_event' } }
  }

  if (!internalSlice && !isTimeControlAllowed(state.modeId as GameModeId, days)) {
    const mode = MODE_DEFINITIONS[state.modeId as GameModeId]
    if (mode?.timeControlGranularity === 'fine') {
      return { newState: state, result: { advanced: false, reason: 'ww2_control_blocked' } }
    }
    return { newState: state, result: { advanced: false, reason: 'non_ww2_control_blocked' } }
  }

  // WW2 end date check
  const mode = MODE_DEFINITIONS[state.modeId as GameModeId]
  if (mode?.fixedEndYear) {
    const endDate = { year: mode.fixedEndYear, month: 12, day: 31 }
    if (compareDates(state.simulation.currentDate, endDate) >= 0) {
      const alreadyCompleted = state.achievements.some(achievement => achievement.id === 'ww2_completed')
      const completedState: GameState = {
        ...state,
        status: 'completed',
        simulation: {
          ...state.simulation,
          currentDate: endDate,
          exactAge: calculateExactAge(state.character.birthDate, endDate),
        },
        achievements: alreadyCompleted
          ? state.achievements
          : [...state.achievements, { id: 'ww2_completed', unlockedAt: { ...endDate } }],
        timeline: alreadyCompleted
          ? state.timeline
          : [...state.timeline, {
              id: `ww2-completed-${state.lifeId}`,
              lifeId: state.lifeId,
              occurredAt: { ...endDate },
              category: 'achievement',
              titleKey: 'timeline.ww2.completed.title',
              descriptionKey: 'timeline.ww2.completed.description',
            }],
      }
      return { newState: completedState, result: { advanced: false, reason: 'ww2_ended' } }
    }
  }

  const newDate = addDays(state.simulation.currentDate, days)
  const endDate = mode?.fixedEndYear
    ? { year: mode.fixedEndYear, month: 12, day: 31 }
    : undefined
  const reachedModeEnd = endDate !== undefined && compareDates(newDate, endDate) >= 0
  const effectiveDate = reachedModeEnd ? endDate : newDate
  let processedDays = days
  if (reachedModeEnd) {
    processedDays = 0
    let cursor = state.simulation.currentDate
    while (compareDates(cursor, effectiveDate) < 0) {
      cursor = addDays(cursor, 1)
      processedDays++
    }
  }
  const newExactAge = calculateExactAge(state.character.birthDate, effectiveDate)

  const achievements = reachedModeEnd && !state.achievements.some(a => a.id === 'ww2_completed')
    ? [...state.achievements, { id: 'ww2_completed', unlockedAt: { ...effectiveDate } }]
    : state.achievements

  const timeline = reachedModeEnd && !state.achievements.some(a => a.id === 'ww2_completed')
    ? [...state.timeline, {
        id: `ww2-completed-${state.lifeId}`,
        lifeId: state.lifeId,
        occurredAt: { ...effectiveDate },
        category: 'achievement',
        titleKey: 'timeline.ww2.completed.title',
        descriptionKey: 'timeline.ww2.completed.description',
      }]
    : state.timeline

  const simulatedState: GameState = simulateDevelopment(simulateSocialDevelopment(simulateWellbeing(simulateCareer(simulateFamilyLife(refreshJobMarket(processEconomicCycle(simulateCompanies(simulateLifeDevelopment(simulatePersistentWorld({
    ...state,
    simulation: {
      ...state.simulation,
      currentDate: effectiveDate,
      exactAge: newExactAge,
      dayOfSimulation: state.simulation.dayOfSimulation + processedDays,
    },
    achievements,
    timeline,
    status: reachedModeEnd ? 'completed' : state.status,
  }, processedDays), processedDays), processedDays), processedDays)), processedDays), processedDays), processedDays), state.simulation.exactAge.years), state.simulation.exactAge.years)
  const educatedState = simulateEducationProgress(simulateLegalConsequences(simulatedState, processedDays), processedDays)
  const initiativeState = reachedModeEnd ? educatedState : simulateRelationshipInitiative(educatedState, processedDays)
  const newState = reachedModeEnd ? initiativeState : evaluateMortality(initiativeState, processedDays)

  return { newState, result: { advanced: true, daysProcessed: processedDays } }
}
