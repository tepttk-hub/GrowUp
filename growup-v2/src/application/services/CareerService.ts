import type { GameState } from '../../domain/GameState'
import type { JobDefinition } from '../../domain/careers/JobDefinition'
import { isEmploymentUnlocked, calculateMonthlyTax } from '../../domain/finances/FinanceRules'
import { v4 as uuidv4 } from 'uuid'
import { JOBS_SEED } from '../../data/careers/jobs-seed'

const clamp = (value: number) => Math.max(0, Math.min(100, value))

export interface JobApplicationResult {
  canApply: boolean
  reason?: string
}

export function canApplyForJob(
  job: JobDefinition,
  state: GameState,
): JobApplicationResult {
  const age = state.simulation.exactAge.years

  if (!isEmploymentUnlocked(age)) {
    return { canApply: false, reason: 'career.locked.under_16' }
  }

  if (state.career.cooldownDays > 0) {
    return { canApply: false, reason: `Aguarde ${Math.ceil(state.career.cooldownDays)} dias antes de uma nova candidatura.` }
  }

  if (age < job.minimumAge) {
    return { canApply: false, reason: `career.locked.min_age_${job.minimumAge}` }
  }

  const currentCountryId = state.migration?.currentCountryId ?? state.character.countryId
  if (job.countryIds.length > 0 && !job.countryIds.includes(currentCountryId)) {
    return { canApply: false, reason: 'career.locked.wrong_country' }
  }

  if (job.eraIds.length > 0 && state.eraId && !job.eraIds.includes(state.eraId)) {
    return { canApply: false, reason: 'career.locked.wrong_era' }
  }

  if (job.skillsRequired) {
    for (const [skillId, required] of Object.entries(job.skillsRequired)) {
      const current = state.skills.skills[skillId]?.level ?? 0
      if (current < required) {
        return { canApply: false, reason: `career.locked.skill_${skillId}` }
      }
    }
  }

  if (job.educationRequired && !state.education.completedCourseIds.includes(job.educationRequired)) {
    return { canApply: false, reason: `Esta profissão exige formação em ${job.educationRequired.replaceAll('_', ' ')}.` }
  }
  if (job.talentsRequired) {
    for (const [talentId, required] of Object.entries(job.talentsRequired)) {
      if ((state.talents[talentId] ?? 0) < required) return { canApply: false, reason: `Potencial ${talentId}: exige ${required}, atual ${state.talents[talentId] ?? 0}.` }
    }
  }

  return { canApply: true }
}

export function processMonthlyIncome(
  state: GameState,
  job: JobDefinition,
): GameState {
  if (!state.career.jobId) return state

  const tax = calculateMonthlyTax(job.monthlySalary, state.eraId ?? 'contemporary_age')
  const netIncome = job.monthlySalary - tax

  const transaction = {
    date: { ...state.simulation.currentDate },
    description: `income.monthly.${job.id}`,
    amount: netIncome,
    type: 'income' as const,
  }

  const taxTransaction = tax > 0 ? {
    date: { ...state.simulation.currentDate },
    description: 'income.tax',
    amount: -tax,
    type: 'expense' as const,
  } : null

  const timelineEntry = {
    id: uuidv4(),
    lifeId: state.lifeId,
    occurredAt: { ...state.simulation.currentDate },
    category: 'career',
    titleKey: 'timeline.income.received',
    descriptionKey: 'timeline.income.received.desc',
    metadata: { jobId: job.id, gross: job.monthlySalary, tax, net: netIncome },
  }

  return {
    ...state,
    finances: {
      ...state.finances,
      balance: state.finances.balance + netIncome,
      transactions: [
        ...state.finances.transactions,
        transaction,
        ...(taxTransaction ? [taxTransaction] : []),
      ],
    },
    timeline: [...state.timeline, timelineEntry],
  }
}

export function hireCharacter(
  state: GameState,
  job: JobDefinition,
): GameState {
  const entry = {
    id: uuidv4(),
    lifeId: state.lifeId,
    occurredAt: { ...state.simulation.currentDate },
    category: 'career',
    titleKey: 'timeline.hired',
    descriptionKey: 'timeline.hired.desc',
    metadata: { jobId: job.id },
  }
  return {
    ...state,
    career: {
      ...state.career,
      jobId: job.id,
      jobTitle: job.titleKey,
      salary: job.monthlySalary,
      performance: 50,
      cooldownDays: 30,
      rankIndex: 0,
      monthsInRole: 0,
      weeklyHours: 40,
      employerId: undefined,
      pendingVacancyId: undefined,
      pendingInterview: undefined,
      retired: false,
      football: job.id === 'football_player' ? { matchesPlayed: 0, goals: 0, assists: 0, condition: 100, injuryDaysRemaining: 0, nextMatchDay: state.simulation.dayOfSimulation + 7 } : undefined,
    },
    timeline: [...state.timeline, entry],
  }
}

export function simulateCareer(state: GameState, days: number): GameState {
  if (!state.career.jobId) {
    const pensionIncome = (state.career.pension ?? 0) * (days / 30)
    if (pensionIncome <= 0) return state
    return { ...state, finances: { ...state.finances, balance: state.finances.balance + pensionIncome, annualIncome: state.finances.annualIncome + pensionIncome } }
  }
  const months = days / 30
  const hours = state.career.weeklyHours ?? 40
  const performanceDelta = (hours - 40) / 16 * months - state.character.attributes.stress / 500 * months
  const earned = state.career.salary * months
  const result: GameState = {
    ...state,
    career: {
      ...state.career,
      experience: state.career.experience + months,
      monthsInRole: (state.career.monthsInRole ?? 0) + months,
      lifetimeEarnings: (state.career.lifetimeEarnings ?? 0) + earned,
      performance: clamp(state.career.performance + performanceDelta),
      cooldownDays: Math.max(0, state.career.cooldownDays - days),
    },
  }
  if (state.career.jobId !== 'football_player' || state.eventFlags.includes('career_manual_match_jump')) return result
  const football = result.career.football ?? { matchesPlayed: 0, goals: 0, assists: 0, condition: 100, injuryDaysRemaining: 0, nextMatchDay: state.simulation.dayOfSimulation + 7 }
  const matches = Math.max(0, Math.floor(days / 7))
  if (!matches) return result
  const athleticism = state.skills.skills.athleticism?.level ?? 0
  const talent = state.talents.football ?? 0
  const fitness = (state.character.attributes.health + state.character.attributes.energy + football.condition + Math.min(100, athleticism * 2)) / 4
  const riskPerMatch = Math.max(.01, Math.min(.22, .015 + (100 - fitness) * .0015 + state.character.attributes.stress * .0008 + Math.max(0, (state.career.weeklyHours ?? 40) - 45) * .002))
  const injuryRisk = 1 - Math.pow(1 - riskPerMatch, matches)
  const injured = Math.random() < injuryRisk
  const expectedGoals = Math.max(0, Math.round(matches * (.08 + athleticism / 180 + talent / 220)))
  return {
    ...result,
    character: { ...result.character, attributes: { ...result.character.attributes, health: injured ? Math.max(20, result.character.attributes.health - 8) : result.character.attributes.health } },
    career: { ...result.career, performance: clamp(result.career.performance + expectedGoals * .7 - (injured ? 5 : 0)), football: { ...football, matchesPlayed: football.matchesPlayed + matches, goals: football.goals + expectedGoals, assists: football.assists + Math.round(matches * .12), condition: clamp(football.condition - matches * 2 + days * .28), injuryDaysRemaining: injured ? 14 + Math.round(riskPerMatch * 80) : Math.max(0, football.injuryDaysRemaining - days), nextMatchDay: result.simulation.dayOfSimulation + 7 } },
    timeline: injured ? [...result.timeline, { id: uuidv4(), lifeId: result.lifeId, occurredAt: { ...result.simulation.currentDate }, category: 'career', titleKey: '🩹 Lesão durante uma partida simulada', descriptionKey: `A carga e a condição física resultaram em ${14 + Math.round(riskPerMatch * 80)} dias de recuperação.`, metadata: { matchesSimulated: matches, injuryRisk } }] : result.timeline,
  }
}

export interface JobRequirementProgress {
  id: string
  label: string
  current: number | string
  required: number | string
  met: boolean
  route: string
}

export function getJobRequirementProgress(job: JobDefinition, state: GameState): JobRequirementProgress[] {
  const age = state.simulation.exactAge.years
  const rows: JobRequirementProgress[] = [{ id: 'age', label: 'Idade', current: age, required: `${job.minimumAge}+`, met: age >= job.minimumAge && isEmploymentUnlocked(age), route: `Avance a vida até os ${Math.max(16, job.minimumAge)} anos.` }]
  for (const [skillId, required] of Object.entries(job.skillsRequired ?? {})) {
    const current = state.skills.skills[skillId]?.level ?? 0
    rows.push({ id: `skill-${skillId}`, label: humanRequirement(skillId), current, required, met: current >= required, route: skillRoute(skillId) })
  }
  for (const [talentId, required] of Object.entries(job.talentsRequired ?? {})) {
    const current = state.talents[talentId] ?? 0
    rows.push({ id: `talent-${talentId}`, label: `Potencial em ${humanRequirement(talentId).toLocaleLowerCase()}`, current, required, met: current >= required, route: talentId === 'football' ? 'Entre na Equipe esportiva da escola ou pratique Esportes em equipe.' : 'Pratique atividades relacionadas e aproveite oportunidades da sua história.' })
  }
  if (job.educationRequired) {
    const met = state.education.completedCourseIds.includes(job.educationRequired)
    rows.push({ id: 'education', label: 'Formação', current: met ? 'Concluída' : 'Pendente', required: humanRequirement(job.educationRequired), met, route: `Escolha ${humanRequirement(job.educationRequired)} na área Escola.` })
  }
  return rows
}

function humanRequirement(value: string): string {
  const labels: Record<string, string> = { athleticism: 'Preparo físico', football: 'Futebol', programming: 'Programação', literacy: 'Leitura', communication: 'Comunicação', science: 'Ciências', creativity: 'Criatividade', discipline: 'Disciplina' }
  return labels[value] ?? value.replaceAll('_', ' ').replace(/^./, char => char.toLocaleUpperCase())
}

function skillRoute(skillId: string): string {
  const routes: Record<string, string> = {
    athleticism: 'Pratique Esportes em equipe em Atividades ou treine na Equipe esportiva da escola.',
    programming: 'Use Programação em Atividades ou escolha Ciência da Computação.',
    literacy: 'Leia, estude e mantenha frequência escolar.',
    communication: 'Participe de clubes, converse e pratique atividades sociais.',
    science: 'Estude ciências e escolha uma formação relacionada.',
    creativity: 'Escreva, desenhe ou participe de um clube artístico.',
  }
  return routes[skillId] ?? `Pratique atividades que desenvolvam ${humanRequirement(skillId).toLocaleLowerCase()}.`
}

function careerActionAllowed(state: GameState): boolean {
  return !!state.career.jobId && state.career.lastActionAtDay !== state.simulation.dayOfSimulation
}

export function workHarder(state: GameState): GameState {
  const medicalJobs = ['clan_healer', 'ancient_physician', 'midwife', 'ship_surgeon', 'doctor', 'nurse', 'paramedic']
  const isMedical = medicalJobs.includes(state.career.jobId ?? '')
  const isTeacher = state.career.jobId === 'teacher'
  if (!careerActionAllowed(state) || state.character.attributes.energy < (isMedical ? 12 : isTeacher ? 10 : 8)) return state
  const isProgrammer = state.career.jobId === 'programmer' || state.career.jobId === 'game_developer'
  const programming = state.skills.skills.programming ?? { level: 0, xp: 0 }
  const healing = state.skills.skills.healing ?? { level: 0, xp: 0 }
  const communication = state.skills.skills.communication ?? { level: 0, xp: 0 }
  const energyCost = isMedical ? 12 : isTeacher ? 10 : 8
  const stressGain = isMedical ? 7 : isTeacher ? 6 : 5
  const specializedEntry: GameState['timeline'][number] | undefined = isProgrammer ? {
    id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'career',
    titleKey: 'Entrega técnica concluída',
    descriptionKey: 'Você investigou um problema, revisou o código e entregou uma solução. A prática aumentou sua experiência real em programação.',
    metadata: { jobId: state.career.jobId, action: 'technical_delivery', programmingGain: 1 },
  } : isMedical ? {
    id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'career',
    titleKey: 'Plantão clínico concluído',
    descriptionKey: 'Você avaliou pacientes, tomou decisões sob pressão e acompanhou a resposta ao tratamento. O plantão trouxe experiência clínica e desgaste emocional.',
    metadata: { jobId: state.career.jobId, action: 'clinical_shift', healingGain: 1 },
  } : isTeacher ? {
    id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'career',
    titleKey: 'Aula preparada e ministrada',
    descriptionKey: 'Você adaptou a explicação às dúvidas da turma, acompanhou quem estava com dificuldade e revisou o plano da próxima aula.',
    metadata: { jobId: state.career.jobId, action: 'teaching_session', communicationGain: 1 },
  } : undefined
  return {
    ...state,
    character: { ...state.character, attributes: { ...state.character.attributes, energy: clamp(state.character.attributes.energy - energyCost), stress: clamp(state.character.attributes.stress + stressGain), discipline: clamp(state.character.attributes.discipline + 2) } },
    career: { ...state.career, performance: clamp(state.career.performance + 7), experience: state.career.experience + 1, lastActionAtDay: state.simulation.dayOfSimulation },
    skills: isProgrammer
      ? { ...state.skills, skills: { ...state.skills.skills, programming: { level: clamp(programming.level + 1), xp: programming.xp + 12 } } }
      : isMedical
        ? { ...state.skills, skills: { ...state.skills.skills, healing: { level: clamp(healing.level + 1), xp: healing.xp + 12 } } }
        : isTeacher
          ? { ...state.skills, skills: { ...state.skills.skills, communication: { level: clamp(communication.level + 1), xp: communication.xp + 12 } } }
        : state.skills,
    reputations: isProgrammer || isMedical || isTeacher ? { ...state.reputations, professional: clamp(state.reputations.professional + 1), academic: isTeacher ? clamp(state.reputations.academic + 1) : state.reputations.academic } : state.reputations,
    timeline: specializedEntry ? [...state.timeline, specializedEntry] : state.timeline,
  }
}

export function setWorkHours(state: GameState, weeklyHours: number): GameState {
  if (!state.career.jobId) return state
  const hours = Math.max(24, Math.min(70, Math.round(weeklyHours)))
  return { ...state, career: { ...state.career, weeklyHours: hours }, routine: { ...state.routine, work: Math.max(10, Math.round(hours / 2)) } }
}

export function requestRaise(state: GameState, random: () => number = Math.random): { state: GameState; success: boolean; reason: string } {
  if (!state.career.jobId) return { state, success: false, reason: 'Você não está empregado.' }
  const chance = state.career.performance * .65 + Math.min(20, state.career.experience / 3) + state.reputations.professional * .15
  if (random() * 100 > chance) return { state: { ...state, career: { ...state.career, performance: clamp(state.career.performance - 4) } }, success: false, reason: 'O pedido foi recusado. Melhore seu desempenho e tente mais tarde.' }
  const increase = Math.max(1, Math.round(state.career.salary * (.06 + random() * .09)))
  return { state: { ...state, career: { ...state.career, salary: state.career.salary + increase }, reputations: { ...state.reputations, professional: clamp(state.reputations.professional + 2) } }, success: true, reason: `Aumento aprovado: +$${increase}/mês.` }
}

export function requestPromotion(state: GameState, random: () => number = Math.random): { state: GameState; success: boolean; reason: string } {
  const job = JOBS_SEED.find(item => item.id === state.career.jobId)
  if (!job) return { state, success: false, reason: 'Carreira indisponível.' }
  const currentRank = state.career.rankIndex ?? 0
  const nextTitle = job.careerProgression[currentRank]
  if (!nextTitle) return { state, success: false, reason: 'Você já chegou ao topo desta carreira.' }
  if ((state.career.monthsInRole ?? 0) < 12) return { state, success: false, reason: 'Complete pelo menos 12 meses neste cargo.' }
  if (state.career.performance < 72) return { state, success: false, reason: 'Desempenho mínimo de 72% necessário.' }
  const chance = 45 + (state.career.performance - 72) * 1.6 + state.reputations.professional * .2
  if (random() * 100 > chance) return { state: { ...state, career: { ...state.career, performance: clamp(state.career.performance - 3) } }, success: false, reason: 'A promoção foi adiada pela liderança.' }
  const salary = Math.round(state.career.salary * 1.22)
  return { state: { ...state, career: { ...state.career, jobTitle: nextTitle, rankIndex: currentRank + 1, monthsInRole: 0, salary, performance: 58 }, reputations: { ...state.reputations, professional: clamp(state.reputations.professional + 6) }, timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'career', titleKey: `Promoção: ${nextTitle.replaceAll('_', ' ')}`, descriptionKey: 'Seu esforço foi reconhecido com um novo cargo e salário.', metadata: { jobId: job.id, rank: currentRank + 1, salary } }] }, success: true, reason: `Promoção conquistada: ${nextTitle.replaceAll('_', ' ')}.` }
}

export function retireFromCareer(state: GameState): { state: GameState; success: boolean; reason: string } {
  if (!state.career.jobId) return { state, success: false, reason: 'Você não está empregado.' }
  const age = state.simulation.exactAge.years
  const years = (state.career.experience ?? 0) / 12
  if (age < 60 && years < 20) return { state, success: false, reason: 'Aposentadoria exige 60 anos de idade ou 20 anos de carreira.' }
  const pension = Math.round(state.career.salary * Math.min(.8, .35 + years / 100))
  return { state: { ...state, career: { ...state.career, jobId: null, jobTitle: null, salary: 0, performance: 0, pension, retired: true, pendingInterview: undefined, pendingVacancyId: undefined }, routine: { ...state.routine, work: 0 }, timeline: [...state.timeline, { id: uuidv4(), lifeId: state.lifeId, occurredAt: { ...state.simulation.currentDate }, category: 'career', titleKey: 'Aposentadoria', descriptionKey: `Você encerrou sua carreira com uma pensão mensal de $${pension}.` }] }, success: true, reason: `Aposentadoria aprovada. Pensão mensal: $${pension}.` }
}
