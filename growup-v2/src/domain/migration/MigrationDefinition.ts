import type { SimulationDate } from '../time/SimulationDate'

export type ResidenceStatus =
  | 'visitor'
  | 'student_visa'
  | 'work_visa'
  | 'temporary_resident'
  | 'permanent_resident'
  | 'citizen'
  | 'refugee'

export type CitizenshipType =
  | 'birth_right'  // Jus Soli
  | 'blood_right'  // Jus Sanguinis
  | 'naturalization'
  | 'marriage'
  | 'honorary'

export type MigrationType =
  | 'voluntary'
  | 'forced'
  | 'temporary'
  | 'permanent'

export type MigrationMotive =
  | 'job'
  | 'education'
  | 'marriage'
  | 'economy'
  | 'family_reunion'
  | 'war'
  | 'persecution'
  | 'famine'
  | 'refugee'
  | 'exchange'
  | 'return'

export type MigrationScope =
  | 'individual'
  | 'family_total'
  | 'family_partial'
  | 'family_reunion'

export interface MigrationRecord {
  readonly id: string
  readonly date: SimulationDate
  readonly age: number
  readonly fromCountryId: string
  readonly fromCityId?: string
  readonly toCountryId: string
  readonly toCityId?: string
  readonly type: MigrationType
  readonly motive: MigrationMotive
  readonly scope: MigrationScope
  readonly status: ResidenceStatus
  readonly familyMemberIds?: string[]
  readonly historicalContext?: string
}

export interface CitizenshipRecord {
  readonly countryId: string
  readonly type: CitizenshipType
  readonly acquiredAt: SimulationDate
  readonly isPrimary: boolean
}

export interface MigrationState {
  birthCountryId: string
  birthCityId?: string
  currentCountryId: string
  currentCityId?: string
  residenceStatus: ResidenceStatus
  residenceSince: SimulationDate
  citizenships: CitizenshipRecord[]
  nationalities: string[]
  history: MigrationRecord[]
}
