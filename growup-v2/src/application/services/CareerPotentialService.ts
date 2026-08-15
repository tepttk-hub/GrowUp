import type { GameState } from '../../domain/GameState'

const PATHS = [
  { id: 'sports', name: 'Esportes', icon: '⚽', signals: ['football', 'athleticism', 'coordination', 'reflexes'] },
  { id: 'technology', name: 'Tecnologia', icon: '💻', signals: ['programming', 'logic', 'engineering', 'research'] },
  { id: 'creative', name: 'Criatividade', icon: '🎨', signals: ['creativity', 'design', 'acting', 'writing', 'music'] },
  { id: 'care', name: 'Cuidado e ciência', icon: '🩺', signals: ['caregiving', 'biology', 'research', 'empathy'] },
  { id: 'leadership', name: 'Liderança e negócios', icon: '🧭', signals: ['leadership', 'organization', 'social', 'strategy'] },
]

export function getCareerDirections(state: GameState) {
  return PATHS.map(path => {
    const values = path.signals.map(signal => Math.max(state.talents[signal] ?? 0, state.skills.skills[signal]?.level ?? 0))
    const score = Math.round(values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length))
    return { ...path, score, evidence: path.signals.filter(signal => Math.max(state.talents[signal] ?? 0, state.skills.skills[signal]?.level ?? 0) > 0) }
  }).sort((a, b) => b.score - a.score)
}

export function getButterflyEvidence(state: GameState): string[] {
  return state.development.butterflyMoments.slice(-4).reverse().map(moment => Object.keys(moment.effects).join(', ')).filter(Boolean)
}
