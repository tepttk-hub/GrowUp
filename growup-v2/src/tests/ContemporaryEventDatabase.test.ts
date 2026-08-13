import { describe, expect, it } from 'vitest'
import { CONTEMPORARY_EVENTS, EventDatabase } from '../data/events/EventDatabase'

describe('Contemporary EventDatabase', () => {
  it('loads exactly 1000 valid unique events', () => {
    const report = EventDatabase.validate()
    expect(report.errors).toEqual([])
    expect(report.total).toBe(1000)
    expect(new Set(CONTEMPORARY_EVENTS.map(event => event.id)).size).toBe(1000)
  })

  it('gives every event exactly four meaningful choices', () => {
    for (const event of CONTEMPORARY_EVENTS) {
      expect(event.choices).toHaveLength(4)
      expect(new Set(event.choices.map(choice => choice.textKey)).size).toBe(4)
      expect(event.choices.every(choice => choice.textKey.trim().length > 12)).toBe(true)
    }
  })

  it('keeps every future-event reference resolvable', () => {
    const ids = new Set(CONTEMPORARY_EVENTS.map(event => event.id))
    const references = CONTEMPORARY_EVENTS.flatMap(event => event.choices.map(choice => choice.futureEvent?.eventId).filter(Boolean))
    expect(references.length).toBeGreaterThanOrEqual(190)
    expect(references.every(id => ids.has(id!))).toBe(true)
  })

  it('matches the requested category ranges', () => {
    const expected: Record<string, number> = { cotidiano:80, familia:80, escola:80, universidade:70, carreira:120, dinheiro:70, social:70, relacionamentos:70, tecnologia:60, esportes:50, fama:50, sociedade:50, viagens:40, negocios:40, life_events:40, rare_events:30 }
    for (const [category, count] of Object.entries(expected)) {
      expect(CONTEMPORARY_EVENTS.filter(event => event.category === category)).toHaveLength(count)
    }
  })
})
