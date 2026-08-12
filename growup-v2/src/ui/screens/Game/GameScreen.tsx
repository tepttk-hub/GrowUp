import { useState } from 'react'
import { useGameStore } from '../../../state/gameStore'
import { formatDate } from '../../../domain/time/SimulationDate'
import { formatExactAge } from '../../../domain/time/ExactAge'
import type { GameModeId } from '../../../domain/modes/ModeDefinition'
import { EventModal } from '../../components/Modal/EventModal'
import { StatBar } from '../../components/HUD/StatBar'
import { CountryFlag } from '../../components/Flag/CountryFlag'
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
  const { t, i18n } = useTranslation()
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
  const isPending = !!state.pendingEvent
  
  const fullName = state.character.surname ? `${state.character.name} ${state.character.surname}` : state.character.name

  return (
    <div className={styles.container}>
      {/* HUD - Section 1: Character */}
      <header className={styles.hudCharacter}>
        <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('menu')}>← GROW UP</button>
        <div className={styles.characterInfo}>
          <CountryFlag countryId={state.character.countryId} className={styles.hudFlag} />
          <div>
            <div className={styles.hudName}>{fullName}</div>
            <div className={styles.hudMeta}>
              {t(`country.${state.character.countryId}`)}
            </div>
          </div>
        </div>
        <div className={styles.hudBadges}>
          {state.eraId && <span className="badge badge-gold">{t(`era.${state.eraId}`)}</span>}
          <span className="badge badge-blue">{t(`mode.${modeId}`)}</span>
        </div>
        <div className={styles.hudClock} aria-label={t('game.time_summary')}>
          <div className={styles.hudYear}>{t('game.year')}: {state.simulation.currentDate.year}</div>
          <div className={styles.hudExactAge}>{formatExactAge(state.simulation.exactAge, i18n.language)}</div>
        </div>
      </header>

      {/* HUD - Section 2: Status */}
      <section className={styles.hudStatus}>
        <div className={styles.statsGrid}>
          {STAT_CONFIG.map(stat => (
            <div key={stat.key} title={t(`stat.${stat.key}`)}>
              <StatBar
                label={t(`stat.${stat.key}`)}
                value={state.character.attributes[stat.key as keyof typeof state.character.attributes]}
                color={stat.color}
                icon={stat.icon}
              />
            </div>
          ))}
        </div>
        <div className={styles.balance} title={t('stat.money')}>💰 ${state.finances.balance.toLocaleString()}</div>
      </section>

      {/* HUD - Section 3: Current Life */}
      <section className={styles.hudLife}>
        <div className={styles.lifeItem}>
          <span className={styles.lifeIcon}>📚</span>
          <div>
            <div className={styles.lifeLabel}>{t('game.education')}</div>
            <div className={styles.lifeValue}>{t(`edu.level.${state.education.level}`)}</div>
          </div>
        </div>
        <div className={styles.lifeItem}>
          <span className={styles.lifeIcon}>💼</span>
          <div>
            <div className={styles.lifeLabel}>{t('game.job')}</div>
            <div className={styles.lifeValue}>{state.career.jobId ? t(state.career.jobTitle ?? '') : t('career.no_job')}</div>
          </div>
        </div>
      </section>

      {/* HUD - Section 4: Time Control */}
      <section className={`${styles.hudTime} ${isPending ? styles.pendingHighlight : ''}`}>
        <div className={styles.timeInfo}>
          <div className={styles.currentDate}>{formatDate(state.simulation.currentDate, i18n.language)}</div>
          <div className={styles.dayCount}>{t('game.day_count')}: {state.simulation.dayOfSimulation}</div>
        </div>
        <div className={styles.timeButtons}>
          {isWW2 ? (
            <>
              <button disabled={isPending} id="btn-advance-day" className="btn btn-secondary" onClick={() => advanceTimeAction(1)}>+1 {t('time.day')}</button>
              <button disabled={isPending} id="btn-advance-week" className="btn btn-secondary" onClick={() => advanceTimeAction(7)}>+1 {t('time.week')}</button>
              <button disabled={isPending} id="btn-advance-month" className="btn btn-primary" onClick={() => advanceTimeAction(30)}>+1 {t('time.month')}</button>
            </>
          ) : (
            <>
              <button disabled={isPending} id="btn-advance-6months" className="btn btn-secondary" onClick={() => advanceTimeAction(180)}>+6 {t('time.months')}</button>
              <button disabled={isPending} id="btn-advance-year" className="btn btn-primary" onClick={() => advanceTimeAction(365)}>+1 {t('time.year')}</button>
            </>
          )}
        </div>
      </section>

      <div className={styles.main}>
        {/* Main feed */}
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
      </div>
    </div>
  )
}
