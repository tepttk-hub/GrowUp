/**
 * NewLifeService.js
 * Centralized service to start a clean new life without state leaks.
 */

import { GameState } from "./GameState.js";
import { CharacterGenerator } from "../characters/CharacterGenerator.js";
import { FamilyGenerator } from "../characters/FamilyGenerator.js";
import { WorldWarTwoMode } from "../historical/WorldWarTwoMode.js";
import { SaveManager } from "../persistence/SaveManager.js";

export class NewLifeService {
  /**
   * Starts a brand new life using the given configuration.
   * @param {Object} config - { modeId, eraId, countryId, gender, startingMoney }
   * @returns {GameState} newly initialized GameState
   */
  static startNewLife(config = {}) {
    // 1. Generate clean Life ID
    const lifeId = `life_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    const modeId = config.modeId || "normal";
    const eraId = config.eraId || (modeId === "ww2" ? "modern_age" : "contemporary_age");
    const countryId = config.countryId || (modeId === "ww2" ? "brazil" : "brazil");

    // 2. Determine start date based on mode/era
    let startYear = 2000;
    if (modeId === "ww2") {
      startYear = WorldWarTwoMode.START_YEAR;
    } else if (eraId === "stone_age") {
      startYear = -10000;
    } else if (eraId === "ancient_age") {
      startYear = -3000;
    } else if (eraId === "middle_ages") {
      startYear = 1000;
    } else if (eraId === "exploration_age") {
      startYear = 1500;
    } else if (eraId === "modern_age") {
      startYear = 1880;
    } else if (eraId === "contemporary_age") {
      startYear = 2000;
    }

    const birthDate = { year: startYear, month: 1, day: 1 };

    // 3. Generate clean Character
    const character = CharacterGenerator.generateCharacter({
      modeId,
      eraId,
      countryId,
      gender: config.gender
    });

    // 4. Generate Family
    const family = FamilyGenerator.generateFamily(character, eraId);

    // 5. Initial Relationships from parents/siblings
    const relationships = [...family.parents, ...family.siblings];

    // 6. Roll starting money
    const money = config.startingMoney ?? (100 + Math.floor(Math.random() * 200));

    // 7. Assemble authoritative GameState object (clearing all previous state)
    const newGameState = new GameState({
      lifeId,
      characterId: character.characterId,
      character,
      modeId,
      eraId,
      countryId,
      birthDate,
      currentDate: { ...birthDate },
      money,
      education: {
        currentSchool: null,
        highestDegree: "Nenhum",
        enrolled: false,
        grades: 0,
        completedCourses: []
      },
      job: null,
      workSchedule: { workDays: [1, 2, 3, 4, 5], hoursPerDay: 8 },
      family,
      relationships,
      timeline: [
        {
          year: birthDate.year,
          age: 0,
          title: "Nascimento",
          description: `Você nasceu em ${countryId.toUpperCase()} durante a era ${eraId}.`
        }
      ],
      transactions: [
        { date: { ...birthDate }, description: "Recursos Iniciais", amount: money, type: "income" }
      ],
      seenEvents: [],
      pendingEvent: null,
      modeFlags: modeId === "ww2" ? WorldWarTwoMode.initializeMode({ countryId }) : {},
      isAlive: true,
      causeOfDeath: null
    });

    // 8. Save clean state atomically
    SaveManager.saveGame(newGameState);

    return newGameState;
  }
}
