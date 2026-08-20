import type { NPC } from "../../domain/characters/NPC";
import { FamilyOriginService } from "./FamilyOriginService";
import { HistoricalNameEngine } from "./HistoricalNameEngine";
import { getContextualNPCResponse, type DialogueContext } from "./DialogueService";
import type { FriendAction } from "../../domain/relationships/RelationshipDefinition";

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

  const npcs: NPC[] = [];

  // Father
  const fatherBirthYear =
    input.characterBirthYear - 25 - Math.floor(rng() * 15);
  const fatherName = makeName("male", fatherBirthYear);
  npcs.push({
    id: `${input.lifeId}-father`,
    name: fatherName,
    surname: familySurname,
    gender: "male",
    birthYear: fatherBirthYear,
    countryId: input.countryId,
    relation: "parent",
    affinity: 60 + Math.floor(rng() * 40),
    personality: makePersonality(),
    memories: [],
    status: "alive",
    personalEvents: [],
  });

  // Mother
  const motherBirthYear =
    input.characterBirthYear - 23 - Math.floor(rng() * 15);
  const motherName = makeName("female", motherBirthYear);
  npcs.push({
    id: `${input.lifeId}-mother`,
    name: motherName,
    surname: familySurname,
    gender: "female",
    birthYear: motherBirthYear,
    countryId: input.countryId,
    relation: "parent",
    affinity: 65 + Math.floor(rng() * 35),
    personality: makePersonality(),
    memories: [],
    status: "alive",
    personalEvents: [],
  });

  // Paternal grandparents
  const gfBirthYear = input.characterBirthYear - 55 - Math.floor(rng() * 20);
  const grandfatherPaternalName = makeName("male", gfBirthYear);
  npcs.push({
    id: `${input.lifeId}-gf-paternal`,
    name: grandfatherPaternalName,
    surname: familySurname,
    gender: "male",
    birthYear: gfBirthYear,
    countryId: input.countryId,
    relation: "grandparent",
    affinity: 50 + Math.floor(rng() * 50),
    personality: makePersonality(),
    memories: [],
    status: rng() > 0.4 ? "alive" : "dead",
    personalEvents: [],
  });

  const gmBirthYear = input.characterBirthYear - 52 - Math.floor(rng() * 20);
  const grandmotherPaternalName = makeName("female", gmBirthYear);
  npcs.push({
    id: `${input.lifeId}-gm-paternal`,
    name: grandmotherPaternalName,
    surname: familySurname,
    gender: "female",
    birthYear: gmBirthYear,
    countryId: input.countryId,
    relation: "grandparent",
    affinity: 55 + Math.floor(rng() * 45),
    personality: makePersonality(),
    memories: [],
    status: rng() > 0.35 ? "alive" : "dead",
    personalEvents: [],
  });

  // Sibling (optional)
  if (rng() > 0.3) {
    const sibGender: "male" | "female" = rng() > 0.5 ? "male" : "female";
    const sibBirthYear = input.characterBirthYear + Math.floor(rng() * 6) - 3;
    const sibName = makeName(sibGender, sibBirthYear);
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
      relation: "sibling",
      affinity: 40 + Math.floor(rng() * 60),
      personality: makePersonality(),
      memories: [],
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
