import { useState } from 'react'
import { useGameStore } from '../../../state/gameStore'
import { formatDate } from '../../../domain/time/SimulationDate'
import { formatExactAge } from '../../../domain/time/ExactAge'
import { isTimeControlAllowed } from '../../../application/services/TimeAdvanceService'
import type { GameModeId } from '../../../domain/modes/ModeDefinition'
import { EventModal } from '../../components/Modal/EventModal'
import { StatBar } from '../../components/HUD/StatBar'
import { useTranslation } from 'react-i18next'
import styles from './GameScreen.module.css'

const STAT_CONFIG = [
  { key: 'health', icon: '❤️', color: 'health' as const },
  { key: 'happiness', icon: '😊', color: 'happiness' as const },
  { key: 'intelligence', icon: '🧠', color: 'intelligence' as const },
  { key: 'looks', icon: '✨', color: 'looks' as const },
  { key: 'fame', icon: '⭐', color: 'fame' as const },
]

type GameTab = 'timeline' | 'education' | 'career' | 'relationships' | 'news'

interface GameScreenProps {
  onNavigate: (screen: string) => void
}

export function GameScreen({ onNavigate }: GameScreenProps) {
  const { t } = useTranslation()
  const { state, advanceTimeAction, resolveChoice, lastError } = useGameStore()
  const [activeTab, setActiveTab] = useState<GameTab>('timeline')

  if (!state) {
    return (
      <div className={styles.noState}>
        <p>{t('game.no_active_life')}</p>
        <button className="btn btn-primary" onClick={() => onNavigate('menu')}>{t('nav.menu')}</button>
      </div>
    )
  }

  const modeId = state.modeId as GameModeId
  const isWW2 = modeId === 'ww2'

  return (
    <div className={styles.container}>
      {/* Header HUD */}
      <header className={styles.hud}>
        <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('menu')}>← GROW UP</button>
        <div className={styles.hudCenter}>
          <div className={styles.hudName}>{state.character.name} {state.character.surname}</div>
          <div className={styles.hudDate}>{formatDate(state.simulation.currentDate)}</div>
          <div className={styles.hudAge}>{formatExactAge(state.simulation.exactAge)}</div>
        </div>
        <div className={styles.hudRight}>
          {state.eraId && <span className="badge badge-gold">{t(state.eraId)}</span>}
          <span className="badge badge-blue">{t(`mode.${modeId}`)}</span>
          <span className={styles.balance}>💰 {state.finances.balance.toLocaleString()}</span>
        </div>
      </header>

      <div className={styles.main}>
        {/* Left: Stats */}
        <aside className={styles.statsPanel}>
          <h3 className={styles.panelTitle}>{t('game.stats')}</h3>
          <div className={styles.statsGrid}>
            {STAT_CONFIG.map(stat => (
              <StatBar
                key={stat.key}
                label={t(`stat.${stat.key}`)}
                value={state.character.attributes[stat.key as keyof typeof state.character.attributes]}
                color={stat.color}
                icon={stat.icon}
              />
            ))}
          </div>

          <div className={styles.statusBadge}>
            <span className={`badge ${state.status==='active'?'badge-green':'badge-red'}`}>
              {t(`status.${state.status}`)}
            </span>
          </div>

          <div className={styles.modeBlock}>
            <div className={styles.modeLabel}>{t('game.mode')}</div>
            <div>{t(`mode.${modeId}`)}</div>
            {state.career.jobTitle && (
              <><div className={styles.modeLabel} style={{marginTop:8}}>{t('game.job')}</div>
              <div>{t(state.career.jobTitle)}</div></>
            )}
          </div>
        </aside>

        {/* Center: Main feed */}
        <main className={styles.feed}>
          {/* Pending event - shown as overlay */}
          {state.pendingEvent && (
            <EventModal
              event={state.pendingEvent}
              onChoice={resolveChoice}
              translations={t}
            />
          )}

          {/* Tabs */}
          <div className={`tabs ${styles.tabs}`}>
            {(['timeline','education','career','relationships','news'] as GameTab[]).map(tab => (
              <button key={tab} id={`tab-${tab}`}
                className={`tab ${activeTab===tab?'active':''}`}
                onClick={() => setActiveTab(tab)}>
                {{ timeline:'📜', education:'📚', career:'💼', relationships:'👥', news:'📰' }[tab]}
                {' '}{t(`tab.${tab}`)}
              </button>
            ))}
          </div>

          <div className={styles.tabContent}>
            {activeTab === 'timeline' && (
              <div className={styles.timeline}>
                {state.timeline.length === 0 ? (
                  <p className={styles.empty}>{t('game.timeline.empty')}</p>
                ) : (
                  [...state.timeline].reverse().map(entry => (
                    <div key={entry.id} className={styles.entry}>
                      <div className={styles.entryDate}>
                        {entry.occurredAt.day}/{entry.occurredAt.month}/{entry.occurredAt.year}
                      </div>
                      <div className={styles.entryText}>
                        <span className={styles.entryTitle}>{t(entry.titleKey)}</span>
                        <span className={styles.entryDesc}>{t(entry.descriptionKey)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'education' && (
              <div className={styles.placeholderPanel}>
                <div style={{fontSize:48}}>📚</div>
                <h3>{t('edu.panel.title')}</h3>
                <p>{t(`edu.level.${state.education.level}`)}</p>
              </div>
            )}

            {activeTab === 'career' && (
              <div className={styles.placeholderPanel}>
                <div style={{fontSize:48}}>💼</div>
                <h3>{t('career.panel.title')}</h3>
                {state.career.jobId
                  ? <p>{t(state.career.jobTitle ?? '')} — ${state.career.salary}/mo</p>
                  : <p>{t('career.no_job')}</p>}
              </div>
            )}

            {activeTab === 'relationships' && (
              <div className={styles.placeholderPanel}>
                <div style={{fontSize:48}}>👥</div>
                <h3>{t('rel.panel.title')}</h3>
                <p>{state.relationships.friends.length} {t('rel.friends')}</p>
              </div>
            )}

            {activeTab === 'news' && (
              <div className={styles.placeholderPanel}>
                <div style={{fontSize:48}}>📰</div>
                <h3>{t('news.panel.title')}</h3>
                {state.simulation.exactAge.years < 6
                  ? <p>{t('news.locked')}</p>
                  : <p>{t('news.no_headlines')}</p>}
              </div>
            )}
          </div>

          {lastError && (
            <div className={styles.error}>{lastError}</div>
          )}
        </main>

        {/* Right: Time controls */}
        <aside className={styles.controls}>
          <h3 className={styles.panelTitle}>⏳ {t('game.time')}</h3>
          <div data-focus-group className={styles.timeButtons}>
            {isWW2 ? (
              <>
                <button id="btn-advance-day" className="btn btn-secondary" onClick={() => advanceTimeAction(1)} style={{width:'100%'}}>+1 {t('time.day')}</button>
                <button id="btn-advance-week" className="btn btn-secondary" onClick={() => advanceTimeAction(7)} style={{width:'100%'}}>+1 {t('time.week')}</button>
                <button id="btn-advance-month" className="btn btn-secondary" onClick={() => advanceTimeAction(30)} style={{width:'100%'}}>+1 {t('time.month')}</button>
              </>
            ) : (
              <>
                <button id="btn-advance-6months" className="btn btn-secondary" onClick={() => advanceTimeAction(180)} style={{width:'100%'}}>+6 {t('time.months')}</button>
                <button id="btn-advance-year" className="btn btn-primary" onClick={() => advanceTimeAction(365)} style={{width:'100%'}}>+1 {t('time.year')}</button>
              </>
            )}
          </div>

          <div className={styles.simInfo}>
            <div>{t('game.day_count')}: {state.simulation.dayOfSimulation}</div>
          </div>
        </aside>
      </div>
    </div>
  )
}
