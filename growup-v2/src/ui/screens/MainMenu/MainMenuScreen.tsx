import { useEffect, useState } from 'react'
import { useGameStore } from '../../../state/gameStore'
import { SAMPLE_EVENTS } from '../../../data/events/sample-events'
import { CONTEMPORARY_EVENTS } from '../../../data/events/EventDatabase'
import { useTranslation } from 'react-i18next'
import styles from './MainMenuScreen.module.css'

const MENU_ITEMS = [
  ['⌂', 'Início'], ['♙', 'Minha vida'], ['⌛', 'Linha do tempo'], ['★', 'Conquistas'],
  ['▣', 'Estatísticas'], ['⚙', 'Configurações'], ['?', 'Ajuda'],
] as const

const ERAS = [
  ['🦴', 'Pré-história'], ['🏛', 'Antiguidade'], ['🏰', 'Idade Média'],
  ['⛵', 'Exploração'], ['⚙', 'Modernidade'], ['🌐', 'Contemporâneo'],
] as const

const TIPS = ['menu.tip.1', 'menu.tip.2', 'menu.tip.3', 'menu.tip.4', 'menu.tip.5']

interface MainMenuScreenProps { onNavigate: (screen: string) => void }

export function MainMenuScreen({ onNavigate }: MainMenuScreenProps) {
  const { t } = useTranslation()
  const { state, loadEvents } = useGameStore()
  const [time, setTime] = useState('')
  const [tipIndex] = useState(() => Math.floor(Math.random() * TIPS.length))

  useEffect(() => {
    const update = () => setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    update()
    const interval = setInterval(update, 10000)
    return () => clearInterval(interval)
  }, [])

  const newLife = () => {
    loadEvents([...SAMPLE_EVENTS, ...CONTEMPORARY_EVENTS])
    onNavigate('newlife')
  }

  const characterName = state
    ? `${state.character.name}${state.character.surname ? ` ${state.character.surname}` : ''}`
    : 'Sua próxima história'

  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <div className={styles.brandMark}>G<span>U</span></div>
        <div className={styles.topTitle}><strong>GROW UP</strong><span>Simulador de vida através da história</span></div>
        <div className={styles.eraTrack}>
          {ERAS.map(([icon, label], index) => <div key={label} className={index === 5 ? styles.eraActive : ''}><i>{icon}</i><span>{label}</span></div>)}
        </div>
        <div className={styles.topActions}><button aria-label="Notificações">●</button><div className={styles.avatar}>🌱</div></div>
      </header>

      <aside className={styles.sidebar}>
        <div className={styles.sideLogo}><span>GROW</span><strong>UP</strong><small>UMA VIDA. TODAS AS ERAS.</small></div>
        <nav>
          {MENU_ITEMS.map(([icon, label], index) => (
            <button key={label} className={index === 0 ? styles.activeItem : ''} onClick={() => index === 5 && onNavigate('settings')}>
              <span>{icon}</span>{label}
            </button>
          ))}
        </nav>
        <div className={styles.sideProgress}><span>PROGRESSO GERAL</span><div><i /></div><strong>{state ? '12%' : '0%'}</strong></div>
        <div className={styles.version}>Grow Up · v2.0.0</div>
      </aside>

      <main className={styles.content}>
        <section className={styles.welcome}>
          <div><span className={styles.eyebrow}>PAINEL DA SUA JORNADA</span><h1>Bem-vindo ao <b>Grow Up</b></h1><p>Cada escolha escreve uma nova página da sua vida.</p></div>
          <div className={styles.dateBox}><span>AGORA</span><strong>{time}</strong><small>{new Date().toLocaleDateString('pt-BR')}</small></div>
        </section>

        <div className={styles.dashboard}>
          <section className={styles.heroCard}>
            <div className={styles.portraitRing}><div>{state ? '👤' : '🌱'}</div></div>
            <span className={styles.eyebrow}>{state ? 'VIDA EM ANDAMENTO' : 'UMA NOVA HISTÓRIA ESPERA POR VOCÊ'}</span>
            <h2>{characterName}</h2>
            <p>{state ? `Ano ${state.simulation.currentDate.year} · ${state.simulation.exactAge.years} anos · ${state.character.countryId}` : 'Escolha uma era, crie seu personagem e acompanhe todas as decisões de uma vida.'}</p>
            <div className={styles.heroStats}>
              <div><strong>{state?.simulation.exactAge.years ?? 0}</strong><span>ANOS VIVIDOS</span></div>
              <div><strong>{state?.seenEventIds.length ?? 0}</strong><span>EVENTOS</span></div>
              <div><strong>{state?.achievements.length ?? 0}</strong><span>CONQUISTAS</span></div>
            </div>
            <button className={styles.primaryAction} onClick={state ? () => onNavigate('game') : newLife}>{state ? 'CONTINUAR JORNADA' : 'COMEÇAR NOVA VIDA'} <span>→</span></button>
          </section>

          <aside className={styles.rightColumn}>
            <section className={styles.infoCard}><header><span>✦</span><div><strong>Próximo capítulo</strong><small>SUA HISTÓRIA CONTINUA</small></div></header><p>{state ? 'Volte para sua vida e descubra quais decisões o próximo período reserva.' : 'Crie sua primeira vida e atravesse diferentes momentos da história.'}</p><button onClick={state ? () => onNavigate('game') : newLife}>Abrir jornada</button></section>
            <section className={styles.infoCard}><header><span>🏆</span><div><strong>Conquistas</strong><small>SEU LEGADO</small></div></header><div className={styles.achievementRow}><b>{state?.achievements.length ?? 0}</b><div><span>de 20 desbloqueadas</span><i><em style={{ width: `${((state?.achievements.length ?? 0) / 20) * 100}%` }} /></i></div></div></section>
            <section className={styles.infoCard}><header><span>💡</span><div><strong>Dica da jornada</strong><small>PARA LEMBRAR</small></div></header><blockquote>{t(TIPS[tipIndex]!)}</blockquote></section>
          </aside>
        </div>

        <section className={styles.quickActions}>
          <button onClick={newLife}><span>＋</span><div><strong>Nova vida</strong><small>Começar uma jornada</small></div></button>
          <button onClick={() => onNavigate('load')}><span>▣</span><div><strong>Carregar</strong><small>Abrir um save</small></div></button>
          <button onClick={() => onNavigate('settings')}><span>⚙</span><div><strong>Configurações</strong><small>Ajustar o jogo</small></div></button>
          <button onClick={() => window.close()}><span>↪</span><div><strong>Sair</strong><small>Fechar o jogo</small></div></button>
        </section>
      </main>

      <footer className={styles.footer}><span>© Grow Up — toda vida deixa uma história.</span><strong>● SISTEMA ONLINE</strong></footer>
    </div>
  )
}
