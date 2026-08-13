import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { createCompany, createPlayerVenture, processEconomicCycle, simulateCompanies } from '../application/services/CompanySimulationService'
import { SaveManager } from '../infrastructure/persistence/SaveManager'

describe('Persistent companies and economy', () => {
  it('creates a player venture with ownership and invested capital', () => {
    const initial = startNewLife({ modeId: 'normal' })
    const state = { ...initial, finances: { ...initial.finances, balance: 5000 } }
    const result = createPlayerVenture(state, 'NovaTech', 'technology', 500)
    expect(result.world.companies[0]).toMatchObject({ name: 'NovaTech', active: true, size: 'micro' })
    expect(result.business.equityByCompanyId[result.world.companies[0]!.id]).toBe(100)
    expect(result.finances.balance).toBe(state.finances.balance - 500)
  })

  it('lets a healthy company grow independently from the player', () => {
    const state = startNewLife({ modeId: 'normal' })
    const company = { ...createCompany({ name:'Independent', industry:'food', foundedYear:1990, initialCapital:10000 }), monthlyRevenue:3000, monthlyExpenses:1000, products:[{id:'p1',name:'Produto',quality:90,demand:90}] }
    const result = simulateCompanies({ ...state, world:{...state.world,companies:[company]} }, 365, () => .8)
    expect(result.world.companies[0]!.valuation).toBeGreaterThan(company.valuation)
    expect(result.world.companies[0]!.employeeCount).toBeGreaterThanOrEqual(company.employeeCount)
  })

  it('allows an insolvent company to close and preserves its history', () => {
    const state = startNewLife({ modeId: 'normal' })
    const company = { ...createCompany({ name:'Falida', industry:'retail', foundedYear:1990 }), cash:-10000, health:1, monthlyRevenue:0, monthlyExpenses:2000 }
    const result = simulateCompanies({ ...state, world:{...state.world,companies:[company]} }, 365, () => 0)
    expect(result.world.companies[0]!.active).toBe(false)
    expect(result.world.companies[0]!.history.at(-1)?.type).toBe('closed')
  })

  it('applies wages, business profit and cost of living in one economic cycle', () => {
    const initial = startNewLife({ modeId:'normal' })
    let state = { ...initial, finances: { ...initial.finances, balance: 5000 } }
    state = createPlayerVenture(state, 'Loja', 'retail', 500)
    state = { ...state, career:{...state.career,jobId:'salesperson',salary:300}, world:{...state.world,companies:state.world.companies.map(company=>({...company,monthlyRevenue:500,monthlyExpenses:100}))} }
    const before = state.finances.balance
    const result = processEconomicCycle(state, 30)
    expect(result.finances.balance).toBeGreaterThan(before)
    expect(result.finances.transactions.at(-1)?.description).toBe('economy.periodic_cycle')
  })

  it('migrates persisted companies from the previous schema shape', () => {
    const state = startNewLife({ modeId:'normal' })
    const company = createCompany({name:'Legacy',industry:'services',foundedYear:2000})
    const legacyCompany = { ...company } as Record<string, unknown>
    delete legacyCompany.products; delete legacyCompany.history; delete legacyCompany.valuation
    const migrated = SaveManager.migrate({ ...state, world:{...state.world,companies:[legacyCompany as unknown as typeof company]} })
    expect(migrated.world.companies[0]?.products).toEqual([])
    expect(migrated.world.companies[0]?.valuation).toBe(1500)
  })
})
