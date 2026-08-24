import type { GameState } from "../../domain/GameState";
import { CURRENT_SCHEMA_VERSION } from "../../domain/GameState";
import { createWorldState } from "../../domain/world/WorldState";
import { MigrationService } from "../../application/services/MigrationService";
import { createInitialWellbeing } from "../../application/services/WellbeingService";
import { NPCSchema } from "../../domain/characters/NPC";

export interface SaveResult {
  success: boolean;
  error?: string;
}

export interface LoadResult {
  success: boolean;
  state?: GameState;
  error?: string;
  recoveredFromBackup?: boolean;
}

/**
 * Persistence interface - works in browser (localStorage) and Electron (IPC).
 * Swappable backend.
 */
export class SaveManager {
  private static isElectron(): boolean {
    return typeof window !== "undefined" && "growup" in window;
  }

  static async saveGame(slot: number, state: GameState): Promise<SaveResult> {
    const serialized = JSON.stringify({
      ...state,
      schemaVersion: CURRENT_SCHEMA_VERSION,
    });

    if (this.isElectron()) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (window as any).growup.saveGame(slot, serialized);
    }

    // Browser fallback
    try {
      localStorage.setItem(`growup_save_${slot}`, serialized);
      return { success: true };
    } catch (e) {
      return { success: false, error: String(e) };
    }
  }

  static async loadGame(slot: number): Promise<LoadResult> {
    let rawData: string | null = null;

    if (this.isElectron()) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (window as any).growup.loadGame(slot);
      if (!result.success) return { success: false, error: result.error };
      rawData = result.data;
    } else {
      rawData = localStorage.getItem(`growup_save_${slot}`);
    }

    if (!rawData) return { success: false, error: "No save data found" };

    try {
      const parsed = JSON.parse(rawData) as GameState;
      const migrated = this.migrate(parsed);
      return { success: true, state: migrated };
    } catch (e) {
      return { success: false, error: `Parse error: ${String(e)}` };
    }
  }

  static migrate(state: GameState): GameState {
    return {
      ...state,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      character: {
        ...state.character,
        birthCityId:
          state.character.birthCityId ?? state.migration?.birthCityId,
        appearance: {
          skinTone: state.character.appearance?.skinTone ?? 1,
          eyeColor: state.character.appearance?.eyeColor ?? "dark_brown",
          hairStyle: state.character.appearance?.hairStyle ?? "short",
          hairColor: state.character.appearance?.hairColor ?? "brown",
          faceShape: state.character.appearance?.faceShape ?? "oval",
          eyeShape: state.character.appearance?.eyeShape ?? "soft",
          browStyle: state.character.appearance?.browStyle ?? "natural",
          noseStyle: state.character.appearance?.noseStyle ?? "straight",
          mouthStyle: state.character.appearance?.mouthStyle ?? "soft",
          freckles: state.character.appearance?.freckles ?? false,
        },
        personality: state.character.personality ?? {
          openness: 50,
          discipline: state.character.attributes?.discipline ?? 50,
          empathy: state.character.attributes?.morality ?? 50,
          ambition: 50,
          impulsivity: 50,
          creativity: 50,
          courage: state.character.attributes?.confidence ?? 50,
        },
        attributes: {
          ...state.character.attributes,
          energy: state.character.attributes.energy ?? 100,
          stress: state.character.attributes.stress ?? 0,
          discipline: state.character.attributes.discipline ?? 50,
          reputation: state.character.attributes.reputation ?? 50,
          morality: state.character.attributes.morality ?? 50,
          confidence: state.character.attributes.confidence ?? 50,
        },
      },
      education: {
        ...state.education,
        performance: state.education.performance ?? 50,
        examHistory: state.education.examHistory ?? [],
        completedCourseIds: state.education.completedCourseIds ?? [],
        clubIds: state.education.clubIds ?? [],
        attendanceDays: state.education.attendanceDays ?? 0,
        absenceDays: state.education.absenceDays ?? 0,
        failedYears: state.education.failedYears ?? 0,
        enrolledAt: state.education.enrolledAt,
        lastStudyDay: state.education.lastStudyDay,
      },
      development: state.development ?? {
        learningProfile: "balanced",
        learningProfileRevealed: state.simulation.exactAge.years >= 9,
        butterflyMoments: [],
      },
      family: {
        members: state.family?.members ?? [],
        generation: state.family?.generation ?? 1,
        heirId: state.family?.heirId ?? null,
        inheritanceReceived: state.family?.inheritanceReceived ?? 0,
        marriedAt: state.family?.marriedAt,
        lastChildBornAt: state.family?.lastChildBornAt,
        expectingChildAt: state.family?.expectingChildAt,
        plannedChildName: state.family?.plannedChildName,
        expectingMethod: state.family?.expectingMethod,
        custodyArrangement: state.family?.custodyArrangement,
      },
      career: {
        ...state.career,
        experience: state.career.experience ?? 0,
        rankIndex: state.career.rankIndex ?? 0,
        monthsInRole: state.career.monthsInRole ?? 0,
        weeklyHours: state.career.weeklyHours ?? 40,
        lifetimeEarnings: state.career.lifetimeEarnings ?? 0,
        pension: state.career.pension ?? 0,
        retired: state.career.retired ?? false,
        football: state.career.football,
      },
      relationships: {
        ...state.relationships,
        datingPartnerId: state.relationships.datingPartnerId ?? null,
        datingStartedAt: state.relationships.datingStartedAt,
        romanticAffinity: state.relationships.romanticAffinity ?? 50,
        friendshipAffinity: state.relationships.friendshipAffinity ?? 50,
        familyAffinity: state.relationships.familyAffinity ?? 50,
        records: state.relationships.records ?? [],
      },
      migration:
        state.migration ??
        MigrationService.createInitialState(
          state.character?.countryId ?? "brazil",
          state.simulation?.currentDate ?? { year: 1990, month: 1, day: 1 },
          [],
          state.character?.birthCityId,
        ),
      travel: state.travel ?? {
        history: [],
        countriesVisited: [state.character?.countryId ?? "brazil"],
        totalDistance: 0,
        cooldownUntilDay: 0,
      },
      npcs: (state.npcs ?? []).map((npc) => {
        const normalized = NPCSchema.safeParse(npc);
        return normalized.success ? normalized.data : npc;
      }),
      contacts: state.contacts ?? [],
      reputations: state.reputations ?? {
        professional: 0,
        academic: 0,
        family: 0,
        social: 0,
        public: 0,
        online: 0,
        sports: 0,
      },
      narrative: state.narrative
        ? {
            ...state.narrative,
            memories: (state.narrative.memories ?? []).map((memory) => ({
              ...memory,
              tags: memory.tags ?? [memory.category],
              strength: memory.strength ?? (memory.permanent ? 100 : 50),
              metadata: memory.metadata ?? {},
            })),
          }
        : { memories: [], dreams: [], regrets: [] },
      routine: state.routine ?? {
        work: 0,
        study: 0,
        family: 20,
        relationship: 0,
        friends: 10,
        sports: 10,
        hobbies: 20,
        rest: 40,
        personalProjects: 0,
      },
      wellbeing: state.wellbeing ?? createInitialWellbeing(),
      legal: state.legal ?? {
        heat: 0,
        underInvestigation: false,
        criminalRecord: state.eventFlags?.includes("caught_in_crime") ?? false,
        convictions: [],
      },
      talents: state.talents ?? {},
      world: state.world
        ? {
            ...state.world,
            jobMarket: state.world.jobMarket ?? {
              vacancies: [],
              lastRefreshYear: state.simulation.currentDate.year - 1,
            },
            companies: (state.world.companies ?? []).map((company) => ({
              ...company,
              cash: company.cash ?? 1000,
              monthlyRevenue: company.monthlyRevenue ?? 100,
              monthlyExpenses: company.monthlyExpenses ?? 80,
              valuation: company.valuation ?? 1500,
              growth: company.growth ?? 0,
              reputation: company.reputation ?? 0,
              products: company.products ?? [],
              history: company.history ?? [],
            })),
          }
        : createWorldState(state.simulation.currentDate.year),
      business: state.business ?? {
        ownedCompanyIds: [],
        equityByCompanyId: {},
        activeVentureId: null,
      },
      eventFlags: state.eventFlags ?? [],
      scheduledEvents: state.scheduledEvents ?? [],
      remainingAdvanceDays: state.remainingAdvanceDays ?? 0,
      lifeEnd: state.lifeEnd,
    };
  }
}
