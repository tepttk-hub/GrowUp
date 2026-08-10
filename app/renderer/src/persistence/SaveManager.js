/**
 * SaveManager.js
 * Atomic storage operations, save validation, and error recovery for GROWUP.
 */

import { SaveData } from "./SaveData.js";
import { SaveMigration } from "./SaveMigration.js";
import { GameState } from "../core/GameState.js";

const SAVE_KEY = "growup_game_save_v2";
const GLOBAL_KEY = "growup_global_data_v2";

export class SaveManager {
  /**
   * Save active GameState atomically.
   */
  static saveGame(gameState, globalSettings = {}, achievements = []) {
    if (!gameState) return false;

    try {
      const container = SaveData.createContainer(gameState, globalSettings, achievements);
      const serialized = JSON.stringify(container);
      
      // Save active game to localStorage
      localStorage.setItem(SAVE_KEY, serialized);

      // If running inside Electron, also invoke file IPC save
      if (typeof window !== "undefined" && window.electronAPI && window.electronAPI.saveGame) {
        window.electronAPI.saveGame(container);
      }

      return true;
    } catch (err) {
      console.error("[SaveManager] Erro ao salvar o jogo:", err);
      return false;
    }
  }

  /**
   * Load active GameState from storage.
   */
  static loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;

      let parsed = JSON.parse(raw);
      parsed = SaveMigration.migrate(parsed);

      const validation = SaveData.validate(parsed);
      if (!validation.valid) {
        console.warn("[SaveManager] Salvamento inválido:", validation.reason);
        return null;
      }

      const gameState = GameState.fromJSON(parsed.activeState);
      return {
        gameState,
        globalSettings: parsed.globalSettings,
        achievements: parsed.achievements
      };
    } catch (err) {
      console.error("[SaveManager] Erro ao carregar salvamento:", err);
      return null;
    }
  }

  /**
   * Clear active life state without destroying global settings/achievements.
   */
  static clearActiveLifeSave() {
    try {
      localStorage.removeItem(SAVE_KEY);
      return true;
    } catch (err) {
      console.error("[SaveManager] Erro ao limpar salvamento da vida ativa:", err);
      return false;
    }
  }

  /**
   * Save global settings and account achievements separately.
   */
  static saveGlobalData(globalSettings, achievements) {
    try {
      const payload = JSON.stringify({ globalSettings, achievements, timestamp: Date.now() });
      localStorage.setItem(GLOBAL_KEY, payload);
      return true;
    } catch (err) {
      console.error("[SaveManager] Erro ao salvar dados globais:", err);
      return false;
    }
  }

  /**
   * Load global settings and account achievements.
   */
  static loadGlobalData() {
    try {
      const raw = localStorage.getItem(GLOBAL_KEY);
      if (!raw) return { globalSettings: {}, achievements: [] };
      return JSON.parse(raw);
    } catch (err) {
      return { globalSettings: {}, achievements: [] };
    }
  }
}
