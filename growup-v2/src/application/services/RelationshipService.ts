import type { GameState } from '../../domain/GameState'
import type { NPC } from '../../domain/characters/NPC'
import type { FriendAction } from '../../domain/relationships/RelationshipDefinition'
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
      timeline: [...state.timeline, timelineEntry],
    },
  }
}

export function addFriendFromSchool(
  state: GameState,
  npc: NPC,
): GameState {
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
    relationships: {
      ...state.relationships,
      friends: [...state.relationships.friends, npc.id],
    },
    timeline: [...state.timeline, timelineEntry],
  }
}
