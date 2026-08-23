import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { FamilyOriginService } from '../application/services/FamilyOriginService'
import { MigrationService } from '../application/services/MigrationService'
import type { NPC } from '../domain/characters/NPC'

describe('FamilyOriginService', () => {
  it('calculates 1st generation when main character migrates directly', () => {
    let state = startNewLife({ modeId: 'normal', countryId: 'brazil', birthYear: 1990 })
    state = { ...state, finances: { ...state.finances, balance: 100_000 }, simulation: { ...state.simulation, currentDate: { year: 2010, month: 1, day: 1 }, exactAge: { years: 20, months: 0, days: 0 } } }

    state = MigrationService.migrate({ ...state, eventFlags: ['foreign_job_offer_france'] }, {
      targetCountryId: 'france',
      type: 'voluntary',
      motive: 'job',
      scope: 'individual',
      status: 'work_visa',
    }).newState!

    const summary = FamilyOriginService.calculateLineageOrigin('france', state.migration, state.npcs)

    expect(summary.generationInCurrentCountry).toBe(1)
    expect(summary.birthCountryId).toBe('brazil')
    expect(summary.currentCountryId).toBe('france')
  })

  it('calculates 2nd generation when character is born in Brazil but father was born in Italy', () => {
    const state = startNewLife({ modeId: 'normal', countryId: 'brazil' })

    // Simulate father born in Italy who migrated to Brazil
    const fatherNpc: NPC = {
      id: `${state.lifeId}-father`,
      name: 'Giuseppe',
      surname: 'Rossi',
      gender: 'male',
      birthYear: 1960,
      countryId: 'brazil',
      relation: 'parent',
      affinity: 80,
      personality: { openness: 50, conscientiousness: 50, extraversion: 50, agreeableness: 50, neuroticism: 50 },
      memories: [],
      status: 'alive',
      personalEvents: [],
      migration: MigrationService.createInitialState('italy', { year: 1960, month: 1, day: 1 }),
    }

    // Migrate father to Brazil
    fatherNpc.migration = MigrationService.migrate({
      ...state,
      character: { ...state.character, countryId: 'italy' },
      migration: fatherNpc.migration!,
      finances: { ...state.finances, balance: 100_000 },
      simulation: { ...state.simulation, currentDate: { year: 1990, month: 1, day: 1 }, exactAge: { years: 30, months: 0, days: 0 } },
    }, {
      targetCountryId: 'brazil',
      type: 'permanent',
      motive: 'job',
      scope: 'individual',
      status: 'temporary_resident',
    }).newState!.migration

    const npcs = [fatherNpc]
    const summary = FamilyOriginService.calculateLineageOrigin('brazil', state.migration, npcs)

    expect(summary.generationInCurrentCountry).toBe(2)
    expect(summary.ancestralCountries).toContain('italy')
    expect(summary.bloodRightCitizenships).toContain('italy')
  })

  it('enriches any procedural NPC with migration state and cultural origin', () => {
    const rawNpc: NPC = {
      id: 'npc-123',
      name: 'Lucas',
      surname: 'Silva',
      gender: 'male',
      birthYear: 1995,
      countryId: 'portugal',
      relation: 'friend',
      affinity: 70,
      personality: { openness: 50, conscientiousness: 50, extraversion: 50, agreeableness: 50, neuroticism: 50 },
      memories: [],
      status: 'alive',
      personalEvents: [],
    }

    const enriched = FamilyOriginService.enrichNPCWithMigration(rawNpc, 1995, 'portugal')

    expect(enriched.migration).toBeDefined()
    expect(enriched.migration?.birthCountryId).toBe('portugal')
    expect(enriched.culturalOrigin?.primaryCulture).toBe('portugal')
  })
})
