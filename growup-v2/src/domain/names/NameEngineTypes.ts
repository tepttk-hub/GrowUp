export type MacroEra =
  | 'stone_age'
  | 'ancient_age'
  | 'middle_ages'
  | 'exploration_age'
  | 'modern_age'
  | 'contemporary_age'

export type ReliabilityTag =
  | 'ATTESTED'
  | 'RECONSTRUCTED'
  | 'PROCEDURAL'
  | 'FICTIONAL'

export type NameSystemType =
  | 'tribal_syllabic'
  | 'praenomen_nomen_cognomen'
  | 'patronymic'
  | 'given_surname'
  | 'clan_lineage'

export interface GeneratedNameResult {
  readonly name: string
  readonly surname: string
  readonly fullName: string
  readonly macroEra: MacroEra
  readonly reliability: ReliabilityTag
  readonly namingSystem: NameSystemType
  readonly culture: string
  readonly provenance: string
}

export interface NameDiagnosticTrace {
  readonly birthYear: number
  readonly countryId: string
  readonly resolvedEra: MacroEra
  readonly resolvedCulture: string
  readonly parentsCulture?: string
  readonly grandparentsCulture?: string
  readonly migrationInfluence: boolean
  readonly result: GeneratedNameResult
}
