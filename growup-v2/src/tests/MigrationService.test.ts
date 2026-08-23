import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { MigrationService } from '../application/services/MigrationService'

const adultLife = (countryId = 'brazil') => {
  const state = startNewLife({ modeId: 'normal', countryId, birthYear: 1990 })
  return { ...state, finances: { ...state.finances, balance: 100_000 }, simulation: { ...state.simulation, currentDate: { year: 2010, month: 1, day: 1 }, exactAge: { years: 20, months: 0, days: 0 } } }
}

describe('MigrationService', () => {
  it('creates initial migration state with Jus Soli & Jus Sanguinis correctly', () => {
    const state = startNewLife({ modeId: 'normal', countryId: 'brazil' })

    expect(state.migration).toBeDefined()
    expect(state.migration.birthCountryId).toBe('brazil')
    expect(state.migration.currentCountryId).toBe('brazil')
    expect(state.migration.residenceStatus).toBe('citizen')
    expect(state.migration.citizenships).toHaveLength(1)
    expect(state.migration.citizenships[0].countryId).toBe('brazil')
    expect(state.migration.citizenships[0].type).toBe('birth_right')
    expect(state.migration.history).toHaveLength(0)
  })

  it('performs voluntary migration from Brazil to Portugal and logs to history and timeline', () => {
    const initialState = { ...adultLife(), eventFlags: ['foreign_job_offer_portugal'] }

    const result = MigrationService.migrate(initialState, {
      targetCountryId: 'portugal',
      type: 'voluntary',
      motive: 'job',
      scope: 'individual',
      status: 'work_visa',
    })

    expect(result.success).toBe(true)
    const state = result.newState!

    expect(state.character.countryId).toBe('portugal')
    expect(state.migration.currentCountryId).toBe('portugal')
    expect(state.migration.residenceStatus).toBe('work_visa')
    expect(state.migration.history).toHaveLength(1)
    expect(state.migration.currentCityId).toBeTruthy()
    expect(state.finances.balance).toBeLessThan(initialState.finances.balance)

    const record = state.migration.history[0]
    expect(record.fromCountryId).toBe('brazil')
    expect(record.toCountryId).toBe('portugal')
    expect(record.motive).toBe('job')
    expect(record.type).toBe('voluntary')

    // Timeline entry must be appended
    const timelineMigration = state.timeline.find(t => t.category === 'migration')
    expect(timelineMigration).toBeDefined()
    expect(timelineMigration?.metadata?.fromCountryId).toBe('brazil')
    expect(timelineMigration?.metadata?.toCountryId).toBe('portugal')
  })

  it('allows naturalization without losing original citizenship (dual citizenship)', () => {
    const initialState = adultLife()
    const migrated = MigrationService.migrate(initialState, {
      targetCountryId: 'france',
      type: 'permanent',
      motive: 'economy',
      scope: 'individual',
      status: 'temporary_resident',
    }).newState!

    const eligible = { ...migrated, simulation: { ...migrated.simulation, currentDate: { year: 2015, month: 1, day: 1 }, exactAge: { years: 25, months: 0, days: 0 } } }
    const naturalized = MigrationService.grantCitizenship(eligible, 'france', 'naturalization')

    expect(naturalized.migration.citizenships).toHaveLength(2)
    expect(naturalized.migration.citizenships.map(c => c.countryId)).toContain('brazil')
    expect(naturalized.migration.citizenships.map(c => c.countryId)).toContain('france')
    expect(naturalized.migration.residenceStatus).toBe('citizen')
  })

  it('supports multiple migrations and return to birth country (BR -> PT -> FR -> BR)', () => {
    let state = { ...adultLife(), eventFlags: ['foreign_job_offer_portugal'] }

    state = MigrationService.migrate({ ...state, education: { ...state.education, isEnrolled: true, level: 'higher', currentCourseId: 'business' } }, {
      targetCountryId: 'portugal',
      type: 'voluntary',
      motive: 'job',
      scope: 'individual',
      status: 'work_visa',
    }).newState!

    state = MigrationService.migrate(state, {
      targetCountryId: 'france',
      type: 'voluntary',
      motive: 'education',
      scope: 'individual',
      status: 'student_visa',
    }).newState!

    // Return to Brazil
    state = MigrationService.migrate(state, {
      targetCountryId: 'brazil',
      type: 'permanent',
      motive: 'return',
      scope: 'individual',
      status: 'citizen',
    }).newState!

    expect(state.character.countryId).toBe('brazil')
    expect(state.migration.currentCountryId).toBe('brazil')
    expect(state.migration.history).toHaveLength(3)

    expect(state.migration.history[0].fromCountryId).toBe('brazil')
    expect(state.migration.history[0].toCountryId).toBe('portugal')

    expect(state.migration.history[1].fromCountryId).toBe('portugal')
    expect(state.migration.history[1].toCountryId).toBe('france')

    expect(state.migration.history[2].fromCountryId).toBe('france')
    expect(state.migration.history[2].toCountryId).toBe('brazil')
  })

  it('blocks a newborn from migrating alone', () => {
    const state = startNewLife({ modeId: 'normal', countryId: 'brazil' })
    const result = MigrationService.migrate(state, { targetCountryId: 'germany', type: 'permanent', motive: 'family_reunion', scope: 'individual', status: 'permanent_resident' })
    expect(result.success).toBe(false)
    expect(result.error).toContain('Menores de 18 anos')
  })

  it('requires a foreign offer before granting a work visa', () => {
    const blocked = MigrationService.migrate(adultLife(), { targetCountryId: 'germany', type: 'voluntary', motive: 'job', scope: 'individual', status: 'work_visa' })
    expect(blocked.success).toBe(false)
    expect(blocked.error).toContain('oferta de trabalho')
    const approved = MigrationService.migrate({ ...adultLife(), eventFlags: ['foreign_job_offer_germany'] }, { targetCountryId: 'germany', type: 'voluntary', motive: 'job', scope: 'individual', status: 'work_visa' })
    expect(approved.success).toBe(true)
    expect(approved.newState?.eventFlags).not.toContain('foreign_job_offer_germany')
  })
})
