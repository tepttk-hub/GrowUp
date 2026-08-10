/**
 * EventRepository.js
 * Catalog repository for seed and historical events.
 */

import { EventDefinition } from "./EventDefinition.js";

export const SEED_EVENTS = [
  // --- Stone Age ---
  {
    id: "stone_age_failed_hunt",
    title: "A Caçada Fracassada",
    description: "O grupo de caça retornou de mãos vazias após seguir o rastro de um bisão.",
    eraIds: ["stone_age"],
    modeIds: [],
    minimumAge: 13,
    maximumAge: 60,
    tone: "serious",
    weight: 15,
    repeatable: false,
    deathRisk: "medium",
    requirements: {},
    choices: [
      {
        id: "share_rations",
        text: "Compartilhar suas reservas pessoais",
        consequences: { happiness: 10, energy: -15 }
      },
      {
        id: "blame_hunter",
        text: "Culpador o líder do grupo",
        consequences: { happiness: -5, karma: -10 }
      }
    ]
  },
  {
    id: "stone_age_humorous_cave_art",
    title: "Pintura Rupestre Inusitada",
    description: "Você desenhou um animal na caverna, mas o tribo achou que parecia um monstro engraçado.",
    eraIds: ["stone_age"],
    modeIds: [],
    minimumAge: 6,
    maximumAge: 80,
    tone: "humorous",
    weight: 10,
    repeatable: true,
    deathRisk: "none",
    requirements: {},
    choices: [
      {
        id: "laugh_along",
        text: "Rir com todos",
        consequences: { happiness: 15 }
      }
    ]
  },

  // --- Middle Ages ---
  {
    id: "middle_ages_plague_rumor",
    title: "Rumores no Feudo",
    description: "Viajantes contam sobre uma febre misteriosa nos povoados vizinhos.",
    eraIds: ["middle_ages"],
    modeIds: [],
    minimumAge: 10,
    maximumAge: 70,
    tone: "serious",
    weight: 12,
    repeatable: false,
    deathRisk: "high",
    requirements: {},
    choices: [
      {
        id: "quarantine",
        text: "Isolar a casa",
        consequences: { health: 10, happiness: -10 }
      },
      {
        id: "pray",
        text: "Ir à capela local",
        consequences: { karma: 10 }
      }
    ]
  },
  {
    id: "middle_ages_humorous_bard",
    title: "O Bardo desafinado",
    description: "Um bardo cantou uma ode em sua homenagem, mas errou todas as notas.",
    eraIds: ["middle_ages"],
    modeIds: [],
    minimumAge: 8,
    maximumAge: 90,
    tone: "humorous",
    weight: 10,
    repeatable: true,
    choices: [
      {
        id: "tip_bard",
        text: "Dar uma moeda pela coragem",
        consequences: { money: -5, karma: 5 }
      }
    ]
  },

  // --- Age of Exploration ---
  {
    id: "exploration_storm_at_sea",
    title: "Tempestade em Alto Mar",
    description: "As águas turbulentas ameaçam a embarcação durante a noite.",
    eraIds: ["exploration_age"],
    modeIds: [],
    minimumAge: 14,
    maximumAge: 65,
    tone: "serious",
    weight: 15,
    deathRisk: "high",
    choices: [
      {
        id: "hold_ropes",
        text: "Ajudar a segurar os mastros",
        consequences: { health: -10, energy: -20, karma: 10 }
      },
      {
        id: "take_cover",
        text: "Abrigando-se no porão",
        consequences: { happiness: -5 }
      }
    ]
  },

  // --- Modern Age ---
  {
    id: "modern_factory_strike",
    title: "Greve na Fábrica",
    description: "Os operários paralisaram a produção exigindo melhores jornadas de trabalho.",
    eraIds: ["modern_age"],
    modeIds: [],
    minimumAge: 16,
    maximumAge: 65,
    tone: "serious",
    weight: 12,
    choices: [
      {
        id: "join_strike",
        text: "Juntar-se aos grevistas",
        consequences: { karma: 15, money: -10 }
      },
      {
        id: "work_anyway",
        text: "Continuar trabalhando",
        consequences: { money: 15, happiness: -10 }
      }
    ]
  },

  // --- Contemporary Age ---
  {
    id: "contemporary_first_job_interview",
    title: "Primeira Oportunidade",
    description: "Você foi chamado para uma entrevista de trabalho inicial.",
    eraIds: ["contemporary_age"],
    modeIds: [],
    minimumAge: 16,
    maximumAge: 25,
    tone: "serious",
    weight: 20,
    choices: [
      {
        id: "prepare_well",
        text: "Estudar a empresa antes de ir",
        consequences: { intelligence: 5, happiness: 10 }
      }
    ]
  },
  {
    id: "contemporary_humorous_viral_video",
    title: "Meme Inesperado",
    description: "Alguém gravou um vídeo seu tropeçando de forma engraçada e virou tendência na internet.",
    eraIds: ["contemporary_age"],
    modeIds: [],
    minimumAge: 12,
    maximumAge: 80,
    tone: "humorous",
    weight: 10,
    choices: [
      {
        id: "embrace_meme",
        text: "Rir do vídeo e compartilhar",
        consequences: { happiness: 20, karma: 5 }
      }
    ]
  },

  // --- World War II Mode Events ---
  {
    id: "ww2_draft_notice",
    title: "Convocação de Serviço",
    description: "As autoridades emitiram um aviso de convocação para o esforço de guerra em 1939.",
    eraIds: [],
    modeIds: ["ww2"],
    minimumAge: 18,
    maximumAge: 45,
    tone: "historical",
    weight: 25,
    choices: [
      {
        id: "accept_draft",
        text: "Apresentar-se ao quartel",
        consequences: { karma: 20, energy: -10 }
      },
      {
        id: "auxiliary_service",
        text: "Solicitar serviço na infraestrutura cívica",
        consequences: { health: 5, karma: 5 }
      }
    ]
  }
];

export class EventRepository {
  static events = SEED_EVENTS.map(e => new EventDefinition(e));

  static getAllEvents() {
    return this.events;
  }

  static getEventById(id) {
    return this.events.find(e => e.id === id);
  }
}
