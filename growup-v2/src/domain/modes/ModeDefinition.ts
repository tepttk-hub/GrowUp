export type GameModeId = "normal" | "random" | "famous" | "ww2";

export interface ModeDefinition {
  readonly id: GameModeId;
  readonly localizationKey: string;
  readonly usesHistoricalCharacters: boolean;
  readonly allowsEraSelection: boolean;
  readonly fixedEraId?: string;
  readonly fixedStartYear?: number;
  readonly fixedEndYear?: number;
  /** WWII mode: day/week/month controls. Others: 6months/1year */
  readonly timeControlGranularity: "fine" | "coarse";
  readonly availableCountryIds?: string[];
}

export interface CustomLifeDraft {
  name: string;
  gender: "male" | "female";
  skinTone: number;
  eyeColor?: import("../GameState").EyeColor;
  hairStyle: import("../GameState").HairStyle;
  hairColor: import("../GameState").HairColor;
  faceShape?: NonNullable<import("../GameState").CharacterAppearance["faceShape"]>;
  eyeShape?: NonNullable<import("../GameState").CharacterAppearance["eyeShape"]>;
  freckles?: boolean;
  eraId: string;
  countryId: string;
  cityId?: string;
  randomCity?: boolean;
  birthYear: number;
  socialClass: "poor" | "middle" | "wealthy" | "nobility";
  familyType: "small" | "large";
}

export interface FamousLifeDraft {
  selectedFamousId: string;
}

export interface WorldWarTwoDraft {
  countryId: string;
}

export interface NewLifeDraftState {
  selectedModeId: GameModeId;
  custom: CustomLifeDraft;
  famous: FamousLifeDraft;
  worldWarTwo: WorldWarTwoDraft;
}

export const MODE_DEFINITIONS: Record<GameModeId, ModeDefinition> = {
  normal: {
    id: "normal",
    localizationKey: "mode.normal",
    usesHistoricalCharacters: false,
    allowsEraSelection: true,
    timeControlGranularity: "coarse",
  },
  random: {
    id: "random",
    localizationKey: "mode.random",
    usesHistoricalCharacters: false,
    allowsEraSelection: false,
    timeControlGranularity: "coarse",
  },
  famous: {
    id: "famous",
    localizationKey: "mode.famous",
    usesHistoricalCharacters: true,
    allowsEraSelection: false,
    timeControlGranularity: "coarse",
  },
  ww2: {
    id: "ww2",
    localizationKey: "mode.ww2",
    usesHistoricalCharacters: false,
    allowsEraSelection: false,
    fixedEraId: "ww2",
    fixedStartYear: 1939,
    fixedEndYear: 1945,
    timeControlGranularity: "fine",
    availableCountryIds: [
      "japan",
      "germany",
      "italy",
      "brazil",
      "uk",
      "usa",
      "china",
      "ussr",
      "france",
    ],
  },
};
