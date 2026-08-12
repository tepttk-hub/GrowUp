import { describe, it, expect, beforeEach } from 'vitest'
import { SaveManager } from '../infrastructure/persistence/SaveManager'
import { startNewLife } from '../application/services/NewLifeService'

// Mock localStorage for tests
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, val: string) => { store[key] = val },
    removeItem: (key: string) => { delete store[key] },
    clear: () => { store = {} },
  }
})()

Object.defineProperty(global, 'localStorage', { value: localStorageMock })
Object.defineProperty(global, 'window', { value: { localStorage: localStorageMock }, configurable: true })

describe('SaveManager', () => {
  beforeEach(() => {
    localStorageMock.clear()
  })

  it('saves and loads game state', async () => {
    const state = startNewLife({ modeId: 'normal', birthYear: 1990 })
    state.simulation.currentDate = { year: 1991, month: 6, day: 15 }

    await SaveManager.saveGame(0, state)
    const loaded = await SaveManager.loadGame(0)

    expect(loaded.success).toBe(true)
    expect(loaded.state?.simulation.currentDate.year).toBe(1991)
    expect(loaded.state?.simulation.currentDate.month).toBe(6)
    expect(loaded.state?.simulation.currentDate.day).toBe(15)
  })

  it('preserves life ID through save/load', async () => {
    const state = startNewLife({ modeId: 'normal' })
    await SaveManager.saveGame(1, state)
    const loaded = await SaveManager.loadGame(1)
    expect(loaded.state?.lifeId).toBe(state.lifeId)
  })

  it('returns error when no save found', async () => {
    const loaded = await SaveManager.loadGame(9)
    expect(loaded.success).toBe(false)
    expect(loaded.error).toBeTruthy()
  })

  it('preserves pending event through save/load', async () => {
    const state = startNewLife({ modeId: 'normal' })
    const stateWithEvent = {
      ...state,
      pendingEvent: {
        eventId: 'test',
        titleKey: 'Test Event',
        descriptionKey: 'Desc',
        tone: 'serious' as const,
        choices: [{ id: 'c1', textKey: 'OK', consequences: {} }],
        triggeredAt: state.simulation.currentDate,
      },
    }
    await SaveManager.saveGame(0, stateWithEvent)
    const loaded = await SaveManager.loadGame(0)
    expect(loaded.state?.pendingEvent?.eventId).toBe('test')
  })
})
