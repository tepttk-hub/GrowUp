import { v4 as uuidv4 } from "uuid";
import type {
  GameState,
  CharacterState,
  CharacterAppearance,
} from "../../domain/GameState";
import { CURRENT_SCHEMA_VERSION } from "../../domain/GameState";
import type { SimulationDate } from "../../domain/time/SimulationDate";
import { calculateExactAge } from "../../domain/time/ExactAge";
import type { GameModeId } from "../../domain/modes/ModeDefinition";
import { MODE_DEFINITIONS } from "../../domain/modes/ModeDefinition";
import { ERA_DEFINITIONS } from "../../domain/eras/EraDefinition";
import { createWorldState } from "../../domain/world/WorldState";
import { refreshJobMarket } from "./LaborMarketService";
import { generateFamily } from "./FamilyGeneratorService";
import { MigrationService } from "./MigrationService";
import { HistoricalNameEngine } from "./HistoricalNameEngine";
import { NPCSchema } from "../../domain/characters/NPC";
import { createInitialWellbeing } from "./WellbeingService";
import { selectSignatureIdentity } from "./DefaultNameAchievementService";
import { EYE_COLORS } from "../../domain/appearance/AppearanceCatalog";
import { findCity, pickWeightedCity } from "../../domain/world/CityCatalog";

export interface NewLifeConfig {
  modeId: GameModeId;
  eraId?: string;
  characterName?: string;
  characterSurname?: string;
  gender?: "male" | "female";
  countryId?: string;
  cityId?: string;
  socialClass?: CharacterState["socialClass"];
  familyType?: CharacterState["familyType"];
  birthYear?: number;
  appearance?: CharacterAppearance;
  /** Test seam for deterministic generation. Never persisted in GameState. */
  random?: () => number;
}

export function startNewLife(config: NewLifeConfig): GameState {
  const mode = MODE_DEFINITIONS[config.modeId];
  if (!mode) throw new Error(`Unknown mode: ${config.modeId}`);

  const random = config.random ?? Math.random;
  const generated =
    config.modeId === "random" ? generateAnonymousCharacter(random) : undefined;
  const lifeId = uuidv4();
  const modeId = config.modeId;
  const eraId = mode.fixedEraId ?? generated?.eraId ?? config.eraId;

  const birthYear =
    mode.fixedStartYear ?? generated?.birthYear ?? config.birthYear ?? 1990;
  const birthDate: SimulationDate = { year: birthYear, month: 1, day: 1 };
  const startDate: SimulationDate = { year: birthYear, month: 1, day: 1 };
  const countryId =
    generated?.countryId ??
    config.countryId ??
    mode.availableCountryIds?.[0] ??
    "brazil";
  const gender = generated?.gender ?? config.gender ?? "male";
  const configuredCity = findCity(config.cityId);
  const selectedCity = configuredCity && configuredCity.countryId === countryId && birthYear >= configuredCity.minimumYear && birthYear <= configuredCity.maximumYear
    ? configuredCity.id
    : pickWeightedCity(countryId, birthYear, random)?.id;
  const signatureIdentity =
    modeId === "normal" && eraId === "contemporary_age" && !config.characterName?.trim()
      ? selectSignatureIdentity(random)
      : undefined;

  // RESOLUÇÃO DE NOME HISTÓRICO OBRIGATÓRIA PELO ANO DE NASCIMENTO
  const historicalName = HistoricalNameEngine.generateName({
    gender,
    birthYear,
    countryId,
    random,
  });

  const charName =
    config.characterName && config.characterName.trim().length > 0
      ? config.characterName.trim()
      : generated?.name || signatureIdentity?.name || historicalName.name;

  const charSurname =
    config.characterSurname !== undefined
      ? config.characterSurname.trim()
      : config.characterName
        ? ""
        : generated?.surname || signatureIdentity?.surname || historicalName.surname;

  const character: CharacterState = {
    name: charName,
    surname: charSurname,
    gender,
    birthDate,
    countryId,
    birthCityId: selectedCity,
    socialClass: generated?.socialClass ?? config.socialClass ?? "middle",
    familyType: generated?.familyType ?? config.familyType ?? "small",
    appearance: config.appearance ?? {
      skinTone: Math.floor(random() * 5),
      eyeColor: EYE_COLORS[Math.floor(random() * EYE_COLORS.length)]!.id,
      hairStyle: (gender === "female"
        ? (["long", "curly", "braids", "bun", "bob", "ponytail", "waves", "pigtails", "locs"] as const)
        : (["short", "curly", "bald", "fade", "sidepart", "afro", "mohawk", "locs"] as const)
      )[Math.floor(random() * (gender === "female" ? 9 : 8))]!,
      hairColor: (["black", "dark_brown", "brown", "light_brown", "blonde", "platinum", "red", "gray"] as const)[
        Math.floor(random() * 8)
      ]!,
    },
    attributes: {
      health: 100,
      happiness: 80,
      intelligence: 50,
      looks: 60,
      fame: 0,
      energy: 100,
      stress: 0,
      discipline: 50,
      reputation: 50,
      morality: 50,
      confidence: 50,
    },
  };

  const exactAge = calculateExactAge(birthDate, startDate);

  const fullName = charSurname ? `${charName} ${charSurname}` : charName;

  const birthEntry = {
    id: uuidv4(),
    lifeId,
    occurredAt: { ...startDate },
    category: "birth",
    titleKey: "timeline.birth.title",
    descriptionKey: "timeline.birth.description",
    metadata: {
      name: fullName,
      country: character.countryId,
      cityId: selectedCity,
    },
  };

  const generatedNpcs = generateFamily({
    lifeId,
    characterName: charName,
    characterGender: character.gender,
    characterBirthYear: birthYear,
    countryId: character.countryId,
    cityId: selectedCity,
    characterAppearance: character.appearance,
  }).map((npc) => NPCSchema.parse(npc));
  const familyNpcs = generatedNpcs.filter((npc) =>
    ["parent", "grandparent", "sibling"].includes(npc.relation),
  );
  const cityDefinition = findCity(selectedCity);
  const worldState = createWorldState(startDate.year);
  if (cityDefinition) {
    worldState.economy.costOfLivingIndex = Math.round(70 + cityDefinition.costOfLiving * .6);
    worldState.economy.wageIndex = Math.round(65 + cityDefinition.opportunity * .45);
    worldState.history.push({
      year: startDate.year,
      type: 'city_origin',
      description: `A vida começou em ${cityDefinition.name}, onde custo e oportunidades moldam o cotidiano.`,
    });
  }

  const state: GameState = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    lifeId,
    modeId,
    eraId,
    character,
    family: {
      members: familyNpcs.map((npc) => ({
        id: npc.id,
        name: `${npc.name} ${npc.surname}`,
        relation: npc.relation,
        affinity: Math.max(0, npc.affinity),
      })),
      generation: 1,
      heirId: null,
      inheritanceReceived: 0,
    },
    simulation: {
      currentDate: { ...startDate },
      exactAge,
      dayOfSimulation: 0,
    },
    education: {
      isEnrolled: false,
      level: "none",
      progress: 0,
      performance: 50,
      examHistory: [],
      completedCourseIds: [],
    },
    development: {
      learningProfile:
        random() < 0.55
          ? "balanced"
          : random() < 0.34
            ? "variable_attention"
            : random() < 0.5
              ? "deep_focus"
              : "kinesthetic",
      learningProfileRevealed: false,
      butterflyMoments: [],
    },
    activities: { activeActivityIds: [] },
    habits: { habits: {} },
    skills: { skills: {} },
    career: {
      jobId: null,
      jobTitle: null,
      salary: 0,
      performance: 0,
      cooldownDays: 0,
      experience: 0,
      rankIndex: 0,
      monthsInRole: 0,
      weeklyHours: 40,
      lifetimeEarnings: 0,
      pension: 0,
      retired: false,
    },
    finances: {
      balance: 0,
      annualIncome: 0,
      annualExpenses: 0,
      transactions: [],
    },
    relationships: {
      romanticPartnerId: null,
      datingPartnerId: null,
      friends: generatedNpcs
        .filter((npc) => npc.relation === "friend")
        .map((npc) => npc.id),
      romanticAffinity: 50,
      friendshipAffinity: 50,
      familyAffinity: 50,
      records: generatedNpcs.map((npc) => ({
        npcId: npc.id,
        type: npc.relation,
        affinity: npc.affinity,
        metAt: { ...startDate },
        isActive: npc.status === "alive",
        origin: npc.relation === "friend" ? "social" : "family",
      })),
    },
    migration: MigrationService.createInitialState(
      character.countryId,
      startDate,
      [],
      selectedCity,
    ),
    travel: {
      history: [],
      countriesVisited: [character.countryId],
      totalDistance: 0,
      cooldownUntilDay: 0,
    },
    business: {
      ownedCompanyIds: [],
      equityByCompanyId: {},
      activeVentureId: null,
    },
    npcs: generatedNpcs,
    contacts: [],
    reputations: {
      professional: 0,
      academic: 0,
      family: 0,
      social: 0,
      public: 0,
      online: 0,
      sports: 0,
    },
    narrative: { memories: [], dreams: [], regrets: [] },
    routine: {
      work: 0,
      study: 0,
      family: 20,
      relationship: 0,
      friends: 10,
      sports: 10,
      hobbies: 20,
      rest: 40,
      personalProjects: 0,
    },
    wellbeing: createInitialWellbeing(),
    talents: {},
    world: worldState,
    news: { recentHeadlines: [] },
    timeline: [birthEntry],
    seenEventIds: [],
    eventFlags: [],
    scheduledEvents: [],
    remainingAdvanceDays: 0,
    pendingEvent: undefined,
    achievements: [],
    status: "active",
  };

  return refreshJobMarket(state, random);
}

interface AnonymousCharacterDraft {
  eraId: string;
  countryId: string;
  birthYear: number;
  name: string;
  surname: string;
  gender: CharacterState["gender"];
  socialClass: CharacterState["socialClass"];
  familyType: CharacterState["familyType"];
}

function pick<T>(values: readonly T[], random: () => number): T {
  return values[
    Math.min(values.length - 1, Math.floor(random() * values.length))
  ]!;
}

/** Random Life owns its generator and never reads the famous-character bank. */
export function generateAnonymousCharacter(
  random: () => number = Math.random,
): AnonymousCharacterDraft {
  const era = pick(ERA_DEFINITIONS, random);
  const countryId = pick(era.availableCountryIds, random);
  const gender = random() < 0.5 ? "female" : "male";
  const birthYear =
    era.birthYearRange.minimumBirthYear +
    Math.floor(
      random() *
        (era.birthYearRange.maximumBirthYear -
          era.birthYearRange.minimumBirthYear +
          1),
    );

  const historicalName = HistoricalNameEngine.generateName({
    gender,
    birthYear,
    countryId,
    random,
  });

  return {
    eraId: era.id,
    countryId,
    birthYear,
    gender,
    name: historicalName.name,
    surname: historicalName.surname,
    socialClass: pick(
      ["poor", "middle", "wealthy", "nobility"] as const,
      random,
    ),
    familyType: random() < 0.5 ? "small" : "large",
  };
}
