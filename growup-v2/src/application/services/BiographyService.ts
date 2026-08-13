import type { GameState } from '../../domain/GameState'

export interface BiographyEntry { year: number; age: number; text: string }

export function buildLifeDiary(state: GameState): BiographyEntry[] {
  const memories = state.narrative.memories.map(memory => ({ year: memory.occurredAt.year, age: memory.ageYears, text: memory.description }))
  const timeline = state.timeline.filter(entry => ['birth','education','career','relationship','achievement'].includes(entry.category)).map(entry => ({ year: entry.occurredAt.year, age: Math.max(0, entry.occurredAt.year - state.character.birthDate.year), text: entry.titleKey }))
  return [...memories, ...timeline].sort((a, b) => a.year - b.year).filter((entry, index, all) => index === all.findIndex(candidate => candidate.year === entry.year && candidate.text === entry.text))
}

export function generateBiography(state: GameState): string {
  const name = `${state.character.name}${state.character.surname ? ` ${state.character.surname}` : ''}`
  const diary = buildLifeDiary(state)
  const highlights = diary.filter(entry => state.narrative.memories.some(memory => memory.description === entry.text && (memory.importance === 'alta' || memory.importance === 'critica' || memory.permanent)))
  const career = state.career.jobTitle ? ` Trabalhou como ${state.career.jobTitle}.` : ''
  const relationships = state.npcs.filter(npc => npc.affinity >= 40).map(npc => npc.name).slice(0, 3)
  const people = relationships.length ? ` Pessoas marcantes em sua trajetória incluíram ${relationships.join(', ')}.` : ''
  const story = highlights.map(entry => `Em ${entry.year}, aos ${entry.age} anos, ${entry.text}`).join(' ')
  return `${name} nasceu em ${state.character.birthDate.year}, em ${state.character.countryId}.${career}${people}${story ? ` ${story}` : ''}`
}
