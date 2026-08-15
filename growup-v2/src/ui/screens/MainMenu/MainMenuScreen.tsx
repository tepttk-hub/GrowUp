import { useState, useEffect } from 'react'
import { useGameStore } from '../../../state/gameStore'
import { SAMPLE_EVENTS } from '../../../data/events/sample-events'
import { CONTEMPORARY_EVENTS } from '../../../data/events/EventDatabase'
import { BUTTERFLY_EVENTS } from '../../../data/events/butterfly-events'
import { EARLY_LIFE_EVENTS } from '../../../data/events/early-life-events'
import { useTranslation } from 'react-i18next'
import styles from './MainMenuScreen.module.css'

const ERA_STRIP = [
  { icon: '🦴', label: 'menu.era.stone', era: 'stone_age' },
  { icon: '🏛️', label: 'menu.era.ancient', era: 'ancient_age' },
  { icon: '🏰', label: 'menu.era.medieval', era: 'middle_ages' },
  { icon: '⛵', label: 'menu.era.exploration', era: 'exploration_age' },
  { icon: '⚙️', label: 'menu.era.modern', era: 'modern_age' },
  { icon: '🌐', label: 'menu.era.contemporary', era: 'contemporary_age' },
]

const TIPS = [
  'menu.tip.1', 'menu.tip.2', 'menu.tip.3', 'menu.tip.4', 'menu.tip.5',
]

interface MainMenuScreenProps {
  onNavigate: (screen: string) => void
}

export function MainMenuScreen({ onNavigate }: MainMenuScreenProps) {
  const { t } = useTranslation()
  const { state, loadEvents } = useGameStore()
  const [time, setTime] = useState('')
  const [tipIndex] = useState(() => Math.floor(Math.random() * TIPS.length))

  useEffect(() => {
    loadEvents([...SAMPLE_EVENTS, ...EARLY_LIFE_EVENTS, ...BUTTERFLY_EVENTS, ...CONTEMPORARY_EVENTS])
  }, [loadEvents])

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setTime(`${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`)
    }
    updateTime()
    const interval = setInterval(updateTime, 10000)
    return () => clearInterval(interval)
  }, [])

  const handleNewLife = () => {
    onNavigate('newlife')
  }

  return (
    <div className={styles.container}>
      {/* Left: Illustrated panel */}
      <div className={styles.leftPanel}>
        {/* Era timeline strip */}
        <div className={styles.eraStrip}>
          {ERA_STRIP.map(era => (
            <div key={era.era} className={styles.eraNode}>
              <div className={styles.eraIcon}>{era.icon}</div>
              <span className={styles.eraLabel}>{t(era.label)}</span>
            </div>
          ))}
        </div>

        {/* Atmospheric artwork */}
        <div className={styles.artArea}>
          <div className={styles.candleGroup}>
            <div className={styles.candle}><div className={styles.flame} /></div>
            <div className={`${styles.candle} ${styles.candleShort}`}><div className={styles.flame} /></div>
          </div>
          <div className={styles.artQuote}>
            <p className={styles.quoteText}>{t('menu.quote')}</p>
            <p className={styles.quoteAuthor}>— GROW A LIFE</p>
          </div>
        </div>

        <div className={styles.versionBadge}>v5.4.0 — Caminhos Claros</div>
      </div>

      {/* Right: Menu panel */}
      <div className={styles.rightPanel}>
        {/* Logo */}
        <div className={styles.logo}>
          <span className={styles.logoGrow}>{t('menu.logo.grow')}</span>
          <span className={styles.logoUp}>{t('menu.logo.up')}</span>
          <span className={styles.logoLeaf}>🌱</span>
        </div>
        <p className={styles.logoSub}>{t('menu.tagline')}</p>

        {/* Menu Buttons */}
        <nav className={styles.menuNav} data-focus-group>
          <button
            id="btn-new-life"
            className={`btn btn-lg btn-primary ${styles.menuBtn}`}
            onClick={handleNewLife}
          >
            <span className="btn-icon-prefix">🌱</span>
            {t('menu.new_life')}
          </button>

          <button
            id="btn-continue"
            className={`btn btn-lg ${styles.menuBtn} ${styles.menuBtnTeal}`}
            onClick={() => state && onNavigate('game')}
            disabled={!state}
            data-tooltip={!state ? t('menu.continue.disabled') : undefined}
          >
            <span className="btn-icon-prefix">⏳</span>
            {t('menu.continue')}
          </button>

          <button
            id="btn-load"
            className={`btn btn-lg btn-secondary ${styles.menuBtn}`}
            onClick={() => onNavigate('load')}
          >
            <span className="btn-icon-prefix">📁</span>
            {t('menu.load_game')}
          </button>

          <button
            id="btn-settings"
            className={`btn btn-lg btn-secondary ${styles.menuBtn}`}
            onClick={() => onNavigate('settings')}
          >
            <span className="btn-icon-prefix">⚙️</span>
            {t('menu.settings')}
          </button>

          <button
            id="btn-exit"
            className={`btn btn-lg btn-danger ${styles.menuBtn}`}
            onClick={() => window.close()}
          >
            <span className="btn-icon-prefix">🚪</span>
            {t('menu.exit')}
          </button>
        </nav>

        {/* Bottom row */}
        <div className={styles.bottomRow}>
          <div className={styles.achievBadge}>
            <span>🏆</span>
            <div>
              <div className={styles.achievTitle}>{t('menu.achievements')}</div>
              <div className={styles.achievSub}>0 / 20</div>
            </div>
          </div>

          <div className={styles.clock}>{time}</div>

          <div className={styles.tip}>
            <span>💡</span>
            <div>
              <div className={styles.tipTitle}>{t('menu.tip_of_day')}</div>
              <div className={styles.tipText}>{t(TIPS[tipIndex]!)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
