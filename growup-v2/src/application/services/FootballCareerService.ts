import { v4 as uuidv4 } from 'uuid'
import type { GameState } from '../../domain/GameState'

export type GoalZone = 'top_left' | 'top_center' | 'top_right' | 'low_left' | 'center' | 'low_right'
export type ShotStyle = 'placed' | 'power' | 'chip'

type MatchSituation = NonNullable<NonNullable<GameState['career']['football']>['pendingMatch']>['situation']
type GoalkeeperBias = NonNullable<NonNullable<GameState['career']['football']>['pendingMatch']>['goalkeeperBias']

const OPPONENTS = ['União Atlética', 'Estrela Azul', 'Real do Bairro', 'Ferroviário', 'Nacional', 'Porto Esporte']
const clamp = (value: number) => Math.max(0, Math.min(100, value))

export function prepareFootballMatch(state: GameState): { success: boolean; state: GameState; reason?: string } {
  if (state.career.jobId !== 'football_player') return { success: false, state, reason: 'Sua carreira atual não possui uma partida.' }
  const football = state.career.football
  if (!football) return { success: false, state, reason: 'Dados da carreira esportiva indisponíveis.' }
  if (football.injuryDaysRemaining > 0) return { success: false, state, reason: `Você ainda precisa de ${football.injuryDaysRemaining} dias de recuperação.` }
  if (football.pendingMatch) return { success: false, state, reason: 'A partida atual precisa ser concluída.' }
  const sequence = football.matchesPlayed + state.simulation.currentDate.year
  const opponent = OPPONENTS[sequence % OPPONENTS.length]!
  const situations: MatchSituation[] = ['one_on_one', 'penalty', 'free_kick']
  const biases: GoalkeeperBias[] = ['left', 'center', 'right']
  return { success: true, state: { ...state, career: { ...state.career, football: { ...football, pendingMatch: {
    id: uuidv4(), opponent, difficulty: Math.min(90, 42 + football.matchesPlayed * 1.4),
    minute: 68 + (sequence % 23), situation: situations[sequence % situations.length],
    goalkeeperBias: biases[(sequence + football.goals) % biases.length],
  } } } } }
}

export function resolveFootballShot(state: GameState, zone: GoalZone, styleOrRandom: ShotStyle | (() => number) = 'placed', random: () => number = Math.random): { success: boolean; scored: boolean; injured: boolean; state: GameState; reason: string } {
  const football = state.career.football
  const match = football?.pendingMatch
  if (!football || !match || state.career.jobId !== 'football_player') return { success: false, scored: false, injured: false, state, reason: 'Nenhuma jogada ativa.' }
  const style: ShotStyle = typeof styleOrRandom === 'function' ? 'placed' : styleOrRandom
  const rng = typeof styleOrRandom === 'function' ? styleOrRandom : random
  const athleticism = state.skills.skills.athleticism?.level ?? 0
  const footballTalent = state.talents.football ?? 0
  const side = zone.endsWith('left') ? 'left' : zone.endsWith('right') ? 'right' : 'center'
  const corner = side !== 'center'
  const situation = match.situation ?? 'one_on_one'
  const goalkeeperBias = match.goalkeeperBias ?? 'center'
  const styleModifier = style === 'placed' ? .055 : style === 'power' ? .025 : -.035
  const situationModifier = situation === 'penalty' ? .09 : situation === 'free_kick' ? -.055 : 0
  const readingModifier = side === goalkeeperBias ? -.11 : .055
  const cornerModifier = corner ? -.045 : -.025
  const shotChance = Math.max(.12, Math.min(.94, .42 + athleticism * .006 + footballTalent * .006 + state.character.attributes.confidence * .002 - match.difficulty * .004 - (100 - football.condition) * .003 + styleModifier + situationModifier + readingModifier + cornerModifier))
  const scored = rng() < shotChance
  const fitness = (football.condition + state.character.attributes.health + state.character.attributes.energy) / 3
  const injuryChance = Math.max(.01, Math.min(.3, .015 + (100 - fitness) * .002 + state.character.attributes.stress * .001 + (style === 'power' ? .012 : 0)))
  const injured = rng() < injuryChance
  const recovery = injured ? 10 + Math.round((100 - fitness) / 5) : 0
  const newFootball = { ...football, pendingMatch: undefined, matchesPlayed: football.matchesPlayed + 1, goals: football.goals + (scored ? 1 : 0), condition: clamp(football.condition - 9), injuryDaysRemaining: recovery, nextMatchDay: state.simulation.dayOfSimulation + 7 }
  const styleName = style === 'placed' ? 'colocada' : style === 'power' ? 'forte' : 'por cobertura'
  const reason = scored ? `GOL contra ${match.opponent} com uma finalização ${styleName}!` : `O goleiro do ${match.opponent} leu a finalização ${styleName} e defendeu.`
  return { success: true, scored, injured, reason, state: {
    ...state,
    character: { ...state.character, attributes: { ...state.character.attributes, energy: clamp(state.character.attributes.energy - 12), happiness: clamp(state.character.attributes.happiness + (scored ? 7 : -1)), health: clamp(state.character.attributes.health - (injured ? 7 : 0)) } },
    career: { ...state.career, performance: clamp(state.career.performance + (scored ? 8 : -2) - (injured ? 4 : 0)), football: newFootball },
    reputations: { ...state.reputations, sports: clamp(state.reputations.sports + (scored ? 4 : 1)) },
    talents: { ...state.talents, football: clamp(footballTalent + 1) },
    timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'career', titleKey: scored ? '⚽ Gol em partida profissional' : '🧤 Chance defendida pelo goleiro', descriptionKey: `${reason}${injured ? ` Você sofreu uma lesão e ficará ${recovery} dias em recuperação.` : ''}`, metadata: { opponent: match.opponent, zone, style, situation, goalkeeperBias, shotChance, injuryChance, scored, injured } }],
  } }
}
