import { describe, expect, it } from "vitest";
import { HistoricalNameEngine } from "../application/services/HistoricalNameEngine";
import { HistoricalNameValidator } from "../domain/names/HistoricalNameValidator";
import { startNewLife } from "../application/services/NewLifeService";

describe("HistoricalNameEngine & Anachronism Audit", () => {
  it("correctly resolves the 6 MacroEras including Modern Age ending in 1899", () => {
    expect(HistoricalNameEngine.resolveMacroEra(-10000)).toBe("stone_age");
    expect(HistoricalNameEngine.resolveMacroEra(-500)).toBe("ancient_age");
    expect(HistoricalNameEngine.resolveMacroEra(1200)).toBe("middle_ages");
    expect(HistoricalNameEngine.resolveMacroEra(1500)).toBe("exploration_age");
    expect(HistoricalNameEngine.resolveMacroEra(1850)).toBe("modern_age");
    expect(HistoricalNameEngine.resolveMacroEra(1899)).toBe("modern_age"); // Exact boundary test
    expect(HistoricalNameEngine.resolveMacroEra(1900)).toBe("contemporary_age"); // Contemporary starts at 1900
    expect(HistoricalNameEngine.resolveMacroEra(2024)).toBe("contemporary_age");
  });

  it('MASSIVE STRESS TEST: Generates 10,000 prehistoric characters with ZERO modern anachronisms (No "Alex", "João", "Smith")', () => {
    const prohibitedModernNames = [
      "alex",
      "miguel",
      "joão",
      "pedro",
      "maria",
      "carlos",
      "james",
      "william",
      "smith",
      "silva",
    ];

    for (let i = 0; i < 10000; i++) {
      const result = HistoricalNameEngine.generateName({
        gender: i % 2 === 0 ? "male" : "female",
        birthYear: -10000 - (i % 5000),
        countryId: "generic",
      });

      expect(result.macroEra).toBe("stone_age");
      expect(["PROCEDURAL", "RECONSTRUCTED"]).toContain(result.reliability);
      expect(result.namingSystem).toBe("tribal_syllabic");

      const lowerName = result.name.toLowerCase();
      const lowerSurname = result.surname.toLowerCase();

      for (const proh of prohibitedModernNames) {
        expect(lowerName).not.toContain(proh);
        expect(lowerSurname).not.toContain(proh);
      }

      // Mandatory Validation Audit
      const val = HistoricalNameValidator.validate({
        name: result.name,
        surname: result.surname,
        birthYear: -10000,
        countryId: "generic",
      });
      expect(val.valid).toBe(true);
    }
  });

  it('guarantees NewLifeService never defaults to hardcoded "Alex" in Stone Age or Ancient Age', () => {
    // Start life in stone_age without characterName
    const stoneLife = startNewLife({
      modeId: "normal",
      eraId: "stone_age",
      birthYear: -5000,
      countryId: "generic",
    });

    expect(stoneLife.character.name).not.toBe("Alex");
    expect(stoneLife.character.name.length).toBeGreaterThan(1);

    const val = HistoricalNameValidator.validate({
      name: stoneLife.character.name,
      surname: stoneLife.character.surname,
      birthYear: -5000,
      countryId: "generic",
    });
    expect(val.valid).toBe(true);
  });

  it("generates attested classical Roman names in Ancient Age", () => {
    const result = HistoricalNameEngine.generateName({
      gender: "male",
      birthYear: -100,
      countryId: "rome",
    });

    expect(result.macroEra).toBe("ancient_age");
    expect(result.reliability).toBe("ATTESTED");
    expect(result.namingSystem).toBe("praenomen_nomen_cognomen");
  });

  it("generates attested colonial Portuguese names in Exploration Age", () => {
    const result = HistoricalNameEngine.generateName({
      gender: "female",
      birthYear: 1550,
      countryId: "portugal_colonial",
    });

    expect(result.macroEra).toBe("exploration_age");
    expect(result.reliability).toBe("ATTESTED");
  });

  it("generates diagnostic traces for debugging", () => {
    const trace = HistoricalNameEngine.getDiagnosticTrace({
      gender: "male",
      birthYear: 1888,
      countryId: "brazil",
      parentCulture: "portugal_colonial",
    });

    expect(trace.resolvedEra).toBe("modern_age");
    expect(trace.migrationInfluence).toBe(true);
    expect(trace.result.name).toBeDefined();
  });

  it("does not mix Japanese given names with Chinese surnames", () => {
    const japaneseSurnames = new Set([
      "Tanaka",
      "Watanabe",
      "Sato",
      "Suzuki",
      "Ito",
      "Yamamoto",
      "Nakamura",
      "Hayashi",
      "Kobayashi",
      "Kato",
    ]);
    for (let index = 0; index < 30; index++) {
      const result = HistoricalNameEngine.generateName({
        gender: index % 2 ? "female" : "male",
        birthYear: 1850,
        countryId: "japan",
        random: () => (index % 10) / 10,
      });
      expect(japaneseSurnames.has(result.surname)).toBe(true);
    }
  });
});
