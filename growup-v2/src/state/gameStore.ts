import { create } from 'zustand'
import type { GameState } from '../domain/GameState'
import type { NewLifeConfig } from '../application/services/NewLifeService'
import { startNewLife } from '../application/services/NewLifeService'
import { advanceTime, isTimeControlAllowed } from '../application/services/TimeAdvanceService'
import { resolveEventChoice, pickAndTriggerEvent } from '../application/services/EventEngine'
import type { EventDefinition } from '../domain/events/EventDefinition'
import { SaveManager } from '../infrastructure/persistence/SaveManager'

interface GameStore {
  state: GameState | null
  events: EventDefinition[]
  isLoading: boolean
  lastError: string | null
  diagnostics: Record<string, unknown> | null

  // Actions
  newLife: (config: NewLifeConfig) => void
  advanceTimeAction: (days: number) => void
  resolveChoice: (choiceId: string) => void
  loadEvents: (events: EventDefinition[]) => void
  saveToSlot: (slot: number) => Promise<void>
  loadFromSlot: (slot: number) => Promise<void>
  triggerEventRoll: () => void
}

export const useGameStore = create<GameStore>((set, get) => ({
  state: null,
  events: [],
  isLoading: false,
  lastError: null,
  diagnostics: null,

  newLife: (config) => {
    const newState = startNewLife(config)
    set({ state: newState, lastError: null })
    // Autosave slot 0
    SaveManager.saveGame(0, newState).catch(console.error)
  },

  advanceTimeAction: (days) => {
    const { state } = get()
    if (!state) return

    const modeId = state.modeId as import('../domain/modes/ModeDefinition').GameModeId
    if (!isTimeControlAllowed(modeId, days)) {
      set({ lastError: 'Time control not allowed in this mode' })
      return
    }

    const { newState, result } = advanceTime(state, days)

    if (!result.advanced) {
      set({ lastError: `Cannot advance time: ${result.reason}` })
      return
    }

    set({ state: newState, lastError: null })

    // After advancing, roll for event
    get().triggerEventRoll()
  },

  resolveChoice: (choiceId) => {
    const { state } = get()
    if (!state) return
    const newState = resolveEventChoice(state, choiceId)
    set({ state: newState })
    // Autosave after resolution
    SaveManager.saveGame(0, newState).catch(console.error)
  },

  loadEvents: (events) => set({ events }),

  triggerEventRoll: () => {
    const { state, events } = get()
    if (!state || state.pendingEvent) return

    // 25% chance per advance or 100% if no events seen
    const roll = state.seenEventIds.length === 0 ? 1.0 : Math.random()
    if (roll < 0.25) return

    const result = pickAndTriggerEvent(events, state)
    if (result.triggered) {
      set({ state: result.newState, diagnostics: result.diagnostics })
    }
  },

  saveToSlot: async (slot) => {
    const { state } = get()
    if (!state) return
    set({ isLoading: true })
    const result = await SaveManager.saveGame(slot, state)
    set({ isLoading: false, lastError: result.success ? null : (result.error ?? 'Save failed') })
  },

  loadFromSlot: async (slot) => {
    set({ isLoading: true })
    const result = await SaveManager.loadGame(slot)
    if (result.success && result.state) {
      set({ state: result.state, isLoading: false, lastError: null })
    } else {
      set({ isLoading: false, lastError: result.error ?? 'Load failed' })
    }
  },
}))
