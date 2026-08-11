export type GameModeId = 'normal' | 'random' | 'famous' | 'ww2'

export interface ModeDefinition {
  readonly id: GameModeId
  readonly localizationKey: string
  readonly usesHistoricalCharacters: boolean
  readonly allowsEraSelection: boolean
  readonly fixedEraId?: string
  readonly fixedStartYear?: number
  readonly fixedEndYear?: number
  /** WWII mode: day/week/month controls. Others: 6months/1year */
  readonly timeControlGranularity: 'fine' | 'coarse'
  readonly availableCountryIds?: string[]
}

export const MODE_DEFINITIONS: Record<GameModeId, ModeDefinition> = {
  normal: {
    id: 'normal',
    localizationKey: 'mode.normal',
    usesHistoricalCharacters: false,
    allowsEraSelection: true,
    timeControlGranularity: 'coarse',
  },
  random: {
    id: 'random',
    localizationKey: 'mode.random',
    usesHistoricalCharacters: false,
    allowsEraSelection: false,
    timeControlGranularity: 'coarse',
  },
  famous: {
    id: 'famous',
    localizationKey: 'mode.famous',
    usesHistoricalCharacters: true,
    allowsEraSelection: false,
    timeControlGranularity: 'coarse',
  },
  ww2: {
    id: 'ww2',
    localizationKey: 'mode.ww2',
    usesHistoricalCharacters: false,
    allowsEraSelection: false,
    fixedEraId: 'ww2',
    fixedStartYear: 1939,
    fixedEndYear: 1945,
    timeControlGranularity: 'fine',
    availableCountryIds: ['japan', 'germany', 'italy', 'brazil', 'uk', 'usa', 'china', 'ussr', 'france'],
  },
}
