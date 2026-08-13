import type { GameState } from '../../domain/GameState'
import type { NPC } from '../../domain/characters/NPC'
import { NPCSchema } from '../../domain/characters/NPC'
import type { FriendAction } from '../../domain/relationships/RelationshipDefinition'
import { FRIEND_ACTIONS } from '../../domain/relationships/RelationshipDefinition'
import { getNPCResponse } from '../services/FamilyGeneratorService'
import { v4 as uuidv4 } from 'uuid'

export interface FriendActionResult {
  success: boolean
  responseKey: string
  affinityDelta: number
  newState: GameState
}

export function performFriendAction(
  state: GameState,
  npc: NPC,
  action: FriendAction,
): FriendActionResult {
  const response = getNPCResponse(npc, action)
  const definition = FRIEND_ACTIONS.find(item => item.id === action)
  if (!definition || state.character.attributes.energy < definition.energyCost) return { success: false, responseKey: 'friend.action.no_energy', affinityDelta: 0, newState: state }

  const timelineEntry = {
    id: uuidv4(),
    lifeId: state.lifeId,
    occurredAt: { ...state.simulation.currentDate },
    category: 'relationship',
    titleKey: `friend.action.${action}`,
    descriptionKey: response.text,
    metadata: { npcId: npc.id, action, affinityDelta: response.affinityDelta },
  }

  return {
    success: true,
    responseKey: response.text,
    affinityDelta: response.affinityDelta,
    newState: {
      ...state,
      npcs: state.npcs.map(existing => existing.id === npc.id ? {
        ...existing,
        affinity: Math.max(-100, Math.min(100, existing.affinity + response.affinityDelta)),
        memories: [...existing.memories, { eventId: `friend.action.${action}`, sentiment: response.affinityDelta > 0 ? 'positive' : response.affinityDelta < 0 ? 'negative' : 'neutral', occurredAt: { ...state.simulation.currentDate } }],
      } : existing),
      character: { ...state.character, attributes: { ...state.character.attributes, energy: Math.max(0, state.character.attributes.energy - definition.energyCost), happiness: Math.max(0, Math.min(100, state.character.attributes.happiness + Math.sign(response.affinityDelta))) } },
      relationships: { ...state.relationships, records: state.relationships.records.map(record => record.npcId === npc.id ? { ...record, affinity: Math.max(-100, Math.min(100, record.affinity + response.affinityDelta)), lastInteraction: { ...state.simulation.currentDate }, isActive: action === 'end_friendship' ? false : record.isActive } : record) },
      timeline: [...state.timeline, timelineEntry],
    },
  }
}

export function addFriendFromSchool(
  state: GameState,
  npc: NPC,
): GameState {
  const persistentNpc = NPCSchema.parse(npc)
  // School friends persist after graduation — stored in relationships
  const timelineEntry = {
    id: uuidv4(),
    lifeId: state.lifeId,
    occurredAt: { ...state.simulation.currentDate },
    category: 'relationship',
    titleKey: 'timeline.new_friend',
    descriptionKey: 'timeline.new_friend.desc',
    metadata: { npcId: npc.id, name: `${npc.name} ${npc.surname}`, origin: 'school' },
  }
  return {
    ...state,
    npcs: state.npcs.some(existing => existing.id === npc.id) ? state.npcs : [...state.npcs, persistentNpc],
    relationships: {
      ...state.relationships,
      friends: [...state.relationships.friends, npc.id],
      records: [...state.relationships.records, { npcId: npc.id, type: 'friend', affinity: npc.affinity, metAt: { ...state.simulation.currentDate }, isActive: true, lastInteraction: { ...state.simulation.currentDate }, origin: 'school' }],
    },
    contacts: state.contacts.some(contact => contact.npcId === npc.id) ? state.contacts : [...state.contacts, { npcId: npc.id, areas: ['school'], strength: Math.max(1, npc.affinity) }],
    timeline: [...state.timeline, timelineEntry],
  }
}
