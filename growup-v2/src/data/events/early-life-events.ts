import type { EventDefinition } from '../../domain/events/EventDefinition'

const early = (event: Omit<EventDefinition, 'modeIds' | 'countryIds' | 'requirements' | 'repeatable' | 'weight' | 'importance' | 'frequency'>): EventDefinition => ({
  ...event,
  modeIds: [], countryIds: [], requirements: {}, repeatable: false,
  weight: 30, importance: 'media', frequency: 'comum',
})

export const EARLY_LIFE_EVENTS: EventDefinition[] = [
  early({ id: 'early_first_laugh', titleKey: 'A primeira gargalhada', descriptionKey: 'Uma careta inesperada faz você gargalhar. A família inteira tenta repetir a façanha — e ninguém consegue do mesmo jeito.', category: 'infancia', minimumAge: 0, maximumAge: 1, eraIds: [], tone: 'humorous', choices: [
    { id: 'laugh', textKey: 'Gargalhar ainda mais', consequences: { happiness: 4, familyRelationship: 2 } },
    { id: 'observe', textKey: 'Observar com curiosidade', consequences: { intelligence: 1, confidence: 1 } },
  ] }),
  early({ id: 'early_first_steps', titleKey: 'Dois passos e um tombo elegante', descriptionKey: 'Você solta o apoio, dá seus primeiros passos e aterrissa sentado. Para a família, foi praticamente uma chegada à Lua.', category: 'infancia', minimumAge: 1, maximumAge: 2, eraIds: [], tone: 'humorous', choices: [
    { id: 'again', textKey: 'Tentar de novo', consequences: { health: 1, confidence: 3 } },
    { id: 'arms', textKey: 'Pedir colo', consequences: { happiness: 3, familyRelationship: 2 } },
  ] }),
  early({ id: 'early_big_puddle', titleKey: 'A poça mais interessante do mundo', descriptionKey: 'Uma pequena poça chama toda a sua atenção. Para você, ela parece um oceano esperando por uma expedição.', category: 'infancia', minimumAge: 2, maximumAge: 3, eraIds: [], tone: 'humorous', choices: [
    { id: 'splash', textKey: 'Pular na poça', consequences: { happiness: 4, energy: -2, confidence: 1 } },
    { id: 'study', textKey: 'Examinar folhas e reflexos', consequences: { intelligence: 2, happiness: 1 } },
  ] }),
  early({ id: 'early_story_circle', titleKey: 'Uma história ao redor do fogo', descriptionKey: 'Uma pessoa mais velha conta uma história cheia de animais, perigos e exageros. Você percebe que o monstro ganha dentes novos a cada repetição.', category: 'infancia', minimumAge: 3, maximumAge: 5, eraIds: [], tone: 'humorous', choices: [
    { id: 'questions', textKey: 'Fazer muitas perguntas', consequences: { intelligence: 2, confidence: 1 } },
    { id: 'retell', textKey: 'Recontar do seu jeito', consequences: { happiness: 2, fame: 1, familyRelationship: 1 } },
  ] }),
  early({ id: 'early_shared_game', titleKey: 'A regra inventada no meio da brincadeira', descriptionKey: 'Outra criança muda a regra justamente quando estava perdendo. É a primeira grande crise diplomática da sua infância.', category: 'infancia', minimumAge: 4, maximumAge: 7, eraIds: [], tone: 'humorous', choices: [
    { id: 'negotiate', textKey: 'Inventar uma regra justa', consequences: { intelligence: 1, friendship: 3, morality: 1 } },
    { id: 'leave', textKey: 'Trocar de brincadeira', consequences: { happiness: 1, confidence: 1 } },
  ] }),
  early({ id: 'early_small_responsibility', titleKey: 'Uma responsabilidade do seu tamanho', descriptionKey: 'Um adulto confia a você uma tarefa simples e fica por perto. Parece pouco, mas terminar sozinho dá um orgulho enorme.', category: 'infancia', minimumAge: 5, maximumAge: 9, eraIds: [], tone: 'serious', choices: [
    { id: 'careful', textKey: 'Fazer com cuidado', consequences: { discipline: 3, confidence: 2 } },
    { id: 'creative', textKey: 'Descobrir um jeito novo', consequences: { intelligence: 2, confidence: 1 } },
  ] }),
  early({ id: 'early_found_object', titleKey: 'O tesouro que ninguém valorizou', descriptionKey: 'Você encontra um objeto curioso no chão. Para os adultos é só uma coisa velha; para você, pode ser o começo de uma coleção ou invenção.', category: 'infancia', minimumAge: 6, maximumAge: 12, eraIds: [], tone: 'humorous', choices: [
    { id: 'collect', textKey: 'Guardar e pesquisar', consequences: { intelligence: 3, discipline: 1 } },
    { id: 'build', textKey: 'Transformar em brinquedo', consequences: { happiness: 2, confidence: 2, talents: { creativity: 3 } } },
  ] }),
]
