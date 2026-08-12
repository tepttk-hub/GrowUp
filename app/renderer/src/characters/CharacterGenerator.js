/**
 * CharacterGenerator.js
 * Creates new character identity, traits, and attributes for a life.
 */

import { NameGenerator } from "./NameGenerator.js";
import { GameModeManager } from "../core/GameModeManager.js";

export const HISTORICAL_FIGURES_SEED = [
  { firstName: "Napoleon", lastName: "Bonaparte", gender: "male", eraId: "modern_age", countryId: "france" },
  { firstName: "Julius", lastName: "Caesar", gender: "male", eraId: "ancient_age", countryId: "rome" },
  { firstName: "Cleopatra", lastName: "Philopator", gender: "female", eraId: "ancient_age", countryId: "egypt" },
  { firstName: "Leonardo", lastName: "da Vinci", gender: "male", eraId: "middle_ages", countryId: "italy" },
  { firstName: "Santos", lastName: "Dumont", gender: "male", eraId: "modern_age", countryId: "brazil" },
  { firstName: "Ada", lastName: "Lovelace", gender: "female", eraId: "modern_age", countryId: "uk" }
];

export class CharacterGenerator {
  static generateCharacter(config = {}) {
    const modeId = config.modeId || "normal";
    const eraId = config.eraId || "contemporary_age";
    const gender = config.gender || (Math.random() > 0.5 ? "male" : "female");

    let firstName, lastName;
    let isFamous = false;

    if (GameModeManager.isFamousOnly(modeId)) {
      // Must use a historical/famous figure
      const famous = HISTORICAL_FIGURES_SEED[Math.floor(Math.random() * HISTORICAL_FIGURES_SEED.length)];
      firstName = famous.firstName;
      lastName = famous.lastName;
      isFamous = true;
    } else {
      // Must generate fictional character (in random or normal mode)
      firstName = NameGenerator.generateFirstName(gender, eraId);
      lastName = NameGenerator.generateSurname(eraId);
    }

    return {
      characterId: `char_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      firstName,
      lastName,
      gender,
      isFamous,
      attributes: {
        health: 80 + Math.floor(Math.random() * 20),
        energy: 100,
        happiness: 70 + Math.floor(Math.random() * 30),
        intelligence: 40 + Math.floor(Math.random() * 50),
        looks: 40 + Math.floor(Math.random() * 50),
        karma: 50
      },
      skills: {
        study: 0,
        social: 0,
        fitness: 0
      },
      habits: {}
    };
  }
}
