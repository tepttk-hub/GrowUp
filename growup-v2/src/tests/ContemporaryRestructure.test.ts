import { describe, expect, it } from "vitest";
import { startNewLife } from "../application/services/NewLifeService";
import {
  createLifeMemory,
  hasMemoryTag,
} from "../application/services/LifeMemoryService";
import {
  getEventTriggerProbability,
  getNarrativeWeight,
  shouldTriggerNarrativeEvent,
} from "../application/services/EventDirectorService";
import { getEligibleEvents } from "../application/services/EventEngine";
import type { EventDefinition } from "../domain/events/EventDefinition";
import { SaveManager } from "../infrastructure/persistence/SaveManager";
import { getPublicEraPacks } from "../domain/eras/EraRegistry";
import type { GameState } from "../domain/GameState";

const baseEvent = (id: string): EventDefinition => ({
  id,
  titleKey: id,
  descriptionKey: id,
  category: "escola",
  importance: "media",
  frequency: "incomum",
  modeIds: [],
  eraIds: ["contemporary_age"],
  countryIds: [],
  minimumAge: 0,
  maximumAge: 120,
  tone: "serious",
  weight: 50,
  repeatable: false,
  requirements: {},
  choices: [{ id: "continue", textKey: "Continuar", consequences: {} }],
});

describe("contemporary 1.0 restructuring", () => {
  it("exposes only the contemporary era in the launch flow", () => {
    expect(getPublicEraPacks().map((pack) => pack.definition.id)).toEqual([
      "contemporary_age",
    ]);
  });

  it("creates a functional player personality", () => {
    const state = startNewLife({ modeId: "normal", eraId: "contemporary_age" });
    expect(Object.keys(state.character.personality)).toHaveLength(7);
    expect(state.character.personality.empathy).toBeGreaterThanOrEqual(0);
    expect(state.character.personality.empathy).toBeLessThanOrEqual(100);
  });

  it("uses memory tags to unlock connected events", () => {
    const original = startNewLife({
      modeId: "normal",
      eraId: "contemporary_age",
    });
    const connected = {
      ...baseEvent("connected"),
      requirements: { requiredMemoryTags: ["school_team"] },
    };
    expect(getEligibleEvents([connected], original).eligible).toHaveLength(0);

    const memory = createLifeMemory(original, {
      category: "escola",
      description: "Entrou para o time da escola",
      tags: ["school_team"],
      strength: 80,
    });
    const remembered = {
      ...original,
      narrative: {
        ...original.narrative,
        memories: [...original.narrative.memories, memory],
      },
    };
    expect(hasMemoryTag(remembered, "school_team")).toBe(true);
    expect(getEligibleEvents([connected], remembered).eligible).toHaveLength(1);
    expect(getNarrativeWeight(connected, remembered)).toBeGreaterThan(
      getNarrativeWeight(baseEvent("plain"), original),
    );
  });

  it("migrates old saves without losing their life", () => {
    const state = startNewLife({ modeId: "normal", eraId: "contemporary_age" });
    const character = { ...state.character } as Partial<typeof state.character>;
    delete character.personality;
    const legacy = {
      ...structuredClone(state),
      schemaVersion: 10,
      character,
    } as unknown as GameState;
    const migrated = SaveManager.migrate(legacy);
    expect(migrated.schemaVersion).toBe(11);
    expect(migrated.lifeId).toBe(state.lifeId);
    expect(migrated.character.personality.discipline).toBe(50);
  });

  it("guarantees the first narrative event and respects deterministic rolls", () => {
    const state = startNewLife({ modeId: "normal", eraId: "contemporary_age" });
    expect(getEventTriggerProbability(state, 30)).toBe(1);
    expect(shouldTriggerNarrativeEvent(state, 30, () => 0.99)).toBe(true);

    const experienced = { ...state, seenEventIds: ["first_event"] };
    const probability = getEventTriggerProbability(experienced, 30);
    expect(probability).toBeGreaterThan(0);
    expect(probability).toBeLessThan(1);
    expect(
      shouldTriggerNarrativeEvent(experienced, 30, () => probability - 0.001),
    ).toBe(true);
    expect(
      shouldTriggerNarrativeEvent(experienced, 30, () => probability + 0.001),
    ).toBe(false);
  });

  it("does not schedule another event while one is pending", () => {
    const state = startNewLife({ modeId: "normal", eraId: "contemporary_age" });
    const blocked: GameState = {
      ...state,
      pendingEvent: {
        eventId: "pending",
        titleKey: "pending",
        descriptionKey: "pending",
        tone: "serious",
        choices: baseEvent("pending").choices,
        triggeredAt: state.simulation.currentDate,
      },
    };
    expect(getEventTriggerProbability(blocked, 365)).toBe(0);
    expect(shouldTriggerNarrativeEvent(blocked, 365, () => 0)).toBe(false);
  });
});
