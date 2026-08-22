import type { NPC } from "../../domain/characters/NPC";
import { FamilyOriginService } from "./FamilyOriginService";
import { HistoricalNameEngine } from "./HistoricalNameEngine";
import { getContextualNPCResponse, type DialogueContext } from "./DialogueService";
import type { FriendAction } from "../../domain/relationships/RelationshipDefinition";
import type { CharacterAppearance, HairColor, HairStyle } from "../../domain/GameState";

/** Mulberry32 seeded PRNG — deterministic given the same seed */
function createSeededRng(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

function hashString(str: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = (hash * 0x01000193) >>> 0;
  }
  return hash;
}

export interface FamilyGenerationInput {
  lifeId: string;
  characterName: string;
  characterGender: "male" | "female";
  characterBirthYear: number;
  countryId: string;
  cityId?: string;
  characterAppearance?: CharacterAppearance;
}

export function generateFamily(input: FamilyGenerationInput): NPC[] {
  const seed = hashString(input.lifeId);
  const rng = createSeededRng(seed);

  const usedFirstNames: string[] = [input.characterName];

  // Gera o sobrenome da família via HistoricalNameEngine
  const initialFamilyName = HistoricalNameEngine.generateName({
    gender: "male",
    birthYear: input.characterBirthYear,
    countryId: input.countryId,
    random: rng,
  });
  const familySurname = initialFamilyName.surname;

  function makeName(gender: "male" | "female", npcBirthYear: number): string {
    const historicalRes = HistoricalNameEngine.generateName({
      gender,
      birthYear: npcBirthYear,
      countryId: input.countryId,
      familySurname,
      random: rng,
    });
    usedFirstNames.push(historicalRes.name);
    return historicalRes.name;
  }

  function makePersonality(): import("../../domain/characters/NPC").NPCPersonality {
    return {
      openness: Math.floor(rng() * 100),
      conscientiousness: Math.floor(rng() * 100),
      extraversion: Math.floor(rng() * 100),
      agreeableness: Math.floor(rng() * 100),
      neuroticism: Math.floor(rng() * 100),
    };
  }

  const naturalHair: HairColor[] = ['black', 'dark_brown', 'brown', 'light_brown', 'blonde', 'platinum', 'red']
  const eyeColors: NonNullable<CharacterAppearance['eyeColor']>[] = ['dark_brown', 'brown', 'hazel', 'green', 'blue', 'gray']
  const faceShapes: NonNullable<CharacterAppearance['faceShape']>[] = ['oval', 'round', 'square', 'long', 'heart']
  const eyeShapes: NonNullable<CharacterAppearance['eyeShape']>[] = ['soft', 'round', 'narrow', 'wide']
  const browStyles: NonNullable<CharacterAppearance['browStyle']>[] = ['natural', 'straight', 'arched']
  const noseStyles: NonNullable<CharacterAppearance['noseStyle']>[] = ['small', 'straight', 'wide', 'rounded']
  const mouthStyles: NonNullable<CharacterAppearance['mouthStyle']>[] = ['soft', 'full', 'wide', 'smile']
  const hairFor = (gender: 'male' | 'female'): HairStyle[] => gender === 'female'
    ? ['long', 'curly', 'braids', 'bun', 'afro', 'bob', 'ponytail', 'waves', 'locs']
    : ['short', 'curly', 'fade', 'sidepart', 'afro', 'waves', 'locs']
  const pick = <T,>(items: readonly T[]) => items[Math.floor(rng() * items.length)]!
  const relatedAppearance = (gender: 'male' | 'female', anchor?: CharacterAppearance): CharacterAppearance => ({
    skinTone: anchor && rng() < .72 ? Math.max(0, Math.min(4, anchor.skinTone + (rng() < .2 ? (rng() < .5 ? -1 : 1) : 0))) : Math.floor(rng() * 5),
    eyeColor: anchor?.eyeColor && rng() < .65 ? anchor.eyeColor : pick(eyeColors),
    hairStyle: pick(hairFor(gender)),
    hairColor: anchor && rng() < .62 ? anchor.hairColor : pick(naturalHair),
    faceShape: anchor?.faceShape && rng() < .7 ? anchor.faceShape : pick(faceShapes),
    eyeShape: anchor?.eyeShape && rng() < .65 ? anchor.eyeShape : pick(eyeShapes),
    browStyle: anchor?.browStyle && rng() < .55 ? anchor.browStyle : pick(browStyles),
    noseStyle: anchor?.noseStyle && rng() < .65 ? anchor.noseStyle : pick(noseStyles),
    mouthStyle: anchor?.mouthStyle && rng() < .65 ? anchor.mouthStyle : pick(mouthStyles),
    freckles: anchor?.freckles ? rng() < .58 : rng() < .12,
  })
  const initialMemories = () => [{
    eventId: `family.birth.${input.lifeId}`,
    sentiment: 'positive' as const,
    occurredAt: { year: input.characterBirthYear, month: 1, day: 1 },
  }]
  const goalsFrom = (personality: import("../../domain/characters/NPC").NPCPersonality) => {
    const ranked = [
      { score: personality.openness, goal: 'Conhecer novos lugares e ideias' },
      { score: personality.conscientiousness, goal: 'Construir uma vida estável' },
      { score: personality.extraversion, goal: 'Manter uma grande rede de relações' },
      { score: personality.agreeableness, goal: 'Cuidar da família' },
      { score: 100 - personality.neuroticism, goal: 'Viver com tranquilidade' },
    ].sort((a, b) => b.score - a.score)
    return ranked.slice(0, 2).map(item => item.goal)
  }

  const npcs: NPC[] = [];

  // Father
  const fatherBirthYear =
    input.characterBirthYear - 25 - Math.floor(rng() * 15);
  const fatherName = makeName("male", fatherBirthYear);
  const fatherAppearance = relatedAppearance('male', input.characterAppearance)
  const fatherPersonality = makePersonality()
  npcs.push({
    id: `${input.lifeId}-father`,
    name: fatherName,
    surname: familySurname,
    gender: "male",
    birthYear: fatherBirthYear,
    countryId: input.countryId,
    cityId: input.cityId,
    appearance: fatherAppearance,
    relation: "parent",
    affinity: 60 + Math.floor(rng() * 40),
    personality: fatherPersonality,
    memories: initialMemories(),
    goals: goalsFrom(fatherPersonality),
    status: "alive",
    personalEvents: [],
  });

  // Mother
  const motherBirthYear =
    input.characterBirthYear - 23 - Math.floor(rng() * 15);
  const motherName = makeName("female", motherBirthYear);
  const motherAppearance = relatedAppearance('female', input.characterAppearance)
  const motherPersonality = makePersonality()
  npcs.push({
    id: `${input.lifeId}-mother`,
    name: motherName,
    surname: familySurname,
    gender: "female",
    birthYear: motherBirthYear,
    countryId: input.countryId,
    cityId: input.cityId,
    appearance: motherAppearance,
    relation: "parent",
    affinity: 65 + Math.floor(rng() * 35),
    personality: motherPersonality,
    memories: initialMemories(),
    goals: goalsFrom(motherPersonality),
    status: "alive",
    personalEvents: [],
  });

  // Paternal grandparents
  const gfBirthYear = input.characterBirthYear - 55 - Math.floor(rng() * 20);
  const grandfatherPaternalName = makeName("male", gfBirthYear);
  const grandfatherPersonality = makePersonality()
  npcs.push({
    id: `${input.lifeId}-gf-paternal`,
    name: grandfatherPaternalName,
    surname: familySurname,
    gender: "male",
    birthYear: gfBirthYear,
    countryId: input.countryId,
    cityId: input.cityId,
    appearance: relatedAppearance('male', fatherAppearance),
    relation: "grandparent",
    affinity: 50 + Math.floor(rng() * 50),
    personality: grandfatherPersonality,
    memories: initialMemories(),
    goals: goalsFrom(grandfatherPersonality),
    status: rng() > 0.4 ? "alive" : "dead",
    personalEvents: [],
  });

  const gmBirthYear = input.characterBirthYear - 52 - Math.floor(rng() * 20);
  const grandmotherPaternalName = makeName("female", gmBirthYear);
  const grandmotherPersonality = makePersonality()
  npcs.push({
    id: `${input.lifeId}-gm-paternal`,
    name: grandmotherPaternalName,
    surname: familySurname,
    gender: "female",
    birthYear: gmBirthYear,
    countryId: input.countryId,
    cityId: input.cityId,
    appearance: relatedAppearance('female', fatherAppearance),
    relation: "grandparent",
    affinity: 55 + Math.floor(rng() * 45),
    personality: grandmotherPersonality,
    memories: initialMemories(),
    goals: goalsFrom(grandmotherPersonality),
    status: rng() > 0.35 ? "alive" : "dead",
    personalEvents: [],
  });

  // Sibling (optional)
  if (rng() > 0.3) {
    const sibGender: "male" | "female" = rng() > 0.5 ? "male" : "female";
    const sibBirthYear = input.characterBirthYear + Math.floor(rng() * 6) - 3;
    const sibName = makeName(sibGender, sibBirthYear);
    const siblingPersonality = makePersonality()
    npcs.push({
      id: `${input.lifeId}-sibling-1`,
      name: sibName,
      surname: familySurname,
      gender: sibGender,
      birthYear:
        input.characterBirthYear +
        (rng() > 0.5 ? -3 : 3) -
        Math.floor(rng() * 4),
      countryId: input.countryId,
      cityId: input.cityId,
      appearance: relatedAppearance(sibGender, rng() < .5 ? fatherAppearance : motherAppearance),
      relation: "sibling",
      affinity: 40 + Math.floor(rng() * 60),
      personality: siblingPersonality,
      memories: initialMemories(),
      goals: goalsFrom(siblingPersonality),
      status: "alive",
      personalEvents: [],
    });
  }

  return npcs.map((npc) =>
    FamilyOriginService.enrichNPCWithMigration(
      npc,
      npc.birthYear,
      input.countryId,
    ),
  );
}

export function getNPCResponse(
  npc: NPC,
  action: FriendAction,
  context: DialogueContext = {},
): { text: string; affinityDelta: number } {
  return getContextualNPCResponse(npc, action, context);
}
