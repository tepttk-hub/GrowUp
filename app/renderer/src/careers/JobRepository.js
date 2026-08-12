/**
 * JobRepository.js
 * Catalog of jobs across all 6 historical eras (minimum 5 jobs per era).
 */

export const SEED_JOBS = [
  // --- Stone Age ---
  { id: "mammoth_hunter", title: "Caçador de Mamutes", eraIds: ["stone_age"], minAge: 16, dailySalary: 15, schedule: "diario", recruitmentMethod: "tribal" },
  { id: "gatherer", title: "Coletor de Frutas", eraIds: ["stone_age"], minAge: 16, dailySalary: 8, schedule: "diario", recruitmentMethod: "tribal" },
  { id: "flint_craftsman", title: "Artesão de Pedra", eraIds: ["stone_age"], minAge: 16, dailySalary: 12, schedule: "diario", recruitmentMethod: "tribal" },
  { id: "shaman", title: "Xamã Tribal", eraIds: ["stone_age"], minAge: 16, dailySalary: 20, schedule: "diario", recruitmentMethod: "tribal" },
  { id: "shelter_builder", title: "Construtor de Abrigos", eraIds: ["stone_age"], minAge: 16, dailySalary: 10, schedule: "diario", recruitmentMethod: "tribal" },

  // --- Ancient Age ---
  { id: "gladiator", title: "Gladiador", eraIds: ["ancient_age"], minAge: 16, dailySalary: 25, schedule: "semanal", recruitmentMethod: "arena" },
  { id: "scribe", title: "Escriba Real", eraIds: ["ancient_age"], minAge: 16, dailySalary: 30, schedule: "diario", recruitmentMethod: "interview" },
  { id: "legionnaire", title: "Legionário", eraIds: ["ancient_age"], minAge: 16, dailySalary: 20, schedule: "militar", recruitmentMethod: "conscription" },
  { id: "pharaoh_guard", title: "Guarda Real", eraIds: ["ancient_age"], minAge: 16, dailySalary: 22, schedule: "diario", recruitmentMethod: "appointment" },
  { id: "philosopher", title: "Filósofo da Academia", eraIds: ["ancient_age"], minAge: 16, dailySalary: 18, schedule: "flexivel", recruitmentMethod: "patronage" },

  // --- Middle Ages ---
  { id: "feudal_knight", title: "Cavaleiro Feudal", eraIds: ["middle_ages"], minAge: 16, dailySalary: 35, schedule: "militar", recruitmentMethod: "knighthood" },
  { id: "blacksmith", title: "Ferreiro de Espadas", eraIds: ["middle_ages"], minAge: 16, dailySalary: 25, schedule: "diario", recruitmentMethod: "guild" },
  { id: "alchemist", title: "Alquimista Real", eraIds: ["middle_ages"], minAge: 16, dailySalary: 40, schedule: "flexivel", recruitmentMethod: "appointment" },
  { id: "bard", title: "Bardo Itinerante", eraIds: ["middle_ages"], minAge: 16, dailySalary: 15, schedule: "flexivel", recruitmentMethod: "audition" },
  { id: "plague_doctor", title: "Médico da Peste", eraIds: ["middle_ages"], minAge: 16, dailySalary: 50, schedule: "diario", recruitmentMethod: "guild" },

  // --- Age of Exploration ---
  { id: "caravel_pilot", title: "Piloto de Caravela", eraIds: ["exploration_age"], minAge: 16, dailySalary: 45, schedule: "expedicao", recruitmentMethod: "interview" },
  { id: "naval_cartographer", title: "Cartógrafo Naval", eraIds: ["exploration_age"], minAge: 16, dailySalary: 40, schedule: "diario", recruitmentMethod: "interview" },
  { id: "ship_officer", title: "Oficial de Bordo", eraIds: ["exploration_age"], minAge: 16, dailySalary: 35, schedule: "expedicao", recruitmentMethod: "naval" },
  { id: "merchant_navigator", title: "Navegador Mercante", eraIds: ["exploration_age"], minAge: 16, dailySalary: 30, schedule: "expedicao", recruitmentMethod: "patronage" },
  { id: "cabin_boy", title: "Grumete Marítimo", eraIds: ["exploration_age"], minAge: 16, dailySalary: 12, schedule: "expedicao", recruitmentMethod: "apprenticeship" },

  // --- Modern Age ---
  { id: "factory_worker", title: "Operário de Fábrica", eraIds: ["modern_age"], minAge: 16, dailySalary: 20, schedule: "diario", recruitmentMethod: "interview" },
  { id: "train_driver", title: "Maquinista de Trem", eraIds: ["modern_age"], minAge: 16, dailySalary: 35, schedule: "diario", recruitmentMethod: "interview" },
  { id: "press_journalist", title: "Jornalista de Imprensa", eraIds: ["modern_age"], minAge: 16, dailySalary: 30, schedule: "diario", recruitmentMethod: "interview" },
  { id: "shipbuilder", title: "Construtor Naval", eraIds: ["modern_age"], minAge: 16, dailySalary: 40, schedule: "diario", recruitmentMethod: "interview" },
  { id: "steam_inventor", title: "Inventor a Vapor", eraIds: ["modern_age"], minAge: 16, dailySalary: 50, schedule: "flexivel", recruitmentMethod: "patronage" },

  // --- Contemporary Age ---
  { id: "ai_developer", title: "Desenvolvedor de IA", eraIds: ["contemporary_age"], minAge: 16, dailySalary: 120, schedule: "diario", recruitmentMethod: "interview" },
  { id: "delivery_courier", title: "Motoboy de Entregas", eraIds: ["contemporary_age"], minAge: 16, dailySalary: 40, schedule: "diario", recruitmentMethod: "app" },
  { id: "store_clerk", title: "Atendente de Loja", eraIds: ["contemporary_age"], minAge: 16, dailySalary: 35, schedule: "diario", recruitmentMethod: "interview" },
  { id: "teacher", title: "Professor", eraIds: ["contemporary_age"], minAge: 16, dailySalary: 60, schedule: "diario", recruitmentMethod: "interview" },
  { id: "office_worker", title: "Escriturário", eraIds: ["contemporary_age"], minAge: 16, dailySalary: 50, schedule: "diario", recruitmentMethod: "interview" }
];

export class JobRepository {
  static getJobsForEra(eraId) {
    return SEED_JOBS.filter(j => j.eraIds.length === 0 || j.eraIds.includes(eraId));
  }

  static getJobById(jobId) {
    return SEED_JOBS.find(j => j.id === jobId);
  }
}
