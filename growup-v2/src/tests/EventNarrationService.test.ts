import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { presentEvent } from '../application/services/EventNarrationService'
import { CONTEMPORARY_EVENTS } from '../data/events/EventDatabase'

describe('procedural event presentation', () => {
  it('replaces generated filler with a concrete readable scene', () => {
    const state = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', birthYear: 1990 })
    const event = CONTEMPORARY_EVENTS.find(item => item.descriptionKey.includes('A situação exige uma decisão'))!
    const result = presentEvent(event, state)
    expect(result.descriptionKey).not.toContain('A situação exige uma decisão')
    expect(result.descriptionKey.length).toBeGreaterThan(80)
    expect(result.choices.every(choice => !choice.textKey.includes('Agir imediatamente e assumir os riscos'))).toBe(true)
  })
})
