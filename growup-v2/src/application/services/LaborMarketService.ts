import { v4 as uuidv4 } from 'uuid'
import type { GameState } from '../../domain/GameState'
import type { JobVacancy } from '../../domain/world/WorldState'
import { JOBS_SEED } from '../../data/careers/jobs-seed'
import { canApplyForJob, hireCharacter } from './CareerService'
import { answerQuestion, createInterviewState, SAMPLE_INTERVIEW_QUESTIONS } from '../../domain/careers/InterviewSystem'

const marketJobs = (state: GameState) => JOBS_SEED.filter(job =>
  (!job.eraIds.length || !state.eraId || job.eraIds.includes(state.eraId)) &&
  (!job.countryIds.length || job.countryIds.includes(state.migration?.currentCountryId ?? state.character.countryId)))

export function refreshJobMarket(state: GameState, random: () => number = Math.random): GameState {
  const year = state.simulation.currentDate.year
  if (state.simulation.exactAge.years < 16) return { ...state, world: { ...state.world, jobMarket: { vacancies: [], lastRefreshYear: year } } }
  if (state.world.jobMarket.lastRefreshYear === year && state.world.jobMarket.vacancies.some(v => v.expiresYear >= year)) return state
  const economy = state.world.economy
  const activeCompanies = state.world.companies.filter(company => company.active)
  const jobs = marketJobs(state)
  const vacancyRate = Math.max(.25, Math.min(.9, 1 - economy.unemploymentRate / 20 + economy.growthRate / 20))
  const vacancies: JobVacancy[] = jobs.filter(job => job.id === 'football_player' || random() <= vacancyRate).map((job, index) => {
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

export function beginJobApplication(state: GameState, vacancyId: string): { state: GameState; success: boolean; reason?: string } {
  if ((state.legal?.incarceratedUntilDay ?? 0) > state.simulation.dayOfSimulation) return { state, success: false, reason: 'Você não pode iniciar uma entrevista enquanto cumpre uma sentença.' }
  const vacancy = state.world.jobMarket.vacancies.find(item => item.id === vacancyId)
  if (!vacancy) return { state, success: false, reason: 'Vaga indisponível.' }
  const job = JOBS_SEED.find(item => item.id === vacancy.jobId)
  if (!job) return { state, success: false, reason: 'Profissão desconhecida.' }
  const eligibility = canApplyForJob(job, state)
  if (!eligibility.canApply) return { state, success: false, reason: eligibility.reason }
  const questions = job.id === 'football_player' ? FOOTBALL_TRIAL_QUESTIONS : SAMPLE_INTERVIEW_QUESTIONS
  return { success: true, state: { ...state, career: { ...state.career, pendingVacancyId: vacancyId, pendingInterview: createInterviewState(job.id, questions) } } }
}

export function answerJobInterview(state: GameState, optionId: string, random: () => number = Math.random): { state: GameState; success: boolean; completed: boolean; hired?: boolean; reason?: string } {
  const interview = state.career.pendingInterview
  const vacancyId = state.career.pendingVacancyId
  if (!interview || !vacancyId) return { state, success: false, completed: false, reason: 'Nenhuma entrevista em andamento.' }
  const updated = answerQuestion(interview, optionId)
  if (!updated.completed) return { state: { ...state, career: { ...state.career, pendingInterview: updated } }, success: true, completed: false }
  if (!updated.passed) return { state: { ...state, career: { ...state.career, pendingInterview: undefined, pendingVacancyId: undefined, cooldownDays: 30 } }, success: true, completed: true, hired: false, reason: 'A entrevista terminou, mas outra pessoa foi selecionada. Você poderá tentar novamente após o período de espera.' }
  const vacancy = state.world.jobMarket.vacancies.find(item => item.id === vacancyId)
  const educationBonus = state.education.completedCourseIds.length ? .08 : 0
  const experienceBonus = Math.min(.12, state.career.experience / 300)
  const reputationBonus = Math.max(-.12, Math.min(.12, state.reputations.professional / 500))
  const answerBonus = Math.max(0, Math.min(.28, (updated.totalScore - 90) / 110))
  const competitionPenalty = vacancy?.demand === 'low' ? .12 : vacancy?.demand === 'high' ? -.04 : .04
  const criminalPenalty = state.legal?.criminalRecord || state.eventFlags.includes('caught_in_crime') ? .22 : 0
  const careerBase = interview.jobId === 'football_player' ? .67 : .42
  const chance = Math.max(.15, Math.min(.95, careerBase + answerBonus + educationBonus + experienceBonus + reputationBonus - competitionPenalty - criminalPenalty))
  if (random() >= chance) return { state: { ...state, career: { ...state.career, pendingInterview: undefined, pendingVacancyId: undefined, cooldownDays: 21 } }, success: true, completed: true, hired: false, reason: 'Suas respostas foram boas, mas a concorrência e o perfil da vaga pesaram na decisão final.' }
  const result = applyToVacancy({ ...state, career: { ...state.career, pendingInterview: undefined, pendingVacancyId: undefined } }, vacancyId)
  return { state: result.state, success: result.success, completed: true, hired: result.success, reason: result.success ? 'A empresa escolheu você depois de avaliar respostas, experiência, formação e concorrência.' : result.reason }
}

const FOOTBALL_TRIAL_QUESTIONS = [
  { id: 'trial_control', textKey: 'A bola chega rápida no seu pé durante a peneira. O que você faz?', options: [
    { id: 'a', textKey: 'Domino orientando a bola para o espaço livre e levanto a cabeça.', score: 40 },
    { id: 'b', textKey: 'Protejo a bola e procuro um passe simples.', score: 25 },
    { id: 'c', textKey: 'Chuto de qualquer jeito antes de observar o campo.', score: 10 },
  ]},
  { id: 'trial_team', textKey: 'Um companheiro está melhor posicionado perto da área. Qual é sua decisão?', options: [
    { id: 'a', textKey: 'Faço o passe no tempo certo e continuo a jogada.', score: 40 },
    { id: 'b', textKey: 'Seguro a bola por um instante e tento encontrar outra opção.', score: 25 },
    { id: 'c', textKey: 'Ignoro o companheiro para tentar aparecer sozinho.', score: 10 },
  ]},
  { id: 'trial_resilience', textKey: 'Você erra uma jogada e o treinador continua observando. Como reage?', options: [
    { id: 'a', textKey: 'Me recomponho, volto para marcar e mantenho a concentração.', score: 40 },
    { id: 'b', textKey: 'Jogo com mais cautela até recuperar confiança.', score: 25 },
    { id: 'c', textKey: 'Culpo outra pessoa e abandono minha posição.', score: 10 },
  ]},
]

export function quitCurrentJob(state: GameState): GameState {
  if (!state.career.jobId) return state
  return { ...state, career: { ...state.career, jobId: null, jobTitle: null, salary: 0, performance: 0, cooldownDays: 30, rankIndex: 0, monthsInRole: 0, employerId: undefined, pendingInterview: undefined, pendingVacancyId: undefined }, routine: { ...state.routine, work: 0 } }
}
