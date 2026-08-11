import { useState } from 'react'
import { useGameStore } from '../../state/gameStore'
import { SAMPLE_EVENTS } from '../../data/events/sample-events'
import styles from './MainMenuScreen.module.css'

interface MainMenuScreenProps {
  onNavigate: (screen: string) => void
}

export function MainMenuScreen({ onNavigate }: MainMenuScreenProps) {
  const { newLife, loadEvents, state } = useGameStore()
  const [time, setTime] = useState(() => {
    const now = new Date()
    return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
  })

  // Update time every minute
  useState(() => {
    const interval = setInterval(() => {
      const now = new Date()
      setTime(`${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`)
    }, 60000)
    return () => clearInterval(interval)
  })

  const handleNewLife = () => {
    loadEvents(SAMPLE_EVENTS)
    newLife({ modeId: 'normal', eraId: 'contemporary_age', birthYear: 1990 })
    onNavigate('game')
  }

  const handleContinue = () => {
    if (state) onNavigate('game')
  }

  return (
    <div className={styles.container}>
      {/* Background illustration */}
      <div className={styles.backgroundPanel}>
        <div className={styles.eraTimeline}>
          {['Stone Age', 'Ancient', 'Medieval', 'Industrial', 'World Wars', 'Modern'].map((era, i) => (
            <div key={era} className={styles.eraNode}>
              <div className={styles.eraIcon}>{'⚔🏛🏰🏭💣🌆'[i]}</div>
              <div className={styles.eraLabel}>{era}</div>
            </div>
          ))}
        </div>
        <div className={styles.backgroundArt}>
          <div className={styles.tagline}>One life. Different eras. Different possibilities.</div>
        </div>
      </div>

      {/* Menu panel */}
      <div className={styles.menuPanel}>
        <div className={styles.logo}>
          <span className={styles.logoGrow}>GROW</span>
          <span className={styles.logoUp}>UP</span>
          <span className={styles.logoLeaf}>🌱</span>
        </div>

        <div className={styles.menuButtons}>
          <button className={`${styles.menuBtn} ${styles.btnNewLife}`} onClick={handleNewLife}>
            <span className={styles.btnIcon}>🌱</span>
            <span>NEW LIFE</span>
          </button>

          <button
            className={`${styles.menuBtn} ${styles.btnContinue}`}
            onClick={handleContinue}
            disabled={!state}
          >
            <span className={styles.btnIcon}>🕐</span>
            <span>CONTINUE</span>
          </button>

          <button className={`${styles.menuBtn} ${styles.btnLoad}`} onClick={() => onNavigate('load')}>
            <span className={styles.btnIcon}>📁</span>
            <span>LOAD GAME</span>
          </button>

          <button className={`${styles.menuBtn} ${styles.btnSettings}`} onClick={() => onNavigate('settings')}>
            <span className={styles.btnIcon}>⚙️</span>
            <span>SETTINGS</span>
          </button>

          <button className={`${styles.menuBtn} ${styles.btnExit}`} onClick={() => window.close()}
          >
            <span className={styles.btnIcon}>🚪</span>
            <span>EXIT</span>
          </button>
        </div>

        <div className={styles.bottomRow}>
          <div className={styles.achievementsBadge}>
            <span>🏆</span>
            <div>
              <div className={styles.achievTitle}>CONQUISTAS</div>
              <div className={styles.achievSub}>0 / 100 desbloqueadas</div>
            </div>
          </div>

          <div className={styles.clockDisplay}>{time}</div>

          <div className={styles.tipOfDay}>
            <span>🌱</span>
            <div>
              <div className={styles.tipTitle}>DICA DO DIA</div>
              <div className={styles.tipText}>Suas escolhas de hoje constroem seu amanhã.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
