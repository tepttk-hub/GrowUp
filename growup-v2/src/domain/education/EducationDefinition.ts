export type EducationModelId = 'tribal' | 'classical' | 'medieval' | 'guild' | 'industrial' | 'modern'

export interface AgeStageRule {
  minAge: number
  maxAge: number
  label: string
  activities: string[]
  isAutomatic: boolean
}

export interface EducationModel {
  id: EducationModelId
  eraIds: string[]
  stages: AgeStageRule[]
  hasExams: boolean
  hasGrades: boolean
  hasGraduation: boolean
}

export const EDUCATION_MODELS: Record<EducationModelId, EducationModel> = {
  tribal: {
    id: 'tribal',
    eraIds: ['stone_age'],
    hasExams: false, hasGrades: false, hasGraduation: false,
    stages: [
      { minAge: 0, maxAge: 3, label: 'edu.stage.infant', activities: [], isAutomatic: true },
      { minAge: 4, maxAge: 8, label: 'edu.stage.child_play', activities: ['play', 'listen_to_stories'], isAutomatic: false },
      { minAge: 9, maxAge: 14, label: 'edu.stage.tribal_apprentice', activities: ['hunting_basics', 'fire_making', 'tool_crafting'], isAutomatic: false },
      { minAge: 15, maxAge: 99, label: 'edu.stage.tribal_adult', activities: ['hunting', 'gathering', 'crafting', 'ritual'], isAutomatic: false },
    ],
  },
  classical: {
    id: 'classical',
    eraIds: ['ancient_age'],
    hasExams: true, hasGrades: false, hasGraduation: true,
    stages: [
      { minAge: 0, maxAge: 3, label: 'edu.stage.infant', activities: [], isAutomatic: true },
      { minAge: 4, maxAge: 6, label: 'edu.stage.early_childhood', activities: ['play', 'drawing', 'counting'], isAutomatic: false },
      { minAge: 7, maxAge: 12, label: 'edu.stage.grammaticus', activities: ['reading', 'writing', 'arithmetic', 'memorization'], isAutomatic: false },
      { minAge: 13, maxAge: 17, label: 'edu.stage.rhetor', activities: ['rhetoric', 'philosophy', 'geometry', 'music'], isAutomatic: false },
      { minAge: 18, maxAge: 99, label: 'edu.stage.adult_scholar', activities: ['advanced_philosophy', 'military_training', 'civic_duty'], isAutomatic: false },
    ],
  },
  medieval: {
    id: 'medieval',
    eraIds: ['middle_ages'],
    hasExams: false, hasGrades: false, hasGraduation: false,
    stages: [
      { minAge: 0, maxAge: 3, label: 'edu.stage.infant', activities: [], isAutomatic: true },
      { minAge: 4, maxAge: 6, label: 'edu.stage.early_childhood', activities: ['play', 'prayers', 'chores'], isAutomatic: false },
      { minAge: 7, maxAge: 13, label: 'edu.stage.page_or_student', activities: ['religious_reading', 'latin', 'arithmetic', 'chivalry_basics'], isAutomatic: false },
      { minAge: 14, maxAge: 20, label: 'edu.stage.squire_or_apprentice', activities: ['swordsmanship', 'horsemanship', 'guild_apprentice', 'theology'], isAutomatic: false },
      { minAge: 21, maxAge: 99, label: 'edu.stage.adult', activities: ['knight_training', 'guild_work', 'merchant_trade'], isAutomatic: false },
    ],
  },
  guild: {
    id: 'guild',
    eraIds: ['exploration_age'],
    hasExams: true, hasGrades: false, hasGraduation: true,
    stages: [
      { minAge: 0, maxAge: 5, label: 'edu.stage.childhood', activities: ['play', 'chores', 'prayers'], isAutomatic: false },
      { minAge: 6, maxAge: 11, label: 'edu.stage.basic_schooling', activities: ['reading', 'writing', 'arithmetic', 'catechism'], isAutomatic: false },
      { minAge: 12, maxAge: 17, label: 'edu.stage.apprenticeship', activities: ['trade_apprentice', 'navigation_basics', 'cartography', 'merchant_math'], isAutomatic: false },
      { minAge: 18, maxAge: 99, label: 'edu.stage.journeyman', activities: ['trade_mastery', 'navigation', 'expedition_prep'], isAutomatic: false },
    ],
  },
  industrial: {
    id: 'industrial',
    eraIds: ['modern_age'],
    hasExams: true, hasGrades: true, hasGraduation: true,
    stages: [
      { minAge: 0, maxAge: 3, label: 'edu.stage.infant', activities: [], isAutomatic: true },
      { minAge: 4, maxAge: 5, label: 'edu.stage.early_play', activities: ['play', 'drawing', 'counting', 'memory_games'], isAutomatic: false },
      { minAge: 6, maxAge: 8, label: 'edu.stage.primary_1', activities: ['reading', 'writing', 'arithmetic', 'geography'], isAutomatic: false },
      { minAge: 9, maxAge: 12, label: 'edu.stage.primary_2', activities: ['science', 'history', 'sports', 'music', 'drawing'], isAutomatic: false },
      { minAge: 13, maxAge: 17, label: 'edu.stage.secondary', activities: ['advanced_study', 'vocational_training', 'sports_team', 'school_newspaper'], isAutomatic: false },
      { minAge: 18, maxAge: 99, label: 'edu.stage.adult', activities: ['university', 'apprenticeship', 'military', 'work'], isAutomatic: false },
    ],
  },
  modern: {
    id: 'modern',
    eraIds: ['contemporary_age'],
    hasExams: true, hasGrades: true, hasGraduation: true,
    stages: [
      { minAge: 0, maxAge: 3, label: 'edu.stage.infant', activities: [], isAutomatic: true },
      { minAge: 4, maxAge: 5, label: 'edu.stage.kindergarten', activities: ['play', 'drawing', 'counting', 'memory_games', 'gentle_movement'], isAutomatic: false },
      { minAge: 6, maxAge: 8, label: 'edu.stage.early_primary', activities: ['reading', 'writing', 'arithmetic', 'children_books', 'supervised_news'], isAutomatic: false },
      { minAge: 9, maxAge: 12, label: 'edu.stage.late_primary', activities: ['clubs', 'intermediate_reading', 'maps', 'astronomy_intro', 'team_sports'], isAutomatic: false },
      { minAge: 13, maxAge: 15, label: 'edu.stage.middle_school', activities: ['moderate_training', 'advanced_study', 'career_exploration', 'supervised_apprentice'], isAutomatic: false },
      { minAge: 16, maxAge: 17, label: 'edu.stage.high_school', activities: ['advanced_training', 'part_time_work', 'school_work_conflict'], isAutomatic: false },
      { minAge: 18, maxAge: 99, label: 'edu.stage.adult', activities: ['university', 'vocational', 'military', 'full_time_work', 'adult_education'], isAutomatic: false },
    ],
  },
}

export function getEducationModel(eraId: string): EducationModel {
  const entry = Object.values(EDUCATION_MODELS).find(m => m.eraIds.includes(eraId))
  return entry ?? EDUCATION_MODELS.modern
}

export function getAgeStage(model: EducationModel, age: number): AgeStageRule {
  return model.stages.findLast(s => age >= s.minAge) ?? model.stages[0]!
}
