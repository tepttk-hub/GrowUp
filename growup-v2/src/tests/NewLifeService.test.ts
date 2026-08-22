import { describe, it, expect } from "vitest";
import { startNewLife } from "../application/services/NewLifeService";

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
    expect(life.modeId).toBe("ww2");
  });

  it("starts every social class with zero money", () => {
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

  it("does not change starting money with the random roll", () => {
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
});
