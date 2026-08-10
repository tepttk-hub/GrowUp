/**
 * SaveData.js
 * Versioned Save Data structure for GROWUP v2 foundation.
 */

export const CURRENT_SAVE_VERSION = "2.0.0";

export class SaveData {
  static createContainer(activeGameState, globalSettings = {}, achievements = []) {
    return {
      version: CURRENT_SAVE_VERSION,
      timestamp: Date.now(),
      activeState: activeGameState ? activeGameState.toJSON() : null,
      globalSettings: {
        soundVolume: 0.8,
        musicVolume: 0.5,
        theme: "dark",
        ...globalSettings
      },
      achievements: achievements || []
    };
  }

  static validate(saveObj) {
    if (!saveObj || typeof saveObj !== "object") {
      return { valid: false, reason: "Dados de salvamento nulos ou inválidos." };
    }
    if (!saveObj.version) {
      return { valid: false, reason: "Salvamento sem informação de versão." };
    }
    if (saveObj.activeState) {
      if (!saveObj.activeState.lifeId || !saveObj.activeState.character) {
        return { valid: false, reason: "Estado da vida ativo corrompido." };
      }
    }
    return { valid: true };
  }
}
