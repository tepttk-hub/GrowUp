import { describe, it, expect } from 'vitest'
import { performActivity, isActivityOnCooldown } from '../application/services/ActivityService'
import { startNewLife } from '../application/services/NewLifeService'
import { ACTIVITIES_SEED } from '../data/activities/activities-seed'

function stateWithAge(age: number, eraId = 'contemporary_age') {
  const state = startNewLife({ modeId: 'normal', eraId, birthYear: 1990 })
  return {
    ...state,
    eraId,
    simulation: {
      ...state.simulation,
      exactAge: { years: age, months: 0, days: 0 },
    },
  }
}

describe('ActivityService', () => {
  const playActivity = ACTIVITIES_SEED.find(a => a.id === 'play')!
  const readingActivity = ACTIVITIES_SEED.find(a => a.id === 'reading')!
  const swordsActivity = ACTIVITIES_SEED.find(a => a.id === 'swordsmanship')!
  const militaryActivity = ACTIVITIES_SEED.find(a => a.id === 'military_training')!

  it('blocks activity below minimum age', () => {
    const state = stateWithAge(3)
    const result = performActivity(playActivity, state)
    expect(result.success).toBe(false)
    expect(result.reason).toBeTruthy()
  })

  it('allows activity at minimum age', () => {
    const state = stateWithAge(6)
    const result = performActivity(readingActivity, state)
    expect(result.success).toBe(true)
  })

  it('blocks swordsmanship in contemporary era', () => {
    const state = stateWithAge(16)
    const result = performActivity(swordsActivity, state)
    expect(result.success).toBe(false)
    // Blocked because swordsmanship is only for middle_ages/exploration_age eras
    // (age check passes at 16, era check fires and blocks it)
    expect(result.reason).toBeTruthy()
  })

  it('improves skills after performing activity', () => {
    const state = stateWithAge(8)
    const result = performActivity(readingActivity, state)
    expect(result.success).toBe(true)
    expect(result.newState?.skills.skills['literacy']).toBeDefined()
    expect(result.newState!.skills.skills['literacy']!.xp).toBeGreaterThan(0)
  })

  it('adds timeline entry with correct date', () => {
    const state = stateWithAge(8)
    const before = state.timeline.length
    const result = performActivity(readingActivity, state)
    expect(result.newState!.timeline.length).toBe(before + 1)
    const entry = result.newState!.timeline.at(-1)!
    expect(entry.occurredAt).toEqual(state.simulation.currentDate)
  })

  it('blocks WW2-only activity in normal mode', () => {
    const state = stateWithAge(20)
    const result = performActivity(militaryActivity, state)
    expect(result.success).toBe(false)
  })

  it('activity cooldown is set after use', () => {
    const state = stateWithAge(10)
    const activity = ACTIVITIES_SEED.find(a => a.id === 'team_sports')!
    const result = performActivity(activity, state)
    expect(result.success).toBe(true)
    const onCooldown = isActivityOnCooldown(activity, result.newState!)
    expect(onCooldown).toBe(true)
  })

  it('deducts money cost', () => {
    const base = stateWithAge(10)
    const state = { ...base, finances: { ...base.finances, balance: 100 } }
    const music = ACTIVITIES_SEED.find(a => a.id === 'music')!
    const before = state.finances.balance
    const result = performActivity(music, state)
    expect(result.success).toBe(true)
    expect(result.newState!.finances.balance).toBe(before - music.moneyCost)
  })

  it('keeps a free activity available while the player is in debt', () => {
    const base = stateWithAge(10)
    const state = { ...base, finances: { ...base.finances, balance: -500 } }
    const sports = ACTIVITIES_SEED.find(a => a.id === 'team_sports')!
    expect(sports.moneyCost).toBe(0)
    expect(performActivity(sports, state).success).toBe(true)
  })

  it('spends energy and improves wellbeing', () => {
    const state = stateWithAge(10)
    const result = performActivity(readingActivity, state)
    expect(result.success).toBe(true)
    expect(result.newState!.character.attributes.energy).toBe(state.character.attributes.energy - readingActivity.energyCost)
    expect(result.newState!.wellbeing.mental).toBeGreaterThan(state.wellbeing.mental)
  })

  it('blocks an activity when energy is insufficient', () => {
    const base = stateWithAge(10)
    const state = { ...base, character: { ...base.character, attributes: { ...base.character.attributes, energy: 0 } } }
    const result = performActivity(readingActivity, state)
    expect(result.success).toBe(false)
    expect(result.reason).toContain('Energia')
  })
})
