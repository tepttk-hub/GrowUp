import type { GameState } from '../../../domain/GameState'
import { JOBS_SEED } from '../../../data/careers/jobs-seed'
import { canApplyForJob } from '../../../application/services/CareerService'
import styles from './CareerPanel.module.css'

interface Props {
  state: GameState
  translate: (key: string) => string
  onApply: (id: string) => void
  onAnswerInterview: (optionId: string) => void
  onQuit: () => void
  onRefresh: () => void
  onWorkHarder: () => void
  onRequestRaise: () => void
  onRequestPromotion: () => void
  onSetHours: (hours: number) => void
  onRetire: () => void
  disabled: boolean
}

const humanize = (value: string) => value.replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase())

export function CareerPanel({ state, translate, onApply, onAnswerInterview, onQuit, onRefresh, onWorkHarder, onRequestRaise, onRequestPromotion, onSetHours, onRetire, disabled }: Props) {
  const companyById = new Map(state.world.companies.map(company => [company.id, company]))
  const currentJob = JOBS_SEED.find(job => job.id === state.career.jobId)
  const title = (key: string) => { const result = translate(key); return result === key ? humanize(key.replace(/^job\./, '').replace(/\.(title|desc)$/, '')) : result }
  const interview = state.career.pendingInterview
  const question = interview?.questions[interview.currentQuestionIndex]
  const currentTitle = state.career.jobTitle && state.career.jobTitle !== currentJob?.titleKey ? humanize(state.career.jobTitle) : currentJob ? title(currentJob.titleKey) : ''
  const rankTotal = (currentJob?.careerProgression.length ?? 0) + 1

  return <div className={styles.panel}>
    <header className={styles.header}>
      <div><span>CARREIRAS 2.0</span><h3>Vida profissional</h3><p>Entrevistas, desempenho, promoções, salários e aposentadoria em uma trajetória contínua.</p></div>
      <div><small>Desemprego</small><strong>{state.world.economy.unemploymentRate.toFixed(1)}%</strong></div>
    </header>

    {interview && question && <section className={styles.interview}>
      <div className={styles.interviewHeader}><span>ENTREVISTA • ETAPA {interview.currentQuestionIndex + 1}/{interview.questions.length}</span><strong>{humanize(interview.jobId)}</strong><small>Pontuação atual: {interview.totalScore}</small></div>
      <h4>{translate(question.textKey)}</h4>
      <div className={styles.answers}>{question.options.map(option => <button key={option.id} disabled={disabled} onClick={() => onAnswerInterview(option.id)}>{translate(option.textKey)}</button>)}</div>
    </section>}

    {currentJob ? <>
      <section className={styles.current}>
        <div className={styles.briefcase}>💼</div>
        <div><span>EMPREGO ATUAL</span><h4>{currentTitle}</h4><p>Nível {(state.career.rankIndex ?? 0) + 1} de {rankTotal} · {(state.career.monthsInRole ?? 0).toFixed(0)} meses no cargo</p></div>
        <div className={styles.salary}><small>Salário mensal</small><strong>${state.career.salary.toLocaleString()}</strong><span>{state.career.weeklyHours ?? 40}h por semana</span></div>
      </section>
      <section className={styles.dashboard}>
        <div><span>Desempenho</span><strong>{state.career.performance.toFixed(0)}%</strong><i><b style={{width:`${state.career.performance}%`}} /></i></div>
        <div><span>Experiência</span><strong>{(state.career.experience / 12).toFixed(1)} anos</strong><small>Ganhos: ${(state.career.lifetimeEarnings ?? 0).toLocaleString()}</small></div>
        <div><span>Reputação</span><strong>{state.reputations.professional.toFixed(0)}%</strong><small>Energia: {state.character.attributes.energy.toFixed(0)}</small></div>
      </section>
      <section className={styles.workplaceActions}>
        <div className={styles.title}><div><span>AÇÕES PROFISSIONAIS</span><h4>Gerencie sua carreira</h4></div></div>
        <div className={styles.actionGrid}>
          <button onClick={onWorkHarder} disabled={disabled}><b>⚡ Trabalhar mais</b><small>+desempenho, +estresse</small></button>
          <button onClick={onRequestRaise} disabled={disabled}><b>💵 Pedir aumento</b><small>Depende de desempenho</small></button>
          <button onClick={onRequestPromotion} disabled={disabled}><b>📈 Pedir promoção</b><small>12 meses e 72%+</small></button>
          <button onClick={onRetire} disabled={disabled}><b>🏖️ Aposentar</b><small>60 anos ou 20 de carreira</small></button>
        </div>
        <div className={styles.hours}><span>Jornada semanal</span>{[32,40,50,60].map(hours => <button key={hours} className={(state.career.weeklyHours ?? 40) === hours ? styles.selectedHour : ''} onClick={() => onSetHours(hours)} disabled={disabled}>{hours}h</button>)}<button className={styles.danger} onClick={onQuit} disabled={disabled}>Pedir demissão</button></div>
      </section>
    </> : <section className={styles.unemployed}><span>{state.career.retired ? '🏖️' : '🔎'}</span><div><h4>{state.career.retired ? 'Carreira encerrada' : 'Em busca de oportunidade'}</h4><p>{state.career.retired ? `Pensão mensal: $${state.career.pension ?? 0}` : 'Candidate-se a vagas, passe pela entrevista e construa uma trajetória profissional.'}</p></div></section>}

    <div className={styles.title}><div><span>VAGAS ABERTAS</span><h4>Oportunidades disponíveis</h4></div><button className="btn btn-secondary" onClick={onRefresh} disabled={disabled || !!interview}>Atualizar vagas</button></div>
    {state.world.jobMarket.vacancies.length ? <div className={styles.jobs}>{state.world.jobMarket.vacancies.map(vacancy => {
      const job = JOBS_SEED.find(item => item.id === vacancy.jobId)
      if (!job) return null
      const eligibility = canApplyForJob(job, state)
      const company = vacancy.companyId ? companyById.get(vacancy.companyId) : undefined
      return <article key={vacancy.id}><div className={styles.jobTop}><div><strong>{title(job.titleKey)}</strong><small>{company?.name ?? 'Empregador local'} · {job.scheduleDaysPerWeek} dias/semana</small></div><span className={styles[vacancy.demand]}>Demanda {vacancy.demand === 'high' ? 'alta' : vacancy.demand === 'low' ? 'baixa' : 'média'}</span></div><p>{title(job.descriptionKey)}</p><div className={styles.jobBottom}><div><strong>${vacancy.salary.toLocaleString()}<small>/mês</small></strong><span>{job.careerProgression.length + 1} níveis de carreira</span></div><button className="btn btn-primary" title={eligibility.reason} disabled={disabled || !!interview || !eligibility.canApply || state.career.jobId === job.id} onClick={() => onApply(vacancy.id)}>{state.career.jobId === job.id ? 'Emprego atual' : eligibility.canApply ? 'Candidatar-se' : 'Indisponível'}</button></div></article>
    })}</div> : <div className={styles.empty}>Nenhuma vaga está aberta. Atualize o mercado ou avance o tempo.</div>}
  </div>
}
