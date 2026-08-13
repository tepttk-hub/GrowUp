import { v4 as uuidv4 } from 'uuid'
import type { GameState } from '../../domain/GameState'
import { NPCSchema, type NPC } from '../../domain/characters/NPC'
import { CULTURE_BY_COUNTRY, NAME_POOLS } from '../../domain/characters/NamePools'

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

export function marryNpc(state: GameState, npcId: string): { state: GameState; success: boolean; reason?: string } {
  const npc = state.npcs.find(item => item.id === npcId)
  if (!npc || npc.status !== 'alive') return { state, success: false, reason: 'Pessoa indisponível.' }
  if (state.simulation.exactAge.years < 18) return { state, success: false, reason: 'É preciso ser maior de idade.' }
  if (state.relationships.romanticPartnerId) return { state, success: false, reason: 'Você já possui um casamento ativo.' }
  if (npc.affinity < 60) return { state, success: false, reason: 'A afinidade precisa chegar a 60.' }
  const date = { ...state.simulation.currentDate }
  return { success: true, state: { ...state, family: { ...state.family, marriedAt: date }, relationships: { ...state.relationships, romanticPartnerId: npc.id, romanticAffinity: clamp(npc.affinity, 0, 100), records: state.relationships.records.map(record => record.npcId === npc.id ? { ...record, type: 'partner', isActive: true, lastInteraction: date } : record) }, npcs: state.npcs.map(item => item.id === npc.id ? { ...item, relation: 'partner' as const, partnerId: state.lifeId } : item), timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: date, category: 'family', titleKey: 'Casamento', descriptionKey: `Você se casou com ${npc.name} ${npc.surname}.` }] } }
}

export function haveChild(state: GameState, random: () => number = Math.random): { state: GameState; success: boolean; reason?: string } {
  const partner = state.npcs.find(item => item.id === state.relationships.romanticPartnerId)
  if (!partner || partner.status !== 'alive') return { state, success: false, reason: 'É necessário ter um parceiro ativo.' }
  if (state.simulation.exactAge.years < 18) return { state, success: false, reason: 'É preciso ser maior de idade.' }
  const culture = CULTURE_BY_COUNTRY[state.character.countryId] ?? 'generic'
  const gender = random() < .5 ? 'female' : 'male'
  const names = NAME_POOLS[culture][gender]
  const used = new Set(state.npcs.map(npc => npc.name))
  const available = names.filter(name => !used.has(name))
  const pool = available.length ? available : names
  const name = pool[Math.floor(random() * pool.length)]!
  const surname = state.character.surname || partner.surname
  const date = { ...state.simulation.currentDate }
  const child = NPCSchema.parse({ id: uuidv4(), name, surname, gender, birthYear: date.year, birthDate: date, countryId: state.character.countryId, relation: 'child', affinity: 80, personality: { openness: 50, conscientiousness: 50, extraversion: 50, agreeableness: 50, neuroticism: 50 }, memories: [], status: 'alive', personalEvents: [], partnerId: null, simulationTier: 'close' })
  return { success: true, state: { ...state, family: { ...state.family, members: [...state.family.members, { id: child.id, name: `${name} ${surname}`, relation: 'child', affinity: 80 }], heirId: state.family.heirId ?? child.id }, relationships: { ...state.relationships, records: [...state.relationships.records, { npcId: child.id, type: 'child', affinity: 80, metAt: date, isActive: true, origin: 'family' }] }, npcs: [...state.npcs.map(npc => npc.id === partner.id ? { ...npc, childrenIds: [...(npc.childrenIds ?? []), child.id] } : npc), child], timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: date, category: 'family', titleKey: 'Nascimento na família', descriptionKey: `${name} ${surname} nasceu.` }] } }
}

export function simulateFamilyLife(state: GameState, days: number, random: () => number = Math.random): GameState {
  if (days < 180) return state
  let inheritance = 0
  const year = state.simulation.currentDate.year
  const npcs = state.npcs.map((npc: NPC) => {
    if (npc.status !== 'alive' || !['parent', 'grandparent'].includes(npc.relation)) return npc
    const age = year - npc.birthYear
    const annualRisk = age < 60 ? .002 : age < 75 ? .015 : age < 90 ? .07 : .2
    if (random() >= annualRisk * days / 365) return npc
    inheritance += Math.round((npc.financialSituation ?? 50) * (npc.relation === 'parent' ? 12 : 5))
    return { ...npc, status: 'dead' as const, personalEvents: [...npc.personalEvents, `death_${year}`] }
  })
  if (!inheritance) return { ...state, npcs }
  return { ...state, npcs, family: { ...state.family, inheritanceReceived: state.family.inheritanceReceived + inheritance }, finances: { ...state.finances, balance: state.finances.balance + inheritance, transactions: [...state.finances.transactions, { date: { ...state.simulation.currentDate }, description: 'Herança familiar', amount: inheritance, type: 'income' }] } }
}
