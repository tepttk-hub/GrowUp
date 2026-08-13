import { describe, expect, it, vi } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { getEligibleEvents, pickAndTriggerEvent, resolveEventChoice } from '../application/services/EventEngine'
import { EMERGENT_LIFE_EVENTS } from '../data/events/emergent-life-events'
import { simulateLifeDevelopment } from '../application/services/LifeDevelopmentService'
import { buildLifeDiary, generateBiography } from '../application/services/BiographyService'

describe('Emergent narrative systems', () => {
  it('creates a persistent NPC, contact, memory, flag and delayed consequence from one choice', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.1)
    let state = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', birthYear: 2001 })
    state = { ...state, education: { ...state.education, isEnrolled: true, level: 'primary' }, simulation: { ...state.simulation, exactAge: { years: 8, months: 0, days: 0 }, currentDate: { year: 2009, month: 1, day: 1 } } }
    state = pickAndTriggerEvent([EMERGENT_LIFE_EVENTS[0]!], state).newState
    state = resolveEventChoice(state, 'befriend')
    expect(state.npcs.find(npc => npc.id === 'lucas_school_friend')?.simulationTier).toBe('close')
    expect(state.contacts[0]).toMatchObject({ npcId: 'lucas_school_friend', strength: 30 })
    expect(state.eventFlags).toContain('helped_lucas_school')
    expect(state.narrative.memories.some(memory => memory.permanent)).toBe(true)
    expect(state.scheduledEvents[0]?.eventId).toBe('emergent_lucas_project')
    vi.restoreAllMocks()
  })

  it('keeps later chain events unavailable without the old decision', () => {
    const state = startNewLife({ modeId: 'normal', eraId: 'contemporary_age' })
    const result = getEligibleEvents([EMERGENT_LIFE_EVENTS[1]!], { ...state, simulation: { ...state.simulation, exactAge: { years: 16, months: 0, days: 0 }, currentDate: { year: 2006, month: 1, day: 1 } }, education: { ...state.education, isEnrolled: true } })
    expect(result.eligible).toHaveLength(0)
  })

  it('makes effort and talent multiply rather than replace one another', () => {
    const base = startNewLife({ modeId: 'normal' })
    const noEffort = simulateLifeDevelopment({ ...base, talents: { sports: 90 }, routine: { ...base.routine, sports: 0, rest: 50 } }, 180)
    const dedicated = simulateLifeDevelopment({ ...base, talents: { sports: 20 }, routine: { ...base.routine, sports: 40, rest: 10 } }, 180)
    expect(dedicated.skills.skills.sports!.xp).toBeGreaterThan(noEffort.skills.skills.sports!.xp)
  })

  it('builds a factual diary and biography only from saved state', () => {
    const state = startNewLife({ modeId: 'normal', birthYear: 1990, characterName: 'Ana' })
    state.narrative.memories.push({ id:'m1', occurredAt:{year:2013,month:4,day:2}, ageYears:23, peopleIds:[], category:'business', importance:'alta', description:'abriu sua primeira empresa.', emotion:'orgulho', permanent:true })
    expect(buildLifeDiary(state).some(entry => entry.year === 2013)).toBe(true)
    expect(generateBiography(state)).toContain('abriu sua primeira empresa.')
  })
})
