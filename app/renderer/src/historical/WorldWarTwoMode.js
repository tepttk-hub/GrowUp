/**
 * WorldWarTwoMode.js
 * Business logic and constraints for the World War II game mode.
 */

import { CountryDefinitions } from "./CountryDefinitions.js";

export class WorldWarTwoMode {
  static START_YEAR = 1939;
  static END_YEAR = 1945;

  static initializeMode(configuration = {}) {
    const countryId = configuration.countryId || "brazil";
    if (!CountryDefinitions.isValidWW2Country(countryId)) {
      throw new Error(`País inválido para o modo Segunda Guerra Mundial: ${countryId}`);
    }

    return {
      modeId: "ww2",
      startYear: this.START_YEAR,
      endYear: this.END_YEAR,
      countryId: countryId,
      completed: false,
      yearProgress: 0
    };
  }

  static checkCompletion(currentDate) {
    if (!currentDate) return false;
    return currentDate.year >= this.END_YEAR;
  }

  static shouldCapSimulation(currentDate) {
    return currentDate.year > this.END_YEAR;
  }
}
