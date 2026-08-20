import type { GameState, ReputationContext } from '../../../domain/GameState'
import styles from './WorldPanels.module.css'

const LABELS: Record<ReputationContext, [string, string]> = { professional: ['💼','Profissional'], academic: ['🎓','Acadêmica'], family: ['🌳','Familiar'], social: ['🤝','Social'], public: ['📣','Pública'], online: ['📱','Online'], sports: ['🏆','Esportiva'] }

export function SocialStatusPanel({ state }: { state: GameState }) {
  const knownPeople = state.npcs.filter(npc => npc.status === 'alive' && ['friend','classmate','coworker','rival'].includes(npc.relation)).length
  const strongest = (Object.entries(state.reputations) as [ReputationContext, number][]).sort((a,b) => b[1]-a[1])[0]
  return <div className={styles.panel}>
    <header className={styles.hero}><div><span>REPUTAÇÃO COM CONTEXTO</span><h3>Redes & status</h3><p>Você não possui uma fama única. Escola, trabalho, família, esporte e vida pública lembram atitudes diferentes — e essas reputações abrem ou fecham oportunidades.</p></div><b className={styles.heroIcon}>💬</b></header>
    <section className={styles.grid}><article className={styles.card}><small>CÍRCULO ATUAL</small><strong>{knownPeople} pessoas</strong><p>Contatos precisam de convivência para virar amizade, namoro ou parceria profissional.</p></article><article className={styles.card}><small>REDE PROFISSIONAL</small><strong>{state.contacts.filter(c => c.areas.includes('career') || c.areas.includes('technology')).length} contatos</strong><p>Estudos, empregos e projetos ampliam esta rede.</p></article><article className={styles.card}><small>IDENTIDADE MAIS FORTE</small><strong>{strongest ? LABELS[strongest[0]][1] : 'Ainda indefinida'}</strong><p>Suas escolhas futuras podem mudar completamente como cada grupo vê você.</p></article></section>
    <span className={styles.sectionTitle}>MAPA DE REPUTAÇÃO</span><section className={styles.reputationGrid}>{(Object.entries(state.reputations) as [ReputationContext, number][]).map(([key,value]) => <article className={styles.reputation} key={key}><header><span>{LABELS[key][0]} {LABELS[key][1]}</span><strong>{Math.round(value)}</strong></header><div><i style={{width:`${Math.max(0,Math.min(100,(value+100)/2))}%`}} /></div></article>)}</section>
  </div>
}
