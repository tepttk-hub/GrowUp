import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useGameStore } from "../../../state/gameStore";
import { GAME_EVENTS } from "../../../data/events/GameEventCatalog";
import { CountryFlag } from "../../components/Flag/CountryFlag";
import styles from "./MainMenuScreen.module.css";
import packageInfo from "../../../../package.json";
import logoArt from "../../../assets/branding/grow-a-life-logo-v2.png";
import backgroundArt from "../../../assets/branding/main-menu-background-v2.png";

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
    loadEvents(GAME_EVENTS);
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
  const beginAtEra = (eraId: string) => {
    sessionStorage.setItem("growalife_newlife_era", eraId);
    onNavigate("newlife");
  };

  return (
    <main className={styles.container}>
      <div className={styles.atmosphere} aria-hidden="true">
        <img className={styles.backgroundArt} src={backgroundArt} alt="" />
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
          <img className={styles.brandLogo} src={logoArt} alt="Grow a Life" />
          <div>
            <small>{t('menu.simulator')}</small>
          </div>
        </div>
        <div className={styles.topActions}>
          <span className={styles.version}>v{packageInfo.version} · {t('menu.version')}</span>
          <button onClick={() => onNavigate("settings")} title={t('menu.settings')}>
            ⚙
          </button>
          <button onClick={() => window.close()} title={t('menu.exit')}>
            ↗
          </button>
        </div>
      </header>

      <section className={styles.hero}>
        <div className={styles.storyPitch}>
          <span className={styles.eyebrow}>
            <i /> {t('menu.hero.eyebrow')}
          </span>
          <h1>
            {t('menu.hero.title')}
            <br />
            <em>{t('menu.hero.destinations')}</em>
          </h1>
          <p>{t('menu.hero.description')}</p>
          <div className={styles.promiseRow}>
            <span>
              <b>6</b>
              <small>{t('menu.hero.eras')}</small>
            </span>
            <span>
              <b>6000+</b>
              <small>{t('menu.hero.events')}</small>
            </span>
            <span>
              <b>∞</b>
              <small>{t('menu.hero.stories')}</small>
            </span>
          </div>
        </div>

        <aside className={styles.commandCard}>
          <div className={styles.cardGlow} />
          <span className={styles.cardLabel}>{t('menu.journey.start')}</span>
          <h2>{t('menu.journey.question')}</h2>
          <button
            id="btn-new-life"
            className={styles.newLife}
            onClick={() => onNavigate("newlife")}
          >
            <span className={styles.actionIcon}>✦</span>
            <span>
              <strong>{t("menu.new_life")}</strong>
              <small>{t('menu.new_life.hint')}</small>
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
                <small>{t('menu.continue_story')}</small>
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
              <p>{t('menu.first_life')}</p>
            </div>
          )}

          <div className={styles.secondaryActions}>
            <button id="btn-load" onClick={() => onNavigate("load")}>
              <span>▣</span>
              <small>{t('menu.load.short')}</small>
            </button>
            <button id="btn-settings" onClick={() => onNavigate("settings")}>
              <span>⚙</span>
              <small>{t('menu.options')}</small>
            </button>
            <button onClick={() => onNavigate("newlife")}>
              <span>⚄</span>
              <small>{t('menu.random.short')}</small>
            </button>
          </div>
          <p className={styles.cardFootnote}>
            {t('menu.footnote')}
          </p>
        </aside>
      </section>

      <section className={styles.eraJourney}>
        <div className={styles.eraHeading}>
          <span>{t('menu.travel_time')}</span>
          <small>{t('menu.choose_start')}</small>
        </div>
        <div className={styles.eraTrack}>
          {ERAS.map((era, index) => (
            <button key={era.era} onClick={() => beginAtEra(era.era)}>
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
            <strong>{t('menu.unlocked')}</strong>
          </p>
        </div>
        <div className={styles.dailyThought}>
          <span>“</span>
          <p>
            <small>{t('menu.remember')}</small>
            <strong>{t(TIPS[tipIndex]!)}</strong>
          </p>
        </div>
        <div className={styles.clock}>
          <small>{t('menu.your_moment')}</small>
          <strong>{time}</strong>
        </div>
      </footer>
    </main>
  );
}
