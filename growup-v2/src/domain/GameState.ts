import type { SimulationDate } from "./time/SimulationDate";
import type { ExactAge } from "./time/ExactAge";
import type { NPC } from "./characters/NPC";
import type { RelationshipRecord } from "./relationships/RelationshipDefinition";
import type { LifeMemory } from "./memories/LifeMemory";
import type { WorldState } from "./world/WorldState";
import type { MigrationState } from "./migration/MigrationDefinition";

export const CURRENT_SCHEMA_VERSION = 11;

export type GameStatus = "active" | "dead" | "completed";

export type Gender = "male" | "female";

export type FamilyType = "small" | "large";

export type SocialClass = "poor" | "middle" | "wealthy" | "nobility";

export type HairStyle =
  | "short"
  | "long"
  | "curly"
  | "braids"
  | "bun"
  | "bald"
  | "fade"
  | "sidepart"
  | "afro"
  | "mohawk"
  | "bob"
  | "ponytail"
  | "waves"
  | "pigtails"
  | "locs";
export type HairColor =
  | "black"
  | "dark_brown"
  | "brown"
  | "light_brown"
  | "blonde"
  | "platinum"
  | "red"
  | "gray"
  | "blue"
  | "pink";

export type EyeColor =
  "dark_brown" | "brown" | "hazel" | "green" | "blue" | "gray";

export interface CharacterAppearance {
  skinTone: number;
  eyeColor?: EyeColor;
  hairStyle: HairStyle;
  hairColor: HairColor;
  faceShape?: "oval" | "round" | "square" | "long" | "heart";
  eyeShape?: "soft" | "round" | "narrow" | "wide";
  browStyle?: "natural" | "straight" | "arched";
  noseStyle?: "small" | "straight" | "wide" | "rounded";
  mouthStyle?: "soft" | "full" | "wide" | "smile";
  freckles?: boolean;
}

export interface PlayerPersonality {
  openness: number;
  discipline: number;
  empathy: number;
  ambition: number;
  impulsivity: number;
  creativity: number;
  courage: number;
}

export interface CharacterState {
  readonly name: string;
  readonly surname: string;
  readonly gender: Gender;
  readonly birthDate: SimulationDate;
  readonly countryId: string;
  readonly birthCityId?: string;
  readonly socialClass: SocialClass;
  readonly familyType: FamilyType;
  appearance: CharacterAppearance;
  personality: PlayerPersonality;
  attributes: {
    health: number; // 0-100
    happiness: number; // 0-100
    intelligence: number; // 0-100
    looks: number; // 0-100
    fame: number; // 0-100
    energy: number;
    stress: number;
    discipline: number;
    reputation: number;
    morality: number;
    confidence: number;
  };
}

export interface FamilyMember {
  readonly id: string;
  readonly name: string;
  readonly relation: string;
  affinity: number; // 0-100
}

export interface FamilyState {
  members: FamilyMember[];
  generation: number;
  heirId: string | null;
  inheritanceReceived: number;
  marriedAt?: SimulationDate;
  lastChildBornAt?: SimulationDate;
  expectingChildAt?: SimulationDate;
  plannedChildName?: string;
  expectingMethod?: "biological" | "adoption";
  custodyArrangement?: "shared" | "player" | "partner";
}

export interface SimulationState {
  currentDate: SimulationDate;
  exactAge: ExactAge;
  dayOfSimulation: number;
}

export interface EducationState {
  isEnrolled: boolean;
  level: "none" | "early_childhood" | "primary" | "secondary" | "higher";
  progress: number; // 0-100
  performance: number; // 0-100
  lastExamYear?: number;
  examHistory: Array<{
    year: number;
    score: number;
    strategy: "prepared" | "creative" | "quick";
    knowledgeGain: number;
  }>;
  currentCourseId?: string;
  completedCourseIds: string[];
  clubIds: string[];
  lastClubPracticeDay?: number;
  enrolledAt?: SimulationDate;
  lastStudyDay?: number;
  attendanceDays: number;
  absenceDays: number;
  failedYears: number;
}

export type LearningProfile =
  "balanced" | "variable_attention" | "deep_focus" | "kinesthetic";

export interface DevelopmentState {
  learningProfile: LearningProfile;
  learningProfileRevealed: boolean;
  butterflyMoments: Array<{
    eventId: string;
    choiceId: string;
    occurredAt: SimulationDate;
    effects: Record<string, number>;
  }>;
}

export interface ActivityState {
  activeActivityIds: string[];
}

export interface HabitState {
  habits: Record<string, { level: number; progress: number }>;
}

export interface SkillState {
  skills: Record<string, { level: number; xp: number }>;
}

export interface CareerState {
  jobId: string | null;
  jobTitle: string | null;
  salary: number;
  performance: number; // 0-100
  cooldownDays: number;
  experience: number;
  rankIndex?: number;
  monthsInRole?: number;
  weeklyHours?: number;
  lifetimeEarnings?: number;
  pension?: number;
  retired?: boolean;
  employerId?: string;
  pendingVacancyId?: string;
  pendingInterview?: import("./careers/InterviewSystem").InterviewState;
  lastActionAtDay?: number;
  football?: {
    matchesPlayed: number;
    goals: number;
    assists: number;
    condition: number;
    injuryDaysRemaining: number;
    nextMatchDay: number;
    pendingMatch?: {
      id: string;
      opponent: string;
      difficulty: number;
      minute: number;
      situation?: "one_on_one" | "penalty" | "free_kick";
      goalkeeperBias?: "left" | "center" | "right";
    };
  };
}

export type TravelPurpose =
  "vacation" | "family" | "business" | "pilgrimage" | "exploration";
export type TravelComfort = "budget" | "standard" | "premium" | "luxury";

export interface TravelRecord {
  id: string;
  destinationId: string;
  destinationName: string;
  countryId: string;
  departedAt: SimulationDate;
  durationDays: number;
  purpose: TravelPurpose;
  comfort: TravelComfort;
  cost: number;
  companionNpcId?: string;
  outcome: "great" | "good" | "difficult";
}

export interface TravelState {
  history: TravelRecord[];
  countriesVisited: string[];
  totalDistance: number;
  cooldownUntilDay: number;
}

export interface FinanceState {
  balance: number;
  annualIncome: number;
  annualExpenses: number;
  transactions: Array<{
    date: SimulationDate;
    description: string;
    amount: number;
    type: "income" | "expense";
  }>;
}

export interface RelationshipState {
  romanticPartnerId: string | null;
  datingPartnerId: string | null;
  datingStartedAt?: SimulationDate;
  friends: string[];
  romanticAffinity: number;
  friendshipAffinity: number;
  familyAffinity: number;
  records: RelationshipRecord[];
}

export interface BusinessState {
  ownedCompanyIds: string[];
  equityByCompanyId: Record<string, number>;
  activeVentureId: string | null;
}

export type ReputationContext =
  | "professional"
  | "academic"
  | "family"
  | "social"
  | "public"
  | "online"
  | "sports";

export interface NarrativeState {
  memories: LifeMemory[];
  dreams: Array<{
    id: string;
    title: string;
    status: "active" | "achieved" | "abandoned";
    createdAt: SimulationDate;
  }>;
  regrets: Array<{
    id: string;
    description: string;
    createdAt: SimulationDate;
    sourceEventId?: string;
  }>;
}

export interface RoutineState {
  work: number;
  study: number;
  family: number;
  relationship: number;
  friends: number;
  sports: number;
  hobbies: number;
  rest: number;
  personalProjects: number;
}

export interface WellbeingState {
  physical: number;
  mental: number;
  belonging: number;
  security: number;
  purpose: number;
  lastUpdatedDay: number;
}

export interface NewsState {
  recentHeadlines: string[];
}

export interface LegalState {
  heat: number;
  underInvestigation: boolean;
  criminalRecord: boolean;
  incarceratedUntilDay?: number;
  convictions: Array<{
    action: string;
    occurredAt: SimulationDate;
    fine: number;
    sentenceDays: number;
  }>;
}

export interface TimelineEntry {
  readonly id: string;
  readonly lifeId: string;
  readonly occurredAt: SimulationDate; // IMMUTABLE — never January 1 fallback
  readonly category: string;
  readonly titleKey: string;
  readonly descriptionKey: string;
  readonly metadata?: Record<string, unknown>;
}

export interface EventChoice {
  readonly id: string;
  readonly textKey: string;
  readonly consequences: {
    health?: number;
    happiness?: number;
    intelligence?: number;
    looks?: number;
    fame?: number;
    money?: number;
    isFatal?: boolean;
    energy?: number;
    stress?: number;
    discipline?: number;
    reputation?: number;
    morality?: number;
    confidence?: number;
    career?: number;
    schoolPerformance?: number;
    relationship?: number;
    friendship?: number;
    familyRelationship?: number;
    professionalExperience?: number;
    talents?: Record<string, number>;
    skills?: Record<string, number>;
  };
  readonly flagsAdd?: string[];
  readonly flagsRemove?: string[];
  readonly futureEvent?: {
    eventId: string;
    chance: number;
    delayMonthsMin: number;
    delayMonthsMax: number;
  };
  readonly worldEffects?: import("./events/EventDefinition").EventChoice["worldEffects"];
}

export interface PendingEvent {
  readonly eventId: string;
  readonly titleKey: string;
  readonly descriptionKey: string;
  readonly tone: "serious" | "humorous" | "absurd" | "historical";
  readonly category?: string;
  readonly importance?: "baixa" | "media" | "alta" | "critica";
  readonly frequency?:
    "muito_comum" | "comum" | "incomum" | "raro" | "muito_raro";
  readonly choices: EventChoice[];
  readonly triggeredAt: SimulationDate;
}

export interface ScheduledEvent {
  eventId: string;
  dueAt: SimulationDate;
}

export interface LifeAchievement {
  readonly id: string;
  readonly unlockedAt: SimulationDate;
}

export interface GameState {
  readonly schemaVersion: number;
  readonly lifeId: string;
  readonly modeId: string;
  readonly eraId?: string;
  character: CharacterState;
  family: FamilyState;
  simulation: SimulationState;
  education: EducationState;
  development: DevelopmentState;
  activities: ActivityState;
  habits: HabitState;
  skills: SkillState;
  career: CareerState;
  finances: FinanceState;
  business: BusinessState;
  relationships: RelationshipState;
  migration: MigrationState;
  travel?: TravelState;
  npcs: NPC[];
  contacts: Array<{ npcId: string; areas: string[]; strength: number }>;
  reputations: Record<ReputationContext, number>;
  narrative: NarrativeState;
  routine: RoutineState;
  wellbeing: WellbeingState;
  talents: Record<string, number>;
  world: WorldState;
  news: NewsState;
  legal: LegalState;
  timeline: TimelineEntry[];
  seenEventIds: string[];
  eventFlags: string[];
  scheduledEvents: ScheduledEvent[];
  remainingAdvanceDays: number;
  pendingEvent?: PendingEvent;
  achievements: LifeAchievement[];
  status: GameStatus;
  lifeEnd?: {
    date: SimulationDate;
    age: number;
    cause: "health_failure" | "natural_causes" | "event";
    description: string;
  };
}
