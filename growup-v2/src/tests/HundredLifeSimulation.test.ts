import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { advanceTime } from '../application/services/TimeAdvanceService'
import { applyRoutinePreset, type RoutinePresetId } from '../application/services/WellbeingService'
import { GAME_EVENTS } from '../data/events/GameEventCatalog'
import { pickAndTriggerEvent, resolveEventChoice } from '../application/services/EventEngine'
import { ERA_DEFINITIONS } from '../domain/eras/EraDefinition'

const presets: RoutinePresetId[] = ['balanced', 'ambitious', 'connected', 'recovery']
const birthYears: Record<string, number> = {
  stone_age: -8000,
  ancient_age: -1200,
  middle_ages: 900,
  exploration_age: 1500,
  modern_age: 1780,
  contemporary_age: 1940,
}

const seededRandom = (seed: number) => {
  let state = seed || 1
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0x100000000
  }
}

describe('1,000 automated life simulations', () => {
  it('plays 1,000 event-driven lives across every era without corrupting state', () => {
    const triggeredIds = new Set<string>()
    let resolvedEvents = 0
    for (let index = 0; index < 1_000; index++) {
      const era = ERA_DEFINITIONS[index % ERA_DEFINITIONS.length]!
      const random = seededRandom(index + 101)
      let state = startNewLife({
        modeId: 'normal',
        eraId: era.id,
        birthYear: birthYears[era.id]! + (index % 20),
        countryId: era.availableCountryIds[index % era.availableCountryIds.length],
        random,
      })
      state = applyRoutinePreset(state, presets[index % presets.length]!)
      for (let year = 0; year < 75 && state.status === 'active'; year++) {
        const result = advanceTime(state, 365)
        expect(result.result.advanced).toBe(true)
        state = result.newState
        const eventResult = pickAndTriggerEvent(GAME_EVENTS, state, random)
        if (!eventResult.triggered) {
          throw new Error(`No event for life ${index}, era ${era.id}, age ${state.simulation.exactAge.years}: ${JSON.stringify(eventResult.diagnostics)}`)
        }
        state = eventResult.newState
        const pending = state.pendingEvent!
        triggeredIds.add(pending.eventId)
        const choice = pending.choices[(year + index) % pending.choices.length]!
        state = resolveEventChoice(state, choice.id)
        resolvedEvents++
        const values = [...Object.values(state.character.attributes), state.finances.balance, ...Object.values(state.wellbeing)]
        expect(values.every(Number.isFinite)).toBe(true)
        expect([state.wellbeing.physical, state.wellbeing.mental, state.wellbeing.belonging, state.wellbeing.security, state.wellbeing.purpose].every(value => value >= 0 && value <= 100)).toBe(true)
        expect(state.pendingEvent).toBeUndefined()
      }
      expect(state.simulation.dayOfSimulation).toBeGreaterThan(0)
    }
    expect(resolvedEvents).toBeGreaterThan(25_000)
    expect(triggeredIds.size).toBeGreaterThan(1000)
  }, 120_000)
})
