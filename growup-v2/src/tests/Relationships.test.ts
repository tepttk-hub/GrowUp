import { describe, it, expect } from "vitest";
import {
  performFriendAction,
  addFriendFromSchool,
} from "../application/services/RelationshipService";
import { isNewsUnlocked } from "../domain/news/NewsDefinition";
import { startNewLife } from "../application/services/NewLifeService";
import { simulateSocialDevelopment } from "../application/services/SocialDevelopmentService";

const NEWBORN = startNewLife({
  modeId: "normal",
  eraId: "contemporary_age",
  birthYear: 1990,
});
const BASE_LIFE = simulateSocialDevelopment(
  {
    ...NEWBORN,
    simulation: {
      ...NEWBORN.simulation,
      currentDate: { year: 1996, month: 1, day: 1 },
      exactAge: { years: 6, months: 0, days: 0 },
    },
  },
  0,
  () => 0.5,
);
const SAMPLE_NPC = BASE_LIFE.npcs.find((n) => n.relation === "classmate")!;

describe("RelationshipService", () => {
  it("creates the first social bond only at school age", () => {
    expect(NEWBORN.relationships.friends).toHaveLength(0);
    expect(BASE_LIFE.relationships.friends).toHaveLength(1);
    expect(BASE_LIFE.timeline.at(-1)?.metadata?.["milestoneAge"]).toBe(6);
  });

  it("talk action adds timeline entry", () => {
    const before = BASE_LIFE.timeline.length;
    const result = performFriendAction(BASE_LIFE, SAMPLE_NPC, "talk");
    expect(result.newState.timeline.length).toBe(before + 1);
  });

  it("talk action is positive affinity", () => {
    const result = performFriendAction(BASE_LIFE, SAMPLE_NPC, "talk");
    expect(result.affinityDelta).toBeGreaterThanOrEqual(0);
  });

  it("ignore action is negative affinity", () => {
    const result = performFriendAction(BASE_LIFE, SAMPLE_NPC, "ignore");
    expect(result.affinityDelta).toBeLessThan(0);
  });

  it("prevents repeating friendship actions on the same day", () => {
    const first = performFriendAction(BASE_LIFE, SAMPLE_NPC, "talk");
    const updatedNpc = first.newState.npcs.find(
      (npc) => npc.id === SAMPLE_NPC.id,
    )!;
    const repeated = performFriendAction(first.newState, updatedNpc, "talk");
    expect(repeated.success).toBe(false);
    expect(repeated.newState.timeline).toHaveLength(
      first.newState.timeline.length,
    );
  });

  it("school friend persists after adding", () => {
    const newState = addFriendFromSchool(BASE_LIFE, SAMPLE_NPC);
    expect(newState.relationships.friends).toContain(SAMPLE_NPC.id);
  });

  it("school friend origin is in timeline metadata", () => {
    const newState = addFriendFromSchool(BASE_LIFE, SAMPLE_NPC);
    const entry = newState.timeline.at(-1)!;
    expect(entry.metadata?.["origin"]).toBe("school");
  });
});

describe("NewsService", () => {
  it("news locked before age 6", () => {
    expect(isNewsUnlocked(5)).toBe(false);
  });

  it("news unlocked at age 6", () => {
    expect(isNewsUnlocked(6)).toBe(true);
  });

  it("news unlocked at any age above 6", () => {
    expect(isNewsUnlocked(30)).toBe(true);
  });
});
