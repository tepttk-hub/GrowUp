import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { MigrationService } from '../application/services/MigrationService'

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
    const initialState = startNewLife({ modeId: 'normal', countryId: 'brazil' })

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
    const initialState = startNewLife({ modeId: 'normal', countryId: 'brazil' })
    const migrated = MigrationService.migrate(initialState, {
      targetCountryId: 'france',
      type: 'permanent',
      motive: 'economy',
      scope: 'individual',
      status: 'permanent_resident',
    }).newState!

    const naturalized = MigrationService.grantCitizenship(migrated, 'france', 'naturalization')

    expect(naturalized.migration.citizenships).toHaveLength(2)
    expect(naturalized.migration.citizenships.map(c => c.countryId)).toContain('brazil')
    expect(naturalized.migration.citizenships.map(c => c.countryId)).toContain('france')
    expect(naturalized.migration.residenceStatus).toBe('citizen')
  })

  it('supports multiple migrations and return to birth country (BR -> PT -> FR -> BR)', () => {
    let state = startNewLife({ modeId: 'normal', countryId: 'brazil' })

    state = MigrationService.migrate(state, {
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
})
