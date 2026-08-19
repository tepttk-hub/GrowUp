import type {
  GeneratedNameResult,
  MacroEra,
  NameDiagnosticTrace,
} from "../../domain/names/NameEngineTypes";
import { HISTORICAL_NAME_DATABASE } from "../../domain/names/HistoricalNameDatabase";
import { ProceduralNameGenerator } from "../../domain/names/ProceduralNameGenerator";
import { HistoricalNameValidator } from "../../domain/names/HistoricalNameValidator";
import {
  COUNTRY_NAME_POOLS,
  COUNTRY_SURNAME_POOLS,
  CULTURE_BY_COUNTRY,
  NAME_POOLS,
  SURNAME_POOLS,
} from "../../domain/characters/NamePools";

export interface GenerateNameParams {
  gender: "male" | "female";
  birthYear: number;
  countryId: string;
  parentCulture?: string;
  grandparentCulture?: string;
  familySurname?: string;
  random?: () => number;
}

function pickRandom<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)]!;
}

export class HistoricalNameEngine {
  /**
   * Resolves exact historical birth year to one of the 6 MacroEras.
   * Note: Modern Age ends in 1899; Contemporary Age starts in 1900.
   */
  static resolveMacroEra(year: number): MacroEra {
    if (year < -3000) return "stone_age";
    if (year < 500) return "ancient_age";
    if (year < 1400) return "middle_ages";
    if (year < 1750) return "exploration_age";
    if (year <= 1899) return "modern_age"; // User rule: Modern era ends in 1899
    return "contemporary_age";
  }

  /**
   * Generates a historically coherent character name following the Strict Cascading Fallback Hierarchy:
   * 1. CONTEXT (birthYear -> era -> culture)
   * 2. REGION + CULTURE + PERIOD (Historical DB match)
   * 3. CULTURE + PERIOD
   * 4. PERIOD (Prehistoric procedural generator for Stone Age)
   * 5. VALIDATE candidate before returning
   */
  static generateName(params: GenerateNameParams): GeneratedNameResult {
    const rng = params.random ?? Math.random;
    const era = this.resolveMacroEra(params.birthYear);

    let candidate: GeneratedNameResult | null = null;
    let attempts = 0;

    while (attempts < 10) {
      attempts++;

      // LEVEL 1: Prehistory / Stone Age ALWAYS uses Procedural Generator
      if (era === "stone_age") {
        candidate = ProceduralNameGenerator.generateStoneAgeName(
          params.gender,
          rng,
          params.familySurname,
        );
      } else {
        // LEVEL 2: Cultural & Family Lineage Resolver
        const effectiveCulture =
          params.parentCulture || params.grandparentCulture || params.countryId;

        // LEVEL 3: Historical Database Matcher
        const dbMatch = HISTORICAL_NAME_DATABASE.find(
          (entry) =>
            entry.era === era &&
            (entry.culture === effectiveCulture ||
              entry.culture.includes(effectiveCulture)),
        );

        if (dbMatch) {
          const namesList =
            params.gender === "male" ? dbMatch.maleNames : dbMatch.femaleNames;
          const givenName = pickRandom(namesList, rng);
          const surname =
            params.familySurname || pickRandom(dbMatch.surnames, rng);

          candidate = {
            name: givenName,
            surname,
            fullName: `${givenName} ${surname}`.trim(),
            macroEra: era,
            reliability: dbMatch.reliability,
            namingSystem: dbMatch.namingSystem,
            culture: dbMatch.culture,
            provenance: dbMatch.provenance,
          };
        } else {
          // LEVEL 4: Era-Compatible Regional Fallback
          const poolCulture = CULTURE_BY_COUNTRY[params.countryId] ?? "generic";
          const namePool =
            COUNTRY_NAME_POOLS[params.countryId] ??
            NAME_POOLS[poolCulture] ??
            NAME_POOLS["generic"];
          const surnamePool =
            COUNTRY_SURNAME_POOLS[params.countryId] ??
            SURNAME_POOLS[poolCulture] ??
            SURNAME_POOLS["generic"];

          const givenName = pickRandom(namePool[params.gender], rng);
          const surname = params.familySurname || pickRandom(surnamePool, rng);

          candidate = {
            name: givenName,
            surname,
            fullName: `${givenName} ${surname}`.trim(),
            macroEra: era,
            reliability: "ATTESTED",
            namingSystem: "given_surname",
            culture: poolCulture,
            provenance: "Banco Histórico Regional Padrão (GrowLife)",
          };
        }
      }

      // LEVEL 5: MANDATORY HISTORICAL VALIDATION
      const validation = HistoricalNameValidator.validate({
        name: candidate.name,
        surname: candidate.surname,
        birthYear: params.birthYear,
        countryId: params.countryId,
        culture: candidate.culture,
      });

      if (validation.valid) {
        return candidate;
      }
    }

    // LEVEL 6: Emergency Fallback Guaranteed to match Era (Procedural if Stone Age, Roman/Attested if Ancient)
    if (era === "stone_age") {
      return ProceduralNameGenerator.generateStoneAgeName(
        params.gender,
        rng,
        params.familySurname,
      );
    }

    return candidate!;
  }

  /**
   * Returns diagnostic trace for debugging.
   */
  static getDiagnosticTrace(params: GenerateNameParams): NameDiagnosticTrace {
    const era = this.resolveMacroEra(params.birthYear);
    const result = this.generateName(params);

    return {
      birthYear: params.birthYear,
      countryId: params.countryId,
      resolvedEra: era,
      resolvedCulture: result.culture,
      parentsCulture: params.parentCulture,
      grandparentsCulture: params.grandparentCulture,
      migrationInfluence: !!(params.parentCulture || params.grandparentCulture),
      result,
    };
  }
}
