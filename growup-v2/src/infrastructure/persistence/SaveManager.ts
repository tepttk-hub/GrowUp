import type { GameState } from '../../domain/GameState'
import { CURRENT_SCHEMA_VERSION } from '../../domain/GameState'

export interface SaveResult {
  success: boolean
  error?: string
}

export interface LoadResult {
  success: boolean
  state?: GameState
  error?: string
  recoveredFromBackup?: boolean
}

/**
 * Persistence interface - works in browser (localStorage) and Electron (IPC).
 * Swappable backend.
 */
export class SaveManager {
  private static isElectron(): boolean {
    return typeof window !== 'undefined' && 'growup' in window
  }

  static async saveGame(slot: number, state: GameState): Promise<SaveResult> {
    const serialized = JSON.stringify({ ...state, schemaVersion: CURRENT_SCHEMA_VERSION })

    if (this.isElectron()) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (window as any).growup.saveGame(slot, serialized)
    }

    // Browser fallback
    try {
      localStorage.setItem(`growup_save_${slot}`, serialized)
      return { success: true }
    } catch (e) {
      return { success: false, error: String(e) }
    }
  }

  static async loadGame(slot: number): Promise<LoadResult> {
    let rawData: string | null = null

    if (this.isElectron()) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (window as any).growup.loadGame(slot)
      if (!result.success) return { success: false, error: result.error }
      rawData = result.data
    } else {
      rawData = localStorage.getItem(`growup_save_${slot}`)
    }

    if (!rawData) return { success: false, error: 'No save data found' }

    try {
      const parsed = JSON.parse(rawData) as GameState
      const migrated = this.migrate(parsed)
      return { success: true, state: migrated }
    } catch (e) {
      return { success: false, error: `Parse error: ${String(e)}` }
    }
  }

  static migrate(state: GameState): GameState {
    return {
      ...state,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      character: { ...state.character, attributes: {
        ...state.character.attributes,
        energy: state.character.attributes.energy ?? 100,
        stress: state.character.attributes.stress ?? 0,
        discipline: state.character.attributes.discipline ?? 50,
        reputation: state.character.attributes.reputation ?? 50,
        morality: state.character.attributes.morality ?? 50,
        confidence: state.character.attributes.confidence ?? 50,
      } },
      education: { ...state.education, performance: state.education.performance ?? 50 },
      career: { ...state.career, experience: state.career.experience ?? 0 },
      relationships: {
        ...state.relationships,
        romanticAffinity: state.relationships.romanticAffinity ?? 50,
        friendshipAffinity: state.relationships.friendshipAffinity ?? 50,
        familyAffinity: state.relationships.familyAffinity ?? 50,
      },
      eventFlags: state.eventFlags ?? [],
      scheduledEvents: state.scheduledEvents ?? [],
      remainingAdvanceDays: state.remainingAdvanceDays ?? 0,
    }
  }
}
