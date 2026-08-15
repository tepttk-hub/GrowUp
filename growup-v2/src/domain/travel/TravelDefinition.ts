import type { TravelComfort, TravelPurpose } from '../GameState'

export interface TravelDestination {
  id: string
  name: string
  countryId: string
  eraIds: string[]
  distance: number
  baseCost: number
  risk: number
  happiness: number
  purposes: TravelPurpose[]
  description: string
  icon: string
  latitude?: number
  longitude?: number
}

export const COMFORT_MULTIPLIER: Record<TravelComfort, number> = {
  budget: 0.65,
  standard: 1,
  premium: 1.75,
  luxury: 3.2,
}

export const TRAVEL_DESTINATIONS: TravelDestination[] = [
  { id: 'great_river', name: 'Vale do Grande Rio', countryId: 'prehistoric_tribal', eraIds: ['stone_age'], distance: 180, baseCost: 0, risk: 28, happiness: 8, purposes: ['family','exploration'], description: 'Uma jornada por água, caça e novas terras.', icon: '🏞️' },
  { id: 'fertile_crescent', name: 'Crescente Fértil', countryId: 'mesopotamia', eraIds: ['stone_age','ancient_age'], distance: 620, baseCost: 4, risk: 24, happiness: 10, purposes: ['exploration','business'], description: 'Rotas de aldeias, rios e comércio ancestral.', icon: '🏺' },
  { id: 'rome', name: 'Roma', countryId: 'rome', eraIds: ['ancient_age'], distance: 940, baseCost: 18, risk: 16, happiness: 14, purposes: ['vacation','business','pilgrimage'], description: 'Fóruns, termas, mercados e poder imperial.', icon: '🏛️' },
  { id: 'alexandria', name: 'Alexandria', countryId: 'egypt', eraIds: ['ancient_age'], distance: 1180, baseCost: 22, risk: 20, happiness: 15, purposes: ['exploration','business'], description: 'Conhecimento, porto e encontro de culturas.', icon: '📜' },
  { id: 'jerusalem', name: 'Jerusalém', countryId: 'levant', eraIds: ['ancient_age','middle_ages','exploration_age'], distance: 1250, baseCost: 26, risk: 30, happiness: 16, purposes: ['pilgrimage','exploration'], description: 'Uma peregrinação de fé, comércio e conflito.', icon: '🕯️' },
  { id: 'constantinople', name: 'Constantinopla', countryId: 'byzantium', eraIds: ['middle_ages','exploration_age'], distance: 1420, baseCost: 35, risk: 24, happiness: 16, purposes: ['business','pilgrimage','exploration'], description: 'A ponte entre continentes e impérios.', icon: '🕌' },
  { id: 'silk_road', name: 'Rota da Seda', countryId: 'central_asia', eraIds: ['ancient_age','middle_ages','exploration_age'], distance: 3100, baseCost: 55, risk: 42, happiness: 20, purposes: ['business','exploration'], description: 'Uma travessia longa entre caravanas e reinos.', icon: '🐫' },
  { id: 'lisbon', name: 'Lisboa', countryId: 'portugal', eraIds: ['exploration_age','modern_age','contemporary_age'], distance: 1850, baseCost: 75, risk: 12, happiness: 16, purposes: ['vacation','business','family'], description: 'Porto de partidas, reencontros e descobertas.', icon: '⛵', latitude: 38.72, longitude: -9.14 },
  { id: 'paris', name: 'Paris', countryId: 'france', eraIds: ['modern_age','contemporary_age'], distance: 2100, baseCost: 120, risk: 8, happiness: 20, purposes: ['vacation','business','family'], description: 'Arte, política, gastronomia e vida urbana.', icon: '🗼', latitude: 48.86, longitude: 2.35 },
  { id: 'new_york', name: 'Nova York', countryId: 'usa', eraIds: ['modern_age','contemporary_age'], distance: 7200, baseCost: 260, risk: 10, happiness: 22, purposes: ['vacation','business','family'], description: 'Oportunidades, multidões e novas ambições.', icon: '🗽', latitude: 40.71, longitude: -74.01 },
  { id: 'rio', name: 'Rio de Janeiro', countryId: 'brazil', eraIds: ['modern_age','contemporary_age'], distance: 3400, baseCost: 180, risk: 14, happiness: 24, purposes: ['vacation','family','business'], description: 'Praias, festas, montanhas e encontros.', icon: '🏖️', latitude: -22.91, longitude: -43.17 },
  { id: 'tokyo', name: 'Tóquio', countryId: 'japan', eraIds: ['contemporary_age'], distance: 9800, baseCost: 420, risk: 6, happiness: 22, purposes: ['vacation','business'], description: 'Tecnologia, tradição e uma metrópole intensa.', icon: '🗾', latitude: 35.68, longitude: 139.69 },
  { id: 'cape_town', name: 'Cidade do Cabo', countryId: 'south_africa', eraIds: ['modern_age','contemporary_age'], distance: 6800, baseCost: 310, risk: 11, happiness: 23, purposes: ['vacation','business','exploration'], description: 'Oceanos, montanhas e rotas do sul.', icon: '⛰️', latitude: -33.92, longitude: 18.42 },
  { id: 'caribbean_cruise', name: 'Cruzeiro pelo Caribe', countryId: 'caribbean', eraIds: ['contemporary_age'], distance: 4200, baseCost: 520, risk: 7, happiness: 28, purposes: ['vacation','family'], description: 'Uma viagem marítima com várias escalas.', icon: '🛳️' },
]

export function destinationsForEra(eraId?: string): TravelDestination[] {
  return TRAVEL_DESTINATIONS.filter(destination => !eraId || destination.eraIds.includes(eraId))
}
