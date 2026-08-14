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
