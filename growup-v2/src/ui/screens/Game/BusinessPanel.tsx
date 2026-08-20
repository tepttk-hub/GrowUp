import { useState } from 'react'
import type { GameState } from '../../../domain/GameState'
import type { WorldCompany } from '../../../domain/world/WorldState'
import styles from './BusinessPanel.module.css'
import { formatMoney } from '../../../application/services/EconomyPresentationService'
import { BUSINESS_STARTERS, type BusinessAction } from '../../../application/services/CompanySimulationService'

interface BusinessPanelProps {
  state: GameState
  locale: string
  onStart: (name: string, starterId: string) => void
  onManage: (action: BusinessAction) => void
  disabled: boolean
}

const percent = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`

function CompanyCard({ company, state, owned }: { company: WorldCompany; state: GameState; owned: boolean }) {
  const profit = company.monthlyRevenue - company.monthlyExpenses
  return <article className={`${styles.companyCard} ${owned ? styles.ownedCard : ''}`}>
    <div className={styles.companyTitle}>
      <div><span className={styles.companyLogo}>{company.name.slice(0, 2).toUpperCase()}</span><div><strong>{company.name}</strong><small>{company.industry.replaceAll('_', ' ')}</small></div></div>
      <span className={`${styles.status} ${company.active ? styles.active : styles.closed}`}>{company.active ? 'Ativa' : 'Encerrada'}</span>
    </div>
    <div className={styles.companyNumbers}>
      <span><small>Valuation</small><strong>{formatMoney(state, company.valuation, true)}</strong></span>
      <span><small>Resultado mensal</small><strong className={profit >= 0 ? styles.positive : styles.negative}>{formatMoney(state, profit, true)}</strong></span>
      <span><small>Crescimento</small><strong className={company.growth >= 0 ? styles.positive : styles.negative}>{percent(company.growth)}</strong></span>
    </div>
    <div className={styles.health}><span>Saúde da empresa</span><strong>{Math.round(company.health)}%</strong><div><i style={{ width: `${Math.max(0, Math.min(100, company.health))}%` }} /></div></div>
  </article>
}

export function BusinessPanel({ state, onStart, onManage, disabled }: BusinessPanelProps) {
  const [name, setName] = useState('')
  const [starterId, setStarterId] = useState('services')
  const { economy, companies } = state.world
  const ownedIds = new Set(state.business.ownedCompanyIds)
  const ownedCompanies = companies.filter(company => ownedIds.has(company.id))
  const activeVenture = companies.find(company => company.id === state.business.activeVentureId) ?? ownedCompanies[0]
  const marketCompanies = companies.filter(company => !ownedIds.has(company.id)).sort((a, b) => b.valuation - a.valuation)
  const monthlyProfit = activeVenture ? activeVenture.monthlyRevenue - activeVenture.monthlyExpenses : 0
  const selectedStarter = BUSINESS_STARTERS.find(item => item.id === starterId)
  const lacksExperience = !state.career.jobId
  const lacksCapital = Boolean(selectedStarter && state.finances.balance < selectedStarter.minimumCapital)

  return <div className={styles.panel}>
    <header className={styles.header}>
      <div><span className={styles.eyebrow}>ECONOMIA E NEGÓCIOS</span><h3>Visão empresarial</h3><p>Acompanhe seus negócios e as condições do mercado.</p></div>
      <div className={styles.marketMood}><span>Economia</span><strong className={economy.growthRate >= 0 ? styles.positive : styles.negative}>{economy.growthRate >= 1 ? 'Em crescimento' : economy.growthRate >= 0 ? 'Estável' : 'Em recessão'}</strong></div>
    </header>

    <section className={styles.economyGrid} aria-label="Indicadores econômicos">
      <div><span>📈 Crescimento</span><strong>{percent(economy.growthRate)}</strong></div>
      <div><span>💸 Inflação</span><strong>{economy.inflationIndex.toFixed(1)}</strong><small>índice</small></div>
      <div><span>👥 Desemprego</span><strong>{economy.unemploymentRate.toFixed(1)}%</strong></div>
      <div><span>🏠 Custo de vida</span><strong>{economy.costOfLivingIndex.toFixed(1)}</strong><small>índice</small></div>
      <div><span>💵 Salários</span><strong>{economy.wageIndex.toFixed(1)}</strong><small>índice</small></div>
    </section>

    {activeVenture ? <>
      <div className={styles.sectionTitle}><div><span>SEU EMPREENDIMENTO</span><h4>{activeVenture.name}</h4></div><span className={styles.equity}>{state.business.equityByCompanyId[activeVenture.id] ?? 100}% de participação</span></div>
      <section className={styles.ventureGrid}>
        <div className={styles.metricsCard}>
          <div><span>Caixa</span><strong>{formatMoney(state, activeVenture.cash, true)}</strong></div>
          <div><span>Receita mensal</span><strong>{formatMoney(state, activeVenture.monthlyRevenue, true)}</strong></div>
          <div><span>Despesas mensais</span><strong>{formatMoney(state, activeVenture.monthlyExpenses, true)}</strong></div>
          <div><span>Lucro mensal</span><strong className={monthlyProfit >= 0 ? styles.positive : styles.negative}>{formatMoney(state, monthlyProfit, true)}</strong></div>
          <div><span>Funcionários</span><strong>{activeVenture.employeeCount}</strong></div>
          <div><span>Reputação</span><strong>{Math.round(activeVenture.reputation)}/100</strong></div>
        </div>
        <div className={styles.detailCard}><h5>Produtos e serviços</h5>{activeVenture.products.length ? activeVenture.products.map(product => <div className={styles.product} key={product.id}><div><strong>{product.name}</strong><small>Qualidade {product.quality}%</small></div><span>Demanda {product.demand}%</span></div>) : <p>Nenhum produto lançado ainda.</p>}</div>
        <div className={styles.detailCard}><h5>Histórico recente</h5>{activeVenture.history.length ? [...activeVenture.history].reverse().slice(0, 4).map((entry, index) => <div className={styles.history} key={`${entry.year}-${entry.type}-${index}`}><b>{entry.year}</b><span>{entry.description}</span></div>) : <p>A história desta empresa está apenas começando.</p>}</div>
      </section>
      <section className={styles.management}>
        <div><span>DECISÕES DE GESTÃO</span><h4>Escolha uma prioridade para hoje</h4><p>Cada decisão usa o caixa da empresa e muda receita, equipe, produtos ou reputação.</p></div>
        <div className={styles.managementActions}>
          <button disabled={disabled} onClick={() => onManage('marketing')}><b>📣 Marketing</b><small>Atrair clientes e fortalecer a marca</small></button>
          <button disabled={disabled} onClick={() => onManage('hire')}><b>👥 Contratar</b><small>Aumentar capacidade e despesas fixas</small></button>
          <button disabled={disabled} onClick={() => onManage('launch_product')}><b>💡 Lançar produto</b><small>Criar uma nova fonte de demanda</small></button>
        </div>
      </section>
      {ownedCompanies.length > 1 && <section><div className={styles.sectionTitle}><div><span>PORTFÓLIO</span><h4>Outras empresas</h4></div></div><div className={styles.companyList}>{ownedCompanies.filter(c => c.id !== activeVenture.id).map(company => <CompanyCard key={company.id} company={company} state={state} owned />)}</div></section>}
    </> : <section className={styles.businessBuilder}><div className={styles.builderIntro}><span>🏢</span><div><h4>Construa seu primeiro negócio</h4><p>Antes de empreender, conquiste experiência profissional e junte capital. Depois escolha um setor coerente com a época e assuma os riscos da operação.</p></div></div><div className={styles.builderForm}><label>Nome da empresa<input value={name} maxLength={32} onChange={event => setName(event.target.value)} placeholder="Ex.: Horizonte" /></label><label>Modelo inicial<select value={starterId} onChange={event => setStarterId(event.target.value)}>{BUSINESS_STARTERS.filter(item => (item.eraIds as readonly string[]).includes(state.eraId ?? 'contemporary_age')).map(item => <option key={item.id} value={item.id}>{item.label} · {formatMoney(state, item.minimumCapital)}</option>)}</select></label><button disabled={disabled || state.simulation.exactAge.years < 18 || lacksExperience || lacksCapital || name.trim().length < 3} onClick={() => onStart(name, starterId)}>Abrir empresa</button></div>{state.simulation.exactAge.years < 18 ? <small className={styles.builderLock}>Empreendedorismo formal é liberado aos 18 anos.</small> : lacksExperience ? <small className={styles.builderLock}>Consiga um emprego antes de abrir uma empresa. Experiência e renda fazem parte da preparação.</small> : lacksCapital ? <small className={styles.builderLock}>Continue trabalhando e economizando: o capital disponível ainda não cobre este modelo.</small> : null}</section>}

    <section><div className={styles.sectionTitle}><div><span>MERCADO</span><h4>Empresas do mundo</h4></div><small>{marketCompanies.filter(c => c.active).length} empresas ativas</small></div>{marketCompanies.length ? <div className={styles.companyList}>{marketCompanies.slice(0, 8).map(company => <CompanyCard key={company.id} company={company} state={state} owned={false} />)}</div> : <p className={styles.noMarket}>Nenhuma empresa relevante foi criada neste período ainda.</p>}</section>
  </div>
}
