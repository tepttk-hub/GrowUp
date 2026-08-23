import { v4 as uuidv4 } from 'uuid'
import type { GameState } from '../../domain/GameState'
import { getVirtualEventCatalogCapacity } from './VirtualEventCatalog'

export const EVENT_MASTER_ACHIEVEMENT_ID = 'every_event_in_the_multiverse'

export function getEventMasteryProgress(state: GameState) {
  const discovered = new Set(state.seenEventIds).size
  const required = getVirtualEventCatalogCapacity()
  return { discovered, required, ratio: required ? discovered / required : 0, complete: discovered >= required }
}

export function applyEventMasteryAchievement(state: GameState): GameState {
  const progress = getEventMasteryProgress(state)
  if (!progress.complete || state.achievements.some(item => item.id === EVENT_MASTER_ACHIEVEMENT_ID)) return state
  return {
    ...state,
    achievements: [...state.achievements, { id: EVENT_MASTER_ACHIEVEMENT_ID, unlockedAt: { ...state.simulation.currentDate } }],
    timeline: [...state.timeline, {
      id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'achievement',
      titleKey: 'Além de todas as vidas',
      descriptionKey: `Você atravessou todas as ${progress.required.toLocaleString('pt-BR')} variações do catálogo de eventos.`,
      metadata: { achievementId: EVENT_MASTER_ACHIEVEMENT_ID, eventCount: progress.required },
    }],
  }
}
