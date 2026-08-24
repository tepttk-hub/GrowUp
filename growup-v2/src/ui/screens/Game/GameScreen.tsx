import { useState, useEffect } from "react";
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
import {
  getLifePressure,
  getWellbeingAverage,
} from "../../../application/services/WellbeingService";
import { canTakeAnnualExam } from "../../../application/services/EducationService";
import {
  formatMoney,
  getCurrencyProfile,
} from "../../../application/services/EconomyPresentationService";
import { getLifeGuidance } from "../../../application/services/LifeGuidanceService";
import { cityNameAt, findCity } from "../../../domain/world/CityCatalog";
import { translateOrFallback } from "../../../localization/TranslationFallback";

const STAT_CONFIG = [
  { key: "health", icon: "❤️", color: "health" as const },
  { key: "happiness", icon: "😊", color: "happiness" as const },
  { key: "intelligence", icon: "🧠", color: "intelligence" as const },
  { key: "looks", icon: "✨", color: "looks" as const },
  { key: "fame", icon: "⭐", color: "fame" as const },
];

type GameTab =
  | "timeline"
  | "education"
  | "career"
  | "business"
  | "relationships"
  | "family"
  | "travel"
  | "migration"
  | "crime"
  | "social"
  | "activities"
  | "news"
  | "appearance";

interface TabGroup {
  title: string;
  tabs: { id: GameTab; icon: string; label: string }[];
}

const TAB_GROUPS: TabGroup[] = [
  {
    title: "group.life",
    tabs: [
      { id: "timeline", icon: "📜", label: "tab.timeline" },
      { id: "appearance", icon: "✂️", label: "tab.appearance" },
      { id: "education", icon: "🎓", label: "tab.education" },
      { id: "activities", icon: "⚡", label: "tab.activities" },
    ],
  },
  {
    title: "group.relationships",
    tabs: [
      { id: "family", icon: "🌳", label: "tab.family" },
      { id: "relationships", icon: "👥", label: "tab.relationships" },
      { id: "social", icon: "💬", label: "tab.social" },
    ],
  },
  {
    title: "group.work",
    tabs: [
      { id: "career", icon: "💼", label: "tab.career" },
      { id: "business", icon: "🏢", label: "tab.business" },
    ],
  },
  {
    title: "group.world",
    tabs: [
      { id: "travel", icon: "🧳", label: "tab.travel" },
      { id: "migration", icon: "✈️", label: "tab.migration" },
      { id: "news", icon: "📰", label: "tab.news" },
      { id: "crime", icon: "⚖", label: "tab.crime" },
    ],
  },
];

const ERA_HUD_THEMES = {
  stone_age: {
    seal: "I",
    chapter: "CRÔNICAS DO CLÃ",
    material: "PEDRA · TERRA · FOGO",
    motto: "Cada marca preserva uma história.",
  },
  ancient_age: {
    seal: "II",
    chapter: "ANAIS DA CIVILIZAÇÃO",
    material: "MARFIM · BRONZE · PAPIRO",
    motto: "Seu nome pode atravessar impérios.",
  },
  middle_ages: {
    seal: "III",
    chapter: "CRÔNICAS DO REINO",
    material: "FERRO · TINTA · PERGAMINHO",
    motto: "Toda escolha ecoa além das muralhas.",
  },
  exploration_age: {
    seal: "IV",
    chapter: "DIÁRIO DE BORDO",
    material: "MADEIRA · TINTA · CARTA NÁUTICA",
    motto: "O horizonte pertence a quem ousa navegar.",
  },
  modern_age: {
    seal: "V",
    chapter: "ERA DAS MÁQUINAS",
    material: "CARVÃO · COBRE · LATÃO",
    motto: "O mundo acelera — escolha onde ficar.",
  },
  contemporary_age: {
    seal: "VI",
    chapter: "VIDA EM MOVIMENTO",
    material: "VIDRO · LUZ · CONEXÃO",
    motto: "Mil caminhos cabem numa única vida.",
  },
  ww2: {
    seal: "39",
    chapter: "ARQUIVO DE GUERRA",
    material: "PAPEL · AÇO · RÁDIO",
    motto: "Sobreviver também é preservar a humanidade.",
  },
} as const;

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
  const [activeTab, setActiveTab] = useState<GameTab>("timeline");
  const [timelineFilter, setTimelineFilter] = useState<
    "all" | "story" | "people" | "progress"
  >("all");
  const [tutorialHidden, setTutorialHidden] = useState(
    () =>
      typeof localStorage !== "undefined" &&
      localStorage.getItem("growalife_tutorial_hidden") === "1",
  );
  const [isFullscreen, setIsFullscreen] = useState(
    FullscreenService.isFullscreen(),
  );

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
  const hudEra = (isWW2 ? "ww2" : state.eraId) as keyof typeof ERA_HUD_THEMES;
  const hudTheme = ERA_HUD_THEMES[hudEra] ?? ERA_HUD_THEMES.contemporary_age;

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
  const recentRelationship =
    state.npcs.find(
      (npc) =>
        npc.id ===
        (state.relationships.romanticPartnerId ??
          state.relationships.datingPartnerId),
    ) ??
    state.npcs.find((npc) =>
      ["friend", "classmate", "coworker"].includes(npc.relation),
    );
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
  const tabGroups = isPrehistoric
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

  return (
    <div className={styles.container} data-era={isWW2 ? "ww2" : state.eraId}>
      {/* HEADER PRINCIPAL REORGANIZADO */}
      <header className={styles.dashboardTopbar}>
        <div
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
            <small>{hudTheme.chapter}</small>
          </span>
        </div>

        <div className={styles.eraIdentity} aria-label={hudTheme.chapter}>
          <span>{hudTheme.seal}</span>
          <div>
            <small>INTERFACE DA ÉPOCA</small>
            <strong>{hudTheme.material}</strong>
          </div>
        </div>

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
              <span>
                📅 {t("game.year")}{" "}
                {formatYearLabel(state.simulation.currentDate.year)}
              </span>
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
      </header>

      <div className={styles.mainLayout}>
        {/* NAVEGAÇÃO LATERAL CATEGORIZADA */}
        <aside className={styles.sidebar}>
          <nav className={styles.sidebarNav}>
            {tabGroups.map((group) => (
              <div key={group.title} className={styles.navGroup}>
                <div className={styles.navGroupTitle}>{t(group.title)}</div>
                {group.tabs.map((tab) => (
                  <button
                    key={tab.id}
                    className={`${styles.navBtn} ${activeTab === tab.id ? styles.navBtnActive : ""}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <span className={styles.navIcon}>{tab.icon}</span>
                    <span className={styles.navLabel}>{t(tab.label)}</span>
                  </button>
                ))}
              </div>
            ))}
          </nav>
          <div className={styles.eraRelic}>
            <i aria-hidden="true" />
            <small>{hudTheme.chapter}</small>
            <p>{hudTheme.motto}</p>
          </div>
        </aside>

        {/* ÁREA CENTRAL E CONTEÚDO */}
        <section className={styles.workspace}>
          {/* FOCAL CORE FEED */}
          <main className={styles.feed}>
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
                    <span>🧭</span>
                    <div>
                      <small>{guidance.chapter}</small>
                      <h4>{guidance.headline}</h4>
                      <p>{guidance.description}</p>
                    </div>
                    <ol>
                      {guidance.goals.map((goal) => (
                        <li key={goal.id}>
                          <b>{goal.icon}</b>
                          <span>
                            {goal.title}
                            <i>{goal.progress}%</i>
                          </span>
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
                      {t("game.timeline.filter.all")}
                    </button>
                    <button
                      className={
                        timelineFilter === "story"
                          ? styles.timelineFilterActive
                          : ""
                      }
                      onClick={() => setTimelineFilter("story")}
                    >
                      📖 {t("game.timeline.filter.story")}
                    </button>
                    <button
                      className={
                        timelineFilter === "people"
                          ? styles.timelineFilterActive
                          : ""
                      }
                      onClick={() => setTimelineFilter("people")}
                    >
                      💬 {t("game.timeline.filter.people")}
                    </button>
                    <button
                      className={
                        timelineFilter === "progress"
                          ? styles.timelineFilterActive
                          : ""
                      }
                      onClick={() => setTimelineFilter("progress")}
                    >
                      🏆 {t("game.timeline.filter.progress")}
                    </button>
                  </nav>
                  {timelineEntries.length === 0 ? (
                    <p className={styles.empty}>{t("game.timeline.empty")}</p>
                  ) : (
                    timelineGroups.map((group) => (
                      <section className={styles.yearChapter} key={group.year}>
                        <header>
                          <span>{t("game.year").toUpperCase()}</span>
                          <strong>{formatYearLabel(group.year)}</strong>
                          <small>
                            {t("game.timeline.milestones", {
                              count: group.entries.length,
                            })}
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

          {/* CONTROLE DE TEMPO NO RODAPÉ */}
          <footer className={styles.timeControlBar}>
            <div className={styles.timeMeta}>
              <span className={styles.timeDateText}>
                {formatDate(state.simulation.currentDate, i18n.language)}
              </span>
              <span className={styles.timeExactAgeText}>
                {formatExactAge(state.simulation.exactAge, i18n.language)}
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
              {isWW2 ? (
                <>
                  <button
                    disabled={controlsDisabled}
                    id="btn-advance-day"
                    className="btn btn-secondary"
                    onClick={() => advanceTimeAction(1)}
                  >
                    +1 {t("time.day")}
                  </button>
                  <button
                    disabled={controlsDisabled}
                    id="btn-advance-week"
                    className="btn btn-secondary"
                    onClick={() => advanceTimeAction(7)}
                  >
                    +1 {t("time.week")}
                  </button>
                  <button
                    disabled={controlsDisabled}
                    id="btn-advance-month"
                    className="btn btn-primary"
                    onClick={() => advanceTimeAction(30)}
                  >
                    +1 {t("time.month")}
                  </button>
                </>
              ) : (
                <>
                  <button
                    disabled={controlsDisabled}
                    id="btn-advance-6months"
                    className="btn btn-secondary"
                    onClick={() => advanceTimeAction(180)}
                  >
                    +6 {t("time.months")}
                  </button>
                  <button
                    disabled={controlsDisabled}
                    id="btn-advance-year"
                    className="btn btn-primary"
                    onClick={() => advanceTimeAction(365)}
                  >
                    +1 {t("time.year")}
                  </button>
                </>
              )}
            </div>
          </footer>
        </section>
        <aside className={styles.rightRail}>
          <section>
            <header>
              <span>{t("game.stats")}</span>
              <b>
                {state.status === "active"
                  ? `● ${t("game.status.alive")}`
                  : t(`game.status.${state.status}`)}
              </b>
            </header>
            {STAT_CONFIG.map((stat) => (
              <div className={styles.railStat} key={stat.key}>
                <span>
                  {stat.icon} {t(`stat.${stat.key}`)}
                </span>
                <strong>
                  {Math.round(
                    state.character.attributes[
                      stat.key as keyof typeof state.character.attributes
                    ],
                  )}
                </strong>
                <i className={styles.railStatTrack}>
                  <u
                    style={{
                      width: `${Math.round(state.character.attributes[stat.key as keyof typeof state.character.attributes])}%`,
                    }}
                  />
                </i>
              </div>
            ))}
            <button
              className={`${styles.railBalance} ${styles[getLifePressure(state)]}`}
              onClick={() => setActiveTab("activities")}
              title={t("game.balance.description")}
            >
              <span>
                <b>🧭 {t("game.balance.title")}</b>
                <small>{t("game.balance.axes")}</small>
              </span>
              <strong>
                {getWellbeingAverage(state.wellbeing).toFixed(0)}%
              </strong>
            </button>
          </section>
          <section>
            <header>
              <span>{t("game.finances")}</span>
            </header>
            <strong className={styles.railMoney}>
              {formatMoney(state, state.finances.balance)}
            </strong>
            <small>
              {getCurrencyProfile(state).label} · {t("game.current_residence")}
            </small>
            <div className={styles.railSplit}>
              <span>
                {t("game.income")}
                <b>{formatMoney(state, state.finances.annualIncome, true)}</b>
              </span>
              <span>
                {t("game.expenses")}
                <b>{formatMoney(state, state.finances.annualExpenses, true)}</b>
              </span>
            </div>
          </section>
          <section>
            <header>
              <span>{t("game.relationships")}</span>
            </header>
            {recentRelationship ? (
              <div className={styles.railPerson}>
                <i>
                  {recentRelationship.name[0]}
                  {recentRelationship.surname[0]}
                </i>
                <span>
                  <b>{recentRelationship.name}</b>
                  <small>
                    {recentRelationship.relation} · {t("game.affinity")}{" "}
                    {Math.round(recentRelationship.affinity)}
                  </small>
                </span>
              </div>
            ) : (
              <p>{t("game.relationships.empty")}</p>
            )}
            <button onClick={() => setActiveTab("relationships")}>
              {t("game.relationships.open")}
            </button>
          </section>
        </aside>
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
