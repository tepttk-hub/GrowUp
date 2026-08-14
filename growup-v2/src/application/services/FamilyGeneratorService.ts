import type { NPC } from '../../domain/characters/NPC'
import { CULTURE_BY_COUNTRY } from '../../domain/characters/NamePools'
import type { CultureGroup } from '../../domain/characters/NamePools'
import { FamilyOriginService } from './FamilyOriginService'
import { HistoricalNameEngine } from './HistoricalNameEngine'

/** Mulberry32 seeded PRNG — deterministic given the same seed */
function createSeededRng(seed: number) {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000
  }
}

function hashString(str: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i)
    hash = (hash * 0x01000193) >>> 0
  }
  return hash
}

function pickFrom<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)]!
}

function pickUnique<T>(arr: T[], rng: () => number, exclude: T[]): T {
  const available = arr.filter(x => !exclude.includes(x))
  if (available.length === 0) return pickFrom(arr, rng)
  return pickFrom(available, rng)
}

export interface FamilyGenerationInput {
  lifeId: string
  characterName: string
  characterGender: 'male' | 'female'
  characterBirthYear: number
  countryId: string
}

export function generateFamily(input: FamilyGenerationInput): NPC[] {
  const seed = hashString(input.lifeId)
  const rng = createSeededRng(seed)

  const culture: CultureGroup = CULTURE_BY_COUNTRY[input.countryId] ?? 'generic'
  const usedFirstNames: string[] = [input.characterName]

  // Gera o sobrenome da família via HistoricalNameEngine
  const initialFamilyName = HistoricalNameEngine.generateName({
    gender: 'male',
    birthYear: input.characterBirthYear,
    countryId: input.countryId,
    random: rng,
  })
  const familySurname = initialFamilyName.surname

  function makeName(gender: 'male' | 'female', npcBirthYear: number): string {
    const historicalRes = HistoricalNameEngine.generateName({
      gender,
      birthYear: npcBirthYear,
      countryId: input.countryId,
      familySurname,
      random: rng,
    })
    usedFirstNames.push(historicalRes.name)
    return historicalRes.name
  }

  function registerName(name: string) {
    usedFirstNames.push(name)
    return name
  }

  function makePersonality(): import('../../domain/characters/NPC').NPCPersonality {
    return {
      openness: Math.floor(rng() * 100),
      conscientiousness: Math.floor(rng() * 100),
      extraversion: Math.floor(rng() * 100),
      agreeableness: Math.floor(rng() * 100),
      neuroticism: Math.floor(rng() * 100),
    }
  }

  const npcs: NPC[] = []

  // Father
  const fatherBirthYear = input.characterBirthYear - 25 - Math.floor(rng() * 15)
  const fatherName = makeName('male', fatherBirthYear)
  npcs.push({
    id: `${input.lifeId}-father`,
    name: fatherName,
    surname: familySurname,
    gender: 'male',
    birthYear: fatherBirthYear,
    countryId: input.countryId,
    relation: 'parent',
    affinity: 60 + Math.floor(rng() * 40),
    personality: makePersonality(),
    memories: [],
    status: 'alive',
    personalEvents: [],
  })

  // Mother
  const motherBirthYear = input.characterBirthYear - 23 - Math.floor(rng() * 15)
  const motherName = makeName('female', motherBirthYear)
  npcs.push({
    id: `${input.lifeId}-mother`,
    name: motherName,
    surname: familySurname,
    gender: 'female',
    birthYear: motherBirthYear,
    countryId: input.countryId,
    relation: 'parent',
    affinity: 65 + Math.floor(rng() * 35),
    personality: makePersonality(),
    memories: [],
    status: 'alive',
    personalEvents: [],
  })

  // Paternal grandparents
  const gfBirthYear = input.characterBirthYear - 55 - Math.floor(rng() * 20)
  const grandfatherPaternalName = makeName('male', gfBirthYear)
  npcs.push({
    id: `${input.lifeId}-gf-paternal`,
    name: grandfatherPaternalName,
    surname: familySurname,
    gender: 'male',
    birthYear: gfBirthYear,
    countryId: input.countryId,
    relation: 'grandparent',
    affinity: 50 + Math.floor(rng() * 50),
    personality: makePersonality(),
    memories: [],
    status: rng() > 0.4 ? 'alive' : 'dead',
    personalEvents: [],
  })

  const gmBirthYear = input.characterBirthYear - 52 - Math.floor(rng() * 20)
  const grandmotherPaternalName = makeName('female', gmBirthYear)
  npcs.push({
    id: `${input.lifeId}-gm-paternal`,
    name: grandmotherPaternalName,
    surname: familySurname,
    gender: 'female',
    birthYear: gmBirthYear,
    countryId: input.countryId,
    relation: 'grandparent',
    affinity: 55 + Math.floor(rng() * 45),
    personality: makePersonality(),
    memories: [],
    status: rng() > 0.35 ? 'alive' : 'dead',
    personalEvents: [],
  })

  // Sibling (optional)
  if (rng() > 0.3) {
    const sibGender: 'male' | 'female' = rng() > 0.5 ? 'male' : 'female'
    const sibBirthYear = input.characterBirthYear + Math.floor(rng() * 6) - 3
    const sibName = makeName(sibGender, sibBirthYear)
    npcs.push({
      id: `${input.lifeId}-sibling-1`,
      name: sibName,
      surname: familySurname,
      gender: sibGender,
      birthYear: input.characterBirthYear + (rng() > 0.5 ? -3 : 3) - Math.floor(rng() * 4),
      countryId: input.countryId,
      relation: 'sibling',
      affinity: 40 + Math.floor(rng() * 60),
      personality: makePersonality(),
      memories: [],
      status: 'alive',
      personalEvents: [],
    })
  }

  // 2-3 childhood friends
  const friendCount = 2 + Math.floor(rng() * 2)
  for (let i = 0; i < friendCount; i++) {
    const friendGender: 'male' | 'female' = rng() > 0.5 ? 'male' : 'female'
    const friendBirthYear = input.characterBirthYear + Math.floor((rng() - 0.5) * 4)
    const friendHistoricalName = HistoricalNameEngine.generateName({
      gender: friendGender,
      birthYear: friendBirthYear,
      countryId: input.countryId,
      random: rng,
    })
    npcs.push({
      id: `${input.lifeId}-friend-${i}`,
      name: friendHistoricalName.name,
      surname: friendHistoricalName.surname,
      gender: friendGender,
      birthYear: friendBirthYear,
      countryId: input.countryId,
      relation: 'friend',
      affinity: 30 + Math.floor(rng() * 50),
      personality: makePersonality(),
      memories: [],
      status: 'alive',
      personalEvents: [],
    })
  }

  return npcs.map(npc => FamilyOriginService.enrichNPCWithMigration(npc, npc.birthYear, input.countryId))
}

export function getNPCResponse(
  npc: NPC,
  action: string,
): { text: string; affinityDelta: number } {
  const isAgreeable = npc.personality.agreeableness > 60
  const isExtraverted = npc.personality.extraversion > 60

  const positiveMemories = npc.memories.filter(m => m.sentiment === 'positive').length
  const negativeMemories = npc.memories.filter(m => m.sentiment === 'negative').length
  const memoryBonus = (positiveMemories - negativeMemories) * 5

  switch (action) {
    case 'talk':
      return isExtraverted
        ? { text: 'npc.response.talk.enthusiastic', affinityDelta: 3 + memoryBonus }
        : { text: 'npc.response.talk.reserved', affinityDelta: 1 + memoryBonus }
    case 'help':
      return { text: 'npc.response.help.grateful', affinityDelta: 8 + memoryBonus }
    case 'apologize':
      return isAgreeable
        ? { text: 'npc.response.apologize.forgiving', affinityDelta: 5 }
        : { text: 'npc.response.apologize.stubborn', affinityDelta: 1 }
    case 'ignore':
      return { text: 'npc.response.ignore.hurt', affinityDelta: -10 }
    case 'end_friendship':
      return { text: 'npc.response.end_friendship', affinityDelta: -30 }
    default:
      return { text: 'npc.response.default', affinityDelta: 0 }
  }
}
