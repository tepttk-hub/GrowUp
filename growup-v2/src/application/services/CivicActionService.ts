import { v4 as uuidv4 } from 'uuid'
import type { GameState } from '../../domain/GameState'
import { applyBalanceDelta } from '../../domain/finances/FinanceRules'

export type CivicAction = 'report_problem' | 'vandalism' | 'petty_theft' | 'burglary' | 'fraud' | 'cybercrime'
export interface CivicActionResult { success: boolean; state: GameState; reason: string }
const clamp = (value: number) => Math.max(0, Math.min(100, value))

export function performCivicAction(state: GameState, action: CivicAction, random: () => number = Math.random): CivicActionResult {
  const age = state.simulation.exactAge.years
  const legalState = state.legal ?? { heat: 0, underInvestigation: false, criminalRecord: false, convictions: [] }
  if ((legalState.incarceratedUntilDay ?? 0) > state.simulation.dayOfSimulation) return { success: false, state, reason: 'Você está cumprindo uma sentença e não pode realizar esta ação agora.' }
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
  const baseCaughtChance = action === 'cybercrime' ? .62 : action === 'fraud' ? .58 : action === 'burglary' ? .48 : action === 'petty_theft' ? .35 : action === 'vandalism' ? .28 : 0
  const caughtChance = Math.min(.95, baseCaughtChance + legalState.heat / 400 + legalState.convictions.length * .04)
  const caught = !legal && random() < caughtChance
  const fine = caught ? Math.max(250, Math.round(gain * .75 + legalState.convictions.length * 180)) : 0
  const money = caught ? -fine : gain
  const severity = action === 'cybercrime' || action === 'fraud' ? 18 : action === 'burglary' ? 15 : action === 'petty_theft' ? 12 : 8
  const sentenceDays = caught && age >= 16
    ? action === 'cybercrime' || action === 'fraud' ? 180 + legalState.convictions.length * 90 : action === 'burglary' ? 120 : action === 'petty_theft' ? 30 : 0
    : 0
  const nextHeat = legal ? Math.max(0, legalState.heat - 12) : Math.min(100, legalState.heat + (caught ? severity * 2 : severity))
  const description = legal
    ? 'Você comunicou o problema às pessoas responsáveis. A cooperação reduziu a atenção sobre você e fortaleceu sua reputação cívica.'
    : caught
      ? age < 16
        ? `A ação foi descoberta. Seus responsáveis foram chamados, houve uma reparação de ${fine} e sua confiança pública caiu.`
        : `A investigação reuniu provas. Você recebeu multa de ${fine}${sentenceDays ? ` e uma sentença de ${sentenceDays} dias` : ''}.`
      : action === 'vandalism'
        ? 'O dano não foi ligado a você, mas testemunhas deixaram a investigação mais atenta.'
        : 'A ação trouxe vantagem imediata, mas deixou evidências e aumentou o risco de uma investigação futura.'
  const conviction = caught && age >= 16
    ? { action, occurredAt: { ...state.simulation.currentDate }, fine, sentenceDays }
    : undefined
  return {
    success: true,
    reason: description,
    state: {
      ...state,
      finances: { ...state.finances, balance: applyBalanceDelta(state.finances.balance, money, age), annualIncome: state.finances.annualIncome + Math.max(0, money), annualExpenses: state.finances.annualExpenses + Math.max(0, -money), transactions: [...state.finances.transactions, { date: { ...state.simulation.currentDate }, description: `law.${action}`, amount: money, type: money >= 0 ? 'income' : 'expense' }] },
      character: { ...state.character, attributes: { ...state.character.attributes, morality: clamp(state.character.attributes.morality + (legal ? 5 : -severity)), stress: clamp(state.character.attributes.stress + (caught ? 14 : legal ? -2 : 6)), reputation: clamp(state.character.attributes.reputation + (legal ? 3 : caught ? -14 : -4)) } },
      reputations: { ...state.reputations, public: Math.max(-100, Math.min(100, state.reputations.public + (legal ? 4 : caught ? -12 : -3))) },
      legal: {
        heat: nextHeat,
        underInvestigation: !legal && (caught || nextHeat >= 35),
        criminalRecord: legalState.criminalRecord || Boolean(conviction),
        incarceratedUntilDay: sentenceDays ? state.simulation.dayOfSimulation + sentenceDays : legalState.incarceratedUntilDay,
        convictions: conviction ? [...legalState.convictions, conviction] : legalState.convictions,
      },
      eventFlags: [...new Set([...state.eventFlags, legal ? 'civic_reporter' : caught ? 'caught_in_crime' : 'hidden_crime', `law_action_${action}`])],
      timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'law', titleKey: legal ? 'Atitude cidadã' : caught ? 'Problema com a lei' : 'Escolha clandestina', descriptionKey: description, metadata: { action, caught, money } }],
    },
  }
}

/** Resolves ongoing investigations and sentences while the rest of life continues. */
export function simulateLegalConsequences(state: GameState, days: number): GameState {
  const legal = state.legal ?? { heat: 0, underInvestigation: false, criminalRecord: false, convictions: [] }
  const releaseReached = legal.incarceratedUntilDay !== undefined && state.simulation.dayOfSimulation >= legal.incarceratedUntilDay
  const cooling = Math.max(0, legal.heat - days / 30 * (legal.underInvestigation ? .5 : 2))
  const clearedInvestigation = cooling < 20
  if (!releaseReached && cooling === legal.heat && clearedInvestigation === !legal.underInvestigation) return state
  return {
    ...state,
    legal: { ...legal, heat: cooling, underInvestigation: clearedInvestigation ? false : legal.underInvestigation, incarceratedUntilDay: releaseReached ? undefined : legal.incarceratedUntilDay },
    timeline: releaseReached ? [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'law', titleKey: 'Sentença concluída', descriptionKey: 'Você cumpriu a sentença e voltou à rotina. O antecedente continua influenciando algumas oportunidades.' }] : state.timeline,
  }
}
