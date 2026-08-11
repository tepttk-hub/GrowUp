import { z } from 'zod'

export const EventChoiceSchema = z.object({
  id: z.string().min(1),
  textKey: z.string().min(1),
  consequences: z.object({
    health: z.number().min(-100).max(100).optional(),
    happiness: z.number().min(-100).max(100).optional(),
    intelligence: z.number().min(-100).max(100).optional(),
    looks: z.number().min(-100).max(100).optional(),
    fame: z.number().min(-100).max(100).optional(),
    money: z.number().optional(),
    isFatal: z.boolean().optional(),
  }),
})

export const EventRequirementsSchema = z.object({
  jobIds: z.array(z.string()).optional(),
  eraIds: z.array(z.string()).optional(),
  minSocialClass: z.enum(['poor', 'middle', 'wealthy', 'nobility']).optional(),
  requiredEventIds: z.array(z.string()).optional(),
  blockedEventIds: z.array(z.string()).optional(),
})

export const EventDefinitionSchema = z.object({
  id: z.string().min(1),
  titleKey: z.string().min(1),
  descriptionKey: z.string().min(1),
  modeIds: z.array(z.string()),
  eraIds: z.array(z.string()),
  countryIds: z.array(z.string()),
  minimumAge: z.number().min(0).max(120),
  maximumAge: z.number().min(0).max(120),
  tone: z.enum(['serious', 'humorous', 'absurd', 'historical']),
  weight: z.number().min(0).max(100),
  repeatable: z.boolean(),
  requirements: EventRequirementsSchema,
  choices: z.array(EventChoiceSchema).min(1).max(6),
})

export type EventDefinition = z.infer<typeof EventDefinitionSchema>
export type EventChoice = z.infer<typeof EventChoiceSchema>
export type EventRequirements = z.infer<typeof EventRequirementsSchema>

export function validateEventDefinition(raw: unknown): { valid: boolean; errors: string[] } {
  const result = EventDefinitionSchema.safeParse(raw)
  if (result.success) return { valid: true, errors: [] }
  return {
    valid: false,
    errors: result.error.errors.map(e => `${e.path.join('.')}: ${e.message}`),
  }
}
