import { describe, it, expect } from 'vitest'
import { getEducationModel, getAgeStage, EDUCATION_MODELS } from '../domain/education/EducationDefinition'
import { getAvailableActivitiesForAge, isActivityAllowedByAge } from '../application/services/EducationService'
import { startNewLife } from '../application/services/NewLifeService'

function stateWithAge(age: number, eraId = 'contemporary_age') {
  const state = startNewLife({ modeId: 'normal', eraId, birthYear: 1990 })
  return {
    ...state,
    eraId,
    simulation: {
      ...state.simulation,
      exactAge: { years: age, months: 0, days: 0 },
    },
  }
}

describe('Education System', () => {
  it('returns modern model for contemporary_age', () => {
    const model = getEducationModel('contemporary_age')
    expect(model.id).toBe('modern')
  })

  it('returns medieval model for middle_ages', () => {
    const model = getEducationModel('middle_ages')
    expect(model.id).toBe('medieval')
  })

  it('infants (age 0-3) have no activities', () => {
    const model = EDUCATION_MODELS.modern
    const stage = getAgeStage(model, 2)
    expect(stage.isAutomatic).toBe(true)
    expect(stage.activities).toHaveLength(0)
  })

  it('ages 4-5 have play activities', () => {
    const state = stateWithAge(5)
    const activities = getAvailableActivitiesForAge(state)
    expect(activities).toContain('play')
  })

  it('ages 9-12 have team_sports', () => {
    const state = stateWithAge(10)
    const activities = getAvailableActivitiesForAge(state)
    expect(activities).toContain('team_sports')
  })

  it('reading not available before age 6', () => {
    const state = stateWithAge(5)
    const result = isActivityAllowedByAge('reading', state)
    expect(result.allowed).toBe(false)
  })

  it('reading available at age 6', () => {
    const state = stateWithAge(6)
    const activities = getAvailableActivitiesForAge(state)
    expect(activities).toContain('reading')
  })

  it('medieval era has religious_reading not team_sports', () => {
    const state = stateWithAge(10, 'middle_ages')
    const activities = getAvailableActivitiesForAge(state)
    expect(activities).toContain('religious_reading')
    expect(activities).not.toContain('team_sports')
  })

  it('lock reason explains why activity is blocked', () => {
    const state = stateWithAge(4)
    const result = isActivityAllowedByAge('team_sports', state)
    expect(result.allowed).toBe(false)
    expect(result.reason).toBeTruthy()
  })
})
