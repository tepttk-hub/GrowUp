import type { GameState } from '../../../domain/GameState'
import type { CivicAction } from '../../../application/services/CivicActionService'
import styles from './LawPanel.module.css'

export function LawPanel({ state, disabled, onAction }: { state: GameState; disabled: boolean; onAction: (action: CivicAction) => void }) {
  const age = state.simulation.exactAge.years
  const caught = state.eventFlags.includes('caught_in_crime')
  const records = state.timeline.filter(entry => entry.category === 'law')
  const heat = Math.max(0, Math.min(100, records.reduce((total, entry) => total + (entry.metadata?.caught ? 28 : entry.metadata?.action === 'report_problem' ? -8 : 9), 0)))
  const options: Array<{ id: CivicAction; icon: string; title: string; detail: string; locked: boolean; unlock: string; danger: number }> = [
    { id: 'report_problem', icon: '🛡️', title: 'Cooperar com a lei', detail: 'Comunique um problema e construa reputação cívica.', locked: age < 6, unlock: 'Libera aos 6 anos', danger: 0 },
    { id: 'vandalism', icon: '🧱', title: 'Vandalismo', detail: 'Cause dano sem ganho financeiro e arrisque chamar atenção.', locked: age < 10, unlock: 'Libera aos 10 anos', danger: 1 },
    { id: 'petty_theft', icon: '🕶️', title: 'Furto oportunista', detail: 'Uma vantagem pequena, com risco de exposição e desconfiança.', locked: age < 12, unlock: 'Libera aos 12 anos', danger: 2 },
    { id: 'burglary', icon: '🔓', title: 'Invasão planejada', detail: 'Uma ação grave que pode iniciar investigação e destruir relações.', locked: age < 16, unlock: 'Libera aos 16 anos', danger: 3 },
    { id: 'fraud', icon: '📄', title: 'Esquema financeiro', detail: 'Manipule documentos e dinheiro sob alto risco legal.', locked: age < 18 || state.eraId !== 'contemporary_age', unlock: '18 anos · Era Contemporânea', danger: 4 },
    { id: 'cybercrime', icon: '💻', title: 'Crime digital', detail: 'Use conhecimento técnico contra sistemas e pessoas.', locked: age < 18 || state.eraId !== 'contemporary_age' || state.character.attributes.intelligence < 60, unlock: '18 anos · Era Contemporânea · Inteligência 60', danger: 5 },
  ]
  return <div className={styles.lawPanel}>
    <header className={styles.lawHero}><div><span>ARQUIVO CONFIDENCIAL</span><h3>Submundo & leis</h3><p>Cada passo ilegal aumenta atenção, fecha portas e pode transformar um segredo em antecedente.</p></div><b>⚖</b></header>
    <section className={styles.caseFile}><div><small>NÍVEL DE ATENÇÃO</small><strong>{heat < 20 ? 'Desconhecido' : heat < 50 ? 'Sob observação' : heat < 80 ? 'Investigado' : 'Procurado'}</strong><i><b style={{ width: `${heat}%` }} /></i></div><div><small>REGISTRO PÚBLICO</small><strong>{caught ? 'Ocorrência registrada' : 'Sem condenação conhecida'}</strong><span>{records.length} decisão(ões) neste histórico</span></div><div><small>REPUTAÇÃO</small><strong>{Math.round(state.reputations.public)}</strong><span>Moralidade {Math.round(state.character.attributes.morality)}</span></div></section>
    <div className={styles.crimeHeading}><div><small>ESCOLHA UM CAMINHO</small><h4>A rua sempre cobra alguma coisa</h4></div><span>Risco cresce com a gravidade</span></div>
    <section className={styles.crimeGrid}>{options.map(option => <button className={`${styles.crimeAction} ${styles[`danger${option.danger}`]}`} key={option.id} disabled={disabled || option.locked} onClick={() => onAction(option.id)}><i>{option.icon}</i><span><small>{option.danger === 0 ? 'LEGAL' : `RISCO ${option.danger}/5`}</small><strong>{option.title}</strong><p>{option.locked ? `🔒 ${option.unlock}` : option.detail}</p></span><b>›</b></button>)}</section>
  </div>
}
