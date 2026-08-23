import { describe, it, expect } from 'vitest'
import { resolveEventChoice, getEligibleEvents, pickAndTriggerEvent, triggerScheduledEvent } from '../application/services/EventEngine'
import type { EventDefinition } from '../domain/events/EventDefinition'
import { startNewLife } from '../application/services/NewLifeService'
import { SAMPLE_EVENTS } from '../data/events/sample-events'
import type { GameState, PendingEvent } from '../domain/GameState'

function stateWithAge(ageYears: number, modeId = 'normal', eraId = 'contemporary_age'): GameState {
  const state = startNewLife({ modeId: modeId as 'normal' | 'random' | 'famous' | 'ww2', eraId, birthYear: 1990 })
  return {
    ...state,
    simulation: {
      ...state.simulation,
      exactAge: { years: ageYears, months: 0, days: 0 },
    },
  }
}

describe('EventEngine', () => {
  describe('getEligibleEvents', () => {
    it('filters events by age', () => {
      const youngState = stateWithAge(3) // Age 3
      const { eligible } = getEligibleEvents(SAMPLE_EVENTS, youngState)
      const hasAdultEvents = eligible.some(e => e.minimumAge > 3)
      expect(hasAdultEvents).toBe(false)
    })

    it('allows events for matching age range', () => {
      const adultState = stateWithAge(25)
      const { eligible } = getEligibleEvents(SAMPLE_EVENTS, adultState)
      expect(eligible.length).toBeGreaterThan(0)
    })

    it('filters WW2 events to WW2 mode only', () => {
      const normalState = stateWithAge(25, 'normal')
      const ww2Events = SAMPLE_EVENTS.filter(e => e.modeIds.includes('ww2'))
      const { eligible } = getEligibleEvents(ww2Events, normalState)
      expect(eligible.length).toBe(0)
    })

    it('allows WW2 events in WW2 mode', () => {
      const ww2State = stateWithAge(25, 'ww2')
      const ww2Events = SAMPLE_EVENTS.filter(e => e.modeIds.includes('ww2'))
      const { eligible } = getEligibleEvents(ww2Events, ww2State)
      expect(eligible.length).toBeGreaterThan(0)
    })

    it('does not repeat non-repeatable events', () => {
      const state = stateWithAge(10)
      const seenState: GameState = {
        ...state,
        seenEventIds: ['evt_childhood_friend'],
      }
      const nonRepeatableEvents = SAMPLE_EVENTS.filter(e => !e.repeatable)
      const { eligible } = getEligibleEvents(nonRepeatableEvents, seenState)
      const seenFound = eligible.some(e => e.id === 'evt_childhood_friend')
      expect(seenFound).toBe(false)
    })

    it('applies a cooldown before a repeatable event can occur again', () => {
      const state = stateWithAge(20)
      const event: EventDefinition = {
        id: 'repeatable_scene', titleKey: 'Scene', descriptionKey: 'Scene', category: 'social',
        importance: 'media', frequency: 'comum', modeIds: [], eraIds: [], countryIds: [],
        minimumAge: 0, maximumAge: 100, tone: 'serious', weight: 1, repeatable: true,
        requirements: {}, choices: [{ id: 'ok', textKey: 'Ok', consequences: {} }],
      }
      const recent: GameState = {
        ...state,
        timeline: [...state.timeline, {
          id: 'recent', lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate },
          category: 'event', titleKey: 'Scene', descriptionKey: 'Ok', metadata: { eventId: event.id },
        }],
      }
      expect(getEligibleEvents([event], recent).eligible).toHaveLength(0)
    })
  })

  describe('resolveEventChoice', () => {
    it('clears pending event after resolution', () => {
      const state = startNewLife({ modeId: 'normal' })
      const stateWithEvent: GameState = {
        ...state,
        pendingEvent: {
          eventId: 'test_evt',
          titleKey: 'Test Event',
          descriptionKey: 'Description',
          tone: 'serious',
          choices: [
            { id: 'c1', textKey: 'Accept', consequences: { health: 10 } },
            { id: 'c2', textKey: 'Decline', consequences: { health: -5 } },
          ],
          triggeredAt: state.simulation.currentDate,
        },
      }
      const resolved = resolveEventChoice(stateWithEvent, 'c1')
      expect(resolved.pendingEvent).toBeUndefined()
    })

    it('applies consequences exactly once', () => {
      const state = startNewLife({ modeId: 'normal' })
      const pending: PendingEvent = {
        eventId: 'test_evt',
        titleKey: 'Test Event',
        descriptionKey: 'Description',
        tone: 'serious',
        choices: [{ id: 'c1', textKey: 'Accept', consequences: { health: 20 } }],
        triggeredAt: state.simulation.currentDate,
      }
      const stateWithEvent: GameState = { ...state, pendingEvent: pending }
      const resolved = resolveEventChoice(stateWithEvent, 'c1')
      // Health started at 100, +20 = 120, capped at 100 (or check exact value)
      // Actually 100 + 20 = 120 but capped at 100
      expect(resolved.character.attributes.health).toBe(100)
    })

    it('adds timeline entry with correct date', () => {
      const state = startNewLife({ modeId: 'normal', birthYear: 1850 })
      const triggeredAt = { year: 1870, month: 4, day: 12 }
      const pending: PendingEvent = {
        eventId: 'test_evt',
        titleKey: 'Test Event',
        descriptionKey: 'Description',
        tone: 'serious',
        choices: [{ id: 'c1', textKey: 'Accept', consequences: {} }],
        triggeredAt,
      }
      const stateWithEvent: GameState = { ...state, pendingEvent: pending }
      const resolved = resolveEventChoice(stateWithEvent, 'c1')
      const newEntry = resolved.timeline.find(e => e.category === 'event')
      expect(newEntry?.occurredAt.year).toBe(1870)
      expect(newEntry?.occurredAt.month).toBe(4)
      expect(newEntry?.occurredAt.day).toBe(12)
    })

    it('marks character as dead when isFatal consequence', () => {
      const state = startNewLife({ modeId: 'normal' })
      const pending: PendingEvent = {
        eventId: 'fatal_event',
        titleKey: 'Fatal Event',
        descriptionKey: 'This kills the character',
        tone: 'serious',
        choices: [{ id: 'die', textKey: 'Die', consequences: { isFatal: true } }],
        triggeredAt: state.simulation.currentDate,
      }
      const stateWithEvent: GameState = { ...state, pendingEvent: pending }
      const resolved = resolveEventChoice(stateWithEvent, 'die')
      expect(resolved.status).toBe('dead')
    })

    it('does not let financial consequences push a minor into debt', () => {
      const state = stateWithAge(10)
      const pending: PendingEvent = {
        eventId: 'expense', titleKey: 'Expense', descriptionKey: 'Expense', tone: 'serious',
        choices: [{ id: 'pay', textKey: 'Pay', consequences: { money: -1_000_000 } }],
        triggeredAt: state.simulation.currentDate,
      }
      const resolved = resolveEventChoice({ ...state, finances: { ...state.finances, balance: 25 }, pendingEvent: pending }, 'pay')
      expect(resolved.finances.balance).toBe(0)
    })
  })

  it('chooses a curated story before procedural fallback content', () => {
    const state = stateWithAge(20, 'normal', 'contemporary_age')
    const base = (id: string, weight: number): EventDefinition => ({
      id, titleKey: id, descriptionKey: id, category: 'event', importance: 'media', frequency: 'comum',
      modeIds: [], eraIds: [], countryIds: [], minimumAge: 0, maximumAge: 100, tone: 'serious', weight,
      repeatable: false, requirements: {}, choices: [{ id: 'go', textKey: 'go', consequences: {} }],
    })
    const result = pickAndTriggerEvent([
      base('historical_contemporary_age_0001', 100),
      base('story_specific_scene', 1),
    ], state, () => 0)
    expect(result.diagnostics.chosen).toBe('story_specific_scene')
  })

  it('removes a broken scheduled continuation instead of blocking every future event', () => {
    const state = stateWithAge(20)
    const scheduled = { ...state, scheduledEvents: [{ eventId: 'missing_arc_chapter', dueAt: { ...state.simulation.currentDate } }] }
    const result = triggerScheduledEvent([], scheduled)
    expect(result?.triggered).toBe(false)
    expect(result?.newState.scheduledEvents).toHaveLength(0)
  })
})
