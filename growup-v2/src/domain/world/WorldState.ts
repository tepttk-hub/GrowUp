export interface EconomyState {
  inflationIndex: number
  unemploymentRate: number
  costOfLivingIndex: number
  wageIndex: number
  growthRate: number
}

export interface WorldCompany {
  id: string
  name: string
  industry: string
  size: 'micro' | 'small' | 'medium' | 'large' | 'global'
  health: number
  employeeCount: number
  active: boolean
  foundedYear: number
  cash: number
  monthlyRevenue: number
  monthlyExpenses: number
  valuation: number
  growth: number
  reputation: number
  leaderNpcId?: string
  ownerLifeId?: string
  products: Array<{ id: string; name: string; quality: number; demand: number }>
  history: Array<{ year: number; type: string; description: string }>
}

export interface JobVacancy {
  id: string
  jobId: string
  companyId?: string
  salary: number
  openings: number
  demand: 'low' | 'medium' | 'high'
  expiresYear: number
}

export interface WorldState {
  economy: EconomyState
  availableTechnologies: string[]
  companies: WorldCompany[]
  jobMarket: { vacancies: JobVacancy[]; lastRefreshYear: number }
  lastSimulatedYear: number
  history: Array<{ year: number; type: string; description: string }>
}

export function technologiesForYear(year: number): string[] {
  const technologies: string[] = []
  if (year >= 1975) technologies.push('personal_computer')
  if (year >= 1991) technologies.push('internet')
  if (year >= 1995) technologies.push('mobile_phone')
  if (year >= 2004) technologies.push('social_media')
  if (year >= 2007) technologies.push('smartphone')
  if (year >= 2010) technologies.push('streaming')
  if (year >= 2022) technologies.push('generative_ai')
  return technologies
}

export function createWorldState(year: number): WorldState {
  return {
    economy: { inflationIndex: 100, unemploymentRate: 7, costOfLivingIndex: 100, wageIndex: 100, growthRate: 2 },
    availableTechnologies: technologiesForYear(year), companies: [], jobMarket: { vacancies: [], lastRefreshYear: year - 1 }, lastSimulatedYear: year, history: [],
  }
}
