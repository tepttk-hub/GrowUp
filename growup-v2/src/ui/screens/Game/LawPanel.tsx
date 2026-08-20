import type { GameState } from '../../../domain/GameState'
import type { CivicAction } from '../../../application/services/CivicActionService'
import styles from './WorldPanels.module.css'

export function LawPanel({ state, disabled, onAction }: { state: GameState; disabled: boolean; onAction: (action: CivicAction) => void }) {
  const age = state.simulation.exactAge.years
  const caught = state.eventFlags.includes('caught_in_crime')
  const options: Array<{id:CivicAction;icon:string;title:string;detail:string;locked:boolean}> = [
    { id:'report_problem', icon:'🛡️', title:'Relatar um problema', detail:'Protege outras pessoas e fortalece sua reputação pública.', locked:age<6 },
    { id:'petty_theft', icon:'🕶️', title:'Furto oportunista', detail:'Dinheiro rápido, chance de ser descoberto e perda de confiança.', locked:age<12 },
    { id:'fraud', icon:'💻', title:'Tentar uma fraude', detail:'Alto ganho possível, risco legal alto e consequências duradouras.', locked:age<18 || state.eraId!=='contemporary_age' },
  ]
  return <div className={styles.panel}>
    <header className={styles.hero}><div><span>LEIS, RISCO E CONSEQUÊNCIAS</span><h3>Submundo & leis</h3><p>Atalhos ilegais podem render dinheiro, mas afetam moralidade, estresse, reputação e o modo como o mundo reage a você.</p></div><b className={styles.heroIcon}>⚖️</b></header>
    <section className={styles.risk}><div><small>Moralidade</small><strong>{Math.round(state.character.attributes.morality)}/100</strong></div><div><small>Reputação pública</small><strong>{Math.round(state.reputations.public)}</strong></div><div><small>Situação conhecida</small><strong>{caught?'Antecedente negativo':'Sem ocorrência pública'}</strong></div></section>
    <section className={styles.actions}>{options.map(option => <button className={styles.action} key={option.id} disabled={disabled||option.locked} onClick={()=>onAction(option.id)}><strong>{option.icon} {option.title}</strong><small>{option.locked?'Bloqueado pela idade ou época.':option.detail}</small></button>)}</section>
  </div>
}
