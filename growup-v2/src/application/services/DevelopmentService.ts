import { v4 as uuidv4 } from 'uuid'
import type { GameState, LearningProfile } from '../../domain/GameState'

export const LEARNING_PROFILE_INFO: Record<LearningProfile, { name: string; description: string; strengths: string[]; challenge: string }> = {
  balanced: { name: 'Aprendizagem equilibrada', description: 'Mantém ritmo constante entre teoria e prática.', strengths: ['consistência', 'organização'], challenge: 'ganhos menos explosivos' },
  variable_attention: { name: 'Atenção variável', description: 'Alterna distração e picos intensos de interesse.', strengths: ['criatividade', 'improvisação'], challenge: 'provas longas exigem estratégia' },
  deep_focus: { name: 'Foco profundo', description: 'Aprende muito quando encontra um tema de interesse.', strengths: ['pesquisa', 'programação'], challenge: 'trocar de tarefa custa energia' },
  kinesthetic: { name: 'Aprendizagem corporal', description: 'Compreende melhor experimentando, montando e se movimentando.', strengths: ['esportes', 'habilidades práticas'], challenge: 'aulas apenas expositivas rendem menos' },
}

export function simulateDevelopment(state: GameState, previousAge: number): GameState {
  if (previousAge >= 9 || state.simulation.exactAge.years < 9 || state.development.learningProfileRevealed) return state
  const profile = state.development.learningProfile
  const bonuses: Record<LearningProfile, Record<string, number>> = {
    balanced: { discipline: 6 }, variable_attention: { creativity: 8, improvisation: 5 },
    deep_focus: { research: 8, programming: 5 }, kinesthetic: { athleticism: 7, coordination: 6 },
  }
  const talents = { ...state.talents }
  Object.entries(bonuses[profile]).forEach(([id, value]) => { talents[id] = Math.min(100, (talents[id] ?? 0) + value) })
  return {
    ...state, talents,
    development: { ...state.development, learningProfileRevealed: true },
    timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'education', titleKey: '🧠 Seu jeito de aprender ficou mais claro', descriptionKey: `${LEARNING_PROFILE_INFO[profile].name}: ${LEARNING_PROFILE_INFO[profile].description}` }],
  }
}
