import { z } from 'zod'

export const ActivityDefinitionSchema = z.object({
  id: z.string(),
  titleKey: z.string(),
  descriptionKey: z.string(),
  minAge: z.number(),
  maxAge: z.number(),
  eraIds: z.array(z.string()),
  modeIds: z.array(z.string()),
  timeCostDays: z.number().min(1),
  energyCost: z.number().min(0).max(100),
  moneyCost: z.number().min(0),
  cooldownDays: z.number().min(0),
  requirements: z.object({
    skills: z.record(z.number()).optional(),
    educationLevel: z.string().optional(),
    minBalance: z.number().optional(),
  }),
  skillEffects: z.record(z.number()),
  habitEffects: z.record(z.number()),
  lockReason: z.string().optional(),
})

export type ActivityDefinition = z.infer<typeof ActivityDefinitionSchema>

export interface ActivityCooldownRecord {
  activityId: string
  availableAfter: import('../../domain/GameState').TimelineEntry['occurredAt']
}
