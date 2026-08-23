import { z } from 'zod'

export const PersonalitySchema = z.object({
  openness: z.number().min(0).max(100),
  conscientiousness: z.number().min(0).max(100),
  extraversion: z.number().min(0).max(100),
  agreeableness: z.number().min(0).max(100),
  neuroticism: z.number().min(0).max(100),
})

export const NPCMemorySchema = z.object({
  eventId: z.string(),
  sentiment: z.enum(['positive', 'neutral', 'negative']),
  occurredAt: z.object({ year: z.number(), month: z.number(), day: z.number() }),
})

export const NPCDialogueEntrySchema = z.object({
  playerText: z.string(),
  npcText: z.string(),
  intent: z.string(),
  tone: z.enum(['kind', 'neutral', 'hostile']),
  occurredAt: z.object({ year: z.number(), month: z.number(), day: z.number() }),
  affinityDelta: z.number(),
})

export const NPCAppearanceSchema = z.object({
  skinTone: z.number().min(0).max(4),
  eyeColor: z.enum(['dark_brown', 'brown', 'hazel', 'green', 'blue', 'gray']).default('dark_brown'),
  hairStyle: z.enum(['short', 'long', 'curly', 'braids', 'bun', 'bald', 'fade', 'sidepart', 'afro', 'mohawk', 'bob', 'ponytail', 'waves', 'pigtails', 'locs']).default('short'),
  hairColor: z.enum(['black', 'dark_brown', 'brown', 'light_brown', 'blonde', 'platinum', 'red', 'gray', 'blue', 'pink']).default('brown'),
  faceShape: z.enum(['oval', 'round', 'square', 'long', 'heart']).default('oval'),
  eyeShape: z.enum(['soft', 'round', 'narrow', 'wide']).default('soft'),
  browStyle: z.enum(['natural', 'straight', 'arched']).default('natural'),
  noseStyle: z.enum(['small', 'straight', 'wide', 'rounded']).default('straight'),
  mouthStyle: z.enum(['soft', 'full', 'wide', 'smile']).default('soft'),
  freckles: z.boolean().default(false),
})

export const NPCSchema = z.object({
  id: z.string(),
  name: z.string(),
  surname: z.string(),
  gender: z.enum(['male', 'female']),
  birthYear: z.number(),
  birthDate: z.object({ year: z.number(), month: z.number(), day: z.number() }).optional(),
  countryId: z.string(),
  cityId: z.string().optional(),
  appearance: NPCAppearanceSchema.optional(),
  relation: z.enum(['parent', 'grandparent', 'sibling', 'partner', 'child', 'friend', 'classmate', 'coworker', 'rival']),
  affinity: z.number().min(-100).max(100),
  personality: PersonalitySchema,
  memories: z.array(NPCMemorySchema),
  status: z.enum(['alive', 'dead', 'unknown']),
  personalEvents: z.array(z.string()),
  mood: z.enum(['happy', 'calm', 'worried', 'angry', 'sad', 'guarded']).default('calm'),
  opinionOfPlayer: z.number().min(-100).max(100).default(0),
  availability: z.enum(['available', 'busy', 'distant']).default('available'),
  secrets: z.array(z.string()).default([]),
  dialogueHistory: z.array(NPCDialogueEntrySchema).default([]),
  education: z.string().default('none'),
  jobId: z.string().nullable().default(null),
  companyId: z.string().nullable().default(null),
  financialSituation: z.number().min(0).max(100).default(50),
  locationId: z.string().default('unknown'),
  partnerId: z.string().nullable().default(null),
  childrenIds: z.array(z.string()).default([]),
  siblingIds: z.array(z.string()).default([]),
  friendIds: z.array(z.string()).default([]),
  enemyIds: z.array(z.string()).default([]),
  reputation: z.number().min(-100).max(100).default(0),
  goals: z.array(z.string()).default([]),
  simulationTier: z.enum(['close', 'known', 'background']).default('known'),
  lastSimulatedYear: z.number().optional(),
  migration: z.any().optional(),
  culturalOrigin: z.object({
    primaryCulture: z.string(),
    ethnicLineage: z.array(z.string()),
    languagesSpoken: z.array(z.string()),
  }).optional(),
  fatherId: z.string().nullable().default(null),
  motherId: z.string().nullable().default(null),
  paternalGrandfatherId: z.string().nullable().default(null),
  paternalGrandmotherId: z.string().nullable().default(null),
  maternalGrandfatherId: z.string().nullable().default(null),
  maternalGrandmotherId: z.string().nullable().default(null),
})

/** Input-compatible NPC keeps older generators valid; normalize with NPCSchema.parse before persistence. */
export type NPC = z.input<typeof NPCSchema>
export type PersistedNPC = z.output<typeof NPCSchema>
export type NPCPersonality = z.infer<typeof PersonalitySchema>
export type NPCMemory = z.infer<typeof NPCMemorySchema>
export type NPCDialogueEntry = z.infer<typeof NPCDialogueEntrySchema>
