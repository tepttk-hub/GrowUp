import type { GameState } from '../../domain/GameState'
import {
  addDays, addMonths, addYears,
  compareDates,
} from '../../domain/time/SimulationDate'
import { calculateExactAge } from '../../domain/time/ExactAge'
import type { GameModeId } from '../../domain/modes/ModeDefinition'
import { MODE_DEFINITIONS } from '../../domain/modes/ModeDefinition'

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
): { newState: GameState; result: TimeAdvanceResult } {
  if (state.status !== 'active') {
    return { newState: state, result: { advanced: false, reason: 'character_dead' } }
  }

  if (state.pendingEvent) {
    return { newState: state, result: { advanced: false, reason: 'pending_event' } }
  }

  if (!isTimeControlAllowed(state.modeId as GameModeId, days)) {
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
      return { newState: state, result: { advanced: false, reason: 'ww2_ended' } }
    }
  }

  const newDate = addDays(state.simulation.currentDate, days)
  const newExactAge = calculateExactAge(state.character.birthDate, newDate)

  const newState: GameState = {
    ...state,
    simulation: {
      ...state.simulation,
      currentDate: newDate,
      exactAge: newExactAge,
      dayOfSimulation: state.simulation.dayOfSimulation + days,
    },
  }

  return { newState, result: { advanced: true, daysProcessed: days } }
}
