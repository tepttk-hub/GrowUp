import { v4 as uuidv4 } from 'uuid'
import type { GameState } from '../../domain/GameState'
import type { WorldCompany } from '../../domain/world/WorldState'
import { applyBalanceDelta, calculateMonthlyTax } from '../../domain/finances/FinanceRules'

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

export function createCompany(input: { name: string; industry: string; foundedYear: number; ownerLifeId?: string; leaderNpcId?: string; initialCapital?: number }): WorldCompany {
  const cash = input.initialCapital ?? 1000
  return { id: uuidv4(), name: input.name, industry: input.industry, size: 'micro', health: 65, employeeCount: 1, active: true, foundedYear: input.foundedYear, cash, monthlyRevenue: cash * .12, monthlyExpenses: cash * .08, valuation: cash * 1.5, growth: 0, reputation: 0, ownerLifeId: input.ownerLifeId, leaderNpcId: input.leaderNpcId, products: [], history: [{ year: input.foundedYear, type: 'founded', description: `${input.name} foi fundada.` }] }
}

const sizeForEmployees = (employees: number): WorldCompany['size'] => employees >= 1000 ? 'global' : employees >= 200 ? 'large' : employees >= 50 ? 'medium' : employees >= 10 ? 'small' : 'micro'

export function simulateCompanies(state: GameState, days: number, random: () => number = Math.random): GameState {
  // Fine-grained modes (notably WWII) advance by days. A single day must not
  // produce an entire month of revenue, expenses, hiring and growth.
  const months = Math.max(days / 30, 0)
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
  const newlyClosedOwned = companies.filter(company => !company.active && state.business.ownedCompanyIds.includes(company.id) && state.world.companies.find(previous => previous.id === company.id)?.active)
  const activeVentureId = companies.some(company => company.id === state.business.activeVentureId && company.active)
    ? state.business.activeVentureId
    : companies.find(company => company.active && state.business.ownedCompanyIds.includes(company.id))?.id ?? null
  return {
    ...state,
    world: { ...state.world, companies },
    business: { ...state.business, activeVentureId },
    timeline: newlyClosedOwned.length
      ? [...state.timeline, ...newlyClosedOwned.map(company => ({
          id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'business',
          titleKey: `${company.name} encerrou as atividades`,
          descriptionKey: 'O caixa e a saúde operacional chegaram a um ponto insustentável. A empresa foi fechada, mas a experiência permanece.',
          metadata: { companyId: company.id, outcome: 'bankruptcy' },
        }))]
      : state.timeline,
  }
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
  { id: 'services', label: 'Serviços locais', minimumCapital: 25_000, minimumExperienceMonths: 12, eraIds: ['middle_ages', 'exploration_age', 'modern_age', 'contemporary_age'] },
  { id: 'commerce', label: 'Comércio', minimumCapital: 75_000, minimumExperienceMonths: 24, eraIds: ['ancient_age', 'middle_ages', 'exploration_age', 'modern_age', 'contemporary_age'] },
  { id: 'technology', label: 'Tecnologia', minimumCapital: 150_000, minimumExperienceMonths: 36, requiredSkill: { id: 'programming', level: 25 }, eraIds: ['contemporary_age'] },
] as const

export function startPlayerBusiness(state: GameState, input: { name: string; starterId: string }): BusinessResult {
  const starter = BUSINESS_STARTERS.find(item => item.id === input.starterId)
  const eraId = state.eraId ?? 'contemporary_age'
  if (state.status !== 'active') return { success: false, state, reason: 'Esta vida já terminou.' }
  if (state.simulation.exactAge.years < 18) return { success: false, state, reason: 'É preciso ter 18 anos para abrir uma empresa.' }
  if (!state.career.jobId) return { success: false, state, reason: 'Primeiro construa experiência e renda conseguindo um emprego.' }
  if (!starter || !(starter.eraIds as readonly string[]).includes(eraId)) return { success: false, state, reason: 'Este modelo de negócio não existe nesta época.' }
  if ((state.career.experience ?? 0) < starter.minimumExperienceMonths) return { success: false, state, reason: `Construa pelo menos ${starter.minimumExperienceMonths} meses de experiência profissional antes de abrir este negócio.` }
  if ('requiredSkill' in starter && starter.requiredSkill && (state.skills.skills[starter.requiredSkill.id]?.level ?? 0) < starter.requiredSkill.level && !state.education.completedCourseIds.some(course => ['computer_science', 'business'].includes(course))) {
    return { success: false, state, reason: 'Este negócio exige base em programação, computação ou gestão.' }
  }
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

  const indexedMonthlySalary = state.career.salary * (state.world.economy.wageIndex / 100)
  const grossEmploymentIncome = state.career.jobId ? indexedMonthlySalary * months : 0
  // Tax is a monthly rule. Apply the monthly amount proportionally instead of
  // treating six or twelve salaries as one oversized monthly payment.
  const employmentTax = state.career.jobId ? calculateMonthlyTax(indexedMonthlySalary, eraId) * months : 0
  const employedIncome = grossEmploymentIncome - employmentTax

  // 1. Isenção total para Pré-História e Antiguidade (Economia de subsistência natural)
  // 2. Isenção total para menores de 18 anos (Sustentados pela família)
  let monthlyLivingRate = 0
  if (!isMinor && eraId !== 'stone_age' && eraId !== 'ancient_age') {
    if (eraId === 'middle_ages' || eraId === 'exploration_age') {
      monthlyLivingRate = 2 // Custo simbólico em eras antigas
    } else {
      // Modern living costs scale with wages and the local economy rather than
      // staying at a token fixed value. Unemployed adults still need support.
      monthlyLivingRate = state.career.jobId ? Math.max(120, state.career.salary * .42) : 180
    }
  }

  const livingIndex = state.world.economy.costOfLivingIndex / 100
  const baseLivingCost = monthlyLivingRate * months * livingIndex
  const dependentCount = state.npcs.filter(npc => npc.relation === 'child' && npc.status === 'alive' && state.simulation.currentDate.year - npc.birthYear < 18).length
  const dependentCost = isMinor ? 0 : monthlyLivingRate * .18 * dependentCount * months * livingIndex
  const healthCost = isMinor || eraId === 'stone_age' ? 0 : Math.max(0, 65 - state.character.attributes.health) * 1.4 * months * livingIndex
  const educationCost = state.education.isEnrolled && state.education.level === 'higher' ? 90 * months * livingIndex : 0
  const debtInterest = state.finances.balance < 0 ? Math.abs(state.finances.balance) * .018 * months : 0
  const totalLivingCost = baseLivingCost + dependentCost + healthCost + educationCost + debtInterest

  // Only part of company profit becomes personal income; the rest remains in
  // the company cash already simulated by simulateCompanies.
  const businessIncome = state.world.companies
    .filter(company => company.active && state.business.ownedCompanyIds.includes(company.id))
    .reduce((sum, company) => sum + Math.max(0, company.monthlyRevenue - company.monthlyExpenses) * months * ((state.business.equityByCompanyId[company.id] ?? 0) / 100) * .25, 0)

  const net = employedIncome + businessIncome - totalLivingCost

  const newBalance = applyBalanceDelta(state.finances.balance, net, ageYears)

  return {
    ...state,
    finances: {
      ...state.finances,
      balance: newBalance,
      annualIncome: state.finances.annualIncome + grossEmploymentIncome + businessIncome,
      annualExpenses: state.finances.annualExpenses + totalLivingCost + employmentTax,
      transactions: [
        ...state.finances.transactions,
        ...(grossEmploymentIncome ? [{ date: { ...state.simulation.currentDate }, description: 'finance.salary', amount: grossEmploymentIncome, type: 'income' as const }] : []),
        ...(employmentTax ? [{ date: { ...state.simulation.currentDate }, description: 'finance.tax', amount: -employmentTax, type: 'expense' as const }] : []),
        ...(baseLivingCost ? [
          { date: { ...state.simulation.currentDate }, description: 'finance.housing', amount: -baseLivingCost * .44, type: 'expense' as const },
          { date: { ...state.simulation.currentDate }, description: 'finance.food', amount: -baseLivingCost * .31, type: 'expense' as const },
          { date: { ...state.simulation.currentDate }, description: 'finance.transport', amount: -baseLivingCost * .15, type: 'expense' as const },
          { date: { ...state.simulation.currentDate }, description: 'finance.utilities', amount: -baseLivingCost * .10, type: 'expense' as const },
        ] : []),
        ...(dependentCost ? [{ date: { ...state.simulation.currentDate }, description: 'finance.dependents', amount: -dependentCost, type: 'expense' as const }] : []),
        ...(healthCost ? [{ date: { ...state.simulation.currentDate }, description: 'finance.health', amount: -healthCost, type: 'expense' as const }] : []),
        ...(educationCost ? [{ date: { ...state.simulation.currentDate }, description: 'finance.education', amount: -educationCost, type: 'expense' as const }] : []),
        ...(debtInterest ? [{ date: { ...state.simulation.currentDate }, description: 'finance.debt_interest', amount: -debtInterest, type: 'expense' as const }] : []),
        ...(businessIncome ? [{ date: { ...state.simulation.currentDate }, description: 'finance.business_dividend', amount: businessIncome, type: 'income' as const }] : []),
        { date: { ...state.simulation.currentDate }, description: 'economy.periodic_cycle', amount: net, type: net >= 0 ? 'income' : 'expense' },
      ],
    },
  }
}
