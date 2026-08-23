import { describe, it, expect } from "vitest";
import { startNewLife } from "../application/services/NewLifeService";
import { findCity } from "../domain/world/CityCatalog";

describe("NewLifeService", () => {
  it("creates a new life with unique ID", () => {
    const life1 = startNewLife({ modeId: "normal", eraId: "contemporary_age" });
    const life2 = startNewLife({ modeId: "normal", eraId: "contemporary_age" });
    expect(life1.lifeId).not.toBe(life2.lifeId);
  });

  it("never shares state between lives", () => {
    const life1 = startNewLife({ modeId: "normal" });
    const life2 = startNewLife({ modeId: "normal" });
    life1.character.attributes.health = 50;
    expect(life2.character.attributes.health).toBe(100);
  });

  it("initializes with correct schema version", () => {
    const life = startNewLife({ modeId: "normal" });
    expect(life.schemaVersion).toBe(10);
  });

  it("clears pending events on new life", () => {
    const life = startNewLife({ modeId: "normal" });
    expect(life.pendingEvent).toBeUndefined();
  });

  it("initializes timeline with birth entry", () => {
    const life = startNewLife({ modeId: "normal", birthYear: 1990 });
    expect(life.timeline).toHaveLength(1);
    expect(life.timeline[0]?.category).toBe("birth");
    expect(life.timeline[0]?.occurredAt.year).toBe(1990);
    expect(life.timeline[0]?.lifeId).toBe(life.lifeId);
  });

  it("WW2 mode sets start year to 1939", () => {
    const life = startNewLife({ modeId: "ww2", countryId: "brazil" });
    expect(life.simulation.currentDate.year).toBe(1939);
    expect(life.character.birthDate.year).toBe(1921);
    expect(life.simulation.exactAge).toEqual({ years: 18, months: 0, days: 0 });
    expect(life.modeId).toBe("ww2");
  });

  it("starts the player's personal wallet at zero for every social class", () => {
    for (const socialClass of [
      "poor",
      "middle",
      "wealthy",
      "nobility",
    ] as const) {
      const life = startNewLife({
        modeId: "normal",
        socialClass,
        random: () => 0.5,
      });
      expect(life.finances.balance).toBe(0);
    }
  });

  it("does not grant personal money through the random roll", () => {
    const lowRoll = startNewLife({
      modeId: "normal",
      socialClass: "middle",
      random: () => 0,
    });
    const highRoll = startNewLife({
      modeId: "normal",
      socialClass: "middle",
      random: () => 0.999,
    });
    expect(lowRoll.finances.balance).toBe(0);
    expect(highRoll.finances.balance).toBe(0);
  });

  it("Random Life creates an anonymous fictional identity", () => {
    let index = 0;
    const rolls = [0.95, 0.2, 0.4, 0.8, 0.3, 0.6, 0.5, 0.1, 0.7];
    const life = startNewLife({
      modeId: "random",
      random: () => rolls[index++ % rolls.length]!,
    });
    const fullName = `${life.character.name} ${life.character.surname}`.trim();
    expect(life.modeId).toBe("random");
    expect(fullName).not.toBe("Alex");
    expect([
      "Napoleon Bonaparte",
      "Cleopatra VII",
      "Leonardo da Vinci",
      "Albert Einstein",
      "Zheng He",
    ]).not.toContain(fullName);
  });

  it("seenEventIds is empty on new life", () => {
    const life = startNewLife({ modeId: "normal" });
    expect(life.seenEventIds).toHaveLength(0);
  });

  it("does not invent friends for a newborn", () => {
    const life = startNewLife({ modeId: "normal", eraId: "contemporary_age" });
    expect(life.relationships.friends).toHaveLength(0);
    expect(
      life.npcs.some((npc) => ["friend", "classmate"].includes(npc.relation)),
    ).toBe(false);
  });

  it("preserves an explicitly selected valid city", () => {
    const life = startNewLife({
      modeId: "normal",
      eraId: "contemporary_age",
      countryId: "brazil",
      cityId: "sao_paulo",
      birthYear: 2026,
      random: () => 0.99,
    });
    expect(life.character.birthCityId).toBe("sao_paulo");
    expect(life.migration.currentCityId).toBe("sao_paulo");
  });

  it("always creates a valid birthplace, including historical catalog gaps", () => {
    const life = startNewLife({
      modeId: "normal",
      eraId: "exploration_age",
      countryId: "brazil",
      birthYear: 1400,
      random: () => 0,
    });
    const city = findCity(life.character.birthCityId);
    expect(city).toBeDefined();
    expect(city?.countryId).toBe("brazil");
  });

  it("rejects countries that are not available in the selected mode", () => {
    const life = startNewLife({ modeId: "ww2", countryId: "australia" });
    expect(life.character.countryId).toBe("japan");
  });
});
