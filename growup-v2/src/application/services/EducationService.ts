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

export const EDUCATION_CLUBS = [
  { id: 'arts', name: 'Clube de artes', icon: '🎨', minimumAge: 6, eras: ['ancient_age','middle_ages','exploration_age','modern_age','contemporary_age'], talent: 'creativity' },
  { id: 'sports', name: 'Equipe esportiva', icon: '🏃', minimumAge: 8, eras: ['modern_age','contemporary_age'], talent: 'athleticism' },
  { id: 'science', name: 'Clube de ciências', icon: '🔬', minimumAge: 10, eras: ['modern_age','contemporary_age'], talent: 'science' },
  { id: 'debate', name: 'Debate e representação estudantil', icon: '🎙️', minimumAge: 13, eras: ['ancient_age','modern_age','contemporary_age'], talent: 'communication' },
  { id: 'navigation', name: 'Círculo de mapas e navegação', icon: '🧭', minimumAge: 14, eras: ['exploration_age'], talent: 'navigation' },
] as const;

export function joinEducationClub(state: GameState, clubId: string): EducationEnrollResult {
  const club = EDUCATION_CLUBS.find(item => item.id === clubId);
  if (!club) return { success: false, reason: 'Atividade extracurricular desconhecida.' };
  if (!state.education.isEnrolled) return { success: false, reason: 'É preciso estar matriculado para participar de um clube escolar.' };
  if (state.education.clubIds.includes(club.id)) return { success: false, reason: 'Você já participa deste clube.' };
  if (state.education.clubIds.length >= 2) return { success: false, reason: 'Sua rotina comporta no máximo dois clubes ao mesmo tempo.' };
  if (state.simulation.exactAge.years < club.minimumAge || !(club.eras as readonly string[]).includes(state.eraId ?? 'contemporary_age')) return { success: false, reason: 'Este clube não está disponível para sua idade ou época.' };
  if (state.character.attributes.energy < 8) return { success: false, reason: 'Descanse antes de assumir uma nova atividade.' };
  const currentSkill = state.skills.skills[club.talent] ?? { level: 0, xp: 0 };
  return {
    success: true,
    newState: {
      ...state,
      education: { ...state.education, clubIds: [...state.education.clubIds, club.id], performance: Math.min(100, state.education.performance + 2) },
      character: { ...state.character, attributes: { ...state.character.attributes, energy: Math.max(0, state.character.attributes.energy - 8) } },
      skills: { skills: { ...state.skills.skills, [club.talent]: { ...currentSkill, level: Math.min(100, currentSkill.level + 4) } } },
      timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'education', titleKey: `Entrada no ${club.name}`, descriptionKey: 'Uma nova atividade extracurricular trouxe convivência, prática e responsabilidade para a rotina.', metadata: { clubId } }],
    },
  };
}

export function practiceEducationClub(state: GameState, clubId: string): EducationEnrollResult {
  const club = EDUCATION_CLUBS.find(item => item.id === clubId);
  if (!club || !state.education.clubIds.includes(clubId)) return { success: false, reason: 'Entre neste clube antes de treinar.' };
  if (state.education.lastClubPracticeDay === state.simulation.dayOfSimulation) return { success: false, reason: 'Você já treinou um clube hoje. Avance o tempo para praticar novamente.' };
  if (state.character.attributes.energy < 10) return { success: false, reason: 'Você precisa de pelo menos 10 de energia para treinar.' };
  const current = state.skills.skills[club.talent] ?? { level: 0, xp: 0 };
  const footballTalent = state.talents.football ?? 0;
  const isSports = club.id === 'sports';
  return {
    success: true,
    newState: {
      ...state,
      education: { ...state.education, lastClubPracticeDay: state.simulation.dayOfSimulation, performance: Math.min(100, state.education.performance + 1) },
      character: { ...state.character, attributes: { ...state.character.attributes, energy: Math.max(0, state.character.attributes.energy - 10), confidence: Math.min(100, state.character.attributes.confidence + 1) } },
      skills: { skills: { ...state.skills.skills, [club.talent]: { level: Math.min(100, current.level + (isSports ? 2 : 1)), xp: current.xp } } },
      talents: isSports ? { ...state.talents, football: Math.min(100, footballTalent + 2) } : state.talents,
      timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'education', titleKey: isSports ? '⚽ Treino com a equipe escolar' : `Prática no ${club.name}`, descriptionKey: isSports ? 'Você participou do treino, ganhou ritmo de jogo e chamou atenção dentro da escola.' : 'A prática desenvolveu sua habilidade e fortaleceu os vínculos do clube.', metadata: { clubId, practice: true } }],
    },
  };
}

export function changeEducationCourse(state: GameState, courseId: string): EducationEnrollResult {
  if (!state.education.isEnrolled || !state.education.currentCourseId) return { success: false, reason: 'Você não está em uma formação que possa ser alterada.' };
  if (courseId === state.education.currentCourseId) return { success: false, reason: 'Este já é o seu curso atual.' };
  if (!getAvailableCourses(state).some(course => course.id === courseId)) return { success: false, reason: 'O novo curso não está disponível nesta idade ou época.' };
  const previous = getCourse(state.education.currentCourseId)?.name ?? state.education.currentCourseId;
  const next = getCourse(courseId)?.name ?? courseId;
  return {
    success: true,
    newState: {
      ...state,
      education: { ...state.education, currentCourseId: courseId, progress: Math.min(20, state.education.progress * .25), performance: Math.max(40, state.education.performance - 5) },
      timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'education', titleKey: `Mudança de curso para ${next}`, descriptionKey: `Você deixou ${previous}. Parte do progresso foi aproveitada, mas a nova formação exige adaptação.`, metadata: { previousCourseId: state.education.currentCourseId, courseId } }],
    },
  };
}

const COURSE_DURATION_YEARS: Record<string, number> = {
  medicine: 6, engineering: 5, law: 5, psychology: 5,
  computer_science: 4, education: 4, business: 4, arts: 4,
  nursing: 4, sports_science: 4, vocational_trade: 2, navigation: 2,
};

const COURSE_SKILLS: Record<string, string[]> = {
  medicine: ["science", "healing", "literacy"], engineering: ["science", "crafting"], law: ["literacy", "writing"],
  psychology: ["science", "communication"], computer_science: ["programming", "science"], education: ["literacy", "communication"],
  business: ["business", "communication"], arts: ["creativity"], nursing: ["healing", "science"], sports_science: ["athleticism"],
  vocational_trade: ["crafting"], navigation: ["navigation", "literacy"],
};

const COURSE_GRADUATION_LEVELS: Record<string, Record<string, number>> = {
  medicine: { science: 70, healing: 50, literacy: 30 },
  engineering: { science: 50, crafting: 35 },
  law: { literacy: 55, writing: 40 },
  psychology: { science: 45, communication: 45 },
  computer_science: { programming: 35, science: 25 },
  education: { literacy: 60, communication: 45 },
  business: { business: 40, communication: 35 },
  arts: { creativity: 45 },
  nursing: { healing: 40, science: 30 },
  sports_science: { athleticism: 45 },
  vocational_trade: { crafting: 35 },
  navigation: { navigation: 45, literacy: 30 },
};

export function simulateEducationProgress(state: GameState, days: number): GameState {
  if (!state.education.isEnrolled || days <= 0) return state;
  const courseId = state.education.currentCourseId;
  const durationYears = courseId ? COURSE_DURATION_YEARS[courseId] ?? 4 : 2;
  const routineFactor = 0.65 + Math.min(0.7, state.routine.study / 40);
  const performanceFactor = 0.75 + state.education.performance / 200;
  const gain = (days / (durationYears * 365)) * 100 * routineFactor * performanceFactor;
  const progress = Math.min(100, state.education.progress + gain);
  if (progress < 100) return { ...state, education: { ...state.education, progress } };

  const completionId = courseId ?? `school_${state.education.level}_${state.simulation.currentDate.year}`;
  const skills = { ...state.skills.skills };
  for (const skillId of COURSE_SKILLS[courseId ?? ""] ?? ["literacy"]) {
    const current = skills[skillId] ?? { level: 0, xp: 0 };
    const graduationFloor = COURSE_GRADUATION_LEVELS[courseId ?? ""]?.[skillId] ?? 0;
    skills[skillId] = { ...current, level: Math.min(100, Math.max(graduationFloor, current.level + (courseId ? 18 : 8))) };
  }
  return {
    ...state,
    education: { ...state.education, progress: 100, isEnrolled: false, currentCourseId: undefined, completedCourseIds: state.education.completedCourseIds.includes(completionId) ? state.education.completedCourseIds : [...state.education.completedCourseIds, completionId] },
    skills: { skills },
    reputations: { ...state.reputations, academic: Math.min(100, state.reputations.academic + Math.round(state.education.performance / 12)) },
    timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: "education", titleKey: courseId ? `Formatura em ${getCourse(courseId)?.name ?? courseId}` : "Etapa escolar concluída", descriptionKey: courseId ? "O diploma agora pode abrir caminhos profissionais relacionados à formação." : "Você concluiu esta etapa e pode avançar para novos aprendizados.", metadata: { courseId, completionId } }],
  };
}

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
  const failed = score < 50;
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
        performance: Math.max(0, Math.min(100, state.education.performance + (score >= 70 ? 4 : failed ? -7 : 1))),
        progress: failed && state.education.failedYears > 0 ? Math.max(0, state.education.progress - 12) : state.education.progress,
        failedYears: failed ? state.education.failedYears + 1 : 0,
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
        enrolledAt: { ...state.simulation.currentDate },
        attendanceDays: 0,
        absenceDays: 0,
        failedYears: 0,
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
  if (state.education.lastStudyDay === state.simulation.dayOfSimulation)
    return { success: false, reason: "Você já concluiu uma sessão de estudo hoje. Avance o tempo para estudar novamente." };
  const performanceGain = Math.max(
    2,
    Math.round(
      (state.character.attributes.discipline -
        state.character.attributes.stress / 2) /
        20,
    ),
  );
  const sessionGain = state.education.level === "higher" ? 3 : state.education.level === "secondary" ? 5 : 8;
  const progress = Math.min(100, state.education.progress + sessionGain);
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
        lastStudyDay: state.simulation.dayOfSimulation,
        attendanceDays: state.education.attendanceDays + 1,
      },
      timeline: [...state.timeline, entry],
    },
  };
}

export function skipSchoolDay(state: GameState): EducationEnrollResult {
  if (!state.education.isEnrolled) return { success: false, reason: "Você não está matriculado." };
  if (state.education.lastStudyDay === state.simulation.dayOfSimulation) return { success: false, reason: "A rotina escolar de hoje já foi definida." };
  return {
    success: true,
    newState: {
      ...state,
      education: { ...state.education, lastStudyDay: state.simulation.dayOfSimulation, absenceDays: state.education.absenceDays + 1, performance: Math.max(0, state.education.performance - 3) },
      character: { ...state.character, attributes: { ...state.character.attributes, stress: Math.max(0, state.character.attributes.stress - 2), discipline: Math.max(0, state.character.attributes.discipline - 1) } },
      timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: "education", titleKey: "Um dia longe dos estudos", descriptionKey: "Você faltou. O descanso reduziu a pressão, mas a ausência afetou seu desempenho.", metadata: { absence: true } }],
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
