import { v4 as uuidv4 } from 'uuid'
import type { GameState } from '../../domain/GameState'
import { NPCSchema } from '../../domain/characters/NPC'
import { HistoricalNameEngine } from './HistoricalNameEngine'

const MILESTONES = [
  { age: 6, flag: 'social_circle_started', relation: 'classmate' as const, title: '🎒 Primeira amizade da escola', description: 'A convivência escolar abriu espaço para uma amizade verdadeira.' },
  { age: 13, flag: 'teen_friendship_started', relation: 'friend' as const, title: '🤝 Novo laço na adolescência', description: 'Interesses em comum aproximaram vocês durante a adolescência.' },
  { age: 16, flag: 'romantic_circle_started', relation: 'friend' as const, title: '✨ Uma pessoa diferente entrou na sua rotina', description: 'Uma nova convivência pode se transformar em amizade, romance ou apenas uma lembrança desta fase.' },
]

export function simulateSocialDevelopment(state: GameState, previousAge: number, random: () => number = Math.random): GameState {
  if (state.status !== 'active') return state
  let result = state
  for (const milestone of MILESTONES) {
    if (previousAge >= milestone.age || state.simulation.exactAge.years < milestone.age || result.eventFlags.includes(milestone.flag)) continue
    const gender = random() < .5 ? 'female' : 'male'
    const identity = HistoricalNameEngine.generateName({
      gender,
      birthYear: state.character.birthDate.year + milestone.age + Math.floor(random() * 3) - 1,
      countryId: state.migration?.currentCountryId ?? state.character.countryId,
      random,
    })
    const npc = NPCSchema.parse({
      id: uuidv4(), name: identity.name, surname: identity.surname, gender,
      birthYear: state.character.birthDate.year + Math.floor(random() * 3) - 1,
      countryId: state.migration?.currentCountryId ?? state.character.countryId,
      relation: milestone.relation, affinity: 48 + Math.floor(random() * 18),
      personality: { openness: 50, conscientiousness: 50, extraversion: 55, agreeableness: 65, neuroticism: 40 },
      memories: [], status: 'alive', personalEvents: [], simulationTier: 'close',
    })
    result = {
      ...result,
      npcs: [...result.npcs, npc],
      relationships: {
        ...result.relationships,
        friends: [...result.relationships.friends, npc.id],
        records: [...result.relationships.records, { npcId: npc.id, type: milestone.relation, affinity: npc.affinity, metAt: { ...result.simulation.currentDate }, isActive: true, origin: 'school' }],
      },
      eventFlags: [...result.eventFlags, milestone.flag],
      timeline: [...result.timeline, {
        id: uuidv4(), lifeId: result.lifeId, occurredAt: { ...result.simulation.currentDate }, category: 'social',
        titleKey: milestone.title, descriptionKey: `${milestone.description} Você conheceu ${npc.name} ${npc.surname}.`,
        metadata: { npcId: npc.id, milestoneAge: milestone.age },
      }],
    }
  }
  return result
}
