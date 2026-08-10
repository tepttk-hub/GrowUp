/**
 * EventModal.js
 * In-game modal for mandatory event resolution.
 */

import { InGameModal } from "./InGameModal.js";
import { EventResolver } from "../events/EventResolver.js";

export class EventModal {
  static show(gameState, onResolved) {
    if (!gameState || !gameState.pendingEvent) return;

    const event = gameState.pendingEvent;

    const choices = event.choices.map(c => ({
      text: c.text,
      primary: true,
      callback: () => {
        const result = EventResolver.resolveChoice(gameState, c.id);
        if (onResolved) onResolved(result);
      }
    }));

    InGameModal.show({
      title: event.title,
      message: event.description,
      choices
    });
  }
}
