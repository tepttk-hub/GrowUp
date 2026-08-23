import type { TFunction } from 'i18next'
import type { GameState } from '../../../domain/GameState'
import { getWorldNews } from '../../../application/services/WorldNewsService'
import styles from './WorldPanels.module.css'

const FORMAT_LABELS: Record<string, string> = { rumor: 'Relato oral', town_crier: 'Arauto da cidade', letter: 'Carta', port_report: 'Notícia do porto', royal_announcement: 'Anúncio público', newspaper: 'Jornal', radio: 'Rádio', television: 'Televisão', digital: 'Rede de notícias' }

export function NewsPanel({ state, t }: { state: GameState; t: TFunction }) {
  const age = state.simulation.exactAge.years
  const items = getWorldNews(state, t)
  return <div className={styles.panel}>
    <header className={styles.hero}><div><span>{state.eraId === 'stone_age' ? 'VOZES DO CLÃ' : 'O MUNDO AO SEU REDOR'}</span><h3>{state.eraId === 'stone_age' ? 'Histórias ao redor do fogo' : t('news.panel.title')}</h3><p>As notícias mudam com a época: relatos orais, arautos, jornais, rádio ou redes digitais. Elas mostram o contexto no qual suas escolhas acontecem.</p></div><b className={styles.heroIcon}>{state.eraId === 'stone_age' ? '🔥' : '📰'}</b></header>
    {age < 6 ? <div className={styles.locked}>{state.eraId === 'stone_age' ? 'Você ainda é pequeno demais para acompanhar relatos longos do clã.' : t('news.locked')}</div> : <div className={styles.newsGrid}>{items.map(item => <article className={styles.newsCard} key={item.id}><span>{FORMAT_LABELS[item.format]}{item.year ? ` · ${item.year}` : ''}</span><h4>{item.headline}</h4><p>{item.body}</p></article>)}</div>}
  </div>
}
