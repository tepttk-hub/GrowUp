/**
 * EducationSystem.js
 * Era-aware education paths (Modern school vs Historical apprenticeships/guilds).
 */

export const EDUCATION_MODELS = {
  stone_age: {
    name: "Ensino Tribais & Sobrevivência",
    minAge: 5,
    paths: ["Instrução do Ancião", "Prática de Caça"]
  },
  ancient_age: {
    name: "Tutoria & Academia Clássica",
    minAge: 6,
    paths: ["Estudos de Oratória", "Escola de Escribas"]
  },
  middle_ages: {
    name: "Aprendizado em Guildas & Monastérios",
    minAge: 7,
    paths: ["Instrução Monástica", "Aprendiz de Ofício"]
  },
  exploration_age: {
    name: "Instrução Náutica & Cartografia",
    minAge: 10,
    paths: ["Escola de Navegação", "Aprendiz de Bordo"]
  },
  modern_age: {
    name: "Escola Primária & Técnica Industrial",
    minAge: 6,
    paths: ["Escola Primária", "Instituto Técnico"]
  },
  contemporary_age: {
    name: "Educação Básica & Universidade",
    minAge: 6,
    paths: ["Escola Fundamental", "Ensino Médio", "Universidade"]
  }
};

export class EducationSystem {
  static getModelForEra(eraId) {
    return EDUCATION_MODELS[eraId] || EDUCATION_MODELS.contemporary_age;
  }

  static isEligibleForEducation(gameState) {
    const age = gameState.exactAge.years;
    const model = this.getModelForEra(gameState.eraId);
    return age >= model.minAge;
  }
}
