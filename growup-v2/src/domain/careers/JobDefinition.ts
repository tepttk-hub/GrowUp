import { z } from 'zod'

export const JobDefinitionSchema = z.object({
  id: z.string(),
  titleKey: z.string(),
  descriptionKey: z.string(),
  eraIds: z.array(z.string()),
  countryIds: z.array(z.string()),
  minimumAge: z.number().min(16),
  educationRequired: z.string().optional(),
  skillsRequired: z.record(z.number()).optional(),
  talentsRequired: z.record(z.number()).optional(),
  monthlySalary: z.number().min(0),
  scheduleDaysPerWeek: z.number().min(1).max(7),
  recruitmentMethod: z.enum(['application', 'apprenticeship', 'guild', 'patronage', 'military', 'family']),
  careerProgression: z.array(z.string()),
})

export type JobDefinition = z.infer<typeof JobDefinitionSchema>

export const InterviewQuestionSchema = z.object({
  id: z.string(),
  textKey: z.string(),
  options: z.array(z.object({
    id: z.string(),
    textKey: z.string(),
    score: z.number(),
  })),
})

export type InterviewQuestion = z.infer<typeof InterviewQuestionSchema>
