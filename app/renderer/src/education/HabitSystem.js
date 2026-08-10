/**
 * HabitSystem.js
 * Gradual habit formation and repetition tracking.
 */

export const HABIT_LIST = [
  { id: "reading", name: "Leitura Diária", type: "positive" },
  { id: "studying", name: "Estudo Constante", type: "positive" },
  { id: "exercising", name: "Exercício Físico", type: "positive" },
  { id: "saving_money", name: "Poupar Dinheiro", type: "positive" },
  { id: "meditation", name: "Meditação", type: "positive" },
  { id: "drinking", name: "Consumo de Álcool", type: "negative" },
  { id: "gambling", name: "Jogos de Azar", type: "negative" },
  { id: "smoking", name: "Tabagismo", type: "negative" }
];

export class HabitSystem {
  static getHabits() {
    return HABIT_LIST;
  }

  static tickDailyHabits(gameState) {
    if (!gameState || !gameState.character || !gameState.character.habits) return;

    Object.keys(gameState.character.habits).forEach(habitId => {
      const habitData = gameState.character.habits[habitId];
      if (!habitData || !habitData.active) return;

      habitData.daysPracticed = (habitData.daysPracticed || 0) + 1;
      
      // Every 30 days, level up habit impact
      if (habitData.daysPracticed % 30 === 0) {
        habitData.level = (habitData.level || 0) + 1;
        const habitDef = HABIT_LIST.find(h => h.id === habitId);
        
        if (habitDef && habitDef.type === "positive") {
          gameState.character.attributes.happiness = Math.min(100, gameState.character.attributes.happiness + 2);
        } else if (habitDef && habitDef.type === "negative") {
          gameState.character.attributes.health = Math.max(0, gameState.character.attributes.health - 2);
        }
      }
    });
  }
}
