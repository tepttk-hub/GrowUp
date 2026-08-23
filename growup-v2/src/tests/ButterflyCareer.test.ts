import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { resolveEventChoice } from '../application/services/EventEngine'
import { BUTTERFLY_EVENTS } from '../data/events/butterfly-events'
import { canTakeAnnualExam, takeAnnualExam } from '../application/services/EducationService'
import { prepareFootballMatch, resolveFootballShot, trainFootball } from '../application/services/FootballCareerService'
import { hireCharacter, simulateCareer } from '../application/services/CareerService'
import { JOBS_SEED } from '../data/careers/jobs-seed'
import { simulateDevelopment } from '../application/services/DevelopmentService'

const aged = (age: number) => {
  const state = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', birthYear: 2000, random: () => .5 })
  return { ...state, simulation: { ...state.simulation, currentDate: { year: 2000 + age, month: 6, day: 1 }, exactAge: { years: age, months: 5, days: 0 } } }
}

describe('Butterfly careers and playable work', () => {
  it('turns an early ball choice into persistent football potential', () => {
    const state = aged(7)
    const event = BUTTERFLY_EVENTS.find(item => item.id === 'butterfly_ball_from_sky')!
    const pending = { ...state, pendingEvent: { eventId: event.id, titleKey: event.titleKey, descriptionKey: event.descriptionKey, tone: event.tone, category: event.category, importance: event.importance, frequency: event.frequency, choices: event.choices, triggeredAt: state.simulation.currentDate } }
    const result = resolveEventChoice(pending, 'control')
    expect(result.talents.football).toBe(14)
    expect(result.development.butterflyMoments).toHaveLength(1)
    expect(result.eventFlags).toContain('childhood_ball_control')
  })

  it('reveals a learning profile only when age nine is crossed', () => {
    const state = { ...aged(9), development: { ...aged(9).development, learningProfile: 'kinesthetic' as const } }
    const revealed = simulateDevelopment(state, 8)
    expect(revealed.development.learningProfileRevealed).toBe(true)
    expect(revealed.talents.coordination).toBeGreaterThan(0)
  })

  it('allows one optional exam per school year', () => {
    const state = { ...aged(12), education: { ...aged(12).education, isEnrolled: true, level: 'primary' as const, examHistory: [] } }
    expect(canTakeAnnualExam(state).allowed).toBe(true)
    const tested = takeAnnualExam(state, 'prepared', () => .5).newState!
    expect(tested.education.examHistory).toHaveLength(1)
    expect(tested.education.examHistory[0]!.score).toBeGreaterThan(0)
    expect(canTakeAnnualExam(tested).allowed).toBe(false)
  })

  it('creates an interactive football match and resolves a shot', () => {
    const job = JOBS_SEED.find(item => item.id === 'football_player')!
    const hired = hireCharacter({ ...aged(18), talents: { football: 30 }, skills: { skills: { athleticism: { level: 40, xp: 0 } } } }, job)
    const prepared = prepareFootballMatch(hired).state
    expect(prepared.career.football?.pendingMatch).toBeDefined()
    const result = resolveFootballShot(prepared, 'center', () => 0)
    expect(result.scored).toBe(true)
    expect(result.state.career.football?.goals).toBe(1)
    expect(result.state.career.football?.pendingMatch).toBeUndefined()
  })

  it('offers a match situation, goalkeeper reading and shot style', () => {
    const job = JOBS_SEED.find(item => item.id === 'football_player')!
    const hired = hireCharacter({ ...aged(18), talents: { football: 30 }, skills: { skills: { athleticism: { level: 40, xp: 0 } } } }, job)
    const prepared = prepareFootballMatch(hired).state
    expect(prepared.career.football?.pendingMatch?.situation).toBeDefined()
    expect(prepared.career.football?.pendingMatch?.goalkeeperBias).toBeDefined()
    const result = resolveFootballShot(prepared, 'top_right', 'chip', () => 0)
    expect(result.success).toBe(true)
    expect(result.state.timeline.at(-1)?.metadata?.style).toBe('chip')
  })

  it('simulates matches when months are skipped', () => {
    const job = JOBS_SEED.find(item => item.id === 'football_player')!
    const hired = hireCharacter({ ...aged(18), talents: { football: 30 }, skills: { skills: { athleticism: { level: 40, xp: 0 } } } }, job)
    const simulated = simulateCareer(hired, 180)
    expect(simulated.career.football?.matchesPlayed).toBeGreaterThan(20)
    expect(simulated.career.football?.goals).toBeGreaterThan(0)
  })

  it('gives football a daily training loop with distinct preparation and recovery', () => {
    const job = JOBS_SEED.find(item => item.id === 'football_player')!
    const hired = hireCharacter({ ...aged(18), talents: { football: 30 }, skills: { skills: { athleticism: { level: 40, xp: 0 } } } }, job)
    const finishing = trainFootball(hired, 'finishing')
    expect(finishing.success).toBe(true)
    expect(finishing.state.talents.football).toBeGreaterThan(hired.talents.football!)
    expect(finishing.state.timeline.at(-1)?.metadata?.focus).toBe('finishing')
    expect(trainFootball(finishing.state, 'fitness').success).toBe(false)

    const injured = { ...hired, simulation: { ...hired.simulation, dayOfSimulation: 2 }, career: { ...hired.career, lastActionAtDay: 1, football: { ...hired.career.football!, injuryDaysRemaining: 12, condition: 55 } } }
    expect(trainFootball(injured, 'fitness').success).toBe(false)
    const recovery = trainFootball(injured, 'recovery')
    expect(recovery.success).toBe(true)
    expect(recovery.state.career.football?.injuryDaysRemaining).toBe(8)
    expect(recovery.state.career.football?.condition).toBeGreaterThan(55)
  })
})
