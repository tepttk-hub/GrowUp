import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useGameStore } from "../../../state/gameStore";
import { SAMPLE_EVENTS } from "../../../data/events/sample-events";
import { CONTEMPORARY_EVENTS } from "../../../data/events/EventDatabase";
import { BUTTERFLY_EVENTS } from "../../../data/events/butterfly-events";
import { EARLY_LIFE_EVENTS } from "../../../data/events/early-life-events";
import { CountryFlag } from "../../components/Flag/CountryFlag";
import styles from "./MainMenuScreen.module.css";

const ERAS = [
  {
    icon: "🪨",
    label: "menu.era.stone",
    era: "stone_age",
    period: "10.000 a.C.",
  },
  {
    icon: "🏛",
    label: "menu.era.ancient",
    era: "ancient_age",
    period: "3.000 a.C.",
  },
  { icon: "♜", label: "menu.era.medieval", era: "middle_ages", period: "476" },
  {
    icon: "⚓",
    label: "menu.era.exploration",
    era: "exploration_age",
    period: "1400",
  },
  { icon: "⚙", label: "menu.era.modern", era: "modern_age", period: "1800" },
  {
    icon: "◈",
    label: "menu.era.contemporary",
    era: "contemporary_age",
    period: "Hoje",
  },
];

const ERA_LABELS: Record<string, string> = {
  stone_age: "Pré-História",
  ancient_age: "Antiguidade",
  middle_ages: "Idade Média",
  exploration_age: "Era das Navegações",
  modern_age: "Era Moderna",
  contemporary_age: "Era Contemporânea",
};

const TIPS = [
  "menu.tip.1",
  "menu.tip.2",
  "menu.tip.3",
  "menu.tip.4",
  "menu.tip.5",
];

interface MainMenuScreenProps {
  onNavigate: (screen: string) => void;
}

export function MainMenuScreen({ onNavigate }: MainMenuScreenProps) {
  const { t } = useTranslation();
  const { state, loadEvents } = useGameStore();
  const [time, setTime] = useState("");
  const [tipIndex] = useState(() => Math.floor(Math.random() * TIPS.length));

  useEffect(() => {
    loadEvents([
      ...SAMPLE_EVENTS,
      ...EARLY_LIFE_EVENTS,
      ...BUTTERFLY_EVENTS,
      ...CONTEMPORARY_EVENTS,
    ]);
  }, [loadEvents]);

  useEffect(() => {
    const updateTime = () =>
      setTime(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  const fullName = state
    ? `${state.character.name}${state.character.surname ? ` ${state.character.surname}` : ""}`
    : "";

  return (
    <main className={styles.container}>
      <div className={styles.atmosphere} aria-hidden="true">
        <div className={styles.sun} />
        <div className={styles.cloudOne} />
        <div className={styles.cloudTwo} />
        <div className={styles.mountains} />
        <div className={styles.oldWorld}>
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className={styles.bridge} />
        <div className={styles.futureCity}>
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className={styles.ground} />
        <div className={styles.lifeSilhouettes}>
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className={styles.grain} />
      </div>

      <header className={styles.topbar}>
        <div className={styles.brand}>
          <div className={styles.brandMark}>
            <span>G</span>
            <i />
          </div>
          <div>
            <strong>
              GROW <em>A</em> LIFE
            </strong>
            <small>SIMULADOR DE VIDAS</small>
          </div>
        </div>
        <div className={styles.topActions}>
          <span className={styles.version}>v5.4.0 · CAMINHOS CLAROS</span>
          <button onClick={() => onNavigate("settings")} title="Configurações">
            ⚙
          </button>
          <button onClick={() => window.close()} title="Sair">
            ↗
          </button>
        </div>
      </header>

      <section className={styles.hero}>
        <div className={styles.storyPitch}>
          <span className={styles.eyebrow}>
            <i /> SUA HISTÓRIA AINDA NÃO FOI ESCRITA
          </span>
          <h1>
            Uma vida.
            <br />
            <em>Infinitos destinos.</em>
          </h1>
          <p>
            Nasça em qualquer época, construa relações, enfrente escolhas e
            descubra quem você poderia ter sido. Cada decisão deixa uma marca.
          </p>
          <div className={styles.promiseRow}>
            <span>
              <b>6</b>
              <small>ERAS HISTÓRICAS</small>
            </span>
            <span>
              <b>1000+</b>
              <small>EVENTOS DE VIDA</small>
            </span>
            <span>
              <b>∞</b>
              <small>HISTÓRIAS POSSÍVEIS</small>
            </span>
          </div>
        </div>

        <aside className={styles.commandCard}>
          <div className={styles.cardGlow} />
          <span className={styles.cardLabel}>COMECE SUA JORNADA</span>
          <h2>
            Que história você
            <br />
            vai viver hoje?
          </h2>
          <button
            id="btn-new-life"
            className={styles.newLife}
            onClick={() => onNavigate("newlife")}
          >
            <span className={styles.actionIcon}>✦</span>
            <span>
              <strong>{t("menu.new_life")}</strong>
              <small>Crie uma pessoa e escolha seu destino</small>
            </span>
            <b>→</b>
          </button>

          {state ? (
            <button
              id="btn-continue"
              className={styles.continueLife}
              onClick={() => onNavigate("game")}
            >
              <CountryFlag
                countryId={state.character.countryId}
                className={styles.saveFlag}
              />
              <span>
                <small>CONTINUAR HISTÓRIA</small>
                <strong>{fullName}</strong>
                <em>
                  {state.simulation.exactAge.years} anos ·{" "}
                  {ERA_LABELS[state.eraId ?? ""] ?? "Uma vida em andamento"}
                </em>
              </span>
              <b>▶</b>
            </button>
          ) : (
            <div className={styles.noSave}>
              <span>◌</span>
              <p>Sua primeira vida começa com uma escolha.</p>
            </div>
          )}

          <div className={styles.secondaryActions}>
            <button id="btn-load" onClick={() => onNavigate("load")}>
              <span>▣</span>
              <small>CARREGAR</small>
            </button>
            <button id="btn-settings" onClick={() => onNavigate("settings")}>
              <span>⚙</span>
              <small>OPÇÕES</small>
            </button>
            <button onClick={() => onNavigate("newlife")}>
              <span>⚄</span>
              <small>ALEATÓRIA</small>
            </button>
          </div>
          <p className={styles.cardFootnote}>
            Nenhuma vida é perfeita. É isso que torna cada uma inesquecível.
          </p>
        </aside>
      </section>

      <section className={styles.eraJourney}>
        <div className={styles.eraHeading}>
          <span>VIAJE ATRAVÉS DO TEMPO</span>
          <small>Escolha onde sua história começa</small>
        </div>
        <div className={styles.eraTrack}>
          {ERAS.map((era, index) => (
            <button key={era.era} onClick={() => onNavigate("newlife")}>
              <i>{era.icon}</i>
              <span>
                <strong>{t(era.label)}</strong>
                <small>{era.period}</small>
              </span>
              {index < ERAS.length - 1 && <b>›</b>}
            </button>
          ))}
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={styles.achievement}>
          <span>♛</span>
          <p>
            <small>{t("menu.achievements")}</small>
            <strong>0 de 20 desbloqueadas</strong>
          </p>
        </div>
        <div className={styles.dailyThought}>
          <span>“</span>
          <p>
            <small>LEMBRE-SE</small>
            <strong>{t(TIPS[tipIndex]!)}</strong>
          </p>
        </div>
        <div className={styles.clock}>
          <small>SEU MOMENTO</small>
          <strong>{time}</strong>
        </div>
      </footer>
    </main>
  );
}
