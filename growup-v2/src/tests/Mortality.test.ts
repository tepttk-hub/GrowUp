import { describe, expect, it } from 'vitest'
import { evaluateMortality } from '../application/services/MortalityService'
import { advanceTime } from '../application/services/TimeAdvanceService'
import { startNewLife } from '../application/services/NewLifeService'

describe('Mortality', () => {
  it('ends a life when health reaches zero', () => {
    const state = startNewLife({ modeId: 'normal' })
    state.character.attributes.health = 0
    const result = evaluateMortality(state, 30, () => 1)
    expect(result.status).toBe('dead')
    expect(result.lifeEnd?.cause).toBe('health_failure')
    expect(result.timeline.at(-1)?.category).toBe('death')
  })

  it('allows natural death at advanced age', () => {
    const state = startNewLife({ modeId: 'normal' })
    const elderly = { ...state, simulation: { ...state.simulation, exactAge: { years: 100, months: 0, days: 0 } } }
    const result = evaluateMortality(elderly, 365, () => 0)
    expect(result.status).toBe('dead')
    expect(result.lifeEnd?.cause).toBe('natural_causes')
  })

  it('does not kill a healthy young character arbitrarily', () => {
    const state = startNewLife({ modeId: 'normal' })
    expect(evaluateMortality(state, 365, () => 0).status).toBe('active')
  })

  it('blocks time advancement after death', () => {
    const state = { ...startNewLife({ modeId: 'normal' }), status: 'dead' as const }
    const result = advanceTime(state, 365)
    expect(result.result).toEqual({ advanced: false, reason: 'character_dead' })
  })
})
