import type { PendingEvent } from "../../../domain/GameState";
import styles from "./EventModal.module.css";

interface EventModalProps {
  event: PendingEvent;
  onChoice: (choiceId: string) => void;
  translations: (key: string) => string;
}

export function EventModal({
  event,
  onChoice,
  translations: t,
}: EventModalProps) {
  const toneIcon: Record<string, string> = {
    serious: "⚠️",
    humorous: "😄",
    absurd: "🎭",
    historical: "📜",
  };
  const toneLabel: Record<string, string> = {
    serious: "DECISÃO",
    humorous: "MOMENTO INESPERADO",
    absurd: "SITUAÇÃO IMPROVÁVEL",
    historical: "MOMENTO HISTÓRICO",
  };
  const importanceLabel: Record<string, string> = {
    baixa: "cotidiano",
    media: "marcante",
    alta: "importante",
    critica: "decisivo",
  };

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-title"
    >
      <div className={styles.container}>
        <div className={styles.contextRow}>
          <div className={styles.tone}>
            <span>{toneIcon[event.tone] ?? "📜"}</span>
            <span className={styles.toneLabel}>
              {toneLabel[event.tone] ?? "NOVO EVENTO"}
            </span>
          </div>
          <span className={styles.importance}>
            {importanceLabel[event.importance ?? "media"]}
          </span>
        </div>
        <h2 id="event-title" className={styles.title}>
          {t(event.titleKey)}
        </h2>
        <p className={styles.description}>{t(event.descriptionKey)}</p>
        <div className={styles.decisionPrompt}>
          <span>O que você faz?</span>
          <small>
            Escolha pelo que faz sentido para esta pessoa. As consequências
            serão descobertas ao longo da história.
          </small>
        </div>
        <div className={styles.choices}>
          {event.choices.map((choice, index) => (
            <button
              key={choice.id}
              id={`choice-${choice.id}`}
              className={styles.choiceBtn}
              onClick={() => onChoice(choice.id)}
              autoFocus={index === 0}
            >
              <span className={styles.choiceIcon}>
                {["①", "②", "③", "④", "⑤", "⑥"][index]}
              </span>
              <span className={styles.choiceBody}>
                <strong>{t(choice.textKey)}</strong>
              </span>
              <span className={styles.choiceArrow}>→</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
