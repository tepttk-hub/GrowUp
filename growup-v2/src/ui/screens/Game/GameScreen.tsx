import { useState, useEffect, useRef } from "react";
import { useGameStore } from "../../../state/gameStore";
import { formatDate, formatYear } from "../../../domain/time/SimulationDate";
import { formatExactAge } from "../../../domain/time/ExactAge";
import type { GameModeId } from "../../../domain/modes/ModeDefinition";
import { EventModal } from "../../components/Modal/EventModal";
import { CountryFlag } from "../../components/Flag/CountryFlag";
import { CharacterPortrait } from "../../components/Character/CharacterPortrait";
import { useTranslation } from "react-i18next";
import { FullscreenService } from "../../../application/services/FullscreenService";
import styles from "./GameScreen.module.css";
import { BusinessPanel } from "./BusinessPanel";
import { CareerPanel } from "./CareerPanel";
import { RelationshipsPanel } from "./RelationshipsPanel";
import { FamilyPanel } from "./FamilyPanel";
import { MigrationPanel } from "./MigrationPanel";
import { TravelPanel } from "./TravelPanel";
import { ActivitiesPanel } from "./ActivitiesPanel";
import { EducationPanel } from "./EducationPanel";
import { NewsPanel } from "./NewsPanel";
import { SocialStatusPanel } from "./SocialStatusPanel";
import { LawPanel } from "./LawPanel";
import { PhonePanel } from "./PhonePanel";
import { AppearancePanel } from "./AppearancePanel";
import { canTakeAnnualExam } from "../../../application/services/EducationService";
import { formatMoney } from "../../../application/services/EconomyPresentationService";
import { getLifeGuidance } from "../../../application/services/LifeGuidanceService";
import { cityNameAt, findCity } from "../../../domain/world/CityCatalog";
import { translateOrFallback } from "../../../localization/TranslationFallback";

type GameTab =
  | "life"
  | "timeline"
  | "education"
  | "career"
  | "business"
  | "relationships"
  | "family"
  | "world"
  | "travel"
  | "migration"
  | "crime"
  | "social"
  | "activities"
  | "news"
  | "appearance";

interface TabGroup {
  title: string;
  icon: string;
  tabs: { id: GameTab; icon: string; label: string }[];
}

const TAB_GROUPS: TabGroup[] = [
  {
    title: "group.life",
    icon: "🌱",
    tabs: [
      { id: "life", icon: "⌂", label: "Visão Geral" },
      { id: "timeline", icon: "📜", label: "tab.timeline" },
      { id: "appearance", icon: "✂️", label: "tab.appearance" },
      { id: "education", icon: "🎓", label: "tab.education" },
      { id: "activities", icon: "⚡", label: "tab.activities" },
    ],
  },
  {
    title: "group.relationships",
    icon: "🤝",
    tabs: [
      { id: "relationships", icon: "👥", label: "tab.relationships" },
      { id: "family", icon: "🌳", label: "tab.family" },
      { id: "social", icon: "💬", label: "tab.social" },
    ],
  },
  {
    title: "group.work",
    icon: "💼",
    tabs: [
      { id: "career", icon: "💼", label: "tab.career" },
      { id: "business", icon: "🏢", label: "tab.business" },
    ],
  },
  {
    title: "group.world",
    icon: "🌍",
    tabs: [
      { id: "world", icon: "◎", label: "group.world" },
      { id: "travel", icon: "🧳", label: "tab.travel" },
      { id: "migration", icon: "✈️", label: "tab.migration" },
      { id: "news", icon: "📰", label: "tab.news" },
      { id: "crime", icon: "⚖", label: "tab.crime" },
    ],
  },
];

interface GameScreenProps {
  onNavigate: (screen: string) => void;
}

export function GameScreen({ onNavigate }: GameScreenProps) {
  const { t, i18n } = useTranslation();
  const {
    state,
    advanceTimeAction,
    resolveChoice,
    enrollEducation,
    leaveEducation,
    studyEducation,
    skipEducationDay,
    takeExamAction,
    changeEducationCourseAction,
    joinEducationClubAction,
    practiceEducationClubAction,
    nextPlayableEventAction,
    footballShotAction,
    footballTrainingAction,
    applyForVacancy,
    answerInterview,
    quitJob,
    refreshVacancies,
    workHarderAction,
    requestPromotionAction,
    requestRaiseAction,
    setWorkHoursAction,
    retireAction,
    takeTripAction,
    interactWithNpc,
    messageNpcAction,
    marryCharacter,
    startDatingCharacter,
    haveChildAction,
    separateCharacter,
    performActivityAction,
    setRoutinePresetAction,
    startBusinessAction,
    manageBusinessAction,
    applyForForeignJobAction,
    meetNewPersonAction,
    performCivicAction,
    changeAppearanceAction,
    continueAsHeirAction,
    lastError,
  } = useGameStore();
  const [activeTab, setActiveTab] = useState<GameTab>("life");
  const [timelineFilter, setTimelineFilter] = useState<
    "all" | "story" | "people" | "progress"
  >("story");
  const [tutorialHidden, setTutorialHidden] = useState(
    () =>
      typeof localStorage !== "undefined" &&
      localStorage.getItem("growalife_tutorial_hidden") === "1",
  );
  const [isFullscreen, setIsFullscreen] = useState(
    FullscreenService.isFullscreen(),
  );
  const [statusOpen, setStatusOpen] = useState(false);
  const [advanceDays, setAdvanceDays] = useState(365);
  const feedRef = useRef<HTMLElement>(null);

  useEffect(() => {
    feedRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [activeTab]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(FullscreenService.isFullscreen());
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F11") {
        e.preventDefault();
        FullscreenService.toggleFullscreen().then(setIsFullscreen);
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (!state) {
    return (
      <div className={styles.noState}>
        <p>{t("game.no_active_life")}</p>
        <button className="btn btn-primary" onClick={() => onNavigate("menu")}>
          {t("nav.menu")}
        </button>
      </div>
    );
  }

  const modeId = state.modeId as GameModeId;
  const isWW2 = modeId === "ww2";
  const isPrehistoric = state.eraId === "stone_age";
  const isPending = !!state.pendingEvent;
  const isLifeOver = state.status === "dead";
  const controlsDisabled = isPending || isLifeOver;
  const guidance = getLifeGuidance(state);
  const ageYears = state.simulation.exactAge.years;

  const fullName = state.character.surname
    ? `${state.character.name} ${state.character.surname}`
    : state.character.name;
  const currentCity = findCity(
    state.migration?.currentCityId ?? state.character.birthCityId,
  );
  const locationLabel = currentCity
    ? `${cityNameAt(currentCity, state.simulation.currentDate.year)}, ${t(`country.${state.migration?.currentCountryId ?? state.character.countryId}`)}`
    : t(
        `country.${state.migration?.currentCountryId ?? state.character.countryId}`,
      );
  const examEligibility = canTakeAnnualExam(state);
  const timelineEntries = [...state.timeline].filter((entry) => {
    if (timelineFilter === "all") return true;
    if (timelineFilter === "people")
      return ["family", "relationship"].includes(entry.category);
    if (timelineFilter === "progress")
      return ["education", "career", "activity", "achievement"].includes(
        entry.category,
      );
    return ["birth", "event", "travel", "migration", "law"].includes(
      entry.category,
    );
  });
  const timelineGroups = timelineEntries
    .reverse()
    .reduce<Array<{ year: number; entries: typeof state.timeline }>>(
      (groups, entry) => {
        const current = groups.at(-1);
        if (current?.year === entry.occurredAt.year)
          current.entries.push(entry);
        else groups.push({ year: entry.occurredAt.year, entries: [entry] });
        return groups;
      },
      [],
    );
  const categoryIcon = (category: string) =>
    (
      ({
        birth: "🌱",
        education: "🎓",
        family: "🌳",
        relationship: "💬",
        career: "💼",
        event: "✨",
        travel: "🧳",
        migration: "🧭",
        achievement: "🏆",
        activity: "⚡",
      }) as Record<string, string>
    )[category] ?? "•";
  const timelineText = (value: string) =>
    translateOrFallback(value, t, i18n.language);
  const formatYearLabel = (year: number) => formatYear(year, i18n.language);
  const contextualTabGroups = isPrehistoric
    ? TAB_GROUPS.map((group) => ({
        ...group,
        tabs: group.tabs.map((tab) => ({
          ...tab,
          label:
            (
              {
                education: "tab.prehistoric.education",
                career: "tab.prehistoric.career",
                business: "tab.prehistoric.business",
                migration: "tab.prehistoric.migration",
                news: "tab.prehistoric.news",
                crime: "tab.prehistoric.crime",
                social: "tab.prehistoric.social",
              } as Partial<Record<GameTab, string>>
            )[tab.id] ?? tab.label,
        })),
      }))
    : TAB_GROUPS;
  const tabGroups = contextualTabGroups.map((group) => ({
    ...group,
    tabs: group.tabs.filter((tab) => {
      if (group.title === "group.work" && ageYears < 16)
        return tab.id === "career";
      if (group.title === "group.relationships" && ageYears < 7)
        return tab.id !== "social";
      if (group.title === "group.world" && ageYears < 6)
        return tab.id === "world";
      if (group.title === "group.world" && ageYears < 16)
        return ["world", "news"].includes(tab.id);
      return true;
    }),
  }));
  const activeGroup =
    tabGroups.find((group) => group.tabs.some((tab) => tab.id === activeTab)) ??
    tabGroups[0];
  const currentSituation = state.career.jobTitle
    ? timelineText(state.career.jobTitle)
    : state.education.isEnrolled
      ? t("game.situation.student", { defaultValue: "Estudante" })
      : state.simulation.exactAge.years < 16
        ? t("game.situation.growing", { defaultValue: "Crescendo" })
        : t("game.situation.unemployed", { defaultValue: "Desempregado" });
  const personalityTraits = [
    ["openness", "Curioso", "Tradicional"],
    ["discipline", "Disciplinado", "Espontâneo"],
    ["empathy", "Empático", "Reservado"],
    ["ambition", "Ambicioso", "Desapegado"],
    ["impulsivity", "Impulsivo", "Cauteloso"],
    ["creativity", "Criativo", "Prático"],
    ["courage", "Corajoso", "Prudente"],
  ]
    .map(([key, high, low]) => {
      const value =
        state.character.personality[
          key as keyof typeof state.character.personality
        ];
      return {
        label: value >= 50 ? high : low,
        distance: Math.abs(value - 50),
      };
    })
    .sort((left, right) => right.distance - left.distance)
    .slice(0, 4);
  const timeOptions = isWW2
    ? [
        { days: 1, label: `1 ${t("time.day")}` },
        { days: 7, label: `1 ${t("time.week")}` },
        { days: 30, label: `1 ${t("time.month")}` },
      ]
    : [
        { days: 180, label: `6 ${t("time.months")}` },
        { days: 365, label: `1 ${t("time.year")}` },
      ];
  const selectedAdvanceDays = timeOptions.some(
    (option) => option.days === advanceDays,
  )
    ? advanceDays
    : timeOptions.at(-1)!.days;

  return (
    <div className={styles.container} data-era={isWW2 ? "ww2" : state.eraId}>
      <header className={styles.dashboardTopbar}>
        <button
          type="button"
          className={styles.brandGroup}
          onClick={() => onNavigate("menu")}
          title={t("nav.back_to_menu")}
        >
          <div className={styles.brandBadge}>
            <b>G</b>
            <i>◆</i>
          </div>
          <span className={styles.brandCopy}>
            <span className={styles.brandTitle}>GROW A LIFE</span>
            <small>
              {t("game.life_in_progress", {
                defaultValue: "Vida em andamento",
              })}
            </small>
          </span>
        </button>

        <div className={styles.topbarIdentity}>
          <div className={styles.topbarAvatar}>
            <CharacterPortrait
              appearance={state.character.appearance}
              gender={state.character.gender}
              eraId={state.eraId}
              ageYears={state.simulation.exactAge.years}
              className={styles.hudPortrait}
            />
            <CountryFlag
              countryId={state.character.countryId}
              className={styles.avatarFlag}
            />
          </div>
          <div className={styles.topbarInfo}>
            <div className={styles.topbarNameGroup}>
              <span className={styles.topbarName}>{fullName}</span>
              <span className={styles.topbarAgeBadge}>
                {state.simulation.exactAge.years}{" "}
                {state.simulation.exactAge.years === 1
                  ? t("age.year")
                  : t("age.years")}
              </span>
            </div>
            <div className={styles.topbarMeta}>
              <strong>{currentSituation}</strong>
              <span>📍 {locationLabel}</span>
            </div>
          </div>
        </div>

        <div className={styles.currentMoment}>
          <small>{t("game.current_moment")}</small>
          <strong>
            {formatDate(state.simulation.currentDate, i18n.language)}
          </strong>
          <span>
            {formatExactAge(state.simulation.exactAge, i18n.language)}
          </span>
        </div>

        <div className={styles.topbarUtilities}>
          <button
            className={styles.statusButton}
            type="button"
            aria-expanded={statusOpen}
            onClick={() => setStatusOpen((open) => !open)}
          >
            <span aria-hidden="true">♥</span>
            {t("game.status.summary", { defaultValue: "Meu estado" })}
          </button>
          <button
            className={styles.topbarBtn}
            onClick={() =>
              FullscreenService.toggleFullscreen().then(setIsFullscreen)
            }
            title={
              isFullscreen
                ? t("game.fullscreen.exit")
                : t("game.fullscreen.enter")
            }
          >
            {isFullscreen ? "🗗" : "⛶"}
          </button>
          <button
            className={styles.topbarBtn}
            onClick={() => onNavigate("settings")}
            title={t("menu.settings")}
          >
            ⚙️
          </button>
          <button
            className={styles.topbarBtn}
            onClick={() => onNavigate("menu")}
            title={t("nav.menu")}
          >
            🏠
          </button>
        </div>
        {statusOpen && (
          <aside className={styles.statusPopover} aria-label={t("game.stats")}>
            <header>
              <div>
                <small>
                  {t("game.status.summary", { defaultValue: "COMO VOCÊ ESTÁ" })}
                </small>
                <strong>{currentSituation}</strong>
              </div>
              <button
                type="button"
                onClick={() => setStatusOpen(false)}
                aria-label={t("common.close", { defaultValue: "Fechar" })}
              >
                ×
              </button>
            </header>
            <div className={styles.statusQualities}>
              <span>
                ❤️{" "}
                {state.character.attributes.health >= 70
                  ? t("game.feeling.healthy", { defaultValue: "Saudável" })
                  : t("game.feeling.needs_care", {
                      defaultValue: "Precisa de cuidado",
                    })}
              </span>
              <span>
                😊{" "}
                {state.character.attributes.happiness >= 70
                  ? t("game.feeling.happy", { defaultValue: "De bom humor" })
                  : t("game.feeling.low", { defaultValue: "Pensativo" })}
              </span>
              <span>
                ⚡{" "}
                {state.character.attributes.energy >= 55
                  ? t("game.feeling.energized", { defaultValue: "Com energia" })
                  : t("game.feeling.tired", { defaultValue: "Cansado" })}
              </span>
            </div>
            <dl>
              <div>
                <dt>{t("game.finances")}</dt>
                <dd>{formatMoney(state, state.finances.balance)}</dd>
              </div>
              <div>
                <dt>{t("game.relationships")}</dt>
                <dd>
                  {state.npcs.length}{" "}
                  {t("game.people", { defaultValue: "pessoas" })}
                </dd>
              </div>
            </dl>
            <details className={styles.personalityDetails}>
              <summary>
                {t("game.personality", { defaultValue: "Personalidade" })}
              </summary>
              <div>
                {personalityTraits.map((trait) => (
                  <span key={trait.label}>{trait.label}</span>
                ))}
              </div>
            </details>
            <button
              className={styles.statusDetails}
              type="button"
              onClick={() => {
                setActiveTab("activities");
                setStatusOpen(false);
              }}
            >
              {t("game.status.open_details", {
                defaultValue: "Ver bem-estar e atividades",
              })}{" "}
              →
            </button>
          </aside>
        )}
      </header>

      <div className={styles.mainLayout}>
        <aside className={styles.sidebar}>
          <nav
            className={styles.sidebarNav}
            aria-label={t("game.main_sections", {
              defaultValue: "Áreas da vida",
            })}
          >
            {tabGroups.map((group) => (
              <button
                key={group.title}
                type="button"
                aria-current={
                  activeGroup.title === group.title ? "page" : undefined
                }
                className={`${styles.pillarButton} ${activeGroup.title === group.title ? styles.pillarButtonActive : ""}`}
                onClick={() => setActiveTab(group.tabs[0].id)}
              >
                <span>{group.icon}</span>
                <strong>{t(group.title)}</strong>
              </button>
            ))}
          </nav>
        </aside>

        {/* ÁREA CENTRAL E CONTEÚDO */}
        <section className={styles.workspace}>
          {/* FOCAL CORE FEED */}
          <main ref={feedRef} className={styles.feed}>
            <header className={styles.sectionHeader}>
              <div>
                <span>{activeGroup.icon}</span>
                <div>
                  <small>
                    {t("game.current_area", { defaultValue: "ÁREA ATUAL" })}
                  </small>
                  <strong>{t(activeGroup.title)}</strong>
                </div>
              </div>
              <nav aria-label={t(activeGroup.title)}>
                {activeGroup.tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={activeTab === tab.id ? "page" : undefined}
                    className={
                      activeTab === tab.id ? styles.sectionTabActive : ""
                    }
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <span aria-hidden="true">{tab.icon}</span>
                    {t(tab.label)}
                  </button>
                ))}
              </nav>
            </header>
            {isLifeOver && (
              <section className={styles.lifeEnded}>
                <span>🕯️</span>
                <div>
                  <small>{t("game.life_end.eyebrow")}</small>
                  <h2>
                    {t("game.life_end.title", {
                      name: fullName,
                      age:
                        state.lifeEnd?.age ?? state.simulation.exactAge.years,
                    })}
                  </h2>
                  <p>
                    {state.lifeEnd?.description ??
                      t("game.life_end.description")}
                  </p>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => onNavigate("menu")}
                >
                  {t("nav.back_to_menu")}
                </button>
                {state.family.heirId &&
                  state.npcs.some(
                    (npc) =>
                      npc.id === state.family.heirId && npc.status === "alive",
                  ) && (
                    <button
                      className="btn btn-secondary"
                      onClick={continueAsHeirAction}
                    >
                      {t("game.legacy.continue")}
                    </button>
                  )}
              </section>
            )}

            {/* Evento Pendente como Modal */}
            {state.pendingEvent && (
              <EventModal
                event={state.pendingEvent}
                onChoice={resolveChoice}
                translations={t}
              />
            )}
            {!tutorialHidden &&
              activeTab === "timeline" &&
              !state.pendingEvent && (
                <aside className={styles.tutorialCard}>
                  <span>🌱</span>
                  <div>
                    <strong>{t("game.tutorial.title")}</strong>
                    <p>{t("game.tutorial.body")}</p>
                  </div>
                  <button
                    onClick={() => {
                      localStorage.setItem("growalife_tutorial_hidden", "1");
                      setTutorialHidden(true);
                    }}
                  >
                    {t("game.tutorial.dismiss")}
                  </button>
                </aside>
              )}
            <div className={styles.tabContent}>
              {activeTab === "life" && (
                <section className={styles.lifeHome}>
                  <header className={styles.lifeHomeIntro}>
                    <div className={styles.lifeHomePortrait}>
                      <CharacterPortrait
                        appearance={state.character.appearance}
                        gender={state.character.gender}
                        eraId={state.eraId}
                        ageYears={ageYears}
                      />
                    </div>
                    <div>
                      <small>
                        {ageYears < 4
                          ? "SEUS PRIMEIROS DIAS"
                          : ageYears < 13
                            ? "SUA INFÂNCIA"
                            : ageYears < 18
                              ? "SUA ADOLESCÊNCIA"
                              : "SUA VIDA AGORA"}
                      </small>
                      <h2>{fullName}</h2>
                      <p>
                        <strong>{currentSituation}</strong>
                        <span>{locationLabel}</span>
                      </p>
                    </div>
                    <blockquote>
                      {ageYears < 4
                        ? "O mundo começa nas pessoas que cuidam de você."
                        : ageYears < 13
                          ? "Curiosidades de hoje podem virar caminhos amanhã."
                          : ageYears < 18
                            ? "Experimente, aprenda e descubra o que combina com você."
                            : "Escolhas pequenas continuam escrevendo uma vida inteira."}
                    </blockquote>
                  </header>

                  <div className={styles.lifeHomePrompt}>
                    <small>AGORA</small>
                    <h3>O que você quer fazer?</h3>
                  </div>
                  <div className={styles.lifeActions}>
                    <button
                      type="button"
                      className={styles.lifeActionPrimary}
                      onClick={() => setActiveTab("activities")}
                    >
                      <span>✦</span>
                      <div>
                        <strong>Atividades</strong>
                        <small>Faça algo, cuide de si ou descubra um interesse.</small>
                      </div>
                      <b>→</b>
                    </button>
                    <button type="button" onClick={() => setActiveTab("education")}>
                      <span>▤</span>
                      <div>
                        <strong>{ageYears < 4 ? "Aprendizado" : "Estudos"}</strong>
                        <small>
                          {ageYears < 4
                            ? "Descubra como você aprende nesta fase."
                            : state.education.isEnrolled
                              ? `${currentSituation === "Estudante" ? "Continue" : "Acompanhe"} sua formação e vida escolar.`
                              : "Veja o que você pode aprender agora."}
                        </small>
                      </div>
                      <b>→</b>
                    </button>
                    <button type="button" onClick={() => setActiveTab("appearance")}>
                      <span>◇</span>
                      <div>
                        <strong>Aparência</strong>
                        <small>Veja seu personagem, cabelo, roupa e estilo.</small>
                      </div>
                      <b>→</b>
                    </button>
                    <button type="button" onClick={() => setActiveTab("timeline")}>
                      <span>⌁</span>
                      <div>
                        <strong>Minha história</strong>
                        <small>Relembre acontecimentos, pessoas e consequências.</small>
                      </div>
                      <b>→</b>
                    </button>
                  </div>
                  <footer className={styles.lifeHomeLatest}>
                    <span>ÚLTIMA LEMBRANÇA</span>
                    <strong>
                      {timelineText(state.timeline.at(-1)?.titleKey ?? "Sua vida está começando")}
                    </strong>
                    <small>
                      {timelineText(state.timeline.at(-1)?.descriptionKey ?? "O próximo capítulo ainda será escrito.")}
                    </small>
                  </footer>
                </section>
              )}
              {activeTab === "timeline" && (
                <div className={styles.timeline}>
                  <div className={styles.timelineHeader}>
                    <div>
                      <span>{t("game.timeline.eyebrow")}</span>
                      <h3>{t("game.timeline.title")}</h3>
                    </div>
                    <span className={styles.timelineCount}>
                      {t("game.timeline.count", {
                        shown: timelineEntries.length,
                        total: state.timeline.length,
                      })}
                    </span>
                  </div>
                  <section className={styles.lifeObjective}>
                    <span className={styles.chapterMark}>❧</span>
                    <div>
                      <small>CAPÍTULO ATUAL · {guidance.chapter}</small>
                      <h4>{guidance.headline}</h4>
                      <p>{guidance.description}</p>
                    </div>
                    <ol aria-label="O que compõe esta fase da vida">
                      {guidance.goals.map((goal) => (
                        <li key={goal.id}>
                          <b>{goal.icon}</b>
                          <span>{goal.title}</span>
                        </li>
                      ))}
                    </ol>
                  </section>
                  <nav
                    className={styles.timelineFilters}
                    aria-label={t("game.timeline.filters")}
                  >
                    <button
                      className={
                        timelineFilter === "all"
                          ? styles.timelineFilterActive
                          : ""
                      }
                      onClick={() => setTimelineFilter("all")}
                    >
                      Toda a vida
                    </button>
                    <button
                      className={
                        timelineFilter === "story"
                          ? styles.timelineFilterActive
                          : ""
                      }
                      onClick={() => setTimelineFilter("story")}
                    >
                      Memórias
                    </button>
                    <button
                      className={
                        timelineFilter === "people"
                          ? styles.timelineFilterActive
                          : ""
                      }
                      onClick={() => setTimelineFilter("people")}
                    >
                      Pessoas
                    </button>
                    <button
                      className={
                        timelineFilter === "progress"
                          ? styles.timelineFilterActive
                          : ""
                      }
                      onClick={() => setTimelineFilter("progress")}
                    >
                      Conquistas
                    </button>
                  </nav>
                  {timelineEntries.length === 0 ? (
                    <p className={styles.empty}>{t("game.timeline.empty")}</p>
                  ) : (
                    timelineGroups.map((group) => (
                      <section className={styles.yearChapter} key={group.year}>
                        <header>
                          <span>CAPÍTULO</span>
                          <strong>{formatYearLabel(group.year)}</strong>
                          <small>
                            {group.entries.length === 1
                              ? "1 lembrança guardada"
                              : `${group.entries.length} lembranças guardadas`}
                          </small>
                        </header>
                        <div>
                          {group.entries.map((entry) => (
                            <div key={entry.id} className={styles.entry}>
                              <div className={styles.entryIcon}>
                                {categoryIcon(entry.category)}
                              </div>
                              <div className={styles.entryDate}>
                                {entry.occurredAt.day}/{entry.occurredAt.month}
                              </div>
                              <div className={styles.entryText}>
                                <span className={styles.entryTitle}>
                                  {timelineText(entry.titleKey)}
                                </span>
                                <span className={styles.entryDesc}>
                                  {timelineText(entry.descriptionKey)}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    ))
                  )}
                </div>
              )}

              {activeTab === "education" && (
                <EducationPanel
                  state={state}
                  locale={i18n.language}
                  translate={t}
                  onEnroll={enrollEducation}
                  onLeave={leaveEducation}
                  onStudy={studyEducation}
                  onSkip={skipEducationDay}
                  onExam={takeExamAction}
                  onChangeCourse={changeEducationCourseAction}
                  onJoinClub={joinEducationClubAction}
                  onPracticeClub={practiceEducationClubAction}
                  disabled={controlsDisabled}
                />
              )}

              {activeTab === "career" &&
                (isPrehistoric ? (
                  <div className={styles.contextPanel}>
                    <span>🪶</span>
                    <h3>Seu papel no clã</h3>
                    <p>
                      Não existem vagas, currículos ou salários. A partir da
                      adolescência, habilidades praticadas com o clã podem levar
                      a papéis como coleta, caça, cuidado, preparo de alimentos,
                      criação de ferramentas ou preservação de histórias.
                    </p>
                    <div className={styles.contextCards}>
                      <article>
                        <b>Agora</b>
                        <small>
                          {state.simulation.exactAge.years < 9
                            ? "Brincar, observar e criar confiança"
                            : state.simulation.exactAge.years < 15
                              ? "Aprender tarefas supervisionadas"
                              : "Assumir responsabilidades conforme suas habilidades"}
                        </small>
                      </article>
                      <article>
                        <b>Como desbloquear</b>
                        <small>
                          Pratique atividades coerentes com sua idade. Seus
                          talentos e decisões definirão o papel — não uma lista
                          moderna de empregos.
                        </small>
                      </article>
                    </div>
                  </div>
                ) : (
                  <CareerPanel
                    state={state}
                    translate={t}
                    onApply={applyForVacancy}
                    onAnswerInterview={answerInterview}
                    onQuit={quitJob}
                    onRefresh={refreshVacancies}
                    onWorkHarder={workHarderAction}
                    onRequestRaise={requestRaiseAction}
                    onRequestPromotion={requestPromotionAction}
                    onSetHours={setWorkHoursAction}
                    onRetire={retireAction}
                    onFootballShot={footballShotAction}
                    onFootballTraining={footballTrainingAction}
                    disabled={controlsDisabled}
                  />
                ))}

              {activeTab === "business" &&
                (isPrehistoric ? (
                  <div className={styles.contextPanel}>
                    <span>🧺</span>
                    <h3>Trocas & recursos</h3>
                    <p>
                      Nesta época não existem empresas, ações ou dinheiro
                      nacional. O patrimônio representa comida conservada,
                      peles, ferramentas, favores e outros recursos úteis para o
                      grupo.
                    </p>
                    <div className={styles.contextCards}>
                      <article>
                        <b>Recursos disponíveis</b>
                        <small>
                          {formatMoney(state, state.finances.balance)}
                        </small>
                      </article>
                      <article>
                        <b>Economia</b>
                        <small>
                          Reciprocidade, partilha e trocas diretas entre
                          famílias e grupos próximos.
                        </small>
                      </article>
                    </div>
                  </div>
                ) : (
                  <BusinessPanel
                    state={state}
                    locale={i18n.language}
                    onStart={startBusinessAction}
                    onManage={manageBusinessAction}
                    disabled={controlsDisabled}
                  />
                ))}

              {activeTab === "relationships" && (
                <RelationshipsPanel
                  state={state}
                  onAction={interactWithNpc}
                  onMessage={messageNpcAction}
                  onStartDating={startDatingCharacter}
                  disabled={controlsDisabled}
                />
              )}

              {activeTab === "appearance" && (
                <AppearancePanel
                  state={state}
                  disabled={controlsDisabled}
                  onChange={changeAppearanceAction}
                />
              )}

              {activeTab === "family" && (
                <FamilyPanel
                  state={state}
                  onMarry={marryCharacter}
                  onHaveChild={haveChildAction}
                  onSeparate={separateCharacter}
                  disabled={controlsDisabled}
                />
              )}

              {activeTab === "world" && (
                <section className={styles.worldOverview}>
                  <header>
                    <small>
                      {t("game.world.eyebrow", {
                        defaultValue: "SEU LUGAR NO MUNDO",
                      })}
                    </small>
                    <h3>{locationLabel}</h3>
                    <p>
                      {ageYears < 4
                        ? "Seu mundo começa nas vozes de casa, na janela e nas ruas ao redor. Aos poucos, ele ficará maior."
                        : ageYears < 12
                          ? "A escola, o bairro e a cidade começam a fazer parte da sua própria história."
                          : ageYears < 16
                            ? "Você já entende melhor a cidade e começa a imaginar os lugares que ainda quer conhecer."
                            : t("game.world.description", {
                                defaultValue:
                                  "A vida ao seu redor muda com o tempo. Viaje, acompanhe acontecimentos ou construa um caminho para outro país.",
                              })}
                    </p>
                  </header>
                  <div className={styles.worldStory}>
                    <article>
                      <span>{ageYears < 6 ? "⌂" : "◫"}</span>
                      <div>
                        <small>{ageYears < 6 ? "AO SEU REDOR" : t("tab.news")}</small>
                        <strong>
                          {ageYears < 6
                            ? `A vida cotidiana de ${currentCity ? cityNameAt(currentCity, state.simulation.currentDate.year) : locationLabel} chega até você pela família.`
                            : state.news.recentHeadlines.at(-1) ??
                              t("game.world.quiet", {
                                defaultValue: "O mundo segue seu curso",
                              })}
                        </strong>
                      </div>
                      {ageYears >= 6 && (
                        <button type="button" onClick={() => setActiveTab("news")}>
                          {t("game.open", { defaultValue: "Abrir" })}
                        </button>
                      )}
                    </article>
                    {ageYears < 16 ? (
                      <article>
                        <span>⌖</span>
                        <div>
                          <small>{ageYears < 12 ? "DESCOBERTAS" : "HORIZONTES"}</small>
                          <strong>
                            {ageYears < 12
                              ? "Passeios com responsáveis e acontecimentos locais ampliam o seu mundo."
                              : "Viagens ainda dependem de responsáveis, mas seus interesses já podem apontar destinos."}
                          </strong>
                        </div>
                      </article>
                    ) : (
                      <>
                        <article className={styles.worldAction}>
                          <span>⌖</span>
                          <div>
                            <small>{t("tab.travel")}</small>
                            <strong>Quero viajar</strong>
                          </div>
                          <button type="button" onClick={() => setActiveTab("travel")}>
                            Ver destinos
                          </button>
                        </article>
                        <article className={styles.worldAction}>
                          <span>◇</span>
                          <div>
                            <small>{t("tab.migration")}</small>
                            <strong>Quero morar em outro país</strong>
                          </div>
                          <button type="button" onClick={() => setActiveTab("migration")}>
                            Ver caminhos
                          </button>
                        </article>
                      </>
                    )}
                  </div>
                </section>
              )}

              {activeTab === "travel" && (
                <TravelPanel
                  state={state}
                  onTakeTrip={takeTripAction}
                  disabled={controlsDisabled}
                />
              )}

              {activeTab === "migration" && (
                <MigrationPanel
                  state={state}
                  translate={t}
                  onUpdateState={(newState) =>
                    useGameStore.setState({ state: newState })
                  }
                  disabled={controlsDisabled}
                />
              )}

              {activeTab === "activities" && (
                <ActivitiesPanel
                  state={state}
                  translate={t}
                  onActivity={performActivityAction}
                  onRoutinePreset={setRoutinePresetAction}
                  disabled={controlsDisabled}
                />
              )}

              {activeTab === "crime" && (
                <LawPanel
                  state={state}
                  disabled={controlsDisabled}
                  onAction={performCivicAction}
                />
              )}

              {activeTab === "social" && <SocialStatusPanel state={state} />}

              {activeTab === "news" && <NewsPanel state={state} t={t} />}
            </div>

            {lastError && (
              <div className={styles.error}>{timelineText(lastError)}</div>
            )}
          </main>

          <footer className={styles.timeControlBar}>
            <div className={styles.timeMeta}>
              <small>
                {t("game.advance.life", {
                  defaultValue: "AVANCE SUA HISTÓRIA",
                })}
              </small>
              <span className={styles.timeDateText}>
                {formatDate(state.simulation.currentDate, i18n.language)}
              </span>
            </div>

            <div className={styles.timeButtonsGroup}>
              {(state.career.jobId === "football_player" ||
                examEligibility.allowed) && (
                <button
                  disabled={controlsDisabled}
                  id="btn-next-event"
                  className={styles.nextEventButton}
                  onClick={() => {
                    setActiveTab(
                      state.career.jobId === "football_player"
                        ? "career"
                        : "education",
                    );
                    nextPlayableEventAction();
                  }}
                >
                  ▶{" "}
                  {state.career.jobId === "football_player"
                    ? t("game.next_match")
                    : t("game.annual_exam")}
                </button>
              )}
              <label className={styles.advanceSelector}>
                <span>
                  {t("game.advance.by", { defaultValue: "Avançar por" })}
                </span>
                <select
                  value={selectedAdvanceDays}
                  onChange={(event) =>
                    setAdvanceDays(Number(event.target.value))
                  }
                >
                  {timeOptions.map((option) => (
                    <option key={option.days} value={option.days}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <button
                disabled={controlsDisabled}
                id="btn-advance-time"
                className={styles.advanceButton}
                onClick={() => advanceTimeAction(selectedAdvanceDays)}
              >
                <span>{controlsDisabled ? "⏸" : "▶"}</span>
                <strong>
                  {t("game.advance", { defaultValue: "AVANÇAR" })}
                </strong>
              </button>
            </div>
          </footer>
        </section>
      </div>
      <PhonePanel
        state={state}
        disabled={controlsDisabled}
        onForeignJob={applyForForeignJobAction}
        onMeetPerson={meetNewPersonAction}
      />
    </div>
  );
}
