import { describe, expect, it } from "vitest";
import {
  citiesFor,
  cityNameAt,
  findCity,
  pickWeightedCity,
} from "../domain/world/CityCatalog";
import { startNewLife } from "../application/services/NewLifeService";
import { NPCSchema } from "../domain/characters/NPC";
import { SaveManager } from "../infrastructure/persistence/SaveManager";

describe("Living World update", () => {
  it("only offers cities that existed in the selected year", () => {
    const brazil1500 = citiesFor("brazil", 1500);
    const brazil2000 = citiesFor("brazil", 2000);
    expect(brazil1500).toHaveLength(1);
    expect(brazil1500[0]?.id).toBe("regional_brazil");
    expect(brazil2000.some((city) => city.id === "brasilia")).toBe(true);
    expect(
      citiesFor("brazil", 1900).some((city) => city.id === "brasilia"),
    ).toBe(false);
  });

  it("uses historical city names for the correct period", () => {
    const tokyo = findCity("tokyo")!;
    expect(cityNameAt(tokyo, 1800)).toBe("Edo");
    expect(cityNameAt(tokyo, 2000)).toBe("Tóquio");
  });

  it("assigns a coherent random birth city and stores it in migration", () => {
    const state = startNewLife({
      modeId: "normal",
      eraId: "contemporary_age",
      countryId: "brazil",
      birthYear: 2000,
      random: () => 0.2,
    });
    expect(state.character.birthCityId).toBeTruthy();
    expect(state.migration?.birthCityId).toBe(state.character.birthCityId);
    expect(state.migration?.currentCityId).toBe(state.character.birthCityId);
    expect(
      citiesFor("brazil", 2000).some(
        (city) => city.id === state.character.birthCityId,
      ),
    ).toBe(true);
  });

  it("respects an explicitly selected city", () => {
    const state = startNewLife({
      modeId: "normal",
      eraId: "contemporary_age",
      countryId: "brazil",
      cityId: "recife",
      birthYear: 2000,
    });
    expect(state.character.birthCityId).toBe("recife");
    expect(state.migration?.birthCityId).toBe("recife");
  });

  it("gives generated relatives persistent appearances, goals and a birth memory", () => {
    const state = startNewLife({
      modeId: "normal",
      eraId: "contemporary_age",
      countryId: "brazil",
      cityId: "sao_paulo",
      birthYear: 2000,
    });
    expect(state.npcs.length).toBeGreaterThan(0);
    for (const npc of state.npcs) {
      const parsed = NPCSchema.parse(npc);
      expect(parsed.appearance).toBeDefined();
      expect(parsed.cityId).toBe("sao_paulo");
      expect(parsed.goals.length).toBeGreaterThan(0);
      expect(
        parsed.memories.some((memory) =>
          memory.eventId.startsWith("family.birth."),
        ),
      ).toBe(true);
    }
  });

  it("migrates older appearances to the modular face model", () => {
    const state = startNewLife({
      modeId: "normal",
      eraId: "contemporary_age",
      countryId: "brazil",
      birthYear: 2000,
    });
    const legacy = {
      ...state,
      schemaVersion: 9,
      character: {
        ...state.character,
        appearance: {
          skinTone: 1,
          eyeColor: "brown" as const,
          hairStyle: "short" as const,
          hairColor: "brown" as const,
        },
      },
    };
    const migrated = SaveManager.migrate(legacy);
    expect(migrated.schemaVersion).toBe(11);
    expect(migrated.character.appearance.faceShape).toBe("oval");
    expect(migrated.character.appearance.eyeShape).toBe("soft");
  });

  it("weighted city picker always returns a valid city", () => {
    for (const roll of [0, 0.2, 0.5, 0.9, 0.999]) {
      const city = pickWeightedCity("usa", 2000, () => roll);
      expect(city && citiesFor("usa", 2000).includes(city)).toBe(true);
    }
  });
});
