import { v4 as uuidv4 } from "uuid";
import type { GameState } from "../../domain/GameState";
import { calculateExactAge } from "../../domain/time/ExactAge";

export interface LegacyResult {
  success: boolean;
  state: GameState;
  reason?: string;
}

/** Starts a new playable generation without discarding the family or living world. */
export function continueAsHeir(
  state: GameState,
  heirId?: string,
): LegacyResult {
  if (state.status !== "dead")
    return {
      success: false,
      state,
      reason: "O legado fica disponível somente após o fim desta vida.",
    };
  const selectedId = heirId ?? state.family.heirId;
  const heir = state.npcs.find(
    (npc) =>
      npc.id === selectedId &&
      npc.relation === "child" &&
      npc.status === "alive",
  );
  if (!heir)
    return {
      success: false,
      state,
      reason: "Não existe um herdeiro vivo disponível.",
    };

  const previousLifeId = state.lifeId;
  const newLifeId = uuidv4();
  const birthDate = heir.birthDate ?? {
    year: heir.birthYear,
    month: 1,
    day: 1,
  };
  const currentDate = { ...state.simulation.currentDate };
  const exactAge = calculateExactAge(birthDate, currentDate);
  const heirAppearance = heir.appearance
    ? {
        skinTone: heir.appearance.skinTone,
        eyeColor:
          heir.appearance.eyeColor ?? state.character.appearance.eyeColor,
        hairStyle:
          heir.appearance.hairStyle ?? state.character.appearance.hairStyle,
        hairColor:
          heir.appearance.hairColor ?? state.character.appearance.hairColor,
        faceShape:
          heir.appearance.faceShape ?? state.character.appearance.faceShape,
        eyeShape:
          heir.appearance.eyeShape ?? state.character.appearance.eyeShape,
        browStyle:
          heir.appearance.browStyle ?? state.character.appearance.browStyle,
        noseStyle:
          heir.appearance.noseStyle ?? state.character.appearance.noseStyle,
        mouthStyle:
          heir.appearance.mouthStyle ?? state.character.appearance.mouthStyle,
        freckles:
          heir.appearance.freckles ?? state.character.appearance.freckles,
      }
    : state.character.appearance;
  const formerPartner = state.npcs.find(
    (npc) => npc.id === state.relationships.romanticPartnerId,
  );
  const previousPlayer = {
    id: `ancestor-${previousLifeId}`,
    name: state.character.name,
    surname: state.character.surname,
    gender: state.character.gender,
    birthYear: state.character.birthDate.year,
    birthDate: state.character.birthDate,
    countryId: state.character.countryId,
    cityId: state.character.birthCityId,
    appearance: state.character.appearance,
    relation: "parent" as const,
    affinity: 75,
    personality: {
      openness: 50,
      conscientiousness: 50,
      extraversion: 50,
      agreeableness: 50,
      neuroticism: 50,
    },
    memories: [],
    status: "dead" as const,
    personalEvents: [`death_${currentDate.year}`],
    mood: "calm" as const,
    opinionOfPlayer: 0,
    availability: "distant" as const,
    secrets: [],
    dialogueHistory: [],
    education: "unknown",
    jobId: state.career.jobId,
    companyId: null,
    financialSituation: 50,
    locationId: state.migration.currentCityId ?? "unknown",
    partnerId: formerPartner?.id ?? null,
    childrenIds: state.npcs
      .filter((npc) => npc.relation === "child")
      .map((npc) => npc.id),
    siblingIds: [],
    friendIds: [],
    enemyIds: [],
    reputation: state.character.attributes.reputation,
    goals: [],
    simulationTier: "close" as const,
  };
  const siblingIds = state.npcs
    .filter(
      (npc) =>
        npc.relation === "child" &&
        npc.id !== heir.id &&
        npc.status === "alive",
    )
    .map((npc) => npc.id);
  const inheritedBalance = Math.max(
    0,
    Math.round(state.finances.balance * 0.6),
  );
  const relatives = state.npcs
    .filter((npc) => npc.id !== heir.id)
    .map((npc) =>
      npc.id === formerPartner?.id
        ? { ...npc, relation: "parent" as const, partnerId: null }
        : npc.relation === "child"
          ? {
              ...npc,
              relation: "sibling" as const,
              siblingIds: siblingIds.filter((id) => id !== npc.id),
            }
          : npc,
    );

  const next: GameState = {
    ...state,
    lifeId: newLifeId,
    character: {
      name: heir.name,
      surname: heir.surname,
      gender: heir.gender,
      birthDate,
      countryId: heir.countryId,
      birthCityId: heir.cityId,
      socialClass: state.character.socialClass,
      familyType: state.character.familyType,
      appearance: heirAppearance,
      personality: {
        openness: heir.personality.openness,
        discipline: heir.personality.conscientiousness,
        empathy: heir.personality.agreeableness,
        ambition: Math.round(
          (heir.personality.conscientiousness + heir.personality.extraversion) /
            2,
        ),
        impulsivity: Math.round(
          (heir.personality.neuroticism +
            (100 - heir.personality.conscientiousness)) /
            2,
        ),
        creativity: heir.personality.openness,
        courage: Math.round(
          (heir.personality.extraversion +
            (100 - heir.personality.neuroticism)) /
            2,
        ),
      },
      attributes: {
        health: 85,
        happiness: 55,
        intelligence: 50,
        looks: 60,
        fame: 0,
        energy: 90,
        stress: 18,
        discipline: 50,
        reputation: 45,
        morality: 50,
        confidence: 45,
      },
    },
    simulation: { currentDate, exactAge, dayOfSimulation: 0 },
    family: {
      members: [
        {
          id: previousPlayer.id,
          name: `${previousPlayer.name} ${previousPlayer.surname}`.trim(),
          relation: "parent",
          affinity: 75,
        },
        ...relatives
          .filter((npc) => ["parent", "sibling"].includes(npc.relation))
          .map((npc) => ({
            id: npc.id,
            name: `${npc.name} ${npc.surname}`.trim(),
            relation: npc.relation,
            affinity: npc.affinity,
          })),
      ],
      generation: state.family.generation + 1,
      heirId: null,
      inheritanceReceived: inheritedBalance,
    },
    education: {
      isEnrolled: false,
      level: "none",
      progress: 0,
      performance: 50,
      examHistory: [],
      completedCourseIds: [],
      clubIds: [],
      attendanceDays: 0,
      absenceDays: 0,
      failedYears: 0,
    },
    development: {
      learningProfile: "balanced",
      learningProfileRevealed: exactAge.years >= 9,
      butterflyMoments: [],
    },
    activities: { activeActivityIds: [] },
    habits: { habits: {} },
    skills: { skills: {} },
    talents: {},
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
      balance: inheritedBalance,
      annualIncome: 0,
      annualExpenses: 0,
      transactions: inheritedBalance
        ? [
            {
              date: currentDate,
              description: "Herança da geração anterior",
              amount: inheritedBalance,
              type: "income",
            },
          ]
        : [],
    },
    business: {
      ownedCompanyIds: [],
      equityByCompanyId: {},
      activeVentureId: null,
    },
    relationships: {
      romanticPartnerId: null,
      datingPartnerId: null,
      friends: [],
      romanticAffinity: 50,
      friendshipAffinity: 50,
      familyAffinity: 60,
      records: [],
    },
    migration: {
      ...state.migration,
      birthCountryId: heir.countryId,
      birthCityId: heir.cityId,
      currentCountryId: heir.countryId,
      currentCityId: heir.cityId,
      residenceSince: currentDate,
      history: [],
    },
    travel: {
      history: [],
      countriesVisited: [heir.countryId],
      totalDistance: 0,
      cooldownUntilDay: 0,
    },
    npcs: [...relatives, previousPlayer],
    contacts: [],
    reputations: {
      professional: 0,
      academic: 0,
      family: 10,
      social: 0,
      public: 0,
      online: 0,
      sports: 0,
    },
    narrative: { memories: [], dreams: [], regrets: [] },
    routine: {
      work: 0,
      study: 0,
      family: 25,
      relationship: 0,
      friends: 10,
      sports: 10,
      hobbies: 20,
      rest: 35,
      personalProjects: 0,
    },
    wellbeing: {
      physical: 80,
      mental: 65,
      belonging: 70,
      security: 60,
      purpose: 45,
      lastUpdatedDay: 0,
    },
    news: { recentHeadlines: [] },
    legal: {
      heat: 0,
      underInvestigation: false,
      criminalRecord: false,
      convictions: [],
    },
    timeline: [
      {
        id: uuidv4(),
        lifeId: newLifeId,
        occurredAt: currentDate,
        category: "family",
        titleKey: "Uma nova geração começa",
        descriptionKey: `Depois da morte de ${state.character.name}, você continua a história da família como ${heir.name}.`,
        metadata: { previousLifeId, generation: state.family.generation + 1 },
      },
    ],
    seenEventIds: [],
    eventFlags: [`legacy_from_${previousLifeId}`],
    scheduledEvents: [],
    remainingAdvanceDays: 0,
    pendingEvent: undefined,
    status: "active",
    lifeEnd: undefined,
  };
  return { success: true, state: next };
}
