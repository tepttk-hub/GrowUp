import type { GameState } from "../../domain/GameState";
import {
  getEducationModel,
  getAgeStage,
} from "../../domain/education/EducationDefinition";
import {
  getAvailableCourses,
  getCourse,
} from "../../domain/education/CourseDefinition";
import { v4 as uuidv4 } from "uuid";

export interface EducationEnrollResult {
  success: boolean;
  reason?: string;
  newState?: GameState;
}

export type ExamStrategy = "prepared" | "creative" | "quick";

export function canTakeAnnualExam(state: GameState): {
  allowed: boolean;
  reason?: string;
} {
  const age = state.simulation.exactAge.years;
  if (!getEducationModel(state.eraId ?? "contemporary_age").hasExams)
    return { allowed: false, reason: "Esta época não possui provas formais." };
  if (!state.education.isEnrolled)
    return { allowed: false, reason: "Matricule-se para fazer provas." };
  if (age < 6 || age > 18)
    return {
      allowed: false,
      reason: "A prova anual está disponível dos 6 aos 18 anos.",
    };
  if (state.education.lastExamYear === state.simulation.currentDate.year)
    return { allowed: false, reason: "A prova deste ano já foi realizada." };
  return { allowed: true };
}

export function takeAnnualExam(
  state: GameState,
  strategy: ExamStrategy,
  random: () => number = Math.random,
): EducationEnrollResult {
  const eligibility = canTakeAnnualExam(state);
  if (!eligibility.allowed)
    return { success: false, reason: eligibility.reason };
  const profile = state.development.learningProfile;
  const strategyBonus =
    strategy === "prepared"
      ? state.character.attributes.discipline * 0.16
      : strategy === "creative"
        ? (state.talents.creativity ?? 0) * 0.18 +
          state.character.attributes.confidence * 0.08
        : random() * 18;
  const profileBonus =
    profile === "balanced"
      ? 6
      : profile === "deep_focus" && strategy === "prepared"
        ? 10
        : profile === "variable_attention" && strategy === "creative"
          ? 11
          : profile === "kinesthetic" && strategy === "creative"
            ? 6
            : -2;
  const score = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        state.education.performance * 0.42 +
          state.character.attributes.intelligence * 0.28 +
          strategyBonus +
          profileBonus +
          (random() - 0.5) * 10,
      ),
    ),
  );
  const knowledgeGain = Math.max(1, Math.round(score / 18));
  const energyCost =
    strategy === "prepared" ? 14 : strategy === "creative" ? 10 : 5;
  const entry = {
    id: uuidv4(),
    lifeId: state.lifeId,
    occurredAt: { ...state.simulation.currentDate },
    category: "education",
    titleKey:
      score >= 70
        ? "📝 Prova anual concluída com destaque"
        : "📝 Prova anual concluída",
    descriptionKey: `Resultado: ${score}/100. Conhecimento adquirido: +${knowledgeGain}.`,
    metadata: { score, strategy, learningProfile: profile },
  };
  return {
    success: true,
    newState: {
      ...state,
      education: {
        ...state.education,
        lastExamYear: state.simulation.currentDate.year,
        performance: Math.min(
          100,
          state.education.performance + (score >= 70 ? 4 : 1),
        ),
        examHistory: [
          ...state.education.examHistory,
          {
            year: state.simulation.currentDate.year,
            score,
            strategy,
            knowledgeGain,
          },
        ],
      },
      character: {
        ...state.character,
        attributes: {
          ...state.character.attributes,
          energy: Math.max(0, state.character.attributes.energy - energyCost),
          stress: Math.min(
            100,
            state.character.attributes.stress + (strategy === "quick" ? 2 : 5),
          ),
          intelligence: Math.min(
            100,
            state.character.attributes.intelligence + knowledgeGain,
          ),
        },
      },
      talents: {
        ...state.talents,
        academic: Math.min(
          100,
          (state.talents.academic ?? 0) + Math.round(score / 20),
        ),
      },
      timeline: [...state.timeline, entry],
    },
  };
}

function levelForAge(age: number): GameState["education"]["level"] {
  if (age < 4) return "none";
  if (age < 6) return "early_childhood";
  if (age < 13) return "primary";
  if (age < 18) return "secondary";
  return "higher";
}

export function enrollInEducation(
  state: GameState,
  courseId?: string,
): EducationEnrollResult {
  if (state.education.isEnrolled)
    return { success: false, reason: "edu.already_enrolled" };
  const tribal = state.eraId === "stone_age";
  const level = tribal
    ? state.simulation.exactAge.years < 4
      ? "none"
      : "early_childhood"
    : levelForAge(state.simulation.exactAge.years);
  if (level === "none") return { success: false, reason: "edu.too_young" };
  const availableCourses = getAvailableCourses(state);
  if (!tribal && level === "higher" && availableCourses.length > 0 && !courseId)
    return {
      success: false,
      reason: "Escolha um curso antes de se matricular.",
    };
  if (courseId && !availableCourses.some((course) => course.id === courseId))
    return {
      success: false,
      reason: "Este curso não está disponível para sua idade ou época.",
    };
  const course = getCourse(courseId);
  const entry = {
    id: uuidv4(),
    lifeId: state.lifeId,
    occurredAt: { ...state.simulation.currentDate },
    category: "education",
    titleKey: tribal
      ? "Aprendizado com o clã iniciado"
      : course
        ? `Matrícula em ${course.name}`
        : "Matrícula escolar",
    descriptionKey: tribal
      ? "Sua família e as pessoas mais experientes começaram a ensinar habilidades de sobrevivência por demonstração e prática."
      : course
        ? `${course.description} Possíveis caminhos: ${course.careerPaths.join(", ")}.`
        : `Você iniciou a etapa de ${levelForDisplay(level)}.`,
  };
  return {
    success: true,
    newState: {
      ...state,
      education: {
        ...state.education,
        isEnrolled: true,
        level,
        progress: 0,
        performance: Math.max(50, state.education.performance),
        currentCourseId: courseId,
      },
      timeline: [...state.timeline, entry],
    },
  };
}

export function leaveEducation(state: GameState): EducationEnrollResult {
  if (!state.education.isEnrolled)
    return { success: false, reason: "edu.not_enrolled" };
  return {
    success: true,
    newState: {
      ...state,
      education: {
        ...state.education,
        isEnrolled: false,
        currentCourseId: undefined,
      },
    },
  };
}

export function studyAtSchool(state: GameState): EducationEnrollResult {
  if (!state.education.isEnrolled)
    return { success: false, reason: "edu.not_enrolled" };
  if (state.character.attributes.energy < 10)
    return { success: false, reason: "edu.not_enough_energy" };
  const performanceGain = Math.max(
    2,
    Math.round(
      (state.character.attributes.discipline -
        state.character.attributes.stress / 2) /
        20,
    ),
  );
  const progress = Math.min(100, state.education.progress + 8);
  const graduated = progress >= 100;
  const entry = {
    id: uuidv4(),
    lifeId: state.lifeId,
    occurredAt: { ...state.simulation.currentDate },
    category: "education",
    titleKey: graduated ? "edu.timeline.completed" : "edu.timeline.studied",
    descriptionKey: graduated
      ? `edu.level.${state.education.level}`
      : "edu.timeline.studied.desc",
  };
  return {
    success: true,
    newState: {
      ...state,
      character: {
        ...state.character,
        attributes: {
          ...state.character.attributes,
          energy: Math.max(0, state.character.attributes.energy - 10),
          stress: Math.min(100, state.character.attributes.stress + 2),
          intelligence: Math.min(
            100,
            state.character.attributes.intelligence + 1,
          ),
          discipline: Math.min(100, state.character.attributes.discipline + 1),
        },
      },
      education: {
        ...state.education,
        progress,
        performance: Math.min(
          100,
          state.education.performance + performanceGain,
        ),
        isEnrolled: graduated ? false : state.education.isEnrolled,
        currentCourseId: graduated
          ? undefined
          : state.education.currentCourseId,
        completedCourseIds:
          graduated &&
          state.education.currentCourseId &&
          !state.education.completedCourseIds.includes(
            state.education.currentCourseId,
          )
            ? [
                ...state.education.completedCourseIds,
                state.education.currentCourseId,
              ]
            : state.education.completedCourseIds,
      },
      timeline: [...state.timeline, entry],
    },
  };
}

function levelForDisplay(level: GameState["education"]["level"]): string {
  return (
    {
      early_childhood: "educação infantil",
      primary: "ensino fundamental",
      secondary: "ensino médio",
      higher: "ensino superior",
      none: "aprendizado livre",
    } as const
  )[level];
}

export function getAvailableActivitiesForAge(state: GameState): string[] {
  const eraId = state.eraId ?? "contemporary_age";
  const model = getEducationModel(eraId);
  const age = state.simulation.exactAge.years;
  const stage = getAgeStage(model, age);
  return stage.activities;
}

export function isActivityAllowedByAge(
  activityId: string,
  state: GameState,
): { allowed: boolean; reason?: string } {
  const available = getAvailableActivitiesForAge(state);
  if (available.includes(activityId)) return { allowed: true };

  const age = state.simulation.exactAge.years;
  if (age < 3) return { allowed: false, reason: "edu.locked.too_young" };

  // Find which stage has this activity
  const eraId = state.eraId ?? "contemporary_age";
  const model = getEducationModel(eraId);
  const futureStage = model.stages.find(
    (s) => s.activities.includes(activityId) && s.minAge > age,
  );
  if (futureStage) {
    return {
      allowed: false,
      reason: `edu.locked.available_at_age_${futureStage.minAge}`,
    };
  }

  return { allowed: false, reason: "edu.locked.not_in_era" };
}

export function processExam(
  state: GameState,
  score: number,
): { passed: boolean; newState: GameState; timelineEntry?: object } {
  const passed = score >= 70;
  const entry = {
    id: uuidv4(),
    lifeId: state.lifeId,
    occurredAt: { ...state.simulation.currentDate },
    category: "education",
    titleKey: passed ? "timeline.exam.passed" : "timeline.exam.failed",
    descriptionKey: passed
      ? "timeline.exam.passed.desc"
      : "timeline.exam.failed.desc",
    metadata: { score },
  };
  const newState: GameState = {
    ...state,
    timeline: [...state.timeline, entry],
  };
  return { passed, newState, timelineEntry: entry };
}
