import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { advanceTime } from '../application/services/TimeAdvanceService'
import { applyRoutinePreset, type RoutinePresetId } from '../application/services/WellbeingService'

const presets: RoutinePresetId[] = ['balanced', 'ambitious', 'connected', 'recovery']
const countries = ['brazil', 'usa', 'germany', 'japan', 'china']

describe('100 automated life simulations', () => {
  it('keeps the simulation finite, bounded and playable across long lives', () => {
    for (let index = 0; index < 100; index++) {
      let state = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', birthYear: 1910 + index, countryId: countries[index % countries.length], random: () => ((index * 37 + 17) % 100) / 100 })
      state = applyRoutinePreset(state, presets[index % presets.length]!)
      for (let year = 0; year < 90 && state.status === 'active'; year++) {
        const result = advanceTime(state, 365)
        expect(result.result.advanced).toBe(true)
        state = result.newState
        const values = [...Object.values(state.character.attributes), state.finances.balance, ...Object.values(state.wellbeing)]
        expect(values.every(Number.isFinite)).toBe(true)
        expect([state.wellbeing.physical, state.wellbeing.mental, state.wellbeing.belonging, state.wellbeing.security, state.wellbeing.purpose].every(value => value >= 0 && value <= 100)).toBe(true)
      }
      expect(state.simulation.dayOfSimulation).toBeGreaterThan(0)
    }
  }, 30_000)
})
