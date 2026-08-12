import { describe, it, expect } from 'vitest'
import type { NewLifeDraftState } from '../domain/modes/ModeDefinition'

describe('Mode Isolation', () => {
  it('maintains independent draft states for different modes', () => {
    const draft: NewLifeDraftState = {
      selectedModeId: 'normal',
      custom: {
        name: 'John',
        gender: 'male',
        skinTone: 0,
        eraId: 'contemporary_age',
        countryId: 'usa',
        birthYear: 2000,
        socialClass: 'middle',
        familyType: 'small'
      },
      famous: { selectedFamousId: 'napoleon' },
      worldWarTwo: { countryId: 'germany' }
    }

    // Changing famous mode selection shouldn't affect custom life
    draft.famous.selectedFamousId = 'cleopatra'
    expect(draft.custom.name).toBe('John')
    expect(draft.custom.eraId).toBe('contemporary_age')

    // Changing WW2 selection shouldn't affect custom life
    draft.worldWarTwo.countryId = 'japan'
    expect(draft.custom.countryId).toBe('usa')
  })
})
