/**
 * SalaryProcessor.js
 * Processes daily shift income, taxes, expenses, and ledger entries for employed characters.
 */

export class SalaryProcessor {
  static processDailySalary(gameState) {
    if (!gameState || !gameState.isAlive || !gameState.job) {
      return { processed: false };
    }

    const job = gameState.job;
    const grossSalary = job.dailySalary || 0;
    
    // Standard 10% tax rate
    const tax = Math.floor(grossSalary * 0.1);
    const netSalary = grossSalary - tax;

    if (netSalary > 0) {
      gameState.money += netSalary;
      gameState.transactions.push({
        date: { ...gameState.currentDate },
        description: `Salário Diário: ${job.title}`,
        amount: netSalary,
        type: "income"
      });
    }

    return {
      processed: true,
      jobTitle: job.title,
      grossSalary,
      tax,
      netSalary
    };
  }
}
