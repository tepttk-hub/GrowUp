/**
 * ActivitySystem.js
 * Activity definition, daily execution limits, and energy/time resource validation.
 */

export const SEED_ACTIVITIES = [
  {
    id: "study_navigation",
    name: "Estudar Navegação",
    description: "Manual clássico de bússola e mapas estelares.",
    timeCost: 3,
    energyCost: 20,
    moneyCost: 10,
    generalBenefit: "Pode melhorar Navegação e Cartografia",
    relatedSkills: ["navigation", "cartography"],
    usefulCareers: ["Sailor", "Navigator", "Naval Cartographer"],
    eraIds: ["exploration_age", "middle_ages"]
  },
  {
    id: "read_book",
    name: "Ler Livros",
    description: "Leitura geral para aprimorar o intelecto.",
    timeCost: 2,
    energyCost: 15,
    moneyCost: 0,
    generalBenefit: "Pode aumentar Inteligência",
    relatedSkills: ["study"],
    usefulCareers: ["Teacher", "Scribe", "Developer"],
    eraIds: ["modern_age", "contemporary_age", "middle_ages"]
  },
  {
    id: "physical_exercise",
    name: "Exercício Físico",
    description: "Treino de resistência e fortalecimento corporal.",
    timeCost: 2,
    energyCost: 30,
    moneyCost: 5,
    generalBenefit: "Pode melhorar Saúde e Condicionamento",
    relatedSkills: ["fitness"],
    usefulCareers: ["Athlete", "Gladiator", "Military"],
    eraIds: []
  },
  {
    id: "practice_craft",
    name: "Praticar Artesanato de Pedra",
    description: "Lapidar pontas de lança e lâminas de pedra.",
    timeCost: 4,
    energyCost: 25,
    moneyCost: 0,
    generalBenefit: "Pode melhorar Habilidades de Fabricação",
    relatedSkills: ["crafting"],
    usefulCareers: ["Artesão de Pedra", "Construtor de Abrigos"],
    eraIds: ["stone_age"]
  }
];

export class ActivitySystem {
  static getActivitiesForEra(eraId) {
    return SEED_ACTIVITIES.filter(a => a.eraIds.length === 0 || a.eraIds.includes(eraId));
  }

  static performActivity(gameState, activityId) {
    if (!gameState || !gameState.isAlive) {
      return { success: false, reason: "Personagem indisponível." };
    }

    const activity = SEED_ACTIVITIES.find(a => a.id === activityId);
    if (!activity) {
      return { success: false, reason: "Atividade não encontrada." };
    }

    // Check energy cost
    if (gameState.character.attributes.energy < activity.energyCost) {
      return { success: false, reason: "Energia insuficiente para realizar esta atividade hoje." };
    }

    // Check money cost
    if (gameState.money < activity.moneyCost) {
      return { success: false, reason: "Dinheiro insuficiente." };
    }

    // Deduct resources
    gameState.character.attributes.energy -= activity.energyCost;
    if (activity.moneyCost > 0) {
      gameState.money -= activity.moneyCost;
      gameState.transactions.push({
        date: { ...gameState.currentDate },
        description: `Atividade: ${activity.name}`,
        amount: -activity.moneyCost,
        type: "expense"
      });
    }

    // Improve skills gradually
    activity.relatedSkills.forEach(skillKey => {
      gameState.character.skills[skillKey] = (gameState.character.skills[skillKey] || 0) + 1;
    });

    // Small attribute boost
    if (activity.id === "read_book") {
      gameState.character.attributes.intelligence = Math.min(100, gameState.character.attributes.intelligence + 2);
    } else if (activity.id === "physical_exercise") {
      gameState.character.attributes.health = Math.min(100, gameState.character.attributes.health + 2);
    }

    return {
      success: true,
      activity,
      message: `Você realizou "${activity.name}".`
    };
  }
}
