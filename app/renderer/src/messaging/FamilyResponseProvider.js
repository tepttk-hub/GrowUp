/**
 * FamilyResponseProvider.js
 * Interface and orchestrator for family dialogue responses.
 * Uses RuleBasedFamilyEngine offline with optional AI fallback.
 */

import { RuleBasedFamilyEngine } from "./RuleBasedFamilyEngine.js";

export class FamilyResponseProvider {
  /**
   * Generates a contextual response from a relative.
   * @param {Object} relative - { id, relation, firstName, lastName, age, affinity, isAlive }
   * @param {string} message - message written by player
   * @param {Object} context - { eraId, gameState, history: [] }
   * @returns {Promise<{ text: string, affinityChange: number }>}
   */
  static async generateResponse(relative, message, context = {}) {
    if (!relative || !relative.isAlive) {
      return { text: "Este parente não está disponível para responder.", affinityChange: 0 };
    }

    if (!message || message.trim().length === 0) {
      return { text: "Por favor, escreva uma mensagem.", affinityChange: 0 };
    }

    if (message.length > 500) {
      return { text: "A mensagem é muito longa. Escreva até 500 caracteres.", affinityChange: 0 };
    }

    try {
      // Deterministic offline rule engine
      return RuleBasedFamilyEngine.generateResponse(relative, message.trim(), context);
    } catch (err) {
      console.warn("[FamilyResponseProvider] Erro no motor de regras, usando resposta padronizada:", err);
      return {
        text: `${relative.firstName}: Obrigado pela sua mensagem, meu jovem!`,
        affinityChange: 2
      };
    }
  }
}
