import { describe, it, expect } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'

describe('Character Name System', () => {
  it('preserves name without adding Morgan', () => {
    const state = startNewLife({ modeId: 'normal', characterName: 'Pablo', characterSurname: '' })
    expect(state.character.name).toBe('Pablo')
    expect(state.character.surname).toBe('')
    expect(state.timeline[0]?.metadata?.['name']).toBe('Pablo')
  })

  it('preserves accents and multiple words', () => {
    const state = startNewLife({ modeId: 'normal', characterName: 'Ana Clara', characterSurname: 'd’Ávila' })
    expect(state.character.name).toBe('Ana Clara')
    expect(state.character.surname).toBe('d’Ávila')
    expect(state.timeline[0]?.metadata?.['name']).toBe('Ana Clara d’Ávila')
  })

  it('Custom Life never adds surname if not provided', () => {
    const state = startNewLife({ modeId: 'normal', characterName: 'John' })
    expect(state.character.name).toBe('John')
    expect(state.character.surname).toBe('')
  })
})
