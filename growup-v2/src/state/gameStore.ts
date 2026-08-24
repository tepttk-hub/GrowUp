import { create } from "zustand";
import type { GameState } from "../domain/GameState";
import type { NewLifeConfig } from "../application/services/NewLifeService";
import { startNewLife } from "../application/services/NewLifeService";
import {
  advanceTime,
  isTimeControlAllowed,
} from "../application/services/TimeAdvanceService";
import {
  resolveEventChoice,
  pickAndTriggerEvent,
  triggerScheduledEvent,
} from "../application/services/EventEngine";
import { shouldTriggerNarrativeEvent } from "../application/services/EventDirectorService";
import type { EventDefinition } from "../domain/events/EventDefinition";
import { SaveManager } from "../infrastructure/persistence/SaveManager";
import {
  canTakeAnnualExam,
  changeEducationCourse,
  enrollInEducation,
  joinEducationClub,
  practiceEducationClub,
  leaveEducation,
  skipSchoolDay,
  studyAtSchool,
  takeAnnualExam,
  type ExamStrategy,
} from "../application/services/EducationService";
import {
  answerJobInterview,
  beginJobApplication,
  quitCurrentJob,
  refreshJobMarket,
} from "../application/services/LaborMarketService";
import {
  requestPromotion,
  requestRaise,
  retireFromCareer,
  setWorkHours,
  workHarder,
} from "../application/services/CareerService";
import {
  takeTrip,
  type PlanTripInput,
} from "../application/services/TravelService";
import { performFriendAction } from "../application/services/RelationshipService";
import type { FriendAction } from "../domain/relationships/RelationshipDefinition";
import {
  planChild,
  separateFromPartner,
  marryNpc,
  startDating,
} from "../application/services/FamilyLifeService";
import { performActivity } from "../application/services/ActivityService";
import { ACTIVITIES_SEED } from "../data/activities/activities-seed";
import {
  applyRoutinePreset,
  type RoutinePresetId,
} from "../application/services/WellbeingService";
import {
  prepareFootballMatch,
  resolveFootballShot,
  type GoalZone,
  type ShotStyle,
  trainFootball,
  type FootballTrainingFocus,
} from "../application/services/FootballCareerService";
import {
  managePlayerBusiness,
  startPlayerBusiness,
  type BusinessAction,
} from "../application/services/CompanySimulationService";
import {
  applyForForeignJobOffer,
  meetNewPerson,
} from "../application/services/PhoneService";
import {
  performCivicAction,
  type CivicAction,
} from "../application/services/CivicActionService";
import {
  isSignatureIdentity,
  recordSignatureName,
} from "../application/services/DefaultNameAchievementService";
import {
  changeCharacterAppearance,
  type AppearanceChangeInput,
} from "../application/services/AppearanceService";
import { sendFreeformMessage } from "../application/services/FreeformDialogueService";
import { continueAsHeir } from "../application/services/LegacyService";
import { getContextualVirtualEvents } from "../application/services/VirtualEventCatalog";

interface GameStore {
  state: GameState | null;
  events: EventDefinition[];
  isLoading: boolean;
  lastError: string | null;
  diagnostics: Record<string, unknown> | null;

  // Actions
  newLife: (config: NewLifeConfig) => void;
  advanceTimeAction: (days: number) => void;
  resolveChoice: (choiceId: string) => void;
  loadEvents: (events: EventDefinition[]) => void;
  saveToSlot: (slot: number) => Promise<void>;
  loadFromSlot: (slot: number) => Promise<void>;
  triggerEventRoll: () => void;
  enrollEducation: (courseId?: string) => void;
  leaveEducation: () => void;
  studyEducation: () => void;
  skipEducationDay: () => void;
  takeExamAction: (strategy: ExamStrategy) => void;
  changeEducationCourseAction: (courseId: string) => void;
  joinEducationClubAction: (clubId: string) => void;
  practiceEducationClubAction: (clubId: string) => void;
  nextPlayableEventAction: () => void;
  footballShotAction: (zone: GoalZone, style: ShotStyle) => void;
  footballTrainingAction: (focus: FootballTrainingFocus) => void;
  applyForVacancy: (vacancyId: string) => void;
  quitJob: () => void;
  refreshVacancies: () => void;
  answerInterview: (optionId: string) => void;
  workHarderAction: () => void;
  requestPromotionAction: () => void;
  requestRaiseAction: () => void;
  setWorkHoursAction: (hours: number) => void;
  retireAction: () => void;
  takeTripAction: (input: PlanTripInput) => void;
  interactWithNpc: (npcId: string, action: FriendAction) => void;
  messageNpcAction: (npcId: string, message: string) => string;
  marryCharacter: (npcId: string) => void;
  startDatingCharacter: (npcId: string) => void;
  haveChildAction: (name: string) => void;
  separateCharacter: () => void;
  performActivityAction: (activityId: string) => void;
  setRoutinePresetAction: (presetId: RoutinePresetId) => void;
  startBusinessAction: (name: string, starterId: string) => void;
  manageBusinessAction: (action: BusinessAction) => void;
  applyForForeignJobAction: (countryId: string) => void;
  meetNewPersonAction: () => void;
  performCivicAction: (action: CivicAction) => void;
  changeAppearanceAction: (input: AppearanceChangeInput) => void;
  continueAsHeirAction: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  state: null,
  events: [],
  isLoading: false,
  lastError: null,
  diagnostics: null,

  newLife: (config) => {
    let newState = startNewLife(config);
    const fullName =
      `${newState.character.name} ${newState.character.surname}`.trim();
    const usedSignatureName =
      config.modeId === "normal" &&
      !config.characterName?.trim() &&
      isSignatureIdentity(fullName);
    if (usedSignatureName) {
      const result = recordSignatureName(fullName);
      if (result.unlockedNow) {
        newState = {
          ...newState,
          achievements: [
            ...newState.achievements,
            {
              id: result.achievementId,
              unlockedAt: { ...newState.simulation.currentDate },
            },
          ],
          timeline: [
            ...newState.timeline,
            {
              id: `signature-name-${newState.lifeId}`,
              lifeId: newState.lifeId,
              occurredAt: { ...newState.simulation.currentDate },
              category: "achievement",
              titleKey: "Três vezes o mesmo destino",
              descriptionKey: `${fullName} foi sorteado pela terceira vez em uma vida sem nome.`,
            },
          ],
        };
      }
    }
    set({ state: newState, lastError: null });
    // Autosave slot 0
    SaveManager.saveGame(0, newState).catch(console.error);
  },

  advanceTimeAction: (days) => {
    const { state } = get();
    if (!state) return;

    const modeId =
      state.modeId as import("../domain/modes/ModeDefinition").GameModeId;
    const isResume = state.remainingAdvanceDays > 0;
    if (!isResume && !isTimeControlAllowed(modeId, days)) {
      set({ lastError: "Time control not allowed in this mode" });
      return;
    }

    let current = { ...state, remainingAdvanceDays: 0 };
    let remaining = days;
    while (remaining > 0) {
      const slice = Math.min(30, remaining);
      const advanced = advanceTime(current, slice, true);
      if (!advanced.result.advanced) {
        set({
          state: current,
          lastError: `Cannot advance time: ${advanced.result.reason}`,
        });
        return;
      }
      current = advanced.newState;
      remaining -= advanced.result.daysProcessed;

      const scheduled = triggerScheduledEvent(get().events, current);
      if (scheduled && !scheduled.triggered) current = scheduled.newState;
      const rolled = scheduled?.triggered
        ? scheduled
        : !isResume && shouldTriggerNarrativeEvent(current, slice)
          ? pickAndTriggerEvent(
              [...get().events, ...getContextualVirtualEvents(current)],
              current,
            )
          : undefined;
      if (rolled?.triggered) {
        current = { ...rolled.newState, remainingAdvanceDays: remaining };
        set({
          state: current,
          diagnostics: rolled.diagnostics,
          lastError: null,
        });
        SaveManager.saveGame(0, current).catch(console.error);
        return;
      }
      if (advanced.newState.status !== "active") break;
    }
    const finished = { ...current, remainingAdvanceDays: 0 };
    set({ state: finished, lastError: null });
    SaveManager.saveGame(0, finished).catch(console.error);
  },

  resolveChoice: (choiceId) => {
    const { state } = get();
    if (!state) return;
    const newState = resolveEventChoice(state, choiceId);
    set({ state: newState });
    // Autosave after resolution
    SaveManager.saveGame(0, newState).catch(console.error);
    if (newState.remainingAdvanceDays > 0 && newState.status === "active") {
      const remaining = newState.remainingAdvanceDays;
      get().advanceTimeAction(remaining);
    }
  },

  loadEvents: (events) => set({ events }),

  triggerEventRoll: () => {
    const { state, events } = get();
    if (!state || state.pendingEvent) return;

    // 25% chance per advance or 100% if no events have been seen yet.
    const shouldTrigger = shouldTriggerNarrativeEvent(state, 30);
    if (!shouldTrigger) return;

    const result = pickAndTriggerEvent(
      [...events, ...getContextualVirtualEvents(state)],
      state,
    );
    if (result.triggered) {
      set({ state: result.newState, diagnostics: result.diagnostics });
    }
  },

  enrollEducation: (courseId) => {
    const { state } = get();
    if (!state) return;
    const result = enrollInEducation(state, courseId);
    if (!result.success || !result.newState)
      return set({ lastError: result.reason ?? "Enrollment failed" });
    set({ state: result.newState, lastError: null });
    SaveManager.saveGame(0, result.newState).catch(console.error);
  },

  leaveEducation: () => {
    const { state } = get();
    if (!state) return;
    const result = leaveEducation(state);
    if (!result.success || !result.newState)
      return set({ lastError: result.reason ?? "Could not leave education" });
    set({ state: result.newState, lastError: null });
    SaveManager.saveGame(0, result.newState).catch(console.error);
  },

  studyEducation: () => {
    const { state } = get();
    if (!state) return;
    const result = studyAtSchool(state);
    if (!result.success || !result.newState)
      return set({ lastError: result.reason ?? "Could not study" });
    set({ state: result.newState, lastError: null });
    SaveManager.saveGame(0, result.newState).catch(console.error);
  },

  skipEducationDay: () => {
    const { state } = get();
    if (!state) return;
    const result = skipSchoolDay(state);
    set({
      state: result.newState ?? state,
      lastError: result.success
        ? null
        : (result.reason ?? "Não foi possível faltar."),
    });
    if (result.newState)
      SaveManager.saveGame(0, result.newState).catch(console.error);
  },

  changeEducationCourseAction: (courseId) => {
    const { state } = get();
    if (!state) return;
    const result = changeEducationCourse(state, courseId);
    set({
      state: result.newState ?? state,
      lastError: result.success
        ? null
        : (result.reason ?? "Não foi possível mudar de curso."),
    });
    if (result.newState)
      SaveManager.saveGame(0, result.newState).catch(console.error);
  },

  joinEducationClubAction: (clubId) => {
    const { state } = get();
    if (!state) return;
    const result = joinEducationClub(state, clubId);
    set({
      state: result.newState ?? state,
      lastError: result.success
        ? null
        : (result.reason ?? "Não foi possível entrar no clube."),
    });
    if (result.newState)
      SaveManager.saveGame(0, result.newState).catch(console.error);
  },

  practiceEducationClubAction: (clubId) => {
    const { state } = get();
    if (!state) return;
    const result = practiceEducationClub(state, clubId);
    set({
      state: result.newState ?? state,
      lastError: result.success
        ? "Treino concluído. Você avançou na trilha do clube."
        : (result.reason ?? "Não foi possível treinar."),
    });
    if (result.newState)
      SaveManager.saveGame(0, result.newState).catch(console.error);
  },

  applyForVacancy: (vacancyId) => {
    const { state } = get();
    if (!state) return;
    const result = beginJobApplication(state, vacancyId);
    set({
      state: result.state,
      lastError: result.success
        ? null
        : (result.reason ?? "Não foi possível iniciar a candidatura."),
    });
    if (result.success)
      SaveManager.saveGame(0, result.state).catch(console.error);
  },

  answerInterview: (optionId) => {
    const { state } = get();
    if (!state) return;
    const result = answerJobInterview(state, optionId);
    set({
      state: result.state,
      lastError: result.completed ? (result.reason ?? null) : null,
    });
    if (result.success)
      SaveManager.saveGame(0, result.state).catch(console.error);
  },

  workHarderAction: () => {
    const { state } = get();
    if (!state) return;
    const next = workHarder(state);
    set({
      state: next,
      lastError:
        next === state
          ? "Descanse ou avance o tempo antes de trabalhar mais."
          : "Você dedicou esforço extra ao trabalho.",
    });
    if (next !== state) SaveManager.saveGame(0, next).catch(console.error);
  },

  requestPromotionAction: () => {
    const { state } = get();
    if (!state) return;
    const result = requestPromotion(state);
    set({ state: result.state, lastError: result.reason });
    SaveManager.saveGame(0, result.state).catch(console.error);
  },

  requestRaiseAction: () => {
    const { state } = get();
    if (!state) return;
    const result = requestRaise(state);
    set({ state: result.state, lastError: result.reason });
    SaveManager.saveGame(0, result.state).catch(console.error);
  },

  setWorkHoursAction: (hours) => {
    const { state } = get();
    if (!state) return;
    const next = setWorkHours(state, hours);
    set({
      state: next,
      lastError: `Jornada ajustada para ${next.career.weeklyHours} horas semanais.`,
    });
    SaveManager.saveGame(0, next).catch(console.error);
  },

  retireAction: () => {
    const { state } = get();
    if (!state) return;
    const result = retireFromCareer(state);
    set({ state: result.state, lastError: result.reason });
    if (result.success)
      SaveManager.saveGame(0, result.state).catch(console.error);
  },

  takeTripAction: (input) => {
    const { state } = get();
    if (!state) return;
    const result = takeTrip(state, input);
    set({
      state: result.state,
      lastError: result.success
        ? "Viagem concluída e registrada na história da vida."
        : (result.reason ?? "Não foi possível viajar."),
    });
    if (result.success)
      SaveManager.saveGame(0, result.state).catch(console.error);
  },

  quitJob: () => {
    const { state } = get();
    if (!state) return;
    const newState = quitCurrentJob(state);
    set({ state: newState, lastError: null });
    SaveManager.saveGame(0, newState).catch(console.error);
  },

  refreshVacancies: () => {
    const { state } = get();
    if (!state) return;
    set({
      state: refreshJobMarket({
        ...state,
        world: {
          ...state.world,
          jobMarket: { ...state.world.jobMarket, lastRefreshYear: -1 },
        },
      }),
      lastError: null,
    });
  },

  interactWithNpc: (npcId, action) => {
    const { state } = get();
    const npc = state?.npcs.find((item) => item.id === npcId);
    if (!state || !npc) return;
    const result = performFriendAction(state, npc, action);
    set({
      state: result.newState,
      lastError: result.success ? null : result.responseKey,
    });
    if (result.success)
      SaveManager.saveGame(0, result.newState).catch(console.error);
  },

  messageNpcAction: (npcId, message) => {
    const { state } = get();
    if (!state) return "Nenhuma vida ativa.";
    const result = sendFreeformMessage(state, npcId, message);
    set({
      state: result.state,
      lastError: result.success ? null : result.response,
    });
    if (result.success)
      SaveManager.saveGame(0, result.state).catch(console.error);
    return result.response;
  },

  marryCharacter: (npcId) => {
    const { state } = get();
    if (!state) return;
    const result = marryNpc(state, npcId);
    set({
      state: result.state,
      lastError: result.success
        ? null
        : (result.reason ?? "Casamento indisponível."),
    });
    if (result.success)
      SaveManager.saveGame(0, result.state).catch(console.error);
  },

  startDatingCharacter: (npcId) => {
    const { state } = get();
    if (!state) return;
    const result = startDating(state, npcId);
    set({
      state: result.state,
      lastError: result.success
        ? null
        : (result.reason ?? "Namoro indisponível."),
    });
    if (result.success)
      SaveManager.saveGame(0, result.state).catch(console.error);
  },

  haveChildAction: (name) => {
    const { state } = get();
    if (!state) return;
    const result = planChild(state, name);
    set({
      state: result.state,
      lastError: result.success
        ? null
        : (result.reason ?? "Não foi possível ter um filho."),
    });
    if (result.success)
      SaveManager.saveGame(0, result.state).catch(console.error);
  },

  separateCharacter: () => {
    const { state } = get();
    if (!state) return;
    const result = separateFromPartner(state);
    set({
      state: result.state,
      lastError: result.success
        ? null
        : (result.reason ?? "Separação indisponível."),
    });
    if (result.success)
      SaveManager.saveGame(0, result.state).catch(console.error);
  },

  takeExamAction: (strategy) => {
    const { state } = get();
    if (!state) return;
    const result = takeAnnualExam(state, strategy);
    set({
      state: result.newState ?? state,
      lastError: result.success
        ? `Prova concluída: ${result.newState?.education.examHistory.at(-1)?.score ?? 0}/100.`
        : (result.reason ?? "Prova indisponível."),
    });
    if (result.newState)
      SaveManager.saveGame(0, result.newState).catch(console.error);
  },

  nextPlayableEventAction: () => {
    const { state } = get();
    if (!state || state.pendingEvent) return;
    if (state.career.jobId === "football_player" && state.career.football) {
      const football = state.career.football;
      const waitDays = Math.max(
        0,
        football.nextMatchDay - state.simulation.dayOfSimulation,
        football.injuryDaysRemaining,
      );
      let ready = state;
      if (waitDays > 0) {
        const flagged = {
          ...state,
          eventFlags: [...state.eventFlags, "career_manual_match_jump"],
        };
        const advanced = advanceTime(flagged, waitDays, true);
        if (!advanced.result.advanced)
          return set({
            lastError: `Não foi possível chegar à partida: ${advanced.result.reason}`,
          });
        ready = {
          ...advanced.newState,
          eventFlags: advanced.newState.eventFlags.filter(
            (flag) => flag !== "career_manual_match_jump",
          ),
          career: {
            ...advanced.newState.career,
            football: advanced.newState.career.football
              ? { ...advanced.newState.career.football, injuryDaysRemaining: 0 }
              : undefined,
          },
        };
      }
      const prepared = prepareFootballMatch(ready);
      set({
        state: prepared.state,
        lastError: prepared.success
          ? "Partida pronta: escolha onde chutar."
          : (prepared.reason ?? null),
      });
      if (prepared.success)
        SaveManager.saveGame(0, prepared.state).catch(console.error);
      return;
    }
    const exam = canTakeAnnualExam(state);
    if (exam.allowed)
      return set({
        lastError: "Sua prova anual está disponível agora na aba Estudos.",
      });
    set({
      lastError:
        "O próximo evento jogável só aparece para uma carreira ativa ou prova disponível.",
    });
  },

  footballShotAction: (zone, style) => {
    const { state } = get();
    if (!state) return;
    const result = resolveFootballShot(state, zone, style);
    set({ state: result.state, lastError: result.reason });
    if (result.success)
      SaveManager.saveGame(0, result.state).catch(console.error);
  },

  footballTrainingAction: (focus) => {
    const { state } = get();
    if (!state) return;
    const result = trainFootball(state, focus);
    set({ state: result.state, lastError: result.reason });
    if (result.success)
      SaveManager.saveGame(0, result.state).catch(console.error);
  },

  performActivityAction: (activityId) => {
    const { state } = get();
    if (!state) return;
    const activity = ACTIVITIES_SEED.find((item) => item.id === activityId);
    if (!activity) return set({ lastError: "Atividade desconhecida." });
    const result = performActivity(activity, state);
    if (!result.success || !result.newState)
      return set({ lastError: result.reason ?? "Atividade indisponível." });
    set({
      state: result.newState,
      lastError:
        "Atividade concluída. Seus recursos e habilidades foram atualizados.",
    });
    SaveManager.saveGame(0, result.newState).catch(console.error);
  },

  setRoutinePresetAction: (presetId) => {
    const { state } = get();
    if (!state) return;
    const next = applyRoutinePreset(state, presetId);
    set({
      state: next,
      lastError:
        "Plano de rotina atualizado. As consequências aparecem ao avançar o tempo.",
    });
    SaveManager.saveGame(0, next).catch(console.error);
  },

  startBusinessAction: (name, starterId) => {
    const { state } = get();
    if (!state) return;
    const result = startPlayerBusiness(state, { name, starterId });
    set({ state: result.state, lastError: result.reason });
    if (result.success)
      SaveManager.saveGame(0, result.state).catch(console.error);
  },

  manageBusinessAction: (action) => {
    const { state } = get();
    if (!state) return;
    const result = managePlayerBusiness(state, action);
    set({ state: result.state, lastError: result.reason });
    if (result.success)
      SaveManager.saveGame(0, result.state).catch(console.error);
  },

  applyForForeignJobAction: (countryId) => {
    const { state } = get();
    if (!state) return;
    const result = applyForForeignJobOffer(state, countryId);
    set({ state: result.state, lastError: result.reason });
    SaveManager.saveGame(0, result.state).catch(console.error);
  },

  meetNewPersonAction: () => {
    const { state } = get();
    if (!state) return;
    const result = meetNewPerson(state);
    set({ state: result.state, lastError: result.reason });
    if (result.success)
      SaveManager.saveGame(0, result.state).catch(console.error);
  },

  performCivicAction: (action) => {
    const { state } = get();
    if (!state) return;
    const result = performCivicAction(state, action);
    set({ state: result.state, lastError: result.reason });
    if (result.success)
      SaveManager.saveGame(0, result.state).catch(console.error);
  },

  changeAppearanceAction: (input) => {
    const { state } = get();
    if (!state) return;
    const result = changeCharacterAppearance(state, input);
    set({ state: result.state, lastError: result.reason });
    if (result.success)
      SaveManager.saveGame(0, result.state).catch(console.error);
  },

  continueAsHeirAction: () => {
    const { state } = get();
    if (!state) return;
    const result = continueAsHeir(state);
    set({
      state: result.state,
      lastError: result.success
        ? null
        : (result.reason ?? "Não foi possível continuar o legado."),
    });
    if (result.success)
      SaveManager.saveGame(0, result.state).catch(console.error);
  },

  saveToSlot: async (slot) => {
    const { state } = get();
    if (!state) return;
    set({ isLoading: true });
    const result = await SaveManager.saveGame(slot, state);
    set({
      isLoading: false,
      lastError: result.success ? null : (result.error ?? "Save failed"),
    });
  },

  loadFromSlot: async (slot) => {
    set({ isLoading: true });
    const result = await SaveManager.loadGame(slot);
    if (result.success && result.state) {
      set({ state: result.state, isLoading: false, lastError: null });
    } else {
      set({ isLoading: false, lastError: result.error ?? "Load failed" });
    }
  },
}));
