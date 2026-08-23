import type { GameState } from '../../domain/GameState'
import type { ActivityDefinition } from '../../domain/activities/ActivityDefinition'
import { addDays, compareDates } from '../../domain/time/SimulationDate'
import { v4 as uuidv4 } from 'uuid'

export interface ActivityResult {
  success: boolean
  reason?: string
  newState?: GameState
}

export function getActivityCooldownKey(activityId: string): string {
  return `cooldown_${activityId}`
}

export function isActivityOnCooldown(
  activity: ActivityDefinition,
  state: GameState,
): boolean {
  if (activity.cooldownDays === 0) return false
  const key = getActivityCooldownKey(activity.id)
  const cooldownDateRaw = (state.activities as unknown as Record<string, unknown>)[key]
  if (!cooldownDateRaw) return false
  const cooldownDate = cooldownDateRaw as import('../../domain/time/SimulationDate').SimulationDate
  return compareDates(state.simulation.currentDate, cooldownDate) < 0
}

export function performActivity(
  activity: ActivityDefinition,
  state: GameState,
): ActivityResult {
  const age = state.simulation.exactAge.years

  // Age check
  if (age < activity.minAge) {
    return { success: false, reason: activity.lockReason ?? `activity.lock.min_age_${activity.minAge}` }
  }
  if (age > activity.maxAge) {
    return { success: false, reason: 'activity.lock.too_old' }
  }

  // Era check
  if (activity.eraIds.length > 0 && state.eraId && !activity.eraIds.includes(state.eraId)) {
    return { success: false, reason: activity.lockReason ?? 'activity.lock.not_in_era' }
  }

  // Mode check
  if (activity.modeIds.length > 0 && !activity.modeIds.includes(state.modeId)) {
    return { success: false, reason: 'activity.lock.not_in_mode' }
  }

  // Cooldown check
  if (isActivityOnCooldown(activity, state)) {
    return { success: false, reason: 'activity.lock.on_cooldown' }
  }

  // Money check
  // A negative balance must never lock activities that are genuinely free.
  if (activity.moneyCost > 0 && state.finances.balance < activity.moneyCost) {
    return { success: false, reason: 'activity.lock.insufficient_funds' }
  }

  if (state.character.attributes.energy < activity.energyCost) {
    return { success: false, reason: 'Energia insuficiente para esta atividade.' }
  }

  // Skill requirement check
  if (activity.requirements.skills) {
    for (const [skillId, required] of Object.entries(activity.requirements.skills)) {
      const current = state.skills.skills[skillId]?.level ?? 0
      if (current < required) {
        return { success: false, reason: `activity.lock.requires_skill_${skillId}_${required}` }
      }
    }
  }

  // Apply skill effects
  const newSkills = { ...state.skills.skills }
  for (const [skillId, gain] of Object.entries(activity.skillEffects)) {
    const existing = newSkills[skillId] ?? { level: 0, xp: 0 }
    const newXp = existing.xp + gain
    const newLevel = existing.level + Math.floor(newXp / 100)
    newSkills[skillId] = { level: newLevel, xp: newXp % 100 }
  }

  // Apply habit effects
  const newHabits = { ...state.habits.habits }
  for (const [habitId, gain] of Object.entries(activity.habitEffects)) {
    const existing = newHabits[habitId] ?? { level: 0, progress: 0 }
    newHabits[habitId] = { level: existing.level, progress: existing.progress + gain }
  }

  // Set cooldown
  const cooldownKey = getActivityCooldownKey(activity.id)
  const cooldownUntil = activity.cooldownDays > 0
    ? addDays(state.simulation.currentDate, activity.cooldownDays)
    : null

  // Timeline entry
  const entry = {
    id: uuidv4(),
    lifeId: state.lifeId,
    occurredAt: { ...state.simulation.currentDate },
    category: 'activity',
    titleKey: activity.titleKey,
    descriptionKey: activity.descriptionKey,
    metadata: { activityId: activity.id },
  }

  const activitiesExtra: Record<string, unknown> = {}
  if (cooldownUntil) activitiesExtra[cooldownKey] = cooldownUntil
  const newTalents = { ...state.talents }
  if (activity.id === 'team_sports') {
    newTalents.football = Math.min(100, (newTalents.football ?? 0) + 2)
    newTalents.coordination = Math.min(100, (newTalents.coordination ?? 0) + 1)
  }
  if (activity.id === 'coding') newTalents.programming = Math.min(100, (newTalents.programming ?? 0) + 2)

  const newState: GameState = {
    ...state,
    skills: { skills: newSkills },
    habits: { habits: newHabits },
    finances: { ...state.finances, balance: state.finances.balance - activity.moneyCost },
    character: {
      ...state.character,
      attributes: {
        ...state.character.attributes,
        energy: Math.max(0, state.character.attributes.energy - activity.energyCost),
        happiness: Math.min(100, state.character.attributes.happiness + Math.max(1, Math.round(activity.energyCost / 12))),
        stress: Math.max(0, state.character.attributes.stress - (activity.id === 'meditation' ? 12 : 2)),
      },
    },
    wellbeing: {
      ...state.wellbeing,
      physical: Math.min(100, state.wellbeing.physical + (activity.id.includes('sport') || activity.id.includes('training') ? 5 : 1)),
      mental: Math.min(100, state.wellbeing.mental + (activity.id === 'meditation' || activity.id === 'reading' || activity.id === 'music' ? 5 : 2)),
      belonging: Math.min(100, state.wellbeing.belonging + (activity.id === 'play' || activity.id.includes('team') ? 5 : 1)),
      purpose: Math.min(100, state.wellbeing.purpose + 3),
    },
    talents: newTalents,
    timeline: [...state.timeline, entry],
    activities: { ...state.activities, ...activitiesExtra } as GameState['activities'],
  }

  return { success: true, newState }
}
