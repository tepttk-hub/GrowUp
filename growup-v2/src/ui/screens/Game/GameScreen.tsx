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
import { getEducationModel, getAgeStage } from '../../../domain/education/EducationDefinition'
import { educationActivityLabel } from '../../../domain/education/EducationActivityLabels'
import { BusinessPanel } from './BusinessPanel'
import { CareerPanel } from './CareerPanel'
import { RelationshipsPanel } from './RelationshipsPanel'
import { FamilyPanel } from './FamilyPanel'
import { MigrationPanel } from './MigrationPanel'

const STAT_CONFIG = [
  { key: 'health', icon: '❤️', color: 'health' as const },
  { key: 'happiness', icon: '😊', color: 'happiness' as const },
  { key: 'intelligence', icon: '🧠', color: 'intelligence' as const },
  { key: 'looks', icon: '✨', color: 'looks' as const },
  { key: 'fame', icon: '⭐', color: 'fame' as const },
]

type GameTab = 'timeline' | 'education' | 'career' | 'business' | 'relationships' | 'family' | 'migration' | 'crime' | 'social' | 'activities' | 'news'

const GAME_TABS: GameTab[] = ['timeline', 'education', 'career', 'business', 'relationships', 'family', 'migration', 'crime', 'social', 'activities', 'news']
const TAB_META: Record<GameTab, { icon: string; label: string }> = {
  timeline: { icon: '♥', label: 'Vida' },
  education: { icon: '📚', label: 'Estudos' },
  career: { icon: '💼', label: 'Carreira' },
  business: { icon: '🏢', label: 'Negócios' },
  relationships: { icon: '👥', label: 'Relações' },
  family: { icon: '🌳', label: 'Família' },
  migration: { icon: '✈️', label: 'Imigração' },
  crime: { icon: '⚖', label: 'Crime' },
  social: { icon: '💬', label: 'Social' },
  activities: { icon: '⚡', label: 'Atividades' },
  news: { icon: '📰', label: 'Notícias' },
}

interface GameScreenProps {
  onNavigate: (screen: string) => void
}

export function GameScreen({ onNavigate }: GameScreenProps) {
  const { t, i18n } = useTranslation()
  const { state, advanceTimeAction, resolveChoice, enrollEducation, leaveEducation, studyEducation, applyForVacancy, quitJob, refreshVacancies, interactWithNpc, marryCharacter, haveChildAction, lastError } = useGameStore()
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
  const isLifeOver = state.status === 'dead'
  const controlsDisabled = isPending || isLifeOver
  
  const fullName = state.character.surname ? `${state.character.name} ${state.character.surname}` : state.character.name
  const educationModel = getEducationModel(state.eraId ?? 'contemporary_age')
  const educationStage = getAgeStage(educationModel, state.simulation.exactAge.years)
  const activityLabel = (activity: string) => {
    const translated = t(`activity.${activity}.title`)
    return translated === `activity.${activity}.title`
      ? educationActivityLabel(activity, i18n.language)
      : translated
  }

  return (
    <div className={styles.container}>
      <header className={styles.dashboardTopbar}>
        <div className={styles.brand}>G<span>U</span></div><strong>GROW UP</strong>
        <div className={styles.topbarLife}>UMA VIDA. MUITAS HISTÓRIAS.</div>
        <span className={styles.online}>● ONLINE</span>
      </header>
      <aside className={styles.dashboardSidebar}>
        <div className={styles.sideIdentity}><div><strong>MENU DA VIDA</strong><span>Escolha uma área</span></div></div>
        <nav>{GAME_TABS.map(tab => <button key={tab} className={activeTab === tab ? styles.sideActive : ''} onClick={() => setActiveTab(tab)}><span>{TAB_META[tab].icon}</span>{TAB_META[tab].label}</button>)}</nav>
        <div className={styles.sideSummary}><span>PROGRESSO DA VIDA</span><div><i style={{width:`${Math.min(100,state.simulation.exactAge.years)}%`}} /></div><strong>{state.simulation.exactAge.years}%</strong></div>
        <button className={styles.sideUtility}>🏆 Conquistas</button>
        <button className={styles.sideUtility} onClick={() => onNavigate('settings')}>⚙ Configurações</button>
        <button className={styles.backMenu} onClick={() => onNavigate('menu')}>← Menu inicial</button>
      </aside>
      <section className={styles.workspace}>
      {/* HUD - Section 1: Character */}
      <header className={styles.hudCharacter}>
        <div className={styles.characterInfo}>
          <div className={styles.portrait} aria-label={`Retrato de ${fullName}`}>
            <span>{state.character.name.slice(0, 1)}{state.character.surname?.slice(0, 1)}</span>
            <CountryFlag countryId={state.character.countryId} className={styles.portraitFlag} />
          </div>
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

      <aside className={styles.rightRail}>
      {/* HUD - Section 2: Status */}
      <section className={styles.hudStatus}>
        <h3>STATUS</h3>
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
      </section>

      <section className={styles.financeCard}>
        <h3>FINANÇAS</h3>
        <div className={styles.balance} title={t('stat.money')}>Saldo: ${state.finances.balance.toLocaleString()}</div>
        <dl><div><dt>Renda anual</dt><dd>${state.finances.annualIncome.toLocaleString()}</dd></div><div><dt>Despesas</dt><dd>${state.finances.annualExpenses.toLocaleString()}</dd></div></dl>
      </section>

      <section className={styles.relationshipCard}>
        <h3>RELACIONAMENTOS</h3>
        <dl><div><dt>Família</dt><dd>{state.family.members.length}</dd></div><div><dt>Amigos</dt><dd>{state.relationships.friends.length}</dd></div></dl>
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
      </aside>

      {/* HUD - Section 4: Time Control */}
      <section className={`${styles.hudTime} ${isPending ? styles.pendingHighlight : ''}`}>
        <div className={styles.timeInfo}>
          <div className={styles.currentDate}>{formatDate(state.simulation.currentDate, i18n.language)}</div>
          <div className={styles.dayCount}>{t('game.day_count')}: {state.simulation.dayOfSimulation}</div>
        </div>
        <div className={styles.timeButtons}>
          {isWW2 ? (
            <>
              <button disabled={controlsDisabled} id="btn-advance-day" className="btn btn-secondary" onClick={() => advanceTimeAction(1)}>+1 {t('time.day')}</button>
              <button disabled={controlsDisabled} id="btn-advance-week" className="btn btn-secondary" onClick={() => advanceTimeAction(7)}>+1 {t('time.week')}</button>
              <button disabled={controlsDisabled} id="btn-advance-month" className="btn btn-primary" onClick={() => advanceTimeAction(30)}>+1 {t('time.month')}</button>
            </>
          ) : (
            <>
              <button disabled={controlsDisabled} id="btn-advance-6months" className="btn btn-secondary" onClick={() => advanceTimeAction(180)}>+6 {t('time.months')}</button>
              <button disabled={controlsDisabled} id="btn-advance-year" className="btn btn-primary" onClick={() => advanceTimeAction(365)}>+1 {t('time.year')}</button>
            </>
          )}
        </div>
      </section>

      <div className={styles.main}>
        {/* Main feed */}
        <main className={styles.feed}>
          {isLifeOver && <section className={styles.lifeEnded}>
            <span>🕯️</span>
            <div><small>FIM DA VIDA</small><h2>{fullName} faleceu aos {state.lifeEnd?.age ?? state.simulation.exactAge.years} anos</h2><p>{state.lifeEnd?.description ?? 'Esta vida chegou ao fim.'}</p></div>
            <button className="btn btn-primary" onClick={() => onNavigate('menu')}>Voltar ao menu</button>
          </section>}
          {/* Pending event - shown as overlay */}
          {state.pendingEvent && (
            <EventModal
              event={state.pendingEvent}
              onChoice={resolveChoice}
              translations={t}
            />
          )}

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
              <div className={styles.schoolPanel}>
                <div className={styles.schoolHeader}>
                  <div className={styles.schoolIcon}>🎓</div>
                  <div>
                    <span className={styles.schoolEyebrow}>{t('edu.panel.title')}</span>
                    <h3>{t(educationStage.label)}</h3>
                    <p>{state.education.isEnrolled ? t('edu.status.enrolled') : t('edu.status.not_enrolled')}</p>
                  </div>
                  <span className={`badge ${state.education.isEnrolled ? 'badge-blue' : 'badge-gold'}`}>{t(`edu.level.${state.education.level}`)}</span>
                </div>

                {state.simulation.exactAge.years >= 4 ? <div className={styles.schoolMetrics}>
                  <div className={styles.schoolMetric}><span>{t('edu.progress')}</span><strong>{state.education.progress}%</strong><div className={styles.schoolProgress}><i style={{ width: `${state.education.progress}%` }} /></div></div>
                  <div className={styles.schoolMetric}><span>{t('edu.performance')}</span><strong>{state.education.performance}%</strong><div className={styles.schoolProgress}><i style={{ width: `${state.education.performance}%` }} /></div></div>
                  <div className={styles.schoolStat}><span>⚡ {t('stat.energy')}</span><strong>{state.character.attributes.energy}</strong></div>
                  <div className={styles.schoolStat}><span>🧠 {t('stat.intelligence')}</span><strong>{state.character.attributes.intelligence}</strong></div>
                </div> : <div className={styles.schoolLocked}><span>🧸</span><div><strong>{t('edu.early_years.title')}</strong><p>{t('edu.early_years.description')}</p></div></div>}

                <div className={styles.schoolBody}>
                  <section className={styles.schoolCard}>
                    <h4>{t('edu.available_activities')}</h4>
                    {educationStage.activities.length > 0 ? <div className={styles.activityGrid}>{educationStage.activities.map(activity => <span key={activity}>{activityLabel(activity)}</span>)}</div> : <p className={styles.empty}>{t('edu.no_activities')}</p>}
                  </section>
                  <section className={styles.schoolCard}>
                    <h4>{t('edu.actions')}</h4>
                    <p>{state.simulation.exactAge.years < 4 ? t('edu.too_young_hint') : state.education.isEnrolled ? t('edu.study_hint') : t('edu.enroll_hint')}</p>
                    <div className={styles.schoolActions}>
                      {state.education.isEnrolled ? <><button className="btn btn-primary" onClick={studyEducation} disabled={isPending || state.character.attributes.energy < 10}>{t('edu.study')}</button><button className="btn btn-secondary" onClick={leaveEducation} disabled={isPending}>{t('edu.leave')}</button></> : state.simulation.exactAge.years >= 4 ? <button className="btn btn-primary" onClick={enrollEducation} disabled={isPending}>{t('edu.enroll')}</button> : null}
                    </div>
                  </section>
                </div>
              </div>
            )}

            {activeTab === 'career' && (
              <CareerPanel state={state} translate={t} onApply={applyForVacancy} onQuit={quitJob} onRefresh={refreshVacancies} disabled={controlsDisabled} />
            )}

            {activeTab === 'business' && <BusinessPanel state={state} locale={i18n.language} />}

            {activeTab === 'relationships' && (
              <RelationshipsPanel state={state} onAction={interactWithNpc} disabled={controlsDisabled} />
            )}

            {activeTab === 'family' && <FamilyPanel state={state} onMarry={marryCharacter} onHaveChild={haveChildAction} disabled={controlsDisabled} />}

            {activeTab === 'migration' && (
              <MigrationPanel
                state={state}
                translate={t}
                onUpdateState={(newState) => useGameStore.setState({ state: newState })}
                disabled={controlsDisabled}
              />
            )}

            {(activeTab === 'crime' || activeTab === 'social' || activeTab === 'activities') && (
              <div className={styles.placeholderPanel}>
                <div style={{fontSize:48}}>{TAB_META[activeTab].icon}</div>
                <h3>{TAB_META[activeTab].label}</h3>
                <p>Esta área fará parte das próximas atividades da vida.</p>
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
      </section>
      <footer className={styles.dashboardFooter}><span>© Grow Up — toda vida deixa uma história.</span><strong>● SISTEMA ONLINE</strong></footer>
    </div>
  )
}
