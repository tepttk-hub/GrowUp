import type { GameState } from '../../../domain/GameState'
import styles from './FamilyPanel.module.css'

interface Props { state: GameState; onMarry: (npcId: string) => void; onHaveChild: () => void; disabled: boolean }
const relationLabel: Record<string, string> = { parent:'Pais', grandparent:'Avós', sibling:'Irmãos', partner:'Cônjuge', child:'Filhos' }

export function FamilyPanel({ state, onMarry, onHaveChild, disabled }: Props) {
  const family = state.npcs.filter(npc => ['parent','grandparent','sibling','partner','child'].includes(npc.relation))
  const partner = state.npcs.find(npc => npc.id === state.relationships.romanticPartnerId)
  const candidates = state.npcs.filter(npc => npc.status === 'alive' && ['friend','classmate','coworker'].includes(npc.relation) && npc.affinity >= 60)
  const grouped = ['grandparent','parent','sibling','partner','child'].map(relation => ({ relation, people: family.filter(npc => npc.relation === relation) })).filter(group => group.people.length)
  return <div className={styles.panel}>
    <header className={styles.header}><div><span>FAMÍLIA E GERAÇÕES</span><h3>Seu legado familiar</h3><p>Acompanhe as pessoas que formam sua história através das gerações.</p></div><div className={styles.legacy}><span>Geração</span><strong>{state.family.generation}</strong><small>Herança recebida: ${state.family.inheritanceReceived.toLocaleString()}</small></div></header>
    <section className={styles.overview}><div><span>💍</span><small>Estado civil</small><strong>{partner ? `Casado com ${partner.name}` : 'Solteiro'}</strong></div><div><span>👶</span><small>Filhos</small><strong>{family.filter(npc => npc.relation === 'child').length}</strong></div><div><span>🌳</span><small>Familiares conhecidos</small><strong>{family.length}</strong></div><div><span>👑</span><small>Herdeiro</small><strong>{state.npcs.find(npc => npc.id === state.family.heirId)?.name ?? 'Não definido'}</strong></div></section>
    <div className={styles.actions}>{partner ? <><div><strong>Construir a próxima geração</strong><p>Ter um filho cria um novo personagem persistente e possível herdeiro.</p></div><button className="btn btn-primary" disabled={disabled || state.simulation.exactAge.years < 18} onClick={onHaveChild}>Ter um filho</button></> : <><div><strong>Formar uma família</strong><p>É preciso ter 18 anos e afinidade mínima de 60 com um amigo.</p></div>{candidates.length ? <div className={styles.candidates}>{candidates.map(candidate => <button key={candidate.id} className="btn btn-primary" disabled={disabled || state.simulation.exactAge.years < 18} onClick={() => onMarry(candidate.id)}>Casar com {candidate.name}</button>)}</div> : <span className={styles.hint}>Nenhum relacionamento está pronto para casamento.</span>}</> }</div>
    <section className={styles.tree}><div className={styles.title}><span>ÁRVORE FAMILIAR</span><h4>Gerações e Origens Conhecidas</h4></div>{grouped.map(group => <div className={styles.generation} key={group.relation}><h5>{relationLabel[group.relation]}</h5><div>{group.people.map(person => {
      const birthCountry = person.migration?.birthCountryId || person.countryId || 'brazil'
      const historyCount = person.migration?.history?.length || 0
      return (
        <article key={person.id} className={person.status === 'dead' ? styles.deceased : ''}>
          <span>{person.name[0]}{person.surname[0]}</span>
          <div>
            <strong>{person.name} {person.surname}</strong>
            <small>Nascido em {person.birthYear} em {birthCountry.toUpperCase()} · Afinidade {Math.round(person.affinity)}</small>
            {historyCount > 0 && <small style={{ color: '#f59e0b', fontSize: '0.75rem' }}>✈️ Imigrou {historyCount}x na vida</small>}
          </div>
          <b>{person.status === 'alive' ? 'Vivo' : 'Falecido'}</b>
        </article>
      )
    })}</div></div>)}</section>
    <section className={styles.history}><div className={styles.title}><span>HISTÓRIA FAMILIAR</span><h4>Momentos importantes</h4></div>{state.timeline.filter(entry => entry.category === 'family' || entry.category === 'migration').length ? state.timeline.filter(entry => entry.category === 'family' || entry.category === 'migration').slice(-6).reverse().map(entry => <div key={entry.id}><b>{entry.occurredAt.year}</b><span><strong>{entry.titleKey}</strong><small>{entry.descriptionKey}</small></span></div>) : <p>A história da nova geração ainda está começando.</p>}</section>
  </div>
}
