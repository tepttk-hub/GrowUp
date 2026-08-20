import { v4 as uuidv4 } from 'uuid'
import type { GameState } from '../../domain/GameState'
import type { WorldCompany } from '../../domain/world/WorldState'

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

export function createCompany(input: { name: string; industry: string; foundedYear: number; ownerLifeId?: string; leaderNpcId?: string; initialCapital?: number }): WorldCompany {
  const cash = input.initialCapital ?? 1000
  return { id: uuidv4(), name: input.name, industry: input.industry, size: 'micro', health: 65, employeeCount: 1, active: true, foundedYear: input.foundedYear, cash, monthlyRevenue: cash * .12, monthlyExpenses: cash * .08, valuation: cash * 1.5, growth: 0, reputation: 0, ownerLifeId: input.ownerLifeId, leaderNpcId: input.leaderNpcId, products: [], history: [{ year: input.foundedYear, type: 'founded', description: `${input.name} foi fundada.` }] }
}

const sizeForEmployees = (employees: number): WorldCompany['size'] => employees >= 1000 ? 'global' : employees >= 200 ? 'large' : employees >= 50 ? 'medium' : employees >= 10 ? 'small' : 'micro'

export function simulateCompanies(state: GameState, days: number, random: () => number = Math.random): GameState {
  const months = Math.max(days / 30, 1)
  const year = state.simulation.currentDate.year
  const economy = state.world.economy
  const companies = state.world.companies.map(company => {
    if (!company.active) return company
    const marketPressure = economy.growthRate / 100 - economy.inflationIndex / 10000 - economy.unemploymentRate / 2000
    const productDemand = company.products.length ? company.products.reduce((sum, product) => sum + product.demand * product.quality / 100, 0) / company.products.length / 100 : 0
    const variation = (random() - .48) * .16
    const growth = clamp(marketPressure + productDemand + variation, -.35, .45)
    const revenue = Math.max(0, company.monthlyRevenue * (1 + growth * months))
    const expenses = Math.max(0, company.monthlyExpenses * (1 + economy.inflationIndex / 10000 * months))
    const cash = company.cash + (revenue - expenses) * months
    const health = clamp(company.health + growth * 18 - (cash < 0 ? 12 : 0), 0, 100)
    const active = !(cash < -Math.max(1000, expenses * 6) || health <= 0)
    const hiring = active && growth > .08 ? Math.max(1, Math.round(company.employeeCount * growth)) : growth < -.08 ? -Math.max(1, Math.round(company.employeeCount * Math.abs(growth) / 2)) : 0
    const employeeCount = active ? Math.max(1, company.employeeCount + hiring) : 0
    const history = active === company.active ? company.history : [...company.history, { year, type: 'closed', description: `${company.name} encerrou suas atividades.` }]
    return { ...company, cash, monthlyRevenue: revenue, monthlyExpenses: expenses, health, active, growth, employeeCount, size: sizeForEmployees(employeeCount), valuation: active ? Math.max(0, revenue * 18 + cash + company.reputation * 100) : 0, history }
  })
  return { ...state, world: { ...state.world, companies } }
}

export function createPlayerVenture(state: GameState, name: string, industry: string, capital: number): GameState {
  if (capital <= 0 || state.finances.balance < capital) return state
  const company = createCompany({ name, industry, foundedYear: state.simulation.currentDate.year, ownerLifeId: state.lifeId, initialCapital: capital })
  return { ...state, finances: { ...state.finances, balance: state.finances.balance - capital }, world: { ...state.world, companies: [...state.world.companies, company] }, business: { ownedCompanyIds: [...state.business.ownedCompanyIds, company.id], equityByCompanyId: { ...state.business.equityByCompanyId, [company.id]: 100 }, activeVentureId: company.id } }
}

export type BusinessAction = 'marketing' | 'hire' | 'launch_product'

export interface BusinessResult {
  success: boolean
  state: GameState
  reason: string
}

export const BUSINESS_STARTERS = [
  { id: 'services', label: 'Serviços locais', minimumCapital: 25_000, eraIds: ['middle_ages', 'exploration_age', 'modern_age', 'contemporary_age'] },
  { id: 'commerce', label: 'Comércio', minimumCapital: 75_000, eraIds: ['ancient_age', 'middle_ages', 'exploration_age', 'modern_age', 'contemporary_age'] },
  { id: 'technology', label: 'Tecnologia', minimumCapital: 150_000, eraIds: ['contemporary_age'] },
] as const

export function startPlayerBusiness(state: GameState, input: { name: string; starterId: string }): BusinessResult {
  const starter = BUSINESS_STARTERS.find(item => item.id === input.starterId)
  const eraId = state.eraId ?? 'contemporary_age'
  if (state.status !== 'active') return { success: false, state, reason: 'Esta vida já terminou.' }
  if (state.simulation.exactAge.years < 18) return { success: false, state, reason: 'É preciso ter 18 anos para abrir uma empresa.' }
  if (!state.career.jobId) return { success: false, state, reason: 'Primeiro construa experiência e renda conseguindo um emprego.' }
  if (!starter || !(starter.eraIds as readonly string[]).includes(eraId)) return { success: false, state, reason: 'Este modelo de negócio não existe nesta época.' }
  const name = input.name.trim()
  if (name.length < 3) return { success: false, state, reason: 'Escolha um nome com pelo menos 3 caracteres.' }
  if (state.finances.balance < starter.minimumCapital) return { success: false, state, reason: `Capital insuficiente: são necessários ${starter.minimumCapital}.` }
  const next = createPlayerVenture(state, name, starter.id, starter.minimumCapital)
  const companyId = next.business.activeVentureId
  return {
    success: true,
    reason: `${name} abriu as portas. Agora suas decisões afetam caixa, equipe e reputação.`,
    state: {
      ...next,
      finances: {
        ...next.finances,
        transactions: [...next.finances.transactions, { date: { ...next.simulation.currentDate }, description: `business.open.${starter.id}`, amount: -starter.minimumCapital, type: 'expense' }],
      },
      timeline: [...next.timeline, { id: uuidv4(), lifeId: next.lifeId, occurredAt: { ...next.simulation.currentDate }, category: 'business', titleKey: `Empresa fundada: ${name}`, descriptionKey: `Você investiu capital próprio para abrir um negócio de ${starter.label.toLowerCase()}.`, metadata: { companyId, starterId: starter.id, capital: starter.minimumCapital } }],
    },
  }
}

export function managePlayerBusiness(state: GameState, action: BusinessAction): BusinessResult {
  const companyId = state.business.activeVentureId
  const company = state.world.companies.find(item => item.id === companyId && item.active)
  if (!company) return { success: false, state, reason: 'Selecione uma empresa ativa primeiro.' }
  const alreadyManagedToday = state.timeline.some(entry => entry.category === 'business_action' && entry.occurredAt.year === state.simulation.currentDate.year && entry.occurredAt.month === state.simulation.currentDate.month && entry.occurredAt.day === state.simulation.currentDate.day)
  if (alreadyManagedToday) return { success: false, state, reason: 'A equipe já executou uma decisão estratégica hoje. Avance o tempo.' }

  const cost = action === 'marketing' ? Math.max(100, Math.round(company.valuation * .025)) : action === 'hire' ? Math.max(150, Math.round(company.monthlyExpenses * .35)) : Math.max(300, Math.round(company.valuation * .06))
  if (company.cash < cost) return { success: false, state, reason: 'O caixa da empresa não cobre esta decisão.' }
  const descriptions: Record<BusinessAction, string> = {
    marketing: 'Uma campanha aumentou a visibilidade e trouxe novos clientes.',
    hire: 'Uma nova pessoa entrou para a equipe e ampliou a capacidade de entrega.',
    launch_product: 'Um novo produto foi lançado e agora precisa conquistar demanda.',
  }
  const updated: WorldCompany = {
    ...company,
    cash: company.cash - cost,
    reputation: clamp(company.reputation + (action === 'marketing' ? 7 : action === 'launch_product' ? 4 : 2), 0, 100),
    health: clamp(company.health + (action === 'hire' ? 4 : 2), 0, 100),
    employeeCount: company.employeeCount + (action === 'hire' ? 1 : 0),
    monthlyExpenses: company.monthlyExpenses + (action === 'hire' ? Math.max(80, company.monthlyExpenses * .12) : 0),
    monthlyRevenue: company.monthlyRevenue * (action === 'marketing' ? 1.08 : action === 'launch_product' ? 1.05 : 1.02),
    products: action === 'launch_product' ? [...company.products, { id: uuidv4(), name: `Oferta ${company.products.length + 1}`, quality: 58, demand: 45 }] : company.products,
    history: [...company.history, { year: state.simulation.currentDate.year, type: action, description: descriptions[action] }],
  }
  updated.size = sizeForEmployees(updated.employeeCount)
  return {
    success: true,
    reason: `${descriptions[action]} Custo: ${cost}.`,
    state: {
      ...state,
      world: { ...state.world, companies: state.world.companies.map(item => item.id === company.id ? updated : item) },
      reputations: { ...state.reputations, professional: clamp(state.reputations.professional + 1, -100, 100) },
      timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'business_action', titleKey: `Decisão na ${company.name}`, descriptionKey: descriptions[action], metadata: { companyId: company.id, action, cost } }],
    },
  }
}

export function processEconomicCycle(state: GameState, days: number): GameState {
  const months = days / 30
  const ageYears = state.simulation.exactAge.years
  const eraId = state.eraId ?? 'contemporary_age'
  const isMinor = ageYears < 18

  const employedIncome = state.career.jobId ? state.career.salary * months * (state.world.economy.wageIndex / 100) : 0

  // 1. Isenção total para Pré-História e Antiguidade (Economia de subsistência natural)
  // 2. Isenção total para menores de 18 anos (Sustentados pela família)
  let monthlyLivingRate = 0
  if (!isMinor && eraId !== 'stone_age' && eraId !== 'ancient_age') {
    if (eraId === 'middle_ages' || eraId === 'exploration_age') {
      monthlyLivingRate = 2 // Custo simbólico em eras antigas
    } else {
      // Era Moderna e Contemporânea: Custo realista modesto ($10 a $20/mês)
      monthlyLivingRate = state.career.jobId ? 18 : 8
    }
  }

  const baseLivingCost = monthlyLivingRate * months * (state.world.economy.costOfLivingIndex / 100)

  const businessIncome = state.world.companies
    .filter(company => company.active && state.business.ownedCompanyIds.includes(company.id))
    .reduce((sum, company) => sum + Math.max(0, company.monthlyRevenue - company.monthlyExpenses) * months * ((state.business.equityByCompanyId[company.id] ?? 0) / 100), 0)

  const net = employedIncome + businessIncome - baseLivingCost

  // Proteção contra Armadilha de Dívida: Custo de subsistência não empurra o saldo abaixo de -$500
  let newBalance = state.finances.balance + net
  if (state.finances.balance <= -500 && net < 0) {
    newBalance = state.finances.balance // Trava a dívida de subsistência básica em -$500
  }

  return {
    ...state,
    finances: {
      ...state.finances,
      balance: newBalance,
      annualIncome: state.finances.annualIncome + employedIncome + businessIncome,
      annualExpenses: state.finances.annualExpenses + baseLivingCost,
      transactions: [
        ...state.finances.transactions,
        { date: { ...state.simulation.currentDate }, description: 'economy.periodic_cycle', amount: net, type: net >= 0 ? 'income' : 'expense' },
      ],
    },
  }
}
