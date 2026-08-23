import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { managePlayerBusiness, startPlayerBusiness } from '../application/services/CompanySimulationService'

const adult = () => {
  const state = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', countryId: 'brazil', birthYear: 1990, random: () => .5 })
  return {
    ...state,
    simulation: { ...state.simulation, currentDate: { year: 2020, month: 2, day: 3 }, exactAge: { years: 30, months: 0, days: 0 } },
    finances: { ...state.finances, balance: 300_000 },
    career: { ...state.career, jobId: 'job-accounting', salary: 4_500, monthsInRole: 48, experience: 48 },
    skills: { skills: { programming: { level: 40, xp: 0 } } },
  }
}

describe('Business management', () => {
  it('opens a business with capital, ownership and a timeline record', () => {
    const result = startPlayerBusiness(adult(), { name: 'Horizonte', starterId: 'technology' })
    expect(result.success).toBe(true)
    expect(result.state.business.ownedCompanyIds).toHaveLength(1)
    expect(result.state.finances.balance).toBe(150_000)
    expect(result.state.timeline.at(-1)?.category).toBe('business')
  })

  it('blocks minors and lets an adult manage only once per day', () => {
    const minor = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', countryId: 'brazil', birthYear: 2020 })
    expect(startPlayerBusiness(minor, { name: 'Precoce', starterId: 'services' }).success).toBe(false)
    const opened = startPlayerBusiness(adult(), { name: 'Horizonte', starterId: 'services' }).state
    const managed = managePlayerBusiness(opened, 'launch_product')
    expect(managed.success).toBe(true)
    expect(managed.state.world.companies[0]?.products).toHaveLength(1)
    expect(managePlayerBusiness(managed.state, 'marketing').success).toBe(false)
  })

  it('requires professional experience before allowing a company to open', () => {
    const unemployed = { ...adult(), career: { ...adult().career, jobId: null } }
    const result = startPlayerBusiness(unemployed, { name: 'Sem Atalho', starterId: 'services' })
    expect(result.success).toBe(false)
    expect(result.reason).toContain('emprego')
  })

  it('requires enough experience for the selected business model', () => {
    const inexperienced = { ...adult(), career: { ...adult().career, experience: 3 } }
    const result = startPlayerBusiness(inexperienced, { name: 'Com Pressa', starterId: 'services' })
    expect(result.success).toBe(false)
    expect(result.reason).toContain('12 meses')
  })
})
