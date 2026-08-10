/**
 * EraDefinitions.js
 * Definitions for the 6 historical eras in GROWUP.
 */

export const ERA_DEFINITIONS = {
  stone_age: {
    id: "stone_age",
    name: "Idade da Pedra",
    dateRange: { startYear: -10000, endYear: -3000 },
    availableCountries: ["tribal_lands"],
    educationModel: "tribal_teaching",
    activityModel: "survival_activities",
    availableCareers: ["mammoth_hunter", "gatherer", "flint_craftsman", "shaman", "shelter_builder"],
    newsFormat: "cave_rumors",
    eventFilters: ["stone_age"],
    visualTheme: {
      bgColor: "#1c1511",
      accentColor: "#d27d2d",
      cardBorder: "#5c3d24"
    }
  },
  ancient_age: {
    id: "ancient_age",
    name: "Idade Antiga",
    dateRange: { startYear: -3000, endYear: 476 },
    availableCountries: ["rome", "greece", "egypt"],
    educationModel: "tutor_academy",
    activityModel: "civic_activities",
    availableCareers: ["gladiator", "scribe", "legionnaire", "pharaoh_guard", "philosopher"],
    newsFormat: "forum_crier",
    eventFilters: ["ancient_age"],
    visualTheme: {
      bgColor: "#1a1610",
      accentColor: "#e6a100",
      cardBorder: "#6e521c"
    }
  },
  middle_ages: {
    id: "middle_ages",
    name: "Idade Média",
    dateRange: { startYear: 476, endYear: 1453 },
    availableCountries: ["france_kingdom", "holy_roman_empire", "wessex"],
    educationModel: "monastery_guild",
    activityModel: "feudal_activities",
    availableCareers: ["feudal_knight", "blacksmith", "alchemist", "bard", "plague_doctor"],
    newsFormat: "town_crier",
    eventFilters: ["middle_ages"],
    visualTheme: {
      bgColor: "#131720",
      accentColor: "#ecc94b",
      cardBorder: "#4a5568"
    }
  },
  exploration_age: {
    id: "exploration_age",
    name: "Grandes Navegações",
    dateRange: { startYear: 1450, endYear: 1650 },
    availableCountries: ["portugal", "spain", "england"],
    educationModel: "naval_apprenticeship",
    activityModel: "maritime_activities",
    availableCareers: ["naval_cartographer", "caravel_pilot", "ship_officer", "merchant_navigator", "cabin_boy"],
    newsFormat: "port_reports",
    eventFilters: ["exploration_age"],
    visualTheme: {
      bgColor: "#0f2027",
      accentColor: "#f39c12",
      cardBorder: "#2c3e50"
    }
  },
  modern_age: {
    id: "modern_age",
    name: "Revolução Industrial",
    dateRange: { startYear: 1760, endYear: 1945 },
    availableCountries: ["uk", "usa", "germany", "brazil", "france"],
    educationModel: "industrial_school",
    activityModel: "urban_activities",
    availableCareers: ["factory_worker", "train_driver", "press_journalist", "shipbuilder", "steam_inventor"],
    newsFormat: "printed_press",
    eventFilters: ["modern_age"],
    visualTheme: {
      bgColor: "#15181e",
      accentColor: "#dd6b20",
      cardBorder: "#718096"
    }
  },
  contemporary_age: {
    id: "contemporary_age",
    name: "Era Contemporânea",
    dateRange: { startYear: 1950, endYear: 2026 },
    availableCountries: ["brazil", "usa", "japan", "uk", "france"],
    educationModel: "modern_school_university",
    activityModel: "digital_activities",
    availableCareers: ["ai_developer", "delivery_courier", "store_clerk", "teacher", "office_worker"],
    newsFormat: "digital_news",
    eventFilters: ["contemporary_age"],
    visualTheme: {
      bgColor: "#0d1b2a",
      accentColor: "#38b2ac",
      cardBorder: "#1e293b"
    }
  }
};

export class EraManager {
  static getEra(eraId) {
    return ERA_DEFINITIONS[eraId] || ERA_DEFINITIONS.contemporary_age;
  }

  static getAllEras() {
    return Object.values(ERA_DEFINITIONS);
  }
}
