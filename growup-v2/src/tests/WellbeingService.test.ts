import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { applyRoutinePreset, getLifePressure, ROUTINE_PRESETS, simulateWellbeing } from '../application/services/WellbeingService'

describe('WellbeingService', () => {
  it('keeps every routine preset normalized to 100 points', () => {
    Object.values(ROUTINE_PRESETS).forEach(preset => {
      expect(Object.values(preset).reduce((sum, value) => sum + value, 0)).toBe(100)
    })
  })

  it('turns sustained overwork into physical and mental pressure', () => {
    let state = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', birthYear: 1990 })
    state = { ...state, career: { ...state.career, jobId: 'office_worker', weeklyHours: 60 }, character: { ...state.character, attributes: { ...state.character.attributes, stress: 80 } } }
    state = applyRoutinePreset(state, 'ambitious')
    const result = simulateWellbeing(state, 360)
    expect(result.wellbeing.mental).toBeLessThan(state.wellbeing.mental)
    expect(result.character.attributes.stress).toBeGreaterThan(state.character.attributes.stress)
  })

  it('detects critical life conditions', () => {
    const state = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', birthYear: 1990 })
    expect(getLifePressure({ ...state, wellbeing: { ...state.wellbeing, security: 10 } })).toBe('critical')
  })
})
