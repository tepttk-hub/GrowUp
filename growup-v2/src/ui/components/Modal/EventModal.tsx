import type { EventChoice, PendingEvent } from "../../../domain/GameState";
import styles from "./EventModal.module.css";

interface EventModalProps {
  event: PendingEvent;
  onChoice: (choiceId: string) => void;
  translations: (key: string) => string;
}

export interface ChoiceSignal {
  label: string;
  tone: "positive" | "negative" | "uncertain";
}

const addSignal = (
  signals: ChoiceSignal[],
  label: string,
  tone: ChoiceSignal["tone"],
) => {
  if (!signals.some((signal) => signal.label === label))
    signals.push({ label, tone });
};

export function describeChoiceConsequences(
  choice: EventChoice,
): ChoiceSignal[] {
  const effects = choice.consequences;
  const signals: ChoiceSignal[] = [];
  const signed = (
    value: number | undefined,
    label: string,
    inverse = false,
  ) => {
    if (!value) return;
    const positive = inverse ? value < 0 : value > 0;
    addSignal(signals, label, positive ? "positive" : "negative");
  };

  if (effects.isFatal) addSignal(signals, "Risco extremo", "negative");
  signed(effects.health, "Saúde");
  signed(effects.happiness, "Humor");
  signed(effects.energy, "Energia");
  signed(effects.stress, "Estresse", true);
  signed(effects.money, "Recursos");

  signed(
    (effects.relationship ?? 0) +
      (effects.friendship ?? 0) +
      (effects.familyRelationship ?? 0),
    "Relações",
  );
  signed(
    (effects.schoolPerformance ?? 0) + (effects.intelligence ?? 0),
    "Aprendizado",
  );
  signed(
    (effects.career ?? 0) + (effects.professionalExperience ?? 0),
    "Carreira",
  );

  if (
    Object.keys(effects.talents ?? {}).length ||
    Object.keys(effects.skills ?? {}).length
  )
    addSignal(signals, "Revela aptidões", "positive");
  signed(effects.confidence, "Confiança");
  signed(effects.morality, "Consciência");
  signed((effects.reputation ?? 0) + (effects.fame ?? 0), "Reputação");

  if (choice.futureEvent)
    addSignal(signals, "Pode repercutir depois", "uncertain");
  if (choice.worldEffects?.memory)
    addSignal(signals, "Pode virar uma lembrança", "uncertain");
  if (!signals.length) addSignal(signals, "Consequência incerta", "uncertain");
  return signals.slice(0, 3);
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
            Os sinais mostram áreas afetadas, mas o resultado exato continua
            sendo descoberto na história.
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
                <span className={styles.signals}>
                  {describeChoiceConsequences(choice).map((signal) => (
                    <em
                      key={`${choice.id}-${signal.label}`}
                      className={styles[signal.tone]}
                    >
                      {signal.tone === "positive"
                        ? "+"
                        : signal.tone === "negative"
                          ? "−"
                          : "◇"}{" "}
                      {signal.label}
                    </em>
                  ))}
                </span>
              </span>
              <span className={styles.choiceArrow}>→</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
