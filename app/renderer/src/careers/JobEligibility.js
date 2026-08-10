/**
 * JobEligibility.js
 * Validates employment eligibility (locking employment before age 16).
 */

export class JobEligibility {
  static MINIMUM_EMPLOYMENT_AGE = 16;

  static isEmploymentUnlocked(gameState) {
    if (!gameState || !gameState.exactAge) return false;
    return gameState.exactAge.years >= this.MINIMUM_EMPLOYMENT_AGE;
  }

  static canApplyForJob(job, gameState) {
    // 1. Employment locked before age 16 rule
    if (!this.isEmploymentUnlocked(gameState)) {
      return { eligible: false, reason: "Empregos são desbloqueados apenas aos 16 anos." };
    }

    if (!job) return { eligible: false, reason: "Trabalho inválido." };

    // 2. Minimum age specified by job
    const age = gameState.exactAge.years;
    if (age < (job.minAge || this.MINIMUM_EMPLOYMENT_AGE)) {
      return { eligible: false, reason: `Idade mínima de ${job.minAge || 16} anos não atingida.` };
    }

    // 3. Era check
    if (job.eraIds && job.eraIds.length > 0) {
      if (!job.eraIds.includes(gameState.eraId)) {
        return { eligible: false, reason: "Trabalho indisponível nesta era." };
      }
    }

    return { eligible: true };
  }
}
