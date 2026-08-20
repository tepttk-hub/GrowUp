import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { applyForForeignJobOffer, meetNewPerson } from '../application/services/PhoneService'

const adult = () => {
  const state = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', countryId: 'brazil', birthYear: 1990, random: () => .5 })
  return { ...state, simulation: { ...state.simulation, currentDate: { year: 2020, month: 4, day: 5 }, exactAge: { years: 30, months: 0, days: 0 } }, reputations: { ...state.reputations, professional: 70 }, career: { ...state.career, experience: 80 } }
}

describe('Phone opportunities', () => {
  it('creates a persistent foreign job offer for a strong adult profile', () => {
    const result = applyForForeignJobOffer(adult(), 'germany', () => .9)
    expect(result.success).toBe(true)
    expect(result.state.eventFlags).toContain('foreign_job_offer_germany')
  })

  it('adds a new social contact without making them an automatic partner', () => {
    const state = adult()
    const result = meetNewPerson(state, () => .6)
    expect(result.success).toBe(true)
    expect(result.state.npcs.length).toBe(state.npcs.length + 1)
    expect(result.state.relationships.romanticPartnerId).toBeNull()
    expect(result.state.relationships.datingPartnerId).toBeNull()
  })
})
