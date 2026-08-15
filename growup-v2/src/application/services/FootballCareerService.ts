import { v4 as uuidv4 } from 'uuid'
import type { GameState } from '../../domain/GameState'

export type GoalZone = 'top_left' | 'top_center' | 'top_right' | 'low_left' | 'center' | 'low_right'

const OPPONENTS = ['União Atlética', 'Estrela Azul', 'Real do Bairro', 'Ferroviário', 'Nacional', 'Porto Esporte']
const clamp = (value: number) => Math.max(0, Math.min(100, value))

export function prepareFootballMatch(state: GameState): { success: boolean; state: GameState; reason?: string } {
  if (state.career.jobId !== 'football_player') return { success: false, state, reason: 'Sua carreira atual não possui uma partida.' }
  const football = state.career.football
  if (!football) return { success: false, state, reason: 'Dados da carreira esportiva indisponíveis.' }
  if (football.injuryDaysRemaining > 0) return { success: false, state, reason: `Você ainda precisa de ${football.injuryDaysRemaining} dias de recuperação.` }
  if (football.pendingMatch) return { success: false, state, reason: 'A partida atual precisa ser concluída.' }
  const opponent = OPPONENTS[(football.matchesPlayed + state.simulation.currentDate.year) % OPPONENTS.length]!
  return { success: true, state: { ...state, career: { ...state.career, football: { ...football, pendingMatch: { id: uuidv4(), opponent, difficulty: Math.min(90, 42 + football.matchesPlayed * 1.4), minute: 78 } } } } }
}

export function resolveFootballShot(state: GameState, zone: GoalZone, random: () => number = Math.random): { success: boolean; scored: boolean; injured: boolean; state: GameState; reason: string } {
  const football = state.career.football
  const match = football?.pendingMatch
  if (!football || !match || state.career.jobId !== 'football_player') return { success: false, scored: false, injured: false, state, reason: 'Nenhuma jogada ativa.' }
  const athleticism = state.skills.skills.athleticism?.level ?? 0
  const footballTalent = state.talents.football ?? 0
  const corner = zone !== 'center' && zone !== 'top_center'
  const shotChance = Math.max(.15, Math.min(.92, .42 + athleticism * .006 + footballTalent * .006 + state.character.attributes.confidence * .002 - match.difficulty * .004 - (100 - football.condition) * .003 - (corner ? .08 : 0)))
  const scored = random() < shotChance
  const fitness = (football.condition + state.character.attributes.health + state.character.attributes.energy) / 3
  const injuryChance = Math.max(.01, Math.min(.28, .015 + (100 - fitness) * .002 + state.character.attributes.stress * .001))
  const injured = random() < injuryChance
  const recovery = injured ? 10 + Math.round((100 - fitness) / 5) : 0
  const newFootball = { ...football, pendingMatch: undefined, matchesPlayed: football.matchesPlayed + 1, goals: football.goals + (scored ? 1 : 0), condition: clamp(football.condition - 9), injuryDaysRemaining: recovery, nextMatchDay: state.simulation.dayOfSimulation + 7 }
  const reason = scored ? `GOL contra ${match.opponent}!` : `O goleiro do ${match.opponent} defendeu.`
  return { success: true, scored, injured, reason, state: {
    ...state,
    character: { ...state.character, attributes: { ...state.character.attributes, energy: clamp(state.character.attributes.energy - 12), happiness: clamp(state.character.attributes.happiness + (scored ? 7 : -1)), health: clamp(state.character.attributes.health - (injured ? 7 : 0)) } },
    career: { ...state.career, performance: clamp(state.career.performance + (scored ? 8 : -2) - (injured ? 4 : 0)), football: newFootball },
    reputations: { ...state.reputations, sports: clamp(state.reputations.sports + (scored ? 4 : 1)) },
    talents: { ...state.talents, football: clamp(footballTalent + 1) },
    timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'career', titleKey: scored ? '⚽ Gol em partida profissional' : '🧤 Chance defendida pelo goleiro', descriptionKey: `${reason}${injured ? ` Você sofreu uma lesão e ficará ${recovery} dias em recuperação.` : ''}`, metadata: { opponent: match.opponent, zone, shotChance, injuryChance, scored, injured } }],
  } }
}
