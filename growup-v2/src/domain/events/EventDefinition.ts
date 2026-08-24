import { z } from "zod";

export const EVENT_FREQUENCIES = [
  "muito_comum",
  "comum",
  "incomum",
  "raro",
  "muito_raro",
] as const;
export const EVENT_IMPORTANCE = ["baixa", "media", "alta", "critica"] as const;

export const EventEffectsSchema = z
  .object({
    health: z.number().min(-100).max(100).optional(),
    happiness: z.number().min(-100).max(100).optional(),
    energy: z.number().min(-100).max(100).optional(),
    stress: z.number().min(-100).max(100).optional(),
    intelligence: z.number().min(-100).max(100).optional(),
    discipline: z.number().min(-100).max(100).optional(),
    reputation: z.number().min(-100).max(100).optional(),
    fame: z.number().min(-100).max(100).optional(),
    looks: z.number().min(-100).max(100).optional(),
    morality: z.number().min(-100).max(100).optional(),
    confidence: z.number().min(-100).max(100).optional(),
    money: z.number().optional(),
    career: z.number().min(-100).max(100).optional(),
    schoolPerformance: z.number().min(-100).max(100).optional(),
    relationship: z.number().min(-100).max(100).optional(),
    friendship: z.number().min(-100).max(100).optional(),
    familyRelationship: z.number().min(-100).max(100).optional(),
    professionalExperience: z.number().min(-100).max(100).optional(),
    talents: z.record(z.number().min(-100).max(100)).optional(),
    skills: z.record(z.number().min(-100).max(100)).optional(),
    isFatal: z.boolean().optional(),
  })
  .strict();

export const EventChoiceSchema = z.object({
  id: z.string().min(1),
  textKey: z.string().min(1),
  consequences: EventEffectsSchema,
  flagsAdd: z.array(z.string().min(1)).optional(),
  flagsRemove: z.array(z.string().min(1)).optional(),
  futureEvent: z
    .object({
      eventId: z.string().min(1),
      chance: z.number().min(0).max(100),
      delayMonthsMin: z.number().int().min(0),
      delayMonthsMax: z.number().int().min(0),
    })
    .refine(
      (v) => v.delayMonthsMax >= v.delayMonthsMin,
      "invalid future-event delay",
    )
    .optional(),
  worldEffects: z
    .object({
      createNpc: z
        .object({
          id: z.string(),
          name: z.string(),
          surname: z.string(),
          gender: z.enum(["male", "female"]),
          relation: z.enum([
            "parent",
            "grandparent",
            "sibling",
            "partner",
            "child",
            "friend",
            "classmate",
            "coworker",
            "rival",
          ]),
          affinity: z.number().min(-100).max(100),
          traits: z.array(z.string()).default([]),
        })
        .optional(),
      npcAffinity: z
        .object({ npcId: z.string(), delta: z.number().min(-100).max(100) })
        .optional(),
      contact: z
        .object({
          npcId: z.string(),
          areas: z.array(z.string()),
          strengthDelta: z.number(),
        })
        .optional(),
      dream: z
        .object({
          id: z.string(),
          title: z.string(),
          status: z.enum(["active", "achieved", "abandoned"]),
        })
        .optional(),
      memory: z
        .object({
          description: z.string(),
          emotion: z.enum([
            "alegria",
            "orgulho",
            "tristeza",
            "medo",
            "raiva",
            "saudade",
            "arrependimento",
            "neutra",
          ]),
          permanent: z.boolean().default(false),
          tags: z.array(z.string()).optional(),
          strength: z.number().min(0).max(100).optional(),
          peopleIds: z.array(z.string()).optional(),
        })
        .optional(),
      reputations: z
        .record(
          z.enum([
            "professional",
            "academic",
            "family",
            "social",
            "public",
            "online",
            "sports",
          ]),
          z.number(),
        )
        .optional(),
      createVenture: z
        .object({
          name: z.string(),
          industry: z.string(),
          capital: z.number().positive(),
        })
        .optional(),
      companyChange: z
        .object({
          companyId: z.string(),
          cash: z.number().optional(),
          reputation: z.number().optional(),
          health: z.number().optional(),
        })
        .optional(),
      relationshipTransition: z
        .object({
          npcId: z.string(),
          status: z.enum(["dating", "partner", "separated"]),
        })
        .optional(),
    })
    .optional(),
});

export const EventRequirementsSchema = z
  .object({
    minYear: z.number().int().optional(),
    maxYear: z.number().int().optional(),
    jobIds: z.array(z.string()).optional(),
    cityIds: z.array(z.string()).optional(),
    currentCourseIds: z.array(z.string()).optional(),
    minNpcAffinity: z
      .object({ npcId: z.string(), value: z.number().min(-100).max(100) })
      .optional(),
    blockedJobIds: z.array(z.string()).optional(),
    eraIds: z.array(z.string()).optional(),
    minSocialClass: z
      .enum(["poor", "middle", "wealthy", "nobility"])
      .optional(),
    requiredEventIds: z.array(z.string()).optional(),
    blockedEventIds: z.array(z.string()).optional(),
    employed: z.boolean().nullable().optional(),
    studying: z.boolean().nullable().optional(),
    educationLevels: z
      .array(
        z.enum(["none", "early_childhood", "primary", "secondary", "higher"]),
      )
      .optional(),
    relationshipRequired: z.boolean().nullable().optional(),
    childrenRequired: z.boolean().nullable().optional(),
    minMoney: z.number().nullable().optional(),
    minCareerPerformance: z.number().min(0).max(100).optional(),
    requiredFlags: z.array(z.string()).optional(),
    blockedFlags: z.array(z.string()).optional(),
    npcIds: z.array(z.string()).optional(),
    minContactStrength: z
      .object({ area: z.string(), value: z.number().min(0).max(100) })
      .optional(),
    minReputations: z
      .record(
        z.enum([
          "professional",
          "academic",
          "family",
          "social",
          "public",
          "online",
          "sports",
        ]),
        z.number(),
      )
      .optional(),
    minTalents: z.record(z.string(), z.number()).optional(),
    availableTechnologies: z.array(z.string()).optional(),
    dreamIds: z.array(z.string()).optional(),
    requiredMemoryTags: z.array(z.string()).optional(),
    blockedMemoryTags: z.array(z.string()).optional(),
  })
  .refine(
    (value) =>
      value.minYear === undefined ||
      value.maxYear === undefined ||
      value.maxYear >= value.minYear,
    "invalid year range",
  );

export const EventDefinitionSchema = z.object({
  id: z.string().min(1),
  titleKey: z.string().min(1),
  descriptionKey: z.string().min(1),
  category: z.string().min(1).default("geral"),
  importance: z.enum(EVENT_IMPORTANCE).default("media"),
  frequency: z.enum(EVENT_FREQUENCIES).default("comum"),
  modeIds: z.array(z.string()),
  eraIds: z.array(z.string()),
  countryIds: z.array(z.string()),
  minimumAge: z.number().int().min(0).max(120),
  maximumAge: z.number().int().min(0).max(120),
  tone: z.enum(["serious", "humorous", "absurd", "historical"]),
  weight: z.number().positive().max(100),
  repeatable: z.boolean(),
  requirements: EventRequirementsSchema,
  choices: z.array(EventChoiceSchema).min(1).max(6),
});

export type EventDefinition = z.infer<typeof EventDefinitionSchema>;
export type EventChoice = z.infer<typeof EventChoiceSchema>;
export type EventRequirements = z.infer<typeof EventRequirementsSchema>;

export function validateEventDefinition(raw: unknown): {
  valid: boolean;
  errors: string[];
} {
  const result = EventDefinitionSchema.safeParse(raw);
  if (result.success) return { valid: true, errors: [] };
  return {
    valid: false,
    errors: result.error.errors.map((e) => `${e.path.join(".")}: ${e.message}`),
  };
}
