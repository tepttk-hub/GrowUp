import type { GameState } from '../../domain/GameState'
import type { EventDefinition } from '../../domain/events/EventDefinition'
import { JOBS_SEED } from '../../data/careers/jobs-seed'

export const EVENTS_PER_AGE_PER_ERA = 1_000
export const MIN_EVENT_AGE = 0
export const MAX_EVENT_AGE = 120
export const VIRTUAL_EVENT_ERA_IDS = [
  'stone_age', 'ancient_age', 'middle_ages', 'exploration_age',
  'modern_age', 'contemporary_age', 'ww2',
] as const

type VirtualEraId = typeof VIRTUAL_EVENT_ERA_IDS[number]

const ERA_SETTINGS: Record<VirtualEraId, readonly string[]> = {
  stone_age: ['junto à fogueira', 'na trilha de caça', 'perto do rio', 'na entrada da caverna', 'durante a coleta', 'no abrigo do clã', 'sob uma tempestade', 'perto das armadilhas', 'na margem da floresta', 'durante a migração do grupo'],
  ancient_age: ['no mercado', 'perto do templo', 'na oficina', 'junto ao porto', 'durante uma procissão', 'nos campos irrigados', 'diante do tribunal', 'na casa familiar', 'em uma estrada imperial', 'no depósito de grãos'],
  middle_ages: ['na praça da vila', 'dentro da oficina da guilda', 'perto das muralhas', 'no campo do senhorio', 'durante uma feira', 'no caminho do mosteiro', 'na cozinha comunitária', 'junto ao moinho', 'durante uma tempestade', 'na estrada entre aldeias'],
  exploration_age: ['no cais', 'dentro da caravela', 'na oficina de mapas', 'durante uma feira mercantil', 'na casa de comércio', 'perto do armazém', 'em uma costa desconhecida', 'durante a preparação da viagem', 'na praça portuária', 'sob uma tempestade marítima'],
  modern_age: ['na fábrica', 'na estação ferroviária', 'em uma rua movimentada', 'na escola local', 'durante uma assembleia', 'na oficina mecânica', 'no jornal da cidade', 'em uma pensão', 'perto do telégrafo', 'durante uma greve'],
  contemporary_age: ['no bairro', 'na escola', 'no trabalho', 'em uma conversa online', 'no transporte público', 'em casa', 'durante uma consulta', 'em um evento comunitário', 'em uma viagem curta', 'numa situação inesperada na rua'],
  ww2: ['durante um alerta aéreo', 'na fila de racionamento', 'perto de uma estação militar', 'em casa durante o toque de recolher', 'num hospital improvisado', 'durante uma transmissão de rádio', 'em uma fábrica mobilizada', 'diante de uma convocação', 'num abrigo civil', 'durante a chegada de notícias do front'],
}

const SCENARIOS = [
  { title: 'Uma decisão diante de todos', category: 'social', lead: 'uma pessoa pede que você tome posição' },
  { title: 'Algo importante desapareceu', category: 'cotidiano', lead: 'um objeto necessário some justamente quando todos precisam dele' },
  { title: 'Uma promessa difícil de cumprir', category: 'relacionamentos', lead: 'alguém cobra uma promessa feita anteriormente' },
  { title: 'O plano começou a dar errado', category: 'trabalho', lead: 'um plano coletivo encontra uma falha que ninguém havia previsto' },
  { title: 'Uma oportunidade com custo escondido', category: 'financas', lead: 'surge uma oportunidade atraente, mas as condições não estão claras' },
  { title: 'Duas pessoas contam versões diferentes', category: 'familia', lead: 'você percebe que duas pessoas próximas descrevem o mesmo fato de formas incompatíveis' },
  { title: 'Um erro pode ser descoberto', category: 'educacao', lead: 'um erro pequeno ameaça produzir consequências maiores' },
  { title: 'Alguém precisa de ajuda agora', category: 'comunidade', lead: 'uma pessoa vulnerável precisa de ajuda antes que a situação piore' },
  { title: 'A regra parece injusta', category: 'lei', lead: 'uma regra protege alguns e prejudica outras pessoas ao redor' },
  { title: 'O risco não estava no acordo', category: 'sobrevivencia', lead: 'uma tarefa aparentemente simples revela um perigo inesperado' },
] as const

const INFANT_SCENARIOS = [
  { title: 'Um som diferente chamou sua atenção', category: 'cotidiano', lead: 'um som novo desperta curiosidade e você procura uma pessoa conhecida' },
  { title: 'Um rosto conhecido se afastou', category: 'familia', lead: 'a pessoa que cuidava de você saiu por alguns instantes e o ambiente parece diferente' },
  { title: 'Uma brincadeira virou descoberta', category: 'educacao', lead: 'um objeto simples reage de um jeito inesperado ao seu toque' },
  { title: 'Você tentou alcançar algo novo', category: 'cotidiano', lead: 'um pequeno desafio de movimento surge perto de você' },
] as const

const CHILD_SCENARIOS = [
  { title: 'Uma brincadeira precisa de uma regra', category: 'social', lead: 'outras crianças discordam sobre como continuar a brincadeira' },
  { title: 'Alguém ficou sozinho no recreio', category: 'relacionamentos', lead: 'uma criança observa o grupo de longe e parece querer participar' },
  { title: 'Um trabalho da escola deu errado', category: 'educacao', lead: 'uma atividade simples não saiu como esperado e ainda há tempo para tentar novamente' },
  { title: 'Uma bola apareceu no caminho', category: 'cotidiano', lead: 'uma bola escapou de outra brincadeira e veio na sua direção' },
] as const

const COMPLICATIONS = [
  'Há pouco tempo para decidir.', 'Uma pessoa influente observa sua reação.',
  'Sua família pode ser afetada.', 'O custo pode comprometer seus próximos meses.',
  'Uma amizade está em jogo.', 'Ninguém possui todas as informações.',
  'A escolha mais segura prejudica outra pessoa.', 'Aceitar pode abrir uma oportunidade futura.',
  'Recusar pode proteger sua reputação.', 'Um detalhe absurdo torna a situação ainda mais imprevisível.',
] as const

const STAKES = [
  'Sua saúde e energia podem mudar.', 'O resultado será lembrado pela comunidade.',
  'A decisão pode reaparecer anos depois.', 'Seu aprendizado depende de como você reage.',
  'Dinheiro não é a única coisa em risco.', 'Uma relação pode se fortalecer ou se romper.',
  'Sua reputação profissional pode ser afetada.', 'O caminho mais honesto não é o mais fácil.',
  'Uma oportunidade futura depende deste momento.', 'Sobreviver exige reconhecer seus próprios limites.',
] as const

function hash32(value: string): number {
  let hash = 0x811c9dc5
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

function humanize(value: string): string {
  return value.replace(/^job\./, '').replace(/\.(title|desc)$/, '').replaceAll('_', ' ')
}

function eraFor(state: GameState): VirtualEraId {
  if (state.modeId === 'ww2') return 'ww2'
  return VIRTUAL_EVENT_ERA_IDS.includes(state.eraId as VirtualEraId)
    ? state.eraId as VirtualEraId
    : 'contemporary_age'
}

function ageAgency(age: number) {
  if (age <= 3) return {
    detail: 'Como você ainda depende de adultos, sua reação influencia quem cuida de você.',
    choices: ['Expressar desconforto e buscar proteção', 'Observar em silêncio antes de reagir', 'Aceitar o cuidado de uma pessoa conhecida', 'Afastar-se do estímulo e descansar'],
  }
  if (age <= 11) return {
    detail: 'Você entende parte da situação, mas precisa do apoio de uma pessoa responsável.',
    choices: ['Contar a verdade a uma pessoa adulta', 'Fazer uma pergunta antes de escolher', 'Ajudar dentro dos limites da sua idade', 'Manter distância e procurar segurança'],
  }
  if (age <= 17) return {
    detail: 'Sua autonomia está crescendo, embora família, escola e regras ainda limitem suas opções.',
    choices: ['Assumir responsabilidade e agir', 'Pedir ajuda e construir uma solução conjunta', 'Questionar o plano e propor uma alternativa', 'Recusar para proteger seus limites'],
  }
  return {
    detail: age >= 65
      ? 'Sua experiência ajuda, mas saúde, energia e legado pesam nesta decisão.'
      : 'A decisão é sua e as consequências podem atravessar trabalho, relações e segurança.',
    choices: ['Assumir a liderança com transparência', 'Negociar uma solução compartilhada', 'Investigar antes de se comprometer', 'Recusar e proteger sua estabilidade'],
  }
}

function buildVirtualEvent(state: GameState, slot: number): EventDefinition {
  const age = Math.max(MIN_EVENT_AGE, Math.min(MAX_EVENT_AGE, state.simulation.exactAge.years))
  const era = eraFor(state)
  const scenarioPool = age <= 3 ? INFANT_SCENARIOS : age <= 11 ? CHILD_SCENARIOS : SCENARIOS
  const scenario = scenarioPool[Math.floor(slot / 100) % scenarioPool.length]!
  const complication = COMPLICATIONS[Math.floor(slot / 10) % 10]!
  const stakes = STAKES[slot % 10]!
  const setting = ERA_SETTINGS[era][(slot + age) % 10]!
  const jobId = state.career.jobId ?? 'sem_carreira'
  const job = JOBS_SEED.find(item => item.id === jobId)
  const careerContext = age < 12 ? '' : job
    ? `Sua experiência como ${humanize(job.titleKey).toLocaleLowerCase()} muda o que as pessoas esperam de você.`
    : age >= 16 ? 'Você ainda não possui uma carreira definida, então esta escolha pode abrir ou fechar caminhos.' : ''
  const genderContext = age <= 3 ? '' : era === 'contemporary_age'
    ? `As expectativas sociais ligadas ao seu gênero também influenciam como sua atitude será interpretada.`
    : `As regras e expectativas impostas a ${state.character.gender === 'female' ? 'mulheres' : 'homens'} nesta época limitam algumas respostas possíveis.`
  const agency = ageAgency(age)
  const base = 1 + slot % 4
  const id = `virtual_${era}_age${age}_${state.character.gender}_${jobId}_${String(slot).padStart(4, '0')}`

  return {
    id,
    titleKey: `${scenario.title} — aos ${age} anos`,
    descriptionKey: `Aos ${age} anos, ${setting}, ${scenario.lead}. ${complication} ${stakes} ${careerContext} ${genderContext} ${agency.detail}`.replace(/\s+/g, ' ').trim(),
    category: scenario.category,
    importance: slot % 97 === 0 ? 'critica' : slot % 13 === 0 ? 'alta' : 'media',
    frequency: slot % 97 === 0 ? 'muito_raro' : slot % 13 === 0 ? 'raro' : 'incomum',
    modeIds: era === 'ww2' ? ['ww2'] : [],
    eraIds: era === 'ww2' ? [] : [era],
    countryIds: [],
    minimumAge: age,
    maximumAge: age,
    tone: slot % 10 === 9 ? 'absurd' : slot % 4 === 0 ? 'humorous' : era === 'ww2' ? 'historical' : 'serious',
    weight: 1,
    repeatable: false,
    requirements: job ? { jobIds: [job.id] } : { employed: false },
    choices: [
      { id: 'lead', textKey: agency.choices[0]!, consequences: { confidence: base, reputation: base, energy: -base, career: job ? base : undefined } },
      { id: 'cooperate', textKey: agency.choices[1]!, consequences: { happiness: base, friendship: base, stress: -base, energy: -1 } },
      { id: 'investigate', textKey: agency.choices[2]!, consequences: { intelligence: base, discipline: base, stress: 1 } },
      { id: 'protect', textKey: agency.choices[3]!, consequences: { health: 1, stress: -base, reputation: slot % 2 ? -1 : 1 } },
    ],
  }
}

/** Produces a tiny relevant window instead of loading millions of objects. */
export function getContextualVirtualEvents(state: GameState, count = 16): EventDefinition[] {
  const age = Math.max(MIN_EVENT_AGE, Math.min(MAX_EVENT_AGE, state.simulation.exactAge.years))
  const seed = hash32(`${state.lifeId}:${state.simulation.dayOfSimulation}:${age}:${state.career.jobId ?? 'none'}`)
  const safeCount = Math.max(1, Math.min(64, Math.floor(count)))
  const slots = new Set<number>()
  for (let offset = 0; slots.size < safeCount; offset++) {
    slots.add((seed + offset * 137 + offset * offset * 17) % EVENTS_PER_AGE_PER_ERA)
  }
  return [...slots].map(slot => buildVirtualEvent(state, slot))
}

export function getVirtualEventCatalogCapacity(): number {
  const ages = MAX_EVENT_AGE - MIN_EVENT_AGE + 1
  const careerContexts = JOBS_SEED.length + 1
  return VIRTUAL_EVENT_ERA_IDS.length * ages * EVENTS_PER_AGE_PER_ERA * 2 * careerContexts
}

export function getVirtualEventCatalogSummary() {
  return {
    eras: VIRTUAL_EVENT_ERA_IDS.length,
    ages: MAX_EVENT_AGE - MIN_EVENT_AGE + 1,
    eventsPerAgePerEra: EVENTS_PER_AGE_PER_ERA,
    genders: 2,
    careerContexts: JOBS_SEED.length + 1,
    capacity: getVirtualEventCatalogCapacity(),
  }
}
