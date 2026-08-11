import { useGameStore } from '../../state/gameStore'
import { formatDate } from '../../domain/time/SimulationDate'
import { formatExactAge } from '../../domain/time/ExactAge'
import { isTimeControlAllowed } from '../../application/services/TimeAdvanceService'
import type { GameModeId } from '../../domain/modes/ModeDefinition'
import styles from './GameScreen.module.css'

interface GameScreenProps {
  onNavigate: (screen: string) => void
}

export function GameScreen({ onNavigate }: GameScreenProps) {
  const { state, advanceTimeAction, resolveChoice, lastError } = useGameStore()

  if (!state) {
    return (
      <div className={styles.noState}>
        <p>No active life. <button onClick={() => onNavigate('menu')}>Go to Menu</button></p>
      </div>
    )
  }

  const modeId = state.modeId as GameModeId
  const isWW2 = modeId === 'ww2'

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <button className={styles.backBtn} onClick={() => onNavigate('menu')}>← GROW UP</button>
        <div className={styles.headerInfo}>
          <span className={styles.charName}>{state.character.name} {state.character.surname}</span>
          <span className={styles.charDate}>{formatDate(state.simulation.currentDate)}</span>
          <span className={styles.charAge}>{formatExactAge(state.simulation.exactAge)}</span>
        </div>
        <div className={styles.balance}>${state.finances.balance.toLocaleString()}</div>
      </header>

      <div className={styles.mainGrid}>
        {/* Left: Status */}
        <aside className={styles.statusPanel}>
          <h3>📊 STATUS</h3>
          {Object.entries(state.character.attributes).map(([key, value]) => (
            <div key={key} className={styles.statRow}>
              <span className={styles.statLabel}>{key}</span>
              <div className={styles.statBar}>
                <div className={styles.statFill} style={{ width: `${value}%` }} />
              </div>
              <span className={styles.statValue}>{value}%</span>
            </div>
          ))}
          <div className={styles.statusBadge}>{state.status.toUpperCase()}</div>
        </aside>

        {/* Center: Event/Timeline Feed */}
        <main className={styles.feedArea}>
          {state.pendingEvent ? (
            <div className={styles.eventCard}>
              <div className={styles.eventTitle}>⭐ {state.pendingEvent.titleKey}</div>
              <div className={styles.eventDesc}>{state.pendingEvent.descriptionKey}</div>
              <div className={styles.eventChoices}>
                {state.pendingEvent.choices.map(choice => (
                  <button
                    key={choice.id}
                    className={styles.choiceBtn}
                    onClick={() => resolveChoice(choice.id)}
                  >
                    {choice.textKey}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className={styles.waitingCard}>
              <p>Advance time to continue your life...</p>
            </div>
          )}

          <div className={styles.timeline}>
            {[...state.timeline].reverse().map(entry => (
              <div key={entry.id} className={styles.timelineEntry}>
                <span className={styles.entryDate}>
                  {entry.occurredAt.day}/{entry.occurredAt.month}/{entry.occurredAt.year}
                </span>
                <span>{entry.titleKey}</span>
              </div>
            ))}
          </div>

          {lastError && <div className={styles.error}>{lastError}</div>}
        </main>

        {/* Right: Controls */}
        <aside className={styles.controlsPanel}>
          <h3>⏳ TIME CONTROLS</h3>
          {isWW2 ? (
            <>
              <button className={styles.timeBtn} onClick={() => advanceTimeAction(1)}>+1 Day</button>
              <button className={styles.timeBtn} onClick={() => advanceTimeAction(7)}>+1 Week</button>
              <button className={styles.timeBtn} onClick={() => advanceTimeAction(30)}>+1 Month</button>
            </>
          ) : (
            <>
              <button className={styles.timeBtn} onClick={() => advanceTimeAction(180)}>+6 Months</button>
              <button className={styles.timeBtn} onClick={() => advanceTimeAction(365)}>+1 Year</button>
            </>
          )}

          <div className={styles.modeInfo}>
            <div>Mode: <b>{state.modeId}</b></div>
            {state.eraId && <div>Era: <b>{state.eraId}</b></div>}
            <div>Life ID: <code>{state.lifeId.slice(0, 8)}...</code></div>
          </div>
        </aside>
      </div>
    </div>
  )
}
