/**
 * PendingEventState.js
 * Tracks active pending event and blocks time simulation.
 */

export class PendingEventState {
  static hasPendingEvent(gameState) {
    return gameState && gameState.pendingEvent !== null;
  }

  static setPendingEvent(gameState, event) {
    if (!gameState || !event) return;
    gameState.pendingEvent = JSON.parse(JSON.stringify(event));
  }

  static clearPendingEvent(gameState) {
    if (!gameState) return;
    gameState.pendingEvent = null;
  }
}
