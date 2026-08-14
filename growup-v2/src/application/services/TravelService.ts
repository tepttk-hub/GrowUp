import { v4 as uuidv4 } from 'uuid'
import type { GameState, TravelComfort, TravelPurpose, TravelState } from '../../domain/GameState'
import { COMFORT_MULTIPLIER, TRAVEL_DESTINATIONS } from '../../domain/travel/TravelDefinition'

const clamp = (value: number) => Math.max(0, Math.min(100, value))

export interface PlanTripInput {
  destinationId: string
  purpose: TravelPurpose
  comfort: TravelComfort
  durationDays: number
  companionNpcId?: string
}

export interface TravelResult { success: boolean; state: GameState; reason?: string }

export function getTravelState(state: GameState): TravelState {
  return state.travel ?? { history: [], countriesVisited: [state.character.countryId], totalDistance: 0, cooldownUntilDay: 0 }
}

export function calculateTripCost(state: GameState, destinationId: string, comfort: TravelComfort, durationDays: number): number {
  const destination = TRAVEL_DESTINATIONS.find(item => item.id === destinationId)
  if (!destination) return 0
  const eraFactor = state.eraId === 'stone_age' ? 0 : state.eraId === 'ancient_age' ? .2 : state.eraId === 'middle_ages' ? .35 : state.eraId === 'exploration_age' ? .55 : 1
  const lodging = destination.baseCost * Math.max(1, durationDays / 7) * .18
  return Math.round((destination.baseCost + lodging) * COMFORT_MULTIPLIER[comfort] * eraFactor * (state.world.economy.costOfLivingIndex / 100))
}

export function takeTrip(state: GameState, input: PlanTripInput, random: () => number = Math.random): TravelResult {
  const travel = getTravelState(state)
  const destination = TRAVEL_DESTINATIONS.find(item => item.id === input.destinationId)
  if (!destination || (state.eraId && !destination.eraIds.includes(state.eraId))) return { success: false, state, reason: 'Destino indisponível nesta época.' }
  if (!destination.purposes.includes(input.purpose)) return { success: false, state, reason: 'Esse motivo não combina com o destino.' }
  if (state.simulation.dayOfSimulation < travel.cooldownUntilDay) return { success: false, state, reason: 'Você precisa descansar antes de viajar novamente.' }
  const companion = input.companionNpcId ? state.npcs.find(npc => npc.id === input.companionNpcId && npc.status === 'alive') : undefined
  if (input.companionNpcId && !companion) return { success: false, state, reason: 'O acompanhante não está disponível.' }
  const cost = calculateTripCost(state, input.destinationId, input.comfort, input.durationDays)
  if (state.finances.balance < cost) return { success: false, state, reason: `Saldo insuficiente. A viagem custa $${cost}.` }

  const comfortBonus = { budget: -3, standard: 0, premium: 4, luxury: 8 }[input.comfort]
  const riskRoll = random() * 100
  const outcome = riskRoll < destination.risk * .35 ? 'difficult' : riskRoll > 72 ? 'great' : 'good'
  const outcomeBonus = outcome === 'great' ? 7 : outcome === 'difficult' ? -6 : 2
  const happinessGain = destination.happiness + comfortBonus + outcomeBonus + (companion ? 3 : 0)
  const stressDelta = outcome === 'difficult' ? 8 : input.purpose === 'vacation' ? -8 : -2
  const record = {
    id: uuidv4(), destinationId: destination.id, destinationName: destination.name, countryId: destination.countryId,
    departedAt: { ...state.simulation.currentDate }, durationDays: Math.max(2, Math.min(60, input.durationDays)),
    purpose: input.purpose, comfort: input.comfort, cost, companionNpcId: companion?.id, outcome,
  } as const
  const countriesVisited = travel.countriesVisited.includes(destination.countryId) ? travel.countriesVisited : [...travel.countriesVisited, destination.countryId]
  const npcs = companion ? state.npcs.map(npc => npc.id === companion.id ? { ...npc, affinity: clamp(npc.affinity + (outcome === 'difficult' ? -2 : 8)) } : npc) : state.npcs
  return {
    success: true,
    state: {
      ...state,
      character: { ...state.character, attributes: { ...state.character.attributes, happiness: clamp(state.character.attributes.happiness + happinessGain), stress: clamp(state.character.attributes.stress + stressDelta), energy: clamp(state.character.attributes.energy - Math.max(4, input.durationDays / 3)) } },
      finances: { ...state.finances, balance: state.finances.balance - cost, annualExpenses: state.finances.annualExpenses + cost, transactions: [...state.finances.transactions, { date: { ...state.simulation.currentDate }, description: `travel.${destination.id}`, amount: -cost, type: 'expense' }] },
      travel: { history: [...travel.history, record], countriesVisited, totalDistance: travel.totalDistance + destination.distance, cooldownUntilDay: state.simulation.dayOfSimulation + 30 },
      npcs,
      eventFlags: [...new Set([...state.eventFlags, 'recent_travel', `visited_${destination.countryId}`, `trip_outcome_${outcome}`])],
      timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'travel', titleKey: `${destination.icon} Viagem para ${destination.name}`, descriptionKey: outcome === 'great' ? 'Uma experiência inesquecível.' : outcome === 'difficult' ? 'A viagem trouxe imprevistos e histórias.' : 'A viagem correu bem e ampliou seus horizontes.', metadata: { destinationId: destination.id, purpose: input.purpose, comfort: input.comfort, cost, companionNpcId: companion?.id, outcome } }],
    },
  }
}
