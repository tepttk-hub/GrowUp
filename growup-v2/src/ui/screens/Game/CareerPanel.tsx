import type { GameState } from '../../../domain/GameState'
import { JOBS_SEED } from '../../../data/careers/jobs-seed'
import { canApplyForJob } from '../../../application/services/CareerService'
import styles from './CareerPanel.module.css'

interface Props { state: GameState; translate: (key: string) => string; onApply: (id: string) => void; onQuit: () => void; onRefresh: () => void; disabled: boolean }

export function CareerPanel({ state, translate, onApply, onQuit, onRefresh, disabled }: Props) {
  const companyById = new Map(state.world.companies.map(company => [company.id, company]))
  const currentJob = JOBS_SEED.find(job => job.id === state.career.jobId)
  const title = (key: string) => { const result = translate(key); return result === key ? key : result }
  return <div className={styles.panel}>
    <header className={styles.header}><div><span>MERCADO DE TRABALHO</span><h3>Sua carreira</h3><p>As oportunidades e os salários mudam junto com a economia.</p></div><div><small>Desemprego</small><strong>{state.world.economy.unemploymentRate.toFixed(1)}%</strong></div></header>
    {currentJob ? <section className={styles.current}><div className={styles.briefcase}>💼</div><div><span>EMPREGO ATUAL</span><h4>{title(currentJob.titleKey)}</h4><p>Desempenho {state.career.performance}% · Experiência {state.career.experience}</p></div><div className={styles.salary}><small>Salário mensal</small><strong>${state.career.salary.toLocaleString()}</strong><button className="btn btn-secondary" onClick={onQuit} disabled={disabled}>Pedir demissão</button></div></section> : <section className={styles.unemployed}><span>🔎</span><div><h4>Em busca de oportunidade</h4><p>Compare as vagas abertas e escolha uma carreira compatível com sua idade e habilidades.</p></div></section>}
    <div className={styles.title}><div><span>VAGAS ABERTAS</span><h4>Oportunidades disponíveis</h4></div><button className="btn btn-secondary" onClick={onRefresh} disabled={disabled}>Atualizar vagas</button></div>
    {state.world.jobMarket.vacancies.length ? <div className={styles.jobs}>{state.world.jobMarket.vacancies.map(vacancy => {
      const job = JOBS_SEED.find(item => item.id === vacancy.jobId)
      if (!job) return null
      const eligibility = canApplyForJob(job, state)
      const company = vacancy.companyId ? companyById.get(vacancy.companyId) : undefined
      return <article key={vacancy.id}><div className={styles.jobTop}><div><strong>{title(job.titleKey)}</strong><small>{company?.name ?? 'Empregador local'} · {job.scheduleDaysPerWeek} dias/semana</small></div><span className={styles[vacancy.demand]}>Demanda {vacancy.demand === 'high' ? 'alta' : vacancy.demand === 'low' ? 'baixa' : 'média'}</span></div><p>{title(job.descriptionKey)}</p><div className={styles.jobBottom}><div><strong>${vacancy.salary.toLocaleString()}<small>/mês</small></strong><span>{vacancy.openings} {vacancy.openings === 1 ? 'vaga' : 'vagas'}</span></div><button className="btn btn-primary" disabled={disabled || !eligibility.canApply || state.career.jobId === job.id} onClick={() => onApply(vacancy.id)}>{state.career.jobId === job.id ? 'Emprego atual' : eligibility.canApply ? 'Aceitar vaga' : 'Indisponível'}</button></div></article>
    })}</div> : <div className={styles.empty}>Nenhuma vaga está aberta. Atualize o mercado ou avance o tempo.</div>}
  </div>
}
