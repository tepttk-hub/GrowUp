import { startNewLife } from '../src/application/services/NewLifeService'
import { advanceTime } from '../src/application/services/TimeAdvanceService'
import { pickAndTriggerEvent, resolveEventChoice } from '../src/application/services/EventEngine'
import { GAME_EVENTS } from '../src/data/events/GameEventCatalog'
import { JOBS_SEED } from '../src/data/careers/jobs-seed'
import { ERA_DEFINITIONS } from '../src/domain/eras/EraDefinition'
import { canApplyForJob, hireCharacter } from '../src/application/services/CareerService'
import { enrollInEducation, joinEducationClub, studyAtSchool } from '../src/application/services/EducationService'
import { meetNewPerson } from '../src/application/services/PhoneService'
import { performCivicAction } from '../src/application/services/CivicActionService'
import { applyRoutinePreset } from '../src/application/services/WellbeingService'
import type { GameState } from '../src/domain/GameState'

const seededPRNG = (seed: number) => {
  let state = (seed ^ 0x6D2B79F5) >>> 0
  return () => {
    state = (Math.imul(state ^ (state >>> 15), state | 1)) >>> 0
    state = (state + Math.imul(state ^ (state >>> 7), state | 61)) >>> 0
    return ((state ^ (state >>> 14)) >>> 0) / 4294967296
  }
}

function resolvePendingEvents(state: GameState, random: () => number) {
  let currentState = state
  while (currentState.pendingEvent) {
    const pending = currentState.pendingEvent
    const choiceIndex = Math.floor(random() * pending.choices.length)
    const choice = pending.choices[choiceIndex] || pending.choices[0]!
    currentState = resolveEventChoice(currentState, choice.id)
  }
  return currentState
}

let ok = 0
let failed = 0

for (let index = 0; index < 100; index++) {
  const seed = index + 1000
  const random = seededPRNG(seed)

  let archetype = 'random'
  const archetypeRoll = index % 100
  if (archetypeRoll < 30) archetype = 'random'
  else if (archetypeRoll < 50) archetype = 'career'
  else if (archetypeRoll < 65) archetype = 'family'
  else if (archetypeRoll < 75) archetype = 'education'
  else if (archetypeRoll < 85) archetype = 'finance'
  else if (archetypeRoll < 90) archetype = 'migration'
  else if (archetypeRoll < 95) archetype = 'crime'
  else archetype = 'extreme'

  const modeKeys: Array<'normal' | 'random' | 'famous' | 'ww2'> = ['normal', 'random', 'famous', 'ww2']
  const modeId = modeKeys[index % modeKeys.length]!
  const era = ERA_DEFINITIONS[index % ERA_DEFINITIONS.length]!
  const countryId = era.availableCountryIds[index % era.availableCountryIds.length] || 'generic'
  const gender = index % 2 === 0 ? 'male' : 'female'
  const birthYear = era.startYear + (index % Math.max(1, (era.endYear - era.startYear - 50)))

  try {
    let state = startNewLife({
      modeId,
      eraId: modeId === 'ww2' ? 'ww2' : era.id,
      birthYear: modeId === 'ww2' ? 1920 : birthYear,
      countryId,
      gender,
      random,
    })

    if (archetype === 'career') state = applyRoutinePreset(state, 'ambitious')
    else if (archetype === 'family') state = applyRoutinePreset(state, 'connected')
    else if (archetype === 'extreme') state = applyRoutinePreset(state, 'recovery')
    else state = applyRoutinePreset(state, 'balanced')

    const maxYears = modeId === 'ww2' ? 6 : 100

    for (let yearStep = 0; yearStep < maxYears && state.status === 'active'; yearStep++) {
      state = resolvePendingEvents(state, random)
      const advanceDays = modeId === 'ww2' ? 30 : 365
      const advanceRes = advanceTime(state, advanceDays)
      state = advanceRes.newState
      state = resolvePendingEvents(state, random)

      const currentAge = state.simulation.exactAge.years

      if (currentAge >= 6 && currentAge <= 22 && !state.education.isEnrolled && (archetype === 'education' || archetype === 'career')) {
        const eduRes = enrollInEducation(state)
        if (eduRes.success && eduRes.newState) {
          state = eduRes.newState
          if (archetype === 'education') {
            const clubRes = joinEducationClub(state, 'academic')
            if (clubRes.success && clubRes.newState) state = clubRes.newState
          }
        }
      }

      if (state.education.isEnrolled && currentAge >= 6) {
        if (random() < 0.5) {
          const studyRes = studyAtSchool(state)
          if (studyRes.success && studyRes.newState) state = studyRes.newState
        }
      }

      if (currentAge >= 16 && !state.career.jobId) {
        const availableJobs = JOBS_SEED.filter(j => j.eraIds.length === 0 || j.eraIds.includes(state.eraId || era.id))
        const targetJob = availableJobs[index % Math.max(1, availableJobs.length)]
        if (targetJob) {
          const eligibility = canApplyForJob(targetJob, state)
          if (eligibility.canApply) {
            state = hireCharacter(state, targetJob)
          }
        }
      }

      if (archetype === 'crime' && currentAge >= 12) {
        const crimeAction = currentAge >= 18 ? 'fraud' : 'petty_theft'
        const crimeRes = performCivicAction(state, crimeAction, random)
        if (crimeRes.success && crimeRes.state) state = crimeRes.state
      }

      if (currentAge >= 12 && (archetype === 'family' || random() < 0.2)) {
        const meetRes = meetNewPerson(state, random)
        if (meetRes.success && meetRes.state) state = meetRes.state
      }

      const eventResult = pickAndTriggerEvent(GAME_EVENTS, state, random)
      state = eventResult.newState
      state = resolvePendingEvents(state, random)
    }

    ok++
  } catch (err: any) {
    failed++
    console.error(`FAILED life ${index} (seed ${seed}):`, err.message)
  }
}

console.log(`RESULTS: ${ok} succeeded, ${failed} failed out of 100.`)
