import type { GameState, RoutineState } from '../../domain/GameState'

export function normalizeRoutine(routine: RoutineState): RoutineState {
  const entries = Object.entries(routine) as Array<[keyof RoutineState, number]>
  const total = entries.reduce((sum, [, value]) => sum + Math.max(0, value), 0) || 1
  return Object.fromEntries(entries.map(([key, value]) => [key, Math.round(Math.max(0, value) / total * 100)])) as unknown as RoutineState
}

export function simulateLifeDevelopment(state: GameState, days: number): GameState {
  const months = days / 30
  const routine = normalizeRoutine(state.routine)
  const attrs = { ...state.character.attributes }
  const skillGain = (area: string, allocation: number) => allocation / 25 * months * (1 + (state.talents[area] ?? 0) / 100)
  attrs.energy = Math.max(0, Math.min(100, attrs.energy + (routine.rest - routine.work - routine.study) / 70 * months))
  attrs.stress = Math.max(0, Math.min(100, attrs.stress + (routine.work + routine.study + routine.personalProjects - routine.rest * 1.4) / 90 * months))
  attrs.health = Math.max(0, Math.min(100, attrs.health + (routine.sports + routine.rest - 30) / 100 * months))
  attrs.happiness = Math.max(0, Math.min(100, attrs.happiness + (routine.family + routine.relationship + routine.friends + routine.hobbies - routine.work) / 120 * months))
  const skills = { ...state.skills.skills }
  for (const [area, allocation] of [['work', routine.work], ['study', routine.study], ['sports', routine.sports], ['hobbies', routine.hobbies], ['projects', routine.personalProjects]] as const) {
    const existing = skills[area] ?? { level: 0, xp: 0 }
    const xp = existing.xp + skillGain(area, allocation)
    skills[area] = { level: existing.level + Math.floor(xp / 100), xp: xp % 100 }
  }
  return { ...state, character: { ...state.character, attributes: attrs }, skills: { skills } }
}
