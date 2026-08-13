import { v4 as uuidv4 } from 'uuid'
import type { GameState } from '../../domain/GameState'

export function evaluateMortality(state: GameState, days: number, random: () => number = Math.random): GameState {
  if (state.status !== 'active') return state
  const age = state.simulation.exactAge.years
  const health = state.character.attributes.health
  const annualNaturalRisk = age < 50 ? 0 : age < 65 ? .002 : age < 75 ? .012 : age < 85 ? .045 : age < 95 ? .14 : .38
  const healthRisk = health >= 70 ? 0 : health >= 40 ? (70 - health) / 3000 : health > 0 ? (40 - health) / 300 + .1 : 1
  const riskForPeriod = Math.min(1, (annualNaturalRisk + healthRisk) * days / 365)
  const cause = health <= 0 ? 'health_failure' : random() < riskForPeriod ? (health < 35 ? 'health_failure' : 'natural_causes') : undefined
  if (!cause) return state
  const description = cause === 'health_failure' ? 'Sua saúde chegou a um estado crítico e sua vida chegou ao fim.' : 'Você faleceu por causas naturais.'
  const date = { ...state.simulation.currentDate }
  return { ...state, status: 'dead', pendingEvent: undefined, remainingAdvanceDays: 0, lifeEnd: { date, age, cause, description }, timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: date, category: 'death', titleKey: 'Fim da vida', descriptionKey: description }] }
}
