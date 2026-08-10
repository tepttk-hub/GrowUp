/**
 * EventEligibility.js
 * Evaluates event applicability against active GameState.
 */

export class EventEligibility {
  static isEligible(event, gameState) {
    if (!event || !gameState) return false;

    const age = gameState.exactAge ? gameState.exactAge.years : 0;

    // 1. Age check
    if (age < event.minimumAge || age > event.maximumAge) {
      return false;
    }

    // 2. Era filter check
    if (event.eraIds && event.eraIds.length > 0) {
      if (!event.eraIds.includes(gameState.eraId)) {
        return false;
      }
    }

    // 3. Mode filter check
    if (event.modeIds && event.modeIds.length > 0) {
      if (!event.modeIds.includes(gameState.modeId)) {
        return false;
      }
    }

    // 4. Repeatability check
    if (!event.repeatable && gameState.seenEvents.includes(event.id)) {
      return false;
    }

    // 5. Custom job/role requirements check
    if (event.requirements && event.requirements.jobs && event.requirements.jobs.length > 0) {
      if (!gameState.job || !event.requirements.jobs.includes(gameState.job.jobId)) {
        return false;
      }
    }

    return true;
  }

  static getEligibleEvents(events, gameState) {
    return events.filter(e => this.isEligible(e, gameState));
  }
}
