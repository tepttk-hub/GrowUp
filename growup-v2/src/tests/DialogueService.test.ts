import { describe, expect, it } from "vitest";
import type { NPC, NPCPersonality } from "../domain/characters/NPC";
import { getContextualNPCResponse } from "../application/services/DialogueService";
import { FRIEND_ACTIONS } from "../domain/relationships/RelationshipDefinition";

const personality = (changes: Partial<NPCPersonality> = {}): NPCPersonality => ({
  openness: 50,
  conscientiousness: 50,
  extraversion: 50,
  agreeableness: 50,
  neuroticism: 50,
  ...changes,
});

const makeNpc = (changes: Partial<NPC> = {}): NPC => ({
  id: "dialogue-npc",
  name: "Lia",
  surname: "Silva",
  gender: "female",
  birthYear: 2000,
  countryId: "brazil",
  relation: "friend",
  affinity: 50,
  personality: personality(),
  memories: [],
  status: "alive",
  personalEvents: [],
  ...changes,
});

describe("Contextual NPC dialogue", () => {
  it("changes the response according to personality", () => {
    const playful = getContextualNPCResponse(
      makeNpc({ personality: personality({ extraversion: 90, openness: 90 }) }),
      "talk",
    );
    const thoughtful = getContextualNPCResponse(
      makeNpc({ personality: personality({ conscientiousness: 90 }) }),
      "talk",
    );
    expect(playful.mood).toBe("playful");
    expect(thoughtful.mood).toBe("thoughtful");
    expect(playful.text).not.toBe(thoughtful.text);
  });

  it("remembers previous harm instead of resetting the relationship", () => {
    const hurt = makeNpc({
      affinity: 5,
      memories: [
        { eventId: "argument-1", sentiment: "negative", occurredAt: { year: 2025, month: 2, day: 3 } },
        { eventId: "argument-2", sentiment: "negative", occurredAt: { year: 2025, month: 4, day: 8 } },
      ],
    });
    const response = getContextualNPCResponse(hurt, "apologize");
    expect(response.mood).toBe("hurt");
    expect(response.text.toLocaleLowerCase("pt-BR")).toMatch(/mágoa|confiança|problema/);
    expect(response.affinityDelta).toBeLessThanOrEqual(4);
  });

  it("has complete, bounded dialogue for every friendship action", () => {
    for (const action of FRIEND_ACTIONS) {
      const response = getContextualNPCResponse(makeNpc(), action.id, {
        currentAge: 10,
        eraId: "contemporary_age",
        currentDate: { year: 2026, month: 8, day: 19 },
      });
      expect(response.text.length).toBeGreaterThan(35);
      expect(response.text).not.toMatch(/^[a-z]+\.[a-z_.]+$/);
      expect(response.affinityDelta).toBeGreaterThanOrEqual(-30);
      expect(response.affinityDelta).toBeLessThanOrEqual(12);
    }
  });
});
