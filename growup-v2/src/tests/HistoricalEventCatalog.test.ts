import { describe, expect, it } from "vitest";
import { CONTEMPORARY_EVENTS } from "../data/events/EventDatabase";
import {
  HISTORICAL_ERA_IDS,
  HISTORICAL_EVENTS,
  HISTORICAL_EVENTS_BY_ERA,
  validateHistoricalEventCatalog,
} from "../data/events/HistoricalEventCatalog";
import { GAME_EVENTS } from "../data/events/GameEventCatalog";
import { GROUNDED_STORY_EVENTS } from "../data/events/GroundedStoryEvents";
import { EventDefinitionSchema } from "../domain/events/EventDefinition";

describe("Historical event catalog", () => {
  it("provides exactly 1000 era-exclusive events for every playable era", () => {
    const report = validateHistoricalEventCatalog();
    expect(report.errors).toEqual([]);
    expect(report.total).toBe(6000);
    for (const eraId of HISTORICAL_ERA_IDS) {
      expect(report.countsByEra[eraId]).toBe(1000);
    }
    expect(CONTEMPORARY_EVENTS).toHaveLength(1000);
    expect(HISTORICAL_EVENTS.length + CONTEMPORARY_EVENTS.length).toBe(7000);
  });

  it("contains unique narrative combinations and four meaningful decisions", () => {
    const ids = HISTORICAL_EVENTS.map((event) => event.id);
    const narratives = HISTORICAL_EVENTS.map(
      (event) => `${event.titleKey}|${event.descriptionKey}`,
    );
    expect(new Set(ids).size).toBe(HISTORICAL_EVENTS.length);
    expect(new Set(narratives).size).toBe(HISTORICAL_EVENTS.length);
    expect(
      HISTORICAL_EVENTS.every(
        (event) =>
          event.choices.length === 4 &&
          new Set(event.choices.map((choice) => choice.textKey)).size === 4,
      ),
    ).toBe(true);
  });

  it("covers each life stage, category and narrative tone in every era", () => {
    const ageSamples = [0, 4, 9, 14, 25, 65];
    for (const eraId of HISTORICAL_ERA_IDS) {
      const events = HISTORICAL_EVENTS_BY_ERA[eraId];
      for (const age of ageSamples) {
        expect(
          events.filter(
            (event) => age >= event.minimumAge && age <= event.maximumAge,
          ).length,
        ).toBeGreaterThanOrEqual(100);
      }
      expect(new Set(events.map((event) => event.category)).size).toBeGreaterThanOrEqual(9);
      expect(new Set(events.map((event) => event.tone))).toEqual(
        new Set(["serious", "historical", "humorous", "absurd"]),
      );
    }
  });

  it("uses one centralized event pool without duplicate IDs", () => {
    const ids = GAME_EVENTS.map((event) => event.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(GAME_EVENTS.length).toBeGreaterThan(7000);
  });

  it("prioritizes a substantial hand-authored catalog with valid age windows", () => {
    expect(GROUNDED_STORY_EVENTS.length).toBeGreaterThanOrEqual(30);
    expect(new Set(GROUNDED_STORY_EVENTS.map(event => event.id)).size).toBe(GROUNDED_STORY_EVENTS.length);
    expect(GROUNDED_STORY_EVENTS.every(event => event.weight >= 80 && event.maximumAge >= event.minimumAge)).toBe(true);
    for (const event of GROUNDED_STORY_EVENTS) expect(EventDefinitionSchema.safeParse(event).success).toBe(true);
  });
});
