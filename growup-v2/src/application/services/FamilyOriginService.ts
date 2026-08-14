import type { NPC } from '../../domain/characters/NPC'
import type { MigrationState } from '../../domain/migration/MigrationDefinition'
import { MigrationService } from './MigrationService'

export interface LineageOriginSummary {
  birthCountryId: string
  currentCountryId: string
  ancestralCountries: string[]
  generationInCurrentCountry: number
  bloodRightCitizenships: string[]
  ethnicLineages: string[]
  familyMigrationCount: number
}

export class FamilyOriginService {
  /**
   * Computes multi-generational lineage summary without duplicating static fields.
   */
  static calculateLineageOrigin(
    characterCountryId: string,
    migrationState: MigrationState,
    npcs: NPC[]
  ): LineageOriginSummary {
    const npcMap = new Map(npcs.map(npc => [npc.id, npc]))

    const birthCountry = migrationState.birthCountryId
    const currentCountry = migrationState.currentCountryId

    const ancestralCountries = new Set<string>([birthCountry])
    const bloodRightCitizenships = new Set<string>()
    const ethnicLineages = new Set<string>([birthCountry])

    const parents = npcs.filter(n => ['parent', 'father', 'mother'].includes(n.relation))

    let hasForeignBornParent = false
    let hasForeignBornGrandparent = false
    let familyMigrationCount = migrationState.history.length

    for (const parent of parents) {
      const parentBirthCountry = parent.migration?.birthCountryId || parent.countryId || birthCountry
      ancestralCountries.add(parentBirthCountry)
      ethnicLineages.add(parentBirthCountry)

      if (parentBirthCountry !== birthCountry) {
        hasForeignBornParent = true
        bloodRightCitizenships.add(parentBirthCountry)
      }

      if (parent.migration?.history) {
        familyMigrationCount += parent.migration.history.length
      }

      // Check Grandparents
      const grandparents = npcs.filter(n => ['grandparent'].includes(n.relation))
      for (const gp of grandparents) {
        const gpBirthCountry = gp.migration?.birthCountryId || gp.countryId || parentBirthCountry
        ancestralCountries.add(gpBirthCountry)
        ethnicLineages.add(gpBirthCountry)

        if (gpBirthCountry !== birthCountry) {
          hasForeignBornGrandparent = true
          bloodRightCitizenships.add(gpBirthCountry)
        }

        if (gp.migration?.history) {
          familyMigrationCount += gp.migration.history.length
        }
      }
    }

    // Determine generation in current country
    let generationInCurrentCountry = 3
    if (birthCountry !== currentCountry) {
      // 1st generation: Character migrated themselves
      generationInCurrentCountry = 1
    } else if (hasForeignBornParent) {
      // 2nd generation: Character born here, but parents born abroad
      generationInCurrentCountry = 2
    } else if (hasForeignBornGrandparent) {
      // 3rd generation: Character & parents born here, grandparents born abroad
      generationInCurrentCountry = 3
    } else {
      generationInCurrentCountry = 4 // Native heritage
    }

    return {
      birthCountryId: birthCountry,
      currentCountryId: currentCountry,
      ancestralCountries: Array.from(ancestralCountries),
      generationInCurrentCountry,
      bloodRightCitizenships: Array.from(bloodRightCitizenships),
      ethnicLineages: Array.from(ethnicLineages),
      familyMigrationCount,
    }
  }

  /**
   * Generates safe procedural migration & cultural origin state for any NPC.
   */
  static enrichNPCWithMigration(npc: NPC, birthYear: number, countryId: string): NPC {
    if (npc.migration) return npc

    const startDate = { year: birthYear, month: 1, day: 1 }
    const migration = MigrationService.createInitialState(countryId, startDate)

    return {
      ...npc,
      migration,
      culturalOrigin: {
        primaryCulture: countryId,
        ethnicLineage: [countryId],
        languagesSpoken: [countryId],
      },
    }
  }
}
