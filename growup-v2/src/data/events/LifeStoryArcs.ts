import type { EventDefinition } from "../../domain/events/EventDefinition";

const common = {
  modeIds: ["normal", "random"],
  countryIds: [],
  tone: "serious" as const,
  weight: 92,
  repeatable: false,
};

/** Authored multi-stage stories whose sequels require earlier choices. */
export const LIFE_STORY_ARCS: EventDefinition[] = [
  {
    ...common,
    id: "arc_science_library",
    eraIds: ["contemporary_age"],
    minimumAge: 8,
    maximumAge: 11,
    category: "escola",
    importance: "media",
    frequency: "incomum",
    titleKey: "O caderno esquecido atrás da estante",
    descriptionKey:
      "Na biblioteca, você encontra um caderno cheio de desenhos de máquinas. Ana, uma aluna nova, volta procurando por ele e teme que a turma ria de suas ideias.",
    requirements: { studying: true },
    choices: [
      {
        id: "return",
        textKey: "Devolver o caderno e perguntar sobre uma das máquinas",
        consequences: { intelligence: 2, friendship: 3 },
        flagsAdd: ["ana_science_friend"],
        futureEvent: {
          eventId: "arc_science_fair",
          chance: 100,
          delayMonthsMin: 36,
          delayMonthsMax: 48,
        },
        worldEffects: {
          createNpc: {
            id: "ana_science_friend",
            name: "Ana",
            surname: "Costa",
            gender: "female",
            relation: "friend",
            affinity: 38,
            traits: ["responsavel", "inteligente"],
          },
          contact: {
            npcId: "ana_science_friend",
            areas: ["school", "science"],
            strengthDelta: 30,
          },
          memory: {
            description:
              "Você devolveu o caderno de projetos de Ana sem expô-la à turma.",
            emotion: "alegria",
            permanent: true,
            tags: ["ana", "science_friendship", "school_kindness"],
            strength: 85,
            peopleIds: ["ana_science_friend"],
          },
        },
      },
      {
        id: "teacher",
        textKey: "Entregar o caderno à professora sem abri-lo",
        consequences: { morality: 3, discipline: 2 },
      },
      {
        id: "copy",
        textKey: "Copiar uma ideia antes de devolver",
        consequences: { intelligence: 2, morality: -4 },
        flagsAdd: ["copied_ana_design"],
      },
      {
        id: "leave",
        textKey: "Deixar onde estava para não se envolver",
        consequences: { stress: -1 },
      },
    ],
  },
  {
    ...common,
    id: "arc_science_fair",
    eraIds: ["contemporary_age"],
    minimumAge: 12,
    maximumAge: 16,
    category: "escola",
    importance: "alta",
    frequency: "raro",
    titleKey: "A máquina de Ana parou na véspera da feira",
    descriptionKey:
      "Anos depois, Ana aparece com o protótipo do mesmo caderno. Um motor queimou, a apresentação é amanhã e ela precisa decidir entre simplificar o projeto ou arriscar uma noite de reparos.",
    requirements: {
      npcIds: ["ana_science_friend"],
      requiredFlags: ["ana_science_friend"],
      requiredMemoryTags: ["science_friendship"],
      minNpcAffinity: { npcId: "ana_science_friend", value: 25 },
    },
    choices: [
      {
        id: "repair",
        textKey: "Passar a noite reparando o motor com ela",
        consequences: {
          energy: -8,
          stress: 5,
          skills: { science: 6, crafting: 4 },
        },
        flagsAdd: ["won_science_fair"],
        futureEvent: {
          eventId: "arc_science_scholarship",
          chance: 75,
          delayMonthsMin: 24,
          delayMonthsMax: 48,
        },
        worldEffects: {
          npcAffinity: { npcId: "ana_science_friend", delta: 16 },
          contact: {
            npcId: "ana_science_friend",
            areas: ["science", "technology"],
            strengthDelta: 18,
          },
          memory: {
            description:
              "Você e Ana consertaram o protótipo durante a noite para a feira de ciências.",
            emotion: "orgulho",
            permanent: true,
            tags: ["ana", "science_fair", "shared_project"],
            strength: 90,
            peopleIds: ["ana_science_friend"],
          },
        },
      },
      {
        id: "simplify",
        textKey: "Construir uma demonstração simples e confiável",
        consequences: { discipline: 5, skills: { science: 3 }, stress: 1 },
        flagsAdd: ["finished_science_fair"],
      },
      {
        id: "present",
        textKey: "Preparar a explicação enquanto Ana cuida do motor",
        consequences: { confidence: 4, skills: { communication: 4 } },
        worldEffects: {
          npcAffinity: { npcId: "ana_science_friend", delta: 8 },
        },
      },
      {
        id: "decline",
        textKey: "Recusar porque sua própria prova é mais urgente",
        consequences: { intelligence: 2, friendship: -5 },
        worldEffects: {
          npcAffinity: { npcId: "ana_science_friend", delta: -12 },
        },
      },
    ],
  },
  {
    ...common,
    id: "arc_science_scholarship",
    eraIds: ["contemporary_age"],
    minimumAge: 16,
    maximumAge: 21,
    category: "universidade",
    importance: "critica",
    frequency: "muito_raro",
    titleKey: "A feira ainda estava no arquivo da universidade",
    descriptionKey:
      "Uma universidade encontra o projeto premiado e oferece uma entrevista para bolsa. A oportunidade pode mudar seus estudos, mas exige reorganizar a rotina e manter desempenho alto.",
    requirements: {
      requiredFlags: ["won_science_fair"],
      requiredMemoryTags: ["science_fair"],
      npcIds: ["ana_science_friend"],
    },
    choices: [
      {
        id: "accept",
        textKey: "Aceitar a entrevista e montar um plano de estudos",
        consequences: { intelligence: 4, stress: 5, schoolPerformance: 8 },
        flagsAdd: ["science_scholarship"],
        worldEffects: {
          dream: {
            id: "science_path",
            title: "Construir uma trajetória científica",
            status: "active",
          },
          reputations: { academic: 8 },
          memory: {
            description:
              "Um gesto na biblioteca abriu uma oportunidade acadêmica anos depois.",
            emotion: "orgulho",
            permanent: true,
          },
        },
      },
      {
        id: "ana",
        textKey: "Indicar Ana como coautora antes de responder",
        consequences: { morality: 6, reputation: 4 },
        worldEffects: {
          npcAffinity: { npcId: "ana_science_friend", delta: 15 },
        },
      },
      {
        id: "negotiate",
        textKey: "Pedir apoio para transporte e materiais antes de aceitar",
        consequences: { confidence: 4, money: 300, stress: 2 },
      },
      {
        id: "decline",
        textKey: "Recusar e escolher uma formação diferente",
        consequences: { happiness: 2, confidence: 2 },
      },
    ],
  },
  {
    ...common,
    id: "arc_broken_compass",
    eraIds: ["exploration_age"],
    minimumAge: 10,
    maximumAge: 15,
    category: "aprendizado",
    importance: "media",
    frequency: "incomum",
    titleKey: "A bússola quebrada do velho navegador",
    descriptionKey:
      "Um navegador aposentado deixa cair uma bússola rachada perto do porto. Ele diz que não serve mais, mas observa quando você tenta alinhar a agulha.",
    requirements: {},
    choices: [
      {
        id: "repair",
        textKey: "Pedir que ele ensine como desmontar e reparar a bússola",
        consequences: { skills: { navigation: 5, crafting: 3 }, energy: -3 },
        flagsAdd: ["learned_from_old_navigator"],
        futureEvent: {
          eventId: "arc_map_commission",
          chance: 100,
          delayMonthsMin: 48,
          delayMonthsMax: 72,
        },
        worldEffects: {
          createNpc: {
            id: "old_navigator_mentor",
            name: "Tomás",
            surname: "Marinho",
            gender: "male",
            relation: "friend",
            affinity: 42,
            traits: ["responsavel", "reservado"],
          },
          contact: {
            npcId: "old_navigator_mentor",
            areas: ["navigation", "trade"],
            strengthDelta: 32,
          },
        },
      },
      {
        id: "return",
        textKey: "Devolver a bússola e recusar recompensa",
        consequences: { morality: 4, reputation: 2 },
      },
      {
        id: "sell",
        textKey: "Levar a peça ao mercado de objetos náuticos",
        consequences: { money: 8, morality: -4 },
      },
    ],
  },
  {
    ...common,
    id: "arc_map_commission",
    eraIds: ["exploration_age"],
    minimumAge: 15,
    maximumAge: 22,
    category: "carreira",
    importance: "alta",
    frequency: "raro",
    titleKey: "Tomás recebeu uma encomenda que não consegue terminar",
    descriptionKey:
      "O velho navegador precisa revisar um mapa costeiro antes da partida de uma caravela. A visão já não ajuda, e ele oferece dividir o pagamento se você assumir parte do trabalho.",
    requirements: {
      requiredFlags: ["learned_from_old_navigator"],
      npcIds: ["old_navigator_mentor"],
      minNpcAffinity: { npcId: "old_navigator_mentor", value: 30 },
    },
    choices: [
      {
        id: "work",
        textKey: "Revisar marés, relatos e medidas ao lado de Tomás",
        consequences: {
          money: 35,
          skills: { navigation: 7, literacy: 3 },
          professionalExperience: 8,
        },
        flagsAdd: ["completed_coastal_map"],
        futureEvent: {
          eventId: "arc_map_consequence",
          chance: 85,
          delayMonthsMin: 18,
          delayMonthsMax: 36,
        },
        worldEffects: {
          npcAffinity: { npcId: "old_navigator_mentor", delta: 12 },
          reputations: { professional: 5 },
        },
      },
      {
        id: "copy",
        textKey: "Copiar um mapa conhecido para terminar mais rápido",
        consequences: { money: 35, morality: -6, stress: 4 },
        flagsAdd: ["copied_coastal_map"],
        futureEvent: {
          eventId: "arc_map_consequence",
          chance: 100,
          delayMonthsMin: 18,
          delayMonthsMax: 30,
        },
      },
      {
        id: "decline",
        textKey: "Admitir que ainda não possui experiência para assinar",
        consequences: { morality: 3, confidence: -1 },
        worldEffects: {
          npcAffinity: { npcId: "old_navigator_mentor", delta: 3 },
        },
      },
    ],
  },
  {
    ...common,
    id: "arc_map_consequence",
    eraIds: ["exploration_age"],
    minimumAge: 17,
    maximumAge: 30,
    category: "viagem",
    importance: "critica",
    frequency: "muito_raro",
    titleKey: "A caravela voltou com o seu mapa marcado",
    descriptionKey:
      "Meses depois, marinheiros retornam com o mapa cheio de anotações. Uma enseada desenhada por você evitou uma tempestade — ou quase levou o navio às pedras.",
    requirements: { requiredEventIds: ["arc_map_commission"] },
    choices: [
      {
        id: "review",
        textKey: "Reunir a tripulação e corrigir cada ponto",
        consequences: { skills: { navigation: 6 }, confidence: 4, stress: 3 },
        worldEffects: {
          memory: {
            description:
              "Um mapa feito na juventude voltou do mar coberto pelas consequências das suas escolhas.",
            emotion: "orgulho",
            permanent: true,
          },
        },
      },
      {
        id: "credit",
        textKey: "Dividir o crédito com Tomás e os marinheiros",
        consequences: { reputation: 6, morality: 5 },
        worldEffects: {
          npcAffinity: { npcId: "old_navigator_mentor", delta: 10 },
        },
      },
      {
        id: "hide",
        textKey: "Esconder as anotações que revelam seus erros",
        consequences: { morality: -7, stress: 8, reputation: -3 },
      },
    ],
  },
];
