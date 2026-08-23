import { v4 as uuidv4 } from 'uuid'
import type { GameState, TravelComfort, TravelPurpose, TravelState } from '../../domain/GameState'
import { COMFORT_MULTIPLIER, TRAVEL_DESTINATIONS } from '../../domain/travel/TravelDefinition'
import { formatMoney } from './EconomyPresentationService'
import { applyBalanceDelta } from '../../domain/finances/FinanceRules'
import { advanceTime } from './TimeAdvanceService'

const clamp = (value: number) => Math.max(0, Math.min(100, value))

export interface PlanTripInput {
  destinationId: string
  purpose: TravelPurpose
  comfort: TravelComfort
  durationDays: number
  companionNpcId?: string
}

export interface TravelResult { success: boolean; state: GameState; reason?: string }

export interface TripEstimate {
  distance: number
  transport: number
  lodging: number
  dailyExpenses: number
  insurance: number
  companion: number
  total: number
}

const COUNTRY_COORDINATES: Record<string, [number, number]> = {
  brazil: [-15.79, -47.88], portugal: [38.72, -9.14], usa: [38.9, -77.04], france: [48.86, 2.35],
  germany: [52.52, 13.4], italy: [41.9, 12.5], japan: [35.68, 139.69], canada: [45.42, -75.7],
  argentina: [-34.6, -58.38], uk: [51.51, -.13], china: [39.9, 116.4], russia: [55.75, 37.62],
  south_africa: [-30.56, 22.94],
  netherlands: [52.37, 4.9], mexico: [19.43, -99.13], india: [28.61, 77.21],
  south_korea: [37.57, 126.98], sweden: [59.33, 18.07], norway: [59.91, 10.75],
  poland: [52.23, 21.01], turkey: [39.93, 32.86],
}

const toRadians = (degrees: number) => degrees * Math.PI / 180
const haversine = (from: [number, number], to: [number, number]) => {
  const dLat = toRadians(to[0] - from[0])
  const dLon = toRadians(to[1] - from[1])
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(from[0])) * Math.cos(toRadians(to[0])) * Math.sin(dLon / 2) ** 2
  return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)))
}

export function getTripDistance(state: GameState, destinationId: string): number {
  const destination = TRAVEL_DESTINATIONS.find(item => item.id === destinationId)
  if (!destination) return 0
  const originId = state.migration?.currentCountryId ?? state.character.countryId
  const origin = COUNTRY_COORDINATES[originId]
  const target = destination.latitude !== undefined && destination.longitude !== undefined
    ? [destination.latitude, destination.longitude] as [number, number]
    : undefined
  if (!origin || !target) return destination.distance
  const direct = haversine(origin, target)
  return originId === destination.countryId ? Math.max(120, direct) : Math.max(350, direct)
}

export function getTravelEligibility(state: GameState, companionNpcId?: string): { allowed: boolean; reason?: string } {
  if ((state.legal?.incarceratedUntilDay ?? 0) > state.simulation.dayOfSimulation) return { allowed: false, reason: 'Você não pode viajar enquanto cumpre uma sentença.' }
  if (state.legal?.underInvestigation) return { allowed: false, reason: 'Uma investigação em andamento restringe viagens.' }
  const age = state.simulation.exactAge.years
  if (age < 5) return { allowed: false, reason: 'Bebês e crianças pequenas viajam apenas em eventos familiares, nunca por decisão independente.' }
  if (age >= 18) return { allowed: true }
  const companion = companionNpcId ? state.npcs.find(npc => npc.id === companionNpcId && npc.status === 'alive') : undefined
  const isGuardian = companion && ['parent', 'grandparent'].includes(companion.relation)
  if (!isGuardian) return { allowed: false, reason: age < 16 ? 'Menores de 16 anos viajam somente com pai, mãe ou responsável.' : 'Aos 16 e 17 anos, selecione um responsável para representar autorização familiar.' }
  return { allowed: true }
}

export function getTravelState(state: GameState): TravelState {
  return state.travel ?? { history: [], countriesVisited: [state.character.countryId], totalDistance: 0, cooldownUntilDay: 0 }
}

export function estimateTripCost(state: GameState, destinationId: string, comfort: TravelComfort, durationDays: number, companionNpcId?: string): TripEstimate {
  const destination = TRAVEL_DESTINATIONS.find(item => item.id === destinationId)
  if (!destination) return { distance: 0, transport: 0, lodging: 0, dailyExpenses: 0, insurance: 0, companion: 0, total: 0 }
  const eraFactor = state.eraId === 'stone_age' ? 0 : state.eraId === 'ancient_age' ? .2 : state.eraId === 'middle_ages' ? .35 : state.eraId === 'exploration_age' ? .55 : 1
  const distance = getTripDistance(state, destinationId)
  const livingIndex = state.world.economy.costOfLivingIndex / 100
  if (state.eraId !== 'contemporary_age') {
    const safeDuration = Math.max(2, Math.min(60, durationDays))
    const stayCost = destination.baseCost * (safeDuration / 7) * .18
    const total = Math.round((destination.baseCost + stayCost) * COMFORT_MULTIPLIER[comfort] * eraFactor * livingIndex)
    return { distance, transport: total, lodging: 0, dailyExpenses: 0, insurance: 0, companion: 0, total }
  }
  const comfortRates: Record<TravelComfort, { transport: number; lodging: number; daily: number }> = {
    budget: { transport: .76, lodging: 55, daily: 42 }, standard: { transport: 1, lodging: 105, daily: 68 },
    premium: { transport: 1.9, lodging: 230, daily: 120 }, luxury: { transport: 3.4, lodging: 520, daily: 260 },
  }
  const rate = comfortRates[comfort]
  const safeDuration = Math.max(2, Math.min(60, durationDays))
  const international = (state.migration?.currentCountryId ?? state.character.countryId) !== destination.countryId
  const transport = Math.round((international ? 480 + distance * .5 : 90 + distance * .22) * rate.transport * livingIndex)
  const lodging = Math.round(safeDuration * rate.lodging * livingIndex)
  const dailyExpenses = Math.round(safeDuration * rate.daily * livingIndex)
  const insurance = international ? Math.round((85 + safeDuration * 7) * livingIndex) : 0
  const companion = companionNpcId ? Math.round(transport * .78 + lodging * .18 + dailyExpenses * .7) : 0
  const total = transport + lodging + dailyExpenses + insurance + companion
  return { distance, transport, lodging, dailyExpenses, insurance, companion, total }
}

export function calculateTripCost(state: GameState, destinationId: string, comfort: TravelComfort, durationDays: number, companionNpcId?: string): number {
  return estimateTripCost(state, destinationId, comfort, durationDays, companionNpcId).total
}

export function takeTrip(state: GameState, input: PlanTripInput, random: () => number = Math.random): TravelResult {
  const travel = getTravelState(state)
  const destination = TRAVEL_DESTINATIONS.find(item => item.id === input.destinationId)
  if (!destination || (state.eraId && !destination.eraIds.includes(state.eraId))) return { success: false, state, reason: 'Destino indisponível nesta época.' }
  if (!destination.purposes.includes(input.purpose)) return { success: false, state, reason: 'Esse motivo não combina com o destino.' }
  if (state.simulation.dayOfSimulation < travel.cooldownUntilDay) return { success: false, state, reason: 'Você precisa descansar antes de viajar novamente.' }
  const companion = input.companionNpcId ? state.npcs.find(npc => npc.id === input.companionNpcId && npc.status === 'alive') : undefined
  if (input.companionNpcId && !companion) return { success: false, state, reason: 'O acompanhante não está disponível.' }
  const eligibility = getTravelEligibility(state, input.companionNpcId)
  if (!eligibility.allowed) return { success: false, state, reason: eligibility.reason }
  const estimate = estimateTripCost(state, input.destinationId, input.comfort, input.durationDays, input.companionNpcId)
  const cost = estimate.total
  if (state.finances.balance < cost) return { success: false, state, reason: `Saldo insuficiente. A viagem custa ${formatMoney(state, cost)}.` }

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
  const tripState: GameState = {
      ...state,
      character: { ...state.character, attributes: { ...state.character.attributes, happiness: clamp(state.character.attributes.happiness + happinessGain), stress: clamp(state.character.attributes.stress + stressDelta), energy: clamp(state.character.attributes.energy - Math.max(4, input.durationDays / 3)) } },
      finances: { ...state.finances, balance: applyBalanceDelta(state.finances.balance, -cost, state.simulation.exactAge.years), annualExpenses: state.finances.annualExpenses + cost, transactions: [...state.finances.transactions, { date: { ...state.simulation.currentDate }, description: `Viagem para ${destination.name}`, amount: -cost, type: 'expense' }] },
      travel: { history: [...travel.history, record], countriesVisited, totalDistance: travel.totalDistance + estimate.distance, cooldownUntilDay: state.simulation.dayOfSimulation + 30 },
      npcs,
      relationships: companion ? { ...state.relationships, records: state.relationships.records.map(relationship => relationship.npcId === companion.id ? { ...relationship, affinity: clamp(relationship.affinity + (outcome === 'difficult' ? -2 : 8)), lastInteraction: { ...state.simulation.currentDate } } : relationship) } : state.relationships,
      eventFlags: [...new Set([...state.eventFlags, 'recent_travel', `visited_${destination.countryId}`, `trip_outcome_${outcome}`])],
      timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'travel', titleKey: `${destination.icon} Viagem para ${destination.name}`, descriptionKey: outcome === 'great' ? 'Uma experiência inesquecível.' : outcome === 'difficult' ? 'A viagem trouxe imprevistos e histórias.' : 'A viagem correu bem e ampliou seus horizontes.', metadata: { destinationId: destination.id, purpose: input.purpose, comfort: input.comfort, cost, companionNpcId: companion?.id, outcome } }],
  }
  // A trip consumes actual simulation time, so work, study, company results,
  // wellbeing and family life continue instead of the character teleporting.
  const elapsed = advanceTime(tripState, record.durationDays, true).newState
  return { success: true, state: elapsed }
}
