import { v4 as uuidv4 } from 'uuid'
import type { GameState } from '../../domain/GameState'
import { addMonths, compareDates } from '../../domain/time/SimulationDate'

const clamp = (value: number) => Math.max(-100, Math.min(100, value))
const interactionCount = (npc: GameState['npcs'][number]) => npc.memories.filter(memory => memory.eventId.startsWith('friend.action.') || memory.eventId.startsWith('conversation.')).length + (npc.dialogueHistory?.length ?? 0)

function processExistingRelationship(state: GameState, days: number, random: () => number): GameState {
  const partnerId = state.relationships.romanticPartnerId ?? state.relationships.datingPartnerId
  if (!partnerId) return state
  const partner = state.npcs.find(npc => npc.id === partnerId)
  if (!partner || partner.status !== 'alive') {
    const wasMarried = state.relationships.romanticPartnerId === partnerId
    return {
      ...state,
      family: { ...state.family, marriedAt: undefined, expectingChildAt: undefined, plannedChildName: undefined, expectingMethod: undefined },
      relationships: { ...state.relationships, romanticPartnerId: null, datingPartnerId: null, datingStartedAt: undefined },
      timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'relationship', titleKey: wasMarried ? 'Viuvez' : 'Uma relação interrompida', descriptionKey: wasMarried ? 'A morte de seu cônjuge encerrou a convivência, mas não as memórias construídas.' : 'A pessoa com quem você se relacionava faleceu.', metadata: { npcId: partnerId } }],
    }
  }

  const months = days / 30
  const attention = state.routine.relationship
  const pressure = state.character.attributes.stress
  const drift = (attention >= 10 ? .45 : attention >= 5 ? 0 : -.7) * months - Math.max(0, pressure - 70) / 180 * months
  const affinity = clamp(partner.affinity + drift)
  const adjusted: GameState = {
    ...state,
    npcs: state.npcs.map(npc => npc.id === partnerId ? { ...npc, affinity } : npc),
    relationships: { ...state.relationships, romanticAffinity: Math.max(0, Math.min(100, state.relationships.romanticAffinity + drift)) },
  }

  if (adjusted.pendingEvent) return adjusted
  if (affinity <= 22 || adjusted.relationships.romanticAffinity <= 18) {
    return {
      ...adjusted,
      pendingEvent: {
        eventId: `relationship_crisis_${partnerId}_${adjusted.simulation.currentDate.year}`,
        titleKey: `${partner.name} não quer continuar fingindo que está tudo bem`,
        descriptionKey: `A distância, o estresse e conversas adiadas desgastaram a relação com ${partner.name}. Agora vocês precisam decidir se ainda existe algo para reconstruir.`,
        tone: 'serious', category: 'relacionamentos', importance: 'alta', frequency: 'raro', triggeredAt: { ...adjusted.simulation.currentDate },
        choices: [
          { id: 'repair', textKey: 'Assumir sua parte e propor mudanças concretas', consequences: { stress: 4, relationship: 8 }, worldEffects: { npcAffinity: { npcId: partnerId, delta: 12 }, memory: { description: `Uma crise com ${partner.name} levou a um acordo de reconstrução.`, emotion: 'neutra', permanent: true } } },
          { id: 'therapy', textKey: 'Pedir ajuda e dar um tempo para a relação respirar', consequences: { money: -300, stress: -3, relationship: 4 }, worldEffects: { npcAffinity: { npcId: partnerId, delta: 6 } } },
          { id: 'separate', textKey: 'Reconhecer que a relação terminou', consequences: { happiness: -8, stress: 5 }, worldEffects: { relationshipTransition: { npcId: partnerId, status: 'separated' }, memory: { description: `A relação com ${partner.name} terminou depois de um período de desgaste.`, emotion: 'tristeza', permanent: true } } },
        ],
      },
    }
  }

  const datingLongEnough = adjusted.relationships.datingPartnerId === partnerId && adjusted.relationships.datingStartedAt && compareDates(adjusted.simulation.currentDate, addMonths(adjusted.relationships.datingStartedAt, 6)) >= 0
  if (datingLongEnough && affinity >= 72 && interactionCount(partner) >= 5 && !adjusted.eventFlags.includes(`proposal_resolved_${partnerId}`) && random() < Math.min(.55, days / 365 * .35)) {
    return {
      ...adjusted,
      pendingEvent: {
        eventId: `npc_proposal_${partnerId}`, titleKey: `${partner.name} faz uma pergunta sobre o futuro`,
        descriptionKey: `Depois do namoro construído com tempo e convivência, ${partner.name} pergunta se vocês querem formar uma união para a vida.`,
        tone: 'serious', category: 'relacionamentos', importance: 'alta', frequency: 'muito_raro', triggeredAt: { ...adjusted.simulation.currentDate },
        choices: [
          { id: 'accept', textKey: 'Aceitar construir uma vida em união', consequences: { happiness: 8, relationship: 8 }, flagsAdd: [`proposal_resolved_${partnerId}`], worldEffects: { relationshipTransition: { npcId: partnerId, status: 'partner' }, npcAffinity: { npcId: partnerId, delta: 8 } } },
          { id: 'wait', textKey: 'Dizer que ama a pessoa, mas ainda não está pronto', consequences: { stress: 3 }, flagsAdd: [`proposal_resolved_${partnerId}`], worldEffects: { npcAffinity: { npcId: partnerId, delta: -4 } } },
          { id: 'end', textKey: 'Admitir que vocês desejam futuros diferentes', consequences: { happiness: -6 }, flagsAdd: [`proposal_resolved_${partnerId}`], worldEffects: { relationshipTransition: { npcId: partnerId, status: 'separated' } } },
        ],
      },
    }
  }
  return adjusted
}

export function simulateRelationshipInitiative(state: GameState, days: number, random: () => number = Math.random): GameState {
  if (state.status !== 'active') return state
  const existing = processExistingRelationship(state, days, random)
  if (existing.pendingEvent || existing.relationships.datingPartnerId || existing.relationships.romanticPartnerId || existing.simulation.exactAge.years < 16) return existing
  const candidate = existing.npcs
    .filter(npc => npc.status === 'alive' && ['friend', 'classmate', 'coworker'].includes(npc.relation))
    .filter(npc => npc.affinity >= 55 && interactionCount(npc) >= 3)
    .sort((left, right) => right.affinity - left.affinity)[0]
  if (!candidate || existing.eventFlags.includes(`romance_invite_resolved_${candidate.id}`)) return existing
  const chance = Math.min(.5, days / 365 * (.16 + candidate.personality.extraversion / 500))
  if (random() >= chance) return existing
  return {
    ...existing,
    pendingEvent: {
      eventId: `npc_romance_invite_${candidate.id}`,
      titleKey: `${candidate.name} quer falar sobre vocês`,
      descriptionKey: `Depois do tempo que passaram juntos, ${candidate.name} admite que sente algo além de amizade. A resposta pode mudar a relação entre vocês.`,
      tone: 'serious', category: 'relacionamentos', importance: 'alta', frequency: 'raro', triggeredAt: { ...existing.simulation.currentDate },
      choices: [
        { id: 'accept', textKey: 'Aceitar começar um namoro', consequences: { happiness: 4, relationship: 5 }, flagsAdd: [`romance_invite_resolved_${candidate.id}`], worldEffects: { npcAffinity: { npcId: candidate.id, delta: 8 }, relationshipTransition: { npcId: candidate.id, status: 'dating' } } },
        { id: 'wait', textKey: 'Dizer que precisa de mais tempo', consequences: { confidence: 1 }, flagsAdd: [`romance_invite_resolved_${candidate.id}`], worldEffects: { npcAffinity: { npcId: candidate.id, delta: -2 } } },
        { id: 'decline', textKey: 'Explicar que prefere manter a amizade', consequences: { happiness: -1 }, flagsAdd: [`romance_invite_resolved_${candidate.id}`], worldEffects: { npcAffinity: { npcId: candidate.id, delta: -8 } } },
      ],
    },
  }
}
