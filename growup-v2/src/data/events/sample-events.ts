import type { EventDefinition } from '../../domain/events/EventDefinition'

export const SAMPLE_EVENTS: EventDefinition[] = [
  {
    id: 'evt_childhood_friend',
    titleKey: 'event.childhood_friend.title',
    descriptionKey: 'event.childhood_friend.description',
    category: 'familia', importance: 'media', frequency: 'comum',
    modeIds: [], // all modes
    eraIds: [],  // all eras
    countryIds: [], // all countries
    minimumAge: 5,
    maximumAge: 14,
    tone: 'humorous',
    weight: 10,
    repeatable: false,
    requirements: {},
    choices: [
      {
        id: 'accept',
        textKey: 'event.childhood_friend.choice.accept',
        consequences: { happiness: 10, intelligence: 2 },
      },
      {
        id: 'decline',
        textKey: 'event.childhood_friend.choice.decline',
        consequences: { happiness: -5 },
      },
    ],
  },
  {
    id: 'evt_school_challenge',
    titleKey: 'event.school_challenge.title',
    descriptionKey: 'event.school_challenge.description',
    category: 'escola', importance: 'media', frequency: 'comum',
    modeIds: [],
    eraIds: [],
    countryIds: [],
    minimumAge: 6,
    maximumAge: 18,
    tone: 'serious',
    weight: 8,
    repeatable: false,
    requirements: {},
    choices: [
      {
        id: 'study_hard',
        textKey: 'event.school_challenge.choice.study_hard',
        consequences: { intelligence: 15, happiness: -5 },
      },
      {
        id: 'give_up',
        textKey: 'event.school_challenge.choice.give_up',
        consequences: { happiness: 5, intelligence: -10 },
      },
    ],
  },
  {
    id: 'evt_career_opportunity',
    titleKey: 'event.career_opportunity.title',
    descriptionKey: 'event.career_opportunity.description',
    category: 'carreira', importance: 'alta', frequency: 'incomum',
    modeIds: [],
    eraIds: ['contemporary_age', 'modern_age'],
    countryIds: [],
    minimumAge: 18,
    maximumAge: 65,
    tone: 'serious',
    weight: 12,
    repeatable: false,
    requirements: {},
    choices: [
      {
        id: 'accept',
        textKey: 'event.career_opportunity.choice.accept',
        consequences: { happiness: 20, fame: 5, money: 5000 },
      },
      {
        id: 'decline',
        textKey: 'event.career_opportunity.choice.decline',
        consequences: { happiness: -5 },
      },
    ],
  },
  {
    id: 'evt_ww2_battle',
    titleKey: 'event.ww2_battle.title',
    descriptionKey: 'event.ww2_battle.description',
    category: 'sociedade', importance: 'critica', frequency: 'incomum',
    modeIds: ['ww2'],
    eraIds: [],
    countryIds: [],
    minimumAge: 16,
    maximumAge: 60,
    tone: 'historical',
    weight: 15,
    repeatable: false,
    requirements: {},
    choices: [
      {
        id: 'fight',
        textKey: 'event.ww2_battle.choice.fight',
        consequences: { health: -20, fame: 10 },
      },
      {
        id: 'retreat',
        textKey: 'event.ww2_battle.choice.retreat',
        consequences: { health: -5, happiness: -15 },
      },
    ],
  },
]
