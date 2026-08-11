import type { PendingEvent } from '../../../domain/GameState'
import styles from './EventModal.module.css'

interface EventModalProps {
  event: PendingEvent
  onChoice: (choiceId: string) => void
  translations: (key: string) => string
}

export function EventModal({ event, onChoice, translations: t }: EventModalProps) {
  const toneIcon: Record<string, string> = {
    serious: '⚠️', humorous: '😄', absurd: '🎭', historical: '📜'
  }

  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true" aria-labelledby="event-title">
      <div className={styles.container}>
        <div className={styles.tone}>
          <span>{toneIcon[event.tone] ?? '📜'}</span>
          <span className={styles.toneLabel}>{event.tone.toUpperCase()}</span>
        </div>
        <h2 id="event-title" className={styles.title}>{t(event.titleKey)}</h2>
        <p className={styles.description}>{t(event.descriptionKey)}</p>
        <div className={styles.choices}>
          {event.choices.map((choice, idx) => (
            <button
              key={choice.id}
              id={`choice-${choice.id}`}
              className={styles.choiceBtn}
              onClick={() => onChoice(choice.id)}
              autoFocus={idx === 0}
            >
              <span className={styles.choiceIcon}>{['①','②','③','④','⑤','⑥'][idx]}</span>
              <span>{t(choice.textKey)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
