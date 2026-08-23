import { describe, it, expect } from 'vitest'
import { advanceTime, isTimeControlAllowed } from '../application/services/TimeAdvanceService'
import { startNewLife } from '../application/services/NewLifeService'

describe('TimeAdvanceService', () => {
  describe('isTimeControlAllowed', () => {
    it('WW2 mode allows day control', () => {
      expect(isTimeControlAllowed('ww2', 1)).toBe(true)
      expect(isTimeControlAllowed('ww2', 7)).toBe(true)
      expect(isTimeControlAllowed('ww2', 30)).toBe(true)
    })

    it('WW2 mode blocks 6-month control', () => {
      expect(isTimeControlAllowed('ww2', 180)).toBe(false)
      expect(isTimeControlAllowed('ww2', 365)).toBe(false)
    })

    it('normal mode allows 6-month control', () => {
      expect(isTimeControlAllowed('normal', 180)).toBe(true)
      expect(isTimeControlAllowed('normal', 365)).toBe(true)
    })

    it('normal mode blocks day control', () => {
      expect(isTimeControlAllowed('normal', 1)).toBe(false)
      expect(isTimeControlAllowed('normal', 7)).toBe(false)
      expect(isTimeControlAllowed('normal', 30)).toBe(false)
    })
  })

  describe('advanceTime', () => {
    it('advances date by 6 months', () => {
      const state = startNewLife({ modeId: 'normal', birthYear: 1990 })
      const { newState, result } = advanceTime(state, 180)
      expect(result.advanced).toBe(true)
      expect(newState.simulation.currentDate.year).toBeGreaterThanOrEqual(1990)
    })

    it('advances date by 1 year', () => {
      const state = startNewLife({ modeId: 'normal', birthYear: 1990 })
      const { newState, result } = advanceTime(state, 365)
      expect(result.advanced).toBe(true)
      expect(newState.simulation.currentDate.year).toBe(1991)
    })

    it('blocks time if pending event exists', () => {
      const state = startNewLife({ modeId: 'normal' })
      const stateWithEvent = {
        ...state,
        pendingEvent: {
          eventId: 'test',
          titleKey: 'Test Event',
          descriptionKey: 'Description',
          tone: 'serious' as const,
          choices: [{ id: 'c1', textKey: 'OK', consequences: {} }],
          triggeredAt: state.simulation.currentDate,
        },
      }
      const { result } = advanceTime(stateWithEvent, 365)
      expect(result.advanced).toBe(false)
      if (!result.advanced) {
        expect(result.reason).toBe('pending_event')
      }
    })

    it('updates exact age after advancement', () => {
      const state = startNewLife({ modeId: 'normal', birthYear: 1990 })
      const { newState } = advanceTime(state, 365)
      expect(newState.simulation.exactAge.years).toBe(1)
    })

    it('blocks WW2 mode from using 1-year advance', () => {
      const state = startNewLife({ modeId: 'ww2', countryId: 'brazil' })
      const { result } = advanceTime(state, 365)
      expect(result.advanced).toBe(false)
    })

    it('WW2 cannot continue beyond 1945', () => {
      const state = startNewLife({ modeId: 'ww2', countryId: 'brazil' })
      const endState = {
        ...state,
        simulation: {
          ...state.simulation,
          currentDate: { year: 1945, month: 12, day: 31 },
        },
      }
      const { result } = advanceTime(endState, 1)
      const { newState } = advanceTime(endState, 1)
      expect(result.advanced).toBe(false)
      if (!result.advanced) {
        expect(result.reason).toBe('ww2_ended')
      }
      expect(newState.status).toBe('completed')
      expect(newState.achievements).toContainEqual(expect.objectContaining({ id: 'ww2_completed' }))
    })

    it('clamps the final advance to 1945 and unlocks completion only then', () => {
      const state = startNewLife({ modeId: 'ww2', countryId: 'brazil' })
      expect(state.achievements).not.toContainEqual(expect.objectContaining({ id: 'ww2_completed' }))

      const nearEnd = {
        ...state,
        simulation: {
          ...state.simulation,
          currentDate: { year: 1945, month: 12, day: 20 },
        },
      }
      const { newState, result } = advanceTime(nearEnd, 30)
      expect(result.advanced).toBe(true)
      if (result.advanced) expect(result.daysProcessed).toBe(11)
      expect(newState.simulation.currentDate).toEqual({ year: 1945, month: 12, day: 31 })
      expect(newState.status).toBe('completed')
      expect(newState.achievements).toContainEqual(expect.objectContaining({ id: 'ww2_completed' }))
      expect(newState.timeline.at(-1)?.titleKey).toBe('timeline.ww2.completed.title')
    })
  })
})
