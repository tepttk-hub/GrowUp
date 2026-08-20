import { v4 as uuidv4 } from 'uuid'
import type { GameState } from '../../domain/GameState'
import { NPCSchema } from '../../domain/characters/NPC'
import { HistoricalNameEngine } from './HistoricalNameEngine'

export interface PhoneActionResult {
  success: boolean
  state: GameState
  reason: string
}

const sameDay = (state: GameState, category: string) => state.timeline.some(entry =>
  entry.category === category &&
  entry.occurredAt.year === state.simulation.currentDate.year &&
  entry.occurredAt.month === state.simulation.currentDate.month &&
  entry.occurredAt.day === state.simulation.currentDate.day,
)

export function applyForForeignJobOffer(state: GameState, countryId: string, random: () => number = Math.random): PhoneActionResult {
  if (state.simulation.exactAge.years < 18) return { success: false, state, reason: 'Vagas internacionais ficam disponíveis aos 18 anos.' }
  if (!countryId || countryId === (state.migration?.currentCountryId ?? state.character.countryId)) return { success: false, state, reason: 'Escolha outro país para procurar trabalho.' }
  if (sameDay(state, 'international_job_application')) return { success: false, state, reason: 'Você já enviou uma candidatura internacional hoje.' }
  const educationBonus = state.education.level === 'higher' ? 18 : state.education.completedCourseIds.length * 4
  const score = state.character.attributes.intelligence * .28 + state.reputations.professional * .28 + Math.min(20, state.career.experience / 4) + educationBonus + random() * 20
  const approved = score >= 40
  const flag = `foreign_job_offer_${countryId}`
  const description = approved
    ? `Uma empresa no exterior aprovou seu perfil. A oferta permite solicitar visto de trabalho para ${countryId.toUpperCase()}.`
    : 'Seu perfil não avançou desta vez. Formação, experiência e reputação profissional aumentam suas chances.'
  return {
    success: approved,
    reason: description,
    state: {
      ...state,
      eventFlags: approved ? [...new Set([...state.eventFlags, flag])] : state.eventFlags,
      timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'international_job_application', titleKey: approved ? 'Oferta de trabalho internacional' : 'Candidatura internacional recusada', descriptionKey: description, metadata: { countryId, approved, score: Math.round(score) } }],
    },
  }
}

export function meetNewPerson(state: GameState, random: () => number = Math.random): PhoneActionResult {
  if (state.simulation.exactAge.years < 13) return { success: false, state, reason: 'A rede de contatos pelo telefone é liberada aos 13 anos.' }
  if (sameDay(state, 'new_social_contact')) return { success: false, state, reason: 'Você já conheceu alguém novo hoje. Dê tempo para a conversa continuar.' }
  const gender = random() < .5 ? 'female' : 'male'
  const ageOffset = Math.floor(random() * 5) - 2
  const countryId = state.migration?.currentCountryId ?? state.character.countryId
  const identity = HistoricalNameEngine.generateName({ gender, birthYear: state.character.birthDate.year - ageOffset, countryId, random })
  const npc = NPCSchema.parse({
    id: uuidv4(), name: identity.name, surname: identity.surname, gender,
    birthYear: state.character.birthDate.year - ageOffset, countryId, relation: 'friend',
    affinity: 28 + Math.floor(random() * 13),
    personality: { openness: 45 + Math.floor(random() * 30), conscientiousness: 45, extraversion: 55, agreeableness: 55, neuroticism: 40 },
    memories: [], status: 'alive', personalEvents: [], simulationTier: 'close',
  })
  const description = `Você conheceu ${npc.name} ${npc.surname}. A relação começa como um contato e precisa de conversas reais para crescer.`
  return {
    success: true,
    reason: description,
    state: {
      ...state,
      npcs: [...state.npcs, npc],
      contacts: [...state.contacts, { npcId: npc.id, areas: ['social'], strength: npc.affinity }],
      relationships: { ...state.relationships, records: [...state.relationships.records, { npcId: npc.id, type: 'friend', affinity: npc.affinity, metAt: { ...state.simulation.currentDate }, isActive: true, lastInteraction: { ...state.simulation.currentDate }, origin: 'social' }] },
      timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'new_social_contact', titleKey: 'Novo contato', descriptionKey: description, metadata: { npcId: npc.id } }],
    },
  }
}
