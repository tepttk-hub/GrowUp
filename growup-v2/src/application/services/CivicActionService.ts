import { v4 as uuidv4 } from 'uuid'
import type { GameState } from '../../domain/GameState'

export type CivicAction = 'report_problem' | 'vandalism' | 'petty_theft' | 'burglary' | 'fraud' | 'cybercrime'
export interface CivicActionResult { success: boolean; state: GameState; reason: string }
const clamp = (value: number) => Math.max(0, Math.min(100, value))

export function performCivicAction(state: GameState, action: CivicAction, random: () => number = Math.random): CivicActionResult {
  const age = state.simulation.exactAge.years
  if (action === 'report_problem' && age < 6) return { success: false, state, reason: 'Crianças pequenas dependem dos responsáveis para lidar com problemas legais.' }
  if (action === 'vandalism' && age < 10) return { success: false, state, reason: 'Esta ação só aparece a partir dos 10 anos.' }
  if (action === 'petty_theft' && age < 12) return { success: false, state, reason: 'Esta ação só aparece a partir da adolescência.' }
  if (action === 'burglary' && age < 16) return { success: false, state, reason: 'Esta ação criminosa só aparece a partir dos 16 anos.' }
  if (action === 'fraud' && (age < 18 || state.eraId !== 'contemporary_age')) return { success: false, state, reason: 'Fraudes financeiras exigem vida adulta e uma economia contemporânea.' }
  if (action === 'cybercrime' && (age < 18 || state.eraId !== 'contemporary_age' || state.character.attributes.intelligence < 60)) return { success: false, state, reason: 'Crime digital exige vida adulta, era contemporânea e conhecimento suficiente.' }
  const alreadyActed = state.timeline.some(entry => entry.category === 'law' && entry.occurredAt.year === state.simulation.currentDate.year && entry.occurredAt.month === state.simulation.currentDate.month && entry.occurredAt.day === state.simulation.currentDate.day)
  if (alreadyActed) return { success: false, state, reason: 'Você já tomou uma decisão legal ou clandestina hoje.' }

  const legal = action === 'report_problem'
  const gain = action === 'cybercrime' ? 3_500 : action === 'fraud' ? 1_800 : action === 'burglary' ? 900 : action === 'petty_theft' ? 120 : 0
  const caughtChance = action === 'cybercrime' ? .62 : action === 'fraud' ? .58 : action === 'burglary' ? .48 : action === 'petty_theft' ? .35 : action === 'vandalism' ? .28 : 0
  const caught = !legal && random() < caughtChance
  const money = caught ? -Math.max(250, gain * .75) : gain
  const severity = action === 'cybercrime' || action === 'fraud' ? 18 : action === 'burglary' ? 15 : action === 'petty_theft' ? 12 : 8
  const description = legal ? 'Você comunicou o problema às pessoas responsáveis e fortaleceu sua reputação cívica.' : caught ? 'A tentativa foi descoberta. Investigação, prejuízo e perda de confiança vieram imediatamente.' : action === 'vandalism' ? 'A destruição passou despercebida por enquanto, mas aumentou a tensão ao seu redor.' : 'A ação trouxe vantagem imediata, mas deixou risco, culpa e uma marca escondida na reputação.'
  return {
    success: true,
    reason: description,
    state: {
      ...state,
      finances: { ...state.finances, balance: state.finances.balance + money, annualIncome: state.finances.annualIncome + Math.max(0, money), annualExpenses: state.finances.annualExpenses + Math.max(0, -money), transactions: [...state.finances.transactions, { date: { ...state.simulation.currentDate }, description: `law.${action}`, amount: money, type: money >= 0 ? 'income' : 'expense' }] },
      character: { ...state.character, attributes: { ...state.character.attributes, morality: clamp(state.character.attributes.morality + (legal ? 5 : -severity)), stress: clamp(state.character.attributes.stress + (caught ? 14 : legal ? -2 : 6)), reputation: clamp(state.character.attributes.reputation + (legal ? 3 : caught ? -14 : -4)) } },
      reputations: { ...state.reputations, public: Math.max(-100, Math.min(100, state.reputations.public + (legal ? 4 : caught ? -12 : -3))) },
      eventFlags: [...new Set([...state.eventFlags, legal ? 'civic_reporter' : caught ? 'caught_in_crime' : 'hidden_crime', `law_action_${action}`])],
      timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'law', titleKey: legal ? 'Atitude cidadã' : caught ? 'Problema com a lei' : 'Escolha clandestina', descriptionKey: description, metadata: { action, caught, money } }],
    },
  }
}
