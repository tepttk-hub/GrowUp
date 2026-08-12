/**
 * EventResolver.js
 * Applies event choice consequences ONCE and updates GameState.
 */

import { PendingEventState } from "./PendingEventState.js";
import { SaveManager } from "../persistence/SaveManager.js";

export class EventResolver {
  /**
   * Resolve an event choice for active GameState.
   * @param {GameState} gameState
   * @param {string} choiceId
   */
  static resolveChoice(gameState, choiceId) {
    if (!gameState || !gameState.pendingEvent) {
      return { success: false, reason: "Nenhum evento pendente." };
    }

    const event = gameState.pendingEvent;
    const choice = event.choices.find(c => c.id === choiceId) || event.choices[0];

    if (!choice) {
      return { success: false, reason: "Escolha inválida." };
    }

    // Apply consequences once
    const consequences = choice.consequences || {};

    if (consequences.health !== undefined) {
      gameState.character.attributes.health = Math.max(0, Math.min(100, gameState.character.attributes.health + consequences.health));
    }
    if (consequences.energy !== undefined) {
      gameState.character.attributes.energy = Math.max(0, Math.min(100, gameState.character.attributes.energy + consequences.energy));
    }
    if (consequences.happiness !== undefined) {
      gameState.character.attributes.happiness = Math.max(0, Math.min(100, gameState.character.attributes.happiness + consequences.happiness));
    }
    if (consequences.intelligence !== undefined) {
      gameState.character.attributes.intelligence = Math.max(0, Math.min(100, gameState.character.attributes.intelligence + consequences.intelligence));
    }
    if (consequences.karma !== undefined) {
      gameState.character.attributes.karma = Math.max(0, Math.min(100, gameState.character.attributes.karma + consequences.karma));
    }
    if (consequences.money !== undefined) {
      gameState.money += consequences.money;
      gameState.transactions.push({
        date: { ...gameState.currentDate },
        description: `Evento: ${event.title}`,
        amount: consequences.money,
        type: consequences.money >= 0 ? "income" : "expense"
      });
    }

    // Record seen event
    if (!gameState.seenEvents.includes(event.id)) {
      gameState.seenEvents.push(event.id);
    }

    // Log in timeline with full occurrence metadata
    gameState.timeline.push({
      id: `evt_${event.id}_${Date.now()}`,
      eventId: event.id,
      lifeId: gameState.lifeId,
      occurredAt: { ...gameState.currentDate },
      ageAtOccurrence: gameState.exactAge.years,
      mode: gameState.modeId,
      era: gameState.eraId,
      type: event.tone || "event",
      title: event.title,
      choice: choice.id,
      result: choice.text,
      description: `Decisão: ${choice.text}`
    });

    // Check death risk consequence or zero health
    if (consequences.isFatal || gameState.character.attributes.health <= 0) {
      gameState.isAlive = false;
      gameState.causeOfDeath = event.title || "Fatalidade";
    }

    // Clear pending event state
    PendingEventState.clearPendingEvent(gameState);

    // Save result
    SaveManager.saveGame(gameState);

    return {
      success: true,
      event,
      choice,
      consequences
    };
  }
}
