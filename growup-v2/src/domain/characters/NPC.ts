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

export const NPCSchema = z.object({
  id: z.string(),
  name: z.string(),
  surname: z.string(),
  gender: z.enum(['male', 'female']),
  birthYear: z.number(),
  countryId: z.string(),
  relation: z.enum(['parent', 'grandparent', 'sibling', 'partner', 'child', 'friend', 'classmate', 'coworker', 'rival']),
  affinity: z.number().min(-100).max(100),
  personality: PersonalitySchema,
  memories: z.array(NPCMemorySchema),
  status: z.enum(['alive', 'dead', 'unknown']),
  personalEvents: z.array(z.string()),
})

export type NPC = z.infer<typeof NPCSchema>
export type NPCPersonality = z.infer<typeof PersonalitySchema>
export type NPCMemory = z.infer<typeof NPCMemorySchema>
