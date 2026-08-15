import type { EventDefinition } from '../../domain/events/EventDefinition'

const butterfly = (event: Omit<EventDefinition, 'modeIds' | 'countryIds' | 'requirements' | 'repeatable' | 'weight' | 'importance' | 'frequency'>): EventDefinition => ({
  ...event, modeIds: [], countryIds: [], requirements: {}, repeatable: false, weight: 18, importance: 'alta', frequency: 'incomum',
})

export const BUTTERFLY_EVENTS: EventDefinition[] = [
  butterfly({
    id: 'butterfly_ball_from_sky', titleKey: '⚽ A bola que veio do céu', descriptionKey: 'Uma bola passa por cima do muro e cai na sua direção. Um instante pequeno pode revelar uma habilidade para a vida inteira.',
    category: 'butterfly', eraIds: ['modern_age', 'contemporary_age'], minimumAge: 5, maximumAge: 9, tone: 'humorous',
    choices: [
      { id: 'control', textKey: 'Dominar a bola com o pé', consequences: { confidence: 2, talents: { football: 14, coordination: 6 }, skills: { athleticism: 2 } }, flagsAdd: ['childhood_ball_control'] },
      { id: 'catch', textKey: 'Agarrar com as duas mãos', consequences: { confidence: 1, talents: { reflexes: 12, goalkeeping: 10 }, skills: { athleticism: 1 } }, flagsAdd: ['childhood_ball_catch'] },
      { id: 'dodge', textKey: 'Desviar no último instante', consequences: { energy: -1, talents: { reflexes: 8, agility: 8 } }, flagsAdd: ['childhood_fast_dodge'] },
      { id: 'observe', textKey: 'Deixar cair e observar o movimento', consequences: { intelligence: 2, talents: { analysis: 8, physics: 5 } }, flagsAdd: ['childhood_observer'] },
    ],
  }),
  butterfly({
    id: 'butterfly_broken_toy', titleKey: '🧸 O brinquedo quebrado', descriptionKey: 'Seu brinquedo favorito quebra. Ninguém está olhando e você decide o que fazer.',
    category: 'butterfly', eraIds: [], minimumAge: 6, maximumAge: 10, tone: 'serious',
    choices: [
      { id: 'repair', textKey: 'Abrir e tentar consertar', consequences: { discipline: 2, talents: { engineering: 12, persistence: 6 }, skills: { science: 2 } }, flagsAdd: ['childhood_repair_attempt'] },
      { id: 'redesign', textKey: 'Transformar em outra brincadeira', consequences: { happiness: 2, talents: { creativity: 12, improvisation: 7 } }, flagsAdd: ['childhood_redesign'] },
      { id: 'ask_help', textKey: 'Pedir ajuda a um adulto', consequences: { familyRelationship: 3, talents: { collaboration: 8 } }, flagsAdd: ['childhood_asked_help'] },
      { id: 'discard', textKey: 'Aceitar a perda e seguir em frente', consequences: { happiness: -1, talents: { resilience: 7 } }, flagsAdd: ['childhood_accepted_loss'] },
    ],
  }),
  butterfly({
    id: 'butterfly_first_computer', titleKey: '💻 A tela cheia de possibilidades', descriptionKey: 'Você consegue alguns minutos diante de um computador e encontra algo que nunca tinha visto.',
    category: 'butterfly', eraIds: ['contemporary_age'], minimumAge: 9, maximumAge: 13, tone: 'serious',
    choices: [
      { id: 'code', textKey: 'Tentar entender como um programa funciona', consequences: { intelligence: 2, talents: { programming: 14, logic: 8 }, skills: { programming: 4 } }, flagsAdd: ['first_code_curiosity'] },
      { id: 'draw', textKey: 'Abrir um programa de desenho', consequences: { happiness: 2, talents: { design: 12, creativity: 7 }, skills: { creativity: 3 } }, flagsAdd: ['first_digital_art'] },
      { id: 'game', textKey: 'Jogar e analisar as regras', consequences: { happiness: 3, talents: { strategy: 9, reflexes: 4 } }, flagsAdd: ['first_game_analysis'] },
      { id: 'close', textKey: 'Desligar com medo de quebrar', consequences: { confidence: -1, morality: 1, talents: { caution: 5 } }, flagsAdd: ['technology_cautious'] },
    ],
  }),
  butterfly({
    id: 'butterfly_school_stage', titleKey: '🎭 Um lugar no palco', descriptionKey: 'Faltou alguém na apresentação da escola. Pedem que você entre no palco sem ensaio.',
    category: 'butterfly', eraIds: ['modern_age', 'contemporary_age'], minimumAge: 8, maximumAge: 12, tone: 'humorous',
    choices: [
      { id: 'perform', textKey: 'Subir e improvisar', consequences: { confidence: 4, stress: 3, talents: { acting: 13, improvisation: 8 } }, flagsAdd: ['childhood_stage'] },
      { id: 'organize', textKey: 'Ajudar nos bastidores', consequences: { discipline: 2, talents: { organization: 10, leadership: 5 } }, flagsAdd: ['childhood_backstage'] },
      { id: 'write', textKey: 'Sugerir uma fala melhor', consequences: { intelligence: 1, talents: { writing: 11, creativity: 6 }, skills: { writing: 2 } }, flagsAdd: ['childhood_script'] },
      { id: 'refuse', textKey: 'Recusar e torcer pelos colegas', consequences: { stress: -2, talents: { empathy: 5 } }, flagsAdd: ['childhood_supporter'] },
    ],
  }),
  butterfly({
    id: 'butterfly_injured_animal', titleKey: '🐦 O animal ferido', descriptionKey: 'Você encontra um pequeno animal machucado e precisa decidir rapidamente.',
    category: 'butterfly', eraIds: [], minimumAge: 9, maximumAge: 14, tone: 'serious',
    choices: [
      { id: 'care', textKey: 'Cuidar com calma e procurar ajuda', consequences: { morality: 4, talents: { caregiving: 12, biology: 7 }, skills: { science: 2 } }, flagsAdd: ['childhood_animal_rescue'] },
      { id: 'research', textKey: 'Pesquisar primeiro o que fazer', consequences: { intelligence: 2, talents: { research: 11, biology: 5 } }, flagsAdd: ['childhood_researched_rescue'] },
      { id: 'call', textKey: 'Chamar alguém mais experiente', consequences: { morality: 2, talents: { judgment: 8, collaboration: 5 } }, flagsAdd: ['childhood_called_expert'] },
      { id: 'leave', textKey: 'Não interferir', consequences: { happiness: -2, talents: { caution: 4 } }, flagsAdd: ['childhood_non_interference'] },
    ],
  }),
  butterfly({
    id: 'butterfly_lost_wallet', titleKey: '👛 A carteira na calçada', descriptionKey: 'Uma carteira com dinheiro e documentos está no caminho. Ninguém parece ter visto.',
    category: 'butterfly', eraIds: ['modern_age', 'contemporary_age'], minimumAge: 10, maximumAge: 15, tone: 'serious',
    choices: [
      { id: 'return', textKey: 'Procurar o dono e devolver', consequences: { morality: 6, reputation: 2, talents: { integrity: 10, social: 4 } }, flagsAdd: ['returned_lost_wallet'] },
      { id: 'authority', textKey: 'Entregar a uma autoridade', consequences: { morality: 4, talents: { civic_sense: 8, judgment: 4 } }, flagsAdd: ['reported_lost_wallet'] },
      { id: 'money', textKey: 'Pegar o dinheiro e deixar a carteira', consequences: { money: 40, morality: -8, talents: { opportunism: 7 } }, flagsAdd: ['took_lost_money'] },
      { id: 'ignore', textKey: 'Passar direto', consequences: { morality: -1, talents: { caution: 3 } }, flagsAdd: ['ignored_lost_wallet'] },
    ],
  }),
]
