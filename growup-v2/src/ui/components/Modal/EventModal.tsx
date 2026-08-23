import type { PendingEvent } from "../../../domain/GameState";
import styles from "./EventModal.module.css";
import { translateOrFallback } from "../../../localization/TranslationFallback";
import { useTranslation } from "react-i18next";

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
  const { i18n } = useTranslation();
  const text = (value: string) => translateOrFallback(value, t, i18n.language);
  const toneIcon: Record<string, string> = {
    serious: "⚠️",
    humorous: "😄",
    absurd: "🎭",
    historical: "📜",
  };
  const toneLabel: Record<string, string> = {
    serious: t("event.modal.tone.serious"),
    humorous: t("event.modal.tone.humorous"),
    absurd: t("event.modal.tone.absurd"),
    historical: t("event.modal.tone.historical"),
  };
  const importanceLabel: Record<string, string> = {
    baixa: t("event.modal.importance.low"),
    media: t("event.modal.importance.medium"),
    alta: t("event.modal.importance.high"),
    critica: t("event.modal.importance.critical"),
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
              {toneLabel[event.tone] ?? t("event.modal.new")}
            </span>
          </div>
          <span className={styles.importance}>
            {importanceLabel[event.importance ?? "media"]}
          </span>
        </div>
        <h2 id="event-title" className={styles.title}>
          {text(event.titleKey)}
        </h2>
        <p className={styles.description}>{text(event.descriptionKey)}</p>
        <div className={styles.decisionPrompt}>
          <span>{t("event.modal.question")}</span>
          <small>{t("event.modal.hint")}</small>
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
                <strong>{text(choice.textKey)}</strong>
              </span>
              <span className={styles.choiceArrow}>→</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
