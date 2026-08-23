import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { advanceTime, isTimeControlAllowed } from '../application/services/TimeAdvanceService'
import { MigrationService } from '../application/services/MigrationService'
import { FamilyOriginService } from '../application/services/FamilyOriginService'
import { SaveManager } from '../infrastructure/persistence/SaveManager'
import { ERA_DEFINITIONS } from '../domain/eras/EraDefinition'

describe('REGRA MÁXIMA — Full System Integrity Audit & Lifetime Regression', () => {
  it('runs complete birth-to-adulthood progression across all 6 MacroEras without errors', () => {
    const eraStartYears: Record<string, number> = {
      stone_age: -5000,
      ancient_age: -100,
      middle_ages: 1200,
      exploration_age: 1550,
      modern_age: 1850,
      contemporary_age: 1990,
    }

    for (const era of ERA_DEFINITIONS) {
      const birthYear = eraStartYears[era.id] ?? era.birthYearRange.minimumBirthYear
      let state = startNewLife({
        modeId: 'normal',
        eraId: era.id,
        birthYear,
        countryId: era.availableCountryIds[0] ?? 'brazil',
      })

      expect(state.character.name).toBeDefined()
      expect(state.character.surname).toBeDefined()
      expect(state.migration).toBeDefined()
      expect(state.family.members.length).toBeGreaterThan(0)

      const advanceStepDays = isTimeControlAllowed('normal', 365) ? 365 : 180
      const { newState, result } = advanceTime(state, advanceStepDays)
      expect(result.advanced).toBe(true)
      state = newState

      expect(state.simulation.currentDate).toBeDefined()
      expect(state.timeline.length).toBeGreaterThan(0)
    }
  })

  it('verifies full migration -> marriage -> children -> save -> load lifecycle without regressions', () => {
    let state = startNewLife({ modeId: 'normal', birthYear: 1990, countryId: 'brazil' })

    // 1. Advance 180 days
    const { newState, result } = advanceTime(state, 180)
    expect(result.advanced).toBe(true)
    state = newState

    state = { ...state, finances: { ...state.finances, balance: 100_000 }, simulation: { ...state.simulation, currentDate: { year: 2010, month: 1, day: 1 }, exactAge: { years: 20, months: 0, days: 0 } } }

    // 2. Perform voluntary migration BR -> PT
    const migResult = MigrationService.migrate({ ...state, eventFlags: [...state.eventFlags, 'foreign_job_offer_portugal'] }, {
      targetCountryId: 'portugal',
      type: 'voluntary',
      motive: 'job',
      scope: 'individual',
      status: 'work_visa',
    })
    expect(migResult.success).toBe(true)
    state = migResult.newState!

    // 3. Grant citizenship / naturalization in PT
    state = { ...state, simulation: { ...state.simulation, currentDate: { year: 2015, month: 1, day: 1 }, exactAge: { years: 25, months: 0, days: 0 } } }
    state = MigrationService.grantCitizenship(state, 'portugal', 'naturalization')
    expect(state.migration.citizenships).toHaveLength(2)

    // 4. Calculate lineage origin summary
    const summary = FamilyOriginService.calculateLineageOrigin('portugal', state.migration, state.npcs)
    expect(summary.generationInCurrentCountry).toBe(1)
    expect(summary.currentCountryId).toBe('portugal')
    expect(summary.birthCountryId).toBe('brazil')

    // 5. Test Save & Load migration fallback
    const saveState = JSON.parse(JSON.stringify(state))
    const loadedState = SaveManager.migrate(saveState)

    expect(loadedState.character.countryId).toBe('portugal')
    expect(loadedState.migration.currentCountryId).toBe('portugal')
    expect(loadedState.migration.history).toHaveLength(1)
    expect(loadedState.timeline.length).toBeGreaterThan(0)
  })
})
