import type { EventDefinition, EventChoice } from '../../domain/events/EventDefinition'

interface WartimeStory {
  id: string
  country: string
  year: number
  title: string
  description: string
  choices: EventChoice[]
}

const choice = (id: string, textKey: string, consequences: EventChoice['consequences'], flag: string): EventChoice => ({
  id, textKey, consequences, flagsAdd: [flag],
  worldEffects: { memory: { description: textKey, emotion: consequences.morality && consequences.morality < 0 ? 'arrependimento' : consequences.stress && consequences.stress > 5 ? 'medo' : 'neutra', permanent: true } },
})

const STORIES: WartimeStory[] = [
  { id:'ww2_germany_conscription', country:'germany', year:1939, title:'A convocação chegou junto com a censura', description:'Uma carta exige sua apresentação ao serviço militar. Um conhecido oferece documentos falsos, enquanto uma vizinha pede ajuda para esconder livros e notícias proibidas pelo regime nazista.', choices:[
    choice('report','Apresentar-se, tentando proteger sua família de represálias',{career:5,stress:8,morality:-2},'ww2_de_reported'),
    choice('resist','Ajudar a rede clandestina e aceitar o risco de prisão',{morality:8,reputation:3,stress:10},'ww2_de_resistance'),
    choice('papers','Usar os documentos para fugir antes do fechamento das fronteiras',{money:-180,stress:7,confidence:4},'ww2_de_fled'),
  ]},
  { id:'ww2_italy_regime_pressure', country:'italy', year:1940, title:'A praça foi preparada para um discurso fascista', description:'Funcionários locais pressionam jovens a participar de uma manifestação de apoio a Mussolini. Um professor contrário ao regime pede que você leve informações a outras famílias.', choices:[
    choice('attend','Comparecer sem assumir função política, protegendo o emprego da família',{stress:4,morality:-1},'ww2_it_complied'),
    choice('oppose','Ajudar o professor a distribuir informações antifascistas',{morality:7,reputation:2,stress:9},'ww2_it_opposed'),
    choice('leave','Partir para outra região antes de ser identificado',{money:-120,stress:5},'ww2_it_displaced'),
  ]},
  { id:'ww2_brazil_feb', country:'brazil', year:1944, title:'A FEB procura voluntários para seguir à Itália', description:'Depois dos ataques a navios brasileiros e da entrada do país na guerra, surge a possibilidade de integrar a Força Expedicionária Brasileira. Sua família teme a distância e o combate.', choices:[
    choice('enlist','Alistar-se na FEB e preparar-se para a campanha na Itália',{career:8,discipline:5,stress:8},'ww2_br_feb'),
    choice('industry','Trabalhar na produção e logística do esforço de guerra',{career:4,money:90,energy:-4},'ww2_br_homefront'),
    choice('family','Permanecer cuidando da família durante o racionamento',{familyRelationship:7,morality:3,career:-2},'ww2_br_family'),
  ]},
  { id:'ww2_uk_blitz', country:'uk', year:1940, title:'As sirenes anunciam outra noite do Blitz', description:'Bombardeiros se aproximam da cidade. Um abrigo está lotado, uma família idosa ainda não desceu e voluntários precisam combater incêndios após o ataque.', choices:[
    choice('shelter','Ajudar a família idosa a chegar ao abrigo',{morality:6,stress:7,energy:-5},'ww2_uk_rescue'),
    choice('firewatch','Juntar-se aos voluntários de vigilância e incêndio',{career:4,reputation:5,health:-3},'ww2_uk_firewatch'),
    choice('hide','Proteger-se em casa longe das ruas',{health:2,stress:4,reputation:-2},'ww2_uk_home'),
  ]},
  { id:'ww2_usa_after_pearl_harbor', country:'usa', year:1941, title:'O rádio anuncia o ataque a Pearl Harbor', description:'O ataque muda o debate no país. O recrutamento cresce, fábricas ampliam turnos e uma família de origem japonesa da vizinhança teme perseguição.', choices:[
    choice('enlist','Alistar-se nas forças armadas',{career:7,discipline:5,stress:7},'ww2_us_enlisted'),
    choice('factory','Entrar numa fábrica mobilizada para a guerra',{career:4,money:110,energy:-5},'ww2_us_factory'),
    choice('defend','Defender publicamente os vizinhos contra a perseguição',{morality:8,reputation:3,stress:5},'ww2_us_civil_rights'),
  ]},
  { id:'ww2_china_displacement', country:'china', year:1939, title:'A estrada está cheia de famílias deslocadas', description:'O avanço da guerra contra o Japão força civis a abandonar casas e plantações. Há espaço limitado numa carroça, feridos esperando ajuda e rumores de uma rota mais segura.', choices:[
    choice('family','Reservar o lugar para crianças e idosos da família',{familyRelationship:8,stress:6,money:-60},'ww2_cn_family_escape'),
    choice('medic','Ficar para ajudar os feridos num posto improvisado',{morality:7,skills:{healing:3},health:-4},'ww2_cn_aid'),
    choice('route','Guiar outras famílias pela rota alternativa',{reputation:5,confidence:5,stress:8},'ww2_cn_guide'),
  ]},
  { id:'ww2_ussr_invasion', country:'ussr', year:1941, title:'A invasão alcança a região e todos recebem uma tarefa', description:'Com a ofensiva alemã, autoridades organizam evacuação de fábricas, defesa local e retirada de crianças. Recusar ordens também traz riscos sob o regime soviético.', choices:[
    choice('evacuate','Acompanhar a retirada das crianças para o interior',{familyRelationship:6,morality:5,career:-2},'ww2_ussr_evacuation'),
    choice('defend','Entrar na defesa local da cidade',{career:7,health:-5,stress:9},'ww2_ussr_defense'),
    choice('factory','Ajudar a desmontar e evacuar equipamentos industriais',{career:5,energy:-6,discipline:4},'ww2_ussr_factory'),
  ]},
  { id:'ww2_japan_rationing', country:'japan', year:1943, title:'O racionamento deixa a vizinhança sem o necessário', description:'A guerra prolongada reduz alimentos e combustível. Um funcionário exige prioridade para famílias ligadas ao esforço militar, enquanto vizinhos organizam uma rede de partilha.', choices:[
    choice('share','Dividir alimentos pela rede comunitária',{morality:6,familyRelationship:4,money:-50},'ww2_jp_shared'),
    choice('official','Aceitar o sistema de prioridade para proteger sua casa',{familyRelationship:3,morality:-3,reputation:-2},'ww2_jp_priority'),
    choice('trade','Trocar objetos pessoais por comida no mercado clandestino',{money:-100,stress:4},'ww2_jp_black_market'),
  ]},
  { id:'ww2_france_occupation', country:'france', year:1940, title:'A ocupação divide a rua entre medo e resistência', description:'Soldados alemães controlam documentos e circulação. Uma rede da Resistência pede que você transporte uma mensagem; colaborar pode trazer vantagens imediatas e consequências duradouras.', choices:[
    choice('resist','Levar a mensagem escondida e entrar em contato com a Resistência',{morality:8,stress:10,reputation:3},'ww2_fr_resistance'),
    choice('comply','Cumprir as ordens apenas para manter a família segura',{familyRelationship:4,stress:5},'ww2_fr_complied'),
    choice('collaborate','Fornecer informações em troca de proteção e recursos',{money:100,morality:-10,reputation:-8},'ww2_fr_collaborated'),
  ]},
]

export const WORLD_WAR_TWO_COUNTRY_EVENTS: EventDefinition[] = STORIES.map(story => ({
  id: story.id,
  titleKey: story.title,
  descriptionKey: story.description,
  category: 'guerra', importance: 'critica', frequency: 'muito_raro',
  modeIds: ['ww2'], eraIds: [], countryIds: [story.country], minimumAge: 18, maximumAge: 90,
  tone: 'historical', weight: 12, repeatable: false,
  requirements: { minYear: story.year, maxYear: story.year },
  choices: story.choices,
}))
