import { v4 as uuidv4 } from 'uuid'
import type { GameState } from '../../domain/GameState'
import type { JobVacancy } from '../../domain/world/WorldState'
import { JOBS_SEED } from '../../data/careers/jobs-seed'
import { canApplyForJob, hireCharacter } from './CareerService'

const marketJobs = (state: GameState) => JOBS_SEED.filter(job =>
  (!job.eraIds.length || !state.eraId || job.eraIds.includes(state.eraId)) &&
  (!job.countryIds.length || job.countryIds.includes(state.character.countryId)))

export function refreshJobMarket(state: GameState, random: () => number = Math.random): GameState {
  const year = state.simulation.currentDate.year
  if (state.world.jobMarket.lastRefreshYear === year && state.world.jobMarket.vacancies.some(v => v.expiresYear >= year)) return state
  const economy = state.world.economy
  const activeCompanies = state.world.companies.filter(company => company.active)
  const jobs = marketJobs(state)
  const vacancyRate = Math.max(.25, Math.min(.9, 1 - economy.unemploymentRate / 20 + economy.growthRate / 20))
  const vacancies: JobVacancy[] = jobs.filter(() => random() <= vacancyRate).map((job, index) => {
    const company = activeCompanies.length ? activeCompanies[index % activeCompanies.length] : undefined
    const pressure = 1 + economy.growthRate / 100 - economy.unemploymentRate / 250
    const variation = .9 + random() * .25
    const salary = Math.max(0, Math.round(job.monthlySalary * economy.wageIndex / 100 * pressure * variation))
    return { id: uuidv4(), jobId: job.id, companyId: company?.id, salary, openings: Math.max(1, Math.round(1 + random() * (company?.size === 'large' || company?.size === 'global' ? 8 : 3))), demand: economy.growthRate > 2.5 ? 'high' : economy.unemploymentRate > 10 ? 'low' : 'medium', expiresYear: year + 1 }
  })
  return { ...state, world: { ...state.world, jobMarket: { vacancies, lastRefreshYear: year } } }
}

export function applyToVacancy(state: GameState, vacancyId: string): { state: GameState; success: boolean; reason?: string } {
  const vacancy = state.world.jobMarket.vacancies.find(item => item.id === vacancyId)
  if (!vacancy) return { state, success: false, reason: 'Vaga indisponível.' }
  const job = JOBS_SEED.find(item => item.id === vacancy.jobId)
  if (!job) return { state, success: false, reason: 'Profissão desconhecida.' }
  const eligibility = canApplyForJob(job, state)
  if (!eligibility.canApply) return { state, success: false, reason: eligibility.reason }
  const hired = hireCharacter(state, { ...job, monthlySalary: vacancy.salary })
  return { state: { ...hired, world: { ...hired.world, jobMarket: { ...hired.world.jobMarket, vacancies: hired.world.jobMarket.vacancies.map(item => item.id === vacancyId ? { ...item, openings: Math.max(0, item.openings - 1) } : item).filter(item => item.openings > 0) } } }, success: true }
}

export function quitCurrentJob(state: GameState): GameState {
  if (!state.career.jobId) return state
  return { ...state, career: { ...state.career, jobId: null, jobTitle: null, salary: 0, performance: 0, cooldownDays: 30 }, routine: { ...state.routine, work: 0 } }
}
