import { describe, expect, it } from 'vitest'
import { LIFE_STORY_ARCS } from '../data/events/LifeStoryArcs'
import { getEligibleEvents, resolveEventChoice } from '../application/services/EventEngine'
import { startNewLife } from '../application/services/NewLifeService'

describe('chained life stories', () => {
  it('keeps a sequel locked until the earlier choice creates its person and memory', () => {
    const initial = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', birthYear: 2000, random: () => .5 })
    const child = { ...initial, simulation: { ...initial.simulation, currentDate: { year: 2008, month: 1, day: 1 }, exactAge: { years: 8, months: 0, days: 0 } }, education: { ...initial.education, isEnrolled: true, level: 'primary' as const } }
    expect(getEligibleEvents(LIFE_STORY_ARCS, child).eligible.some(event => event.id === 'arc_science_fair')).toBe(false)
    const first = LIFE_STORY_ARCS[0]!
    const started = resolveEventChoice({ ...child, pendingEvent: { eventId: first.id, titleKey: first.titleKey, descriptionKey: first.descriptionKey, tone: first.tone, choices: first.choices, triggeredAt: child.simulation.currentDate } }, 'return')
    expect(started.eventFlags).toContain('ana_science_friend')
    expect(started.npcs.some(npc => npc.id === 'ana_science_friend')).toBe(true)
    expect(started.scheduledEvents.some(event => event.eventId === 'arc_science_fair')).toBe(true)
  })
})
