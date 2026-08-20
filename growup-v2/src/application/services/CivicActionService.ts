import { v4 as uuidv4 } from 'uuid'
import type { GameState } from '../../domain/GameState'

export type CivicAction = 'report_problem' | 'petty_theft' | 'fraud'
export interface CivicActionResult { success: boolean; state: GameState; reason: string }
const clamp = (value: number) => Math.max(0, Math.min(100, value))

export function performCivicAction(state: GameState, action: CivicAction, random: () => number = Math.random): CivicActionResult {
  const age = state.simulation.exactAge.years
  if (action === 'report_problem' && age < 6) return { success: false, state, reason: 'Crianças pequenas dependem dos responsáveis para lidar com problemas legais.' }
  if (action === 'petty_theft' && age < 12) return { success: false, state, reason: 'Esta ação só aparece a partir da adolescência.' }
  if (action === 'fraud' && (age < 18 || state.eraId !== 'contemporary_age')) return { success: false, state, reason: 'Fraudes financeiras exigem vida adulta e uma economia contemporânea.' }
  const alreadyActed = state.timeline.some(entry => entry.category === 'law' && entry.occurredAt.year === state.simulation.currentDate.year && entry.occurredAt.month === state.simulation.currentDate.month && entry.occurredAt.day === state.simulation.currentDate.day)
  if (alreadyActed) return { success: false, state, reason: 'Você já tomou uma decisão legal ou clandestina hoje.' }

  const legal = action === 'report_problem'
  const gain = action === 'fraud' ? 1800 : action === 'petty_theft' ? 120 : 0
  const caughtChance = action === 'fraud' ? .58 : action === 'petty_theft' ? .35 : 0
  const caught = !legal && random() < caughtChance
  const money = caught ? -Math.max(250, gain * .75) : gain
  const description = legal ? 'Você comunicou o problema às pessoas responsáveis e fortaleceu sua reputação cívica.' : caught ? 'A tentativa foi descoberta. Multas, estresse e perda de confiança vieram imediatamente.' : 'A ação trouxe dinheiro rápido, mas deixou risco, culpa e uma marca na reputação.'
  return {
    success: true,
    reason: description,
    state: {
      ...state,
      finances: { ...state.finances, balance: state.finances.balance + money, annualIncome: state.finances.annualIncome + Math.max(0, money), annualExpenses: state.finances.annualExpenses + Math.max(0, -money), transactions: [...state.finances.transactions, { date: { ...state.simulation.currentDate }, description: `law.${action}`, amount: money, type: money >= 0 ? 'income' : 'expense' }] },
      character: { ...state.character, attributes: { ...state.character.attributes, morality: clamp(state.character.attributes.morality + (legal ? 5 : -12)), stress: clamp(state.character.attributes.stress + (caught ? 14 : legal ? -2 : 6)), reputation: clamp(state.character.attributes.reputation + (legal ? 3 : caught ? -14 : -4)) } },
      reputations: { ...state.reputations, public: Math.max(-100, Math.min(100, state.reputations.public + (legal ? 4 : caught ? -12 : -3))) },
      eventFlags: [...new Set([...state.eventFlags, legal ? 'civic_reporter' : caught ? 'caught_in_crime' : 'hidden_crime'])],
      timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'law', titleKey: legal ? 'Atitude cidadã' : caught ? 'Problema com a lei' : 'Escolha clandestina', descriptionKey: description, metadata: { action, caught, money } }],
    },
  }
}
