import { describe, expect, it } from "vitest";
import { startNewLife } from "../application/services/NewLifeService";
import { NPCSchema } from "../domain/characters/NPC";
import {
  addFriendFromSchool,
  performFriendAction,
} from "../application/services/RelationshipService";
import { resolveEventChoice } from "../application/services/EventEngine";
import { simulatePersistentWorld } from "../application/services/WorldSimulationService";
import { SaveManager } from "../infrastructure/persistence/SaveManager";

const npc = NPCSchema.parse({
  id: "lucas",
  name: "Lucas",
  surname: "Silva",
  gender: "male",
  birthYear: 1993,
  countryId: "brazil",
  relation: "classmate",
  affinity: 20,
  personality: {
    openness: 60,
    conscientiousness: 70,
    extraversion: 55,
    agreeableness: 80,
    neuroticism: 30,
  },
  memories: [],
  status: "alive",
  personalEvents: [],
});

describe("Living world foundations", () => {
  it("persists a school friend, relationship record and contact", () => {
    const state = addFriendFromSchool(
      startNewLife({ modeId: "normal", birthYear: 1990 }),
      npc,
    );
    expect(state.npcs.some((npc) => npc.id === "lucas")).toBe(true);
    expect(
      state.relationships.records.some((record) => record.npcId === "lucas"),
    ).toBe(true);
    expect(state.contacts[0]?.areas).toContain("school");
  });

  it("stores NPC memories and affinity changes after interactions", () => {
    const state = addFriendFromSchool(startNewLife({ modeId: "normal" }), npc);
    const initialMemoryCount = state.npcs[0]?.memories.length ?? 0;
    const result = performFriendAction(state, state.npcs[0]!, "talk").newState;
    expect(result.npcs[0]?.memories).toHaveLength(initialMemoryCount + 1);
    expect(result.npcs[0]?.affinity).not.toBe(npc.affinity);
  });

  it("turns important event choices into biographical memories and contextual reputation", () => {
    const state = startNewLife({ modeId: "normal" });
    state.pendingEvent = {
      eventId: "career_moment",
      titleKey: "Grande promoção",
      descriptionKey: "Uma virada.",
      tone: "serious",
      category: "carreira",
      importance: "alta",
      frequency: "raro",
      triggeredAt: state.simulation.currentDate,
      choices: [
        {
          id: "accept",
          textKey: "Aceitar",
          consequences: { reputation: 8, happiness: 3 },
        },
      ],
    };
    const result = resolveEventChoice(state, "accept");
    expect(result.narrative.memories[0]).toMatchObject({
      sourceEventId: "career_moment",
      permanent: false,
    });
    expect(result.reputations.professional).toBe(8);
    expect(result.reputations.social).toBe(0);
  });

  it("updates technology by year and simulates close NPCs without a daily world loop", () => {
    let state = addFriendFromSchool(
      startNewLife({ modeId: "normal", birthYear: 2025 }),
      npc,
    );
    state = {
      ...state,
      simulation: {
        ...state.simulation,
        currentDate: { year: 2025, month: 6, day: 1 },
      },
    };
    const result = simulatePersistentWorld(state, 365, () => 0.1);
    expect(result.world.availableTechnologies).toContain("generative_ai");
    expect(result.npcs[0]?.lastSimulatedYear).toBe(2025);
  });

  it("migrates older saves with all persistent foundations", () => {
    const current = startNewLife({ modeId: "normal" });
    const legacy = { ...current, schemaVersion: 2 } as typeof current;
    delete (legacy as unknown as Record<string, unknown>).world;
    delete (legacy as unknown as Record<string, unknown>).narrative;
    delete (legacy.character as unknown as Record<string, unknown>).appearance;
    const migrated = SaveManager.migrate(legacy);
    expect(migrated.schemaVersion).toBe(10);
    expect(migrated.character.appearance).toEqual({
      skinTone: 1,
      eyeColor: "dark_brown",
      hairStyle: "short",
      hairColor: "brown",
      faceShape: "oval",
      eyeShape: "soft",
      browStyle: "natural",
      noseStyle: "straight",
      mouthStyle: "soft",
      freckles: false,
    });
    expect(migrated.education.completedCourseIds).toEqual([]);
    expect(migrated.relationships.datingPartnerId).toBeNull();
    expect(migrated.development.learningProfile).toBeDefined();
    expect(migrated.education.examHistory).toEqual([]);
    expect(migrated.world.economy.costOfLivingIndex).toBe(100);
    expect(migrated.narrative.memories).toEqual([]);
  });
});
