import { useState, useEffect } from "react";
import { useGameStore } from "../../../state/gameStore";
import { formatDate } from "../../../domain/time/SimulationDate";
import { formatExactAge } from "../../../domain/time/ExactAge";
import type { GameModeId } from "../../../domain/modes/ModeDefinition";
import { EventModal } from "../../components/Modal/EventModal";
import { StatBar } from "../../components/HUD/StatBar";
import { CountryFlag } from "../../components/Flag/CountryFlag";
import { useTranslation } from "react-i18next";
import { FullscreenService } from "../../../application/services/FullscreenService";
import styles from "./GameScreen.module.css";
import {
  getEducationModel,
  getAgeStage,
} from "../../../domain/education/EducationDefinition";
import { educationActivityLabel } from "../../../domain/education/EducationActivityLabels";
import { BusinessPanel } from "./BusinessPanel";
import { CareerPanel } from "./CareerPanel";
import { RelationshipsPanel } from "./RelationshipsPanel";
import { FamilyPanel } from "./FamilyPanel";
import { MigrationPanel } from "./MigrationPanel";
import { TravelPanel } from "./TravelPanel";
import { ActivitiesPanel } from "./ActivitiesPanel";
import {
  getLifePressure,
  getWellbeingAverage,
} from "../../../application/services/WellbeingService";
import { canTakeAnnualExam } from "../../../application/services/EducationService";
import { LEARNING_PROFILE_INFO } from "../../../application/services/DevelopmentService";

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
  | "news";

interface TabGroup {
  title: string;
  tabs: { id: GameTab; icon: string; label: string }[];
}

const TAB_GROUPS: TabGroup[] = [
  {
    title: "VIDA",
    tabs: [
      { id: "timeline", icon: "📜", label: "História da Vida" },
      { id: "family", icon: "🌳", label: "Família" },
      { id: "relationships", icon: "👥", label: "Relações" },
      { id: "education", icon: "🎓", label: "Estudos" },
      { id: "career", icon: "💼", label: "Carreira" },
      { id: "business", icon: "🏢", label: "Negócios" },
    ],
  },
  {
    title: "MUNDO",
    tabs: [
      { id: "travel", icon: "🧳", label: "Viajar" },
      { id: "migration", icon: "✈️", label: "Imigração & Cidadania" },
      { id: "activities", icon: "⚡", label: "Atividades" },
      { id: "news", icon: "📰", label: "Notícias" },
    ],
  },
  {
    title: "GESTÃO",
    tabs: [
      { id: "crime", icon: "⚖", label: "Submundo & Leis" },
      { id: "social", icon: "💬", label: "Redes & Status" },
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
    takeExamAction,
    nextPlayableEventAction,
    footballShotAction,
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
    marryCharacter,
    haveChildAction,
    performActivityAction,
    setRoutinePresetAction,
    lastError,
  } = useGameStore();
  const [activeTab, setActiveTab] = useState<GameTab>("timeline");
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
  const isPending = !!state.pendingEvent;
  const isLifeOver = state.status === "dead";
  const controlsDisabled = isPending || isLifeOver;

  const fullName = state.character.surname
    ? `${state.character.name} ${state.character.surname}`
    : state.character.name;
  const educationModel = getEducationModel(state.eraId ?? "contemporary_age");
  const educationStage = getAgeStage(
    educationModel,
    state.simulation.exactAge.years,
  );
  const examEligibility = canTakeAnnualExam(state);
  const learningProfile = LEARNING_PROFILE_INFO[state.development.learningProfile];
  const activityLabel = (activity: string) => {
    const translated = t(`activity.${activity}.title`);
    return translated === `activity.${activity}.title`
      ? educationActivityLabel(activity, i18n.language)
      : translated;
  };

  return (
    <div className={styles.container}>
      {/* HEADER PRINCIPAL REORGANIZADO */}
      <header className={styles.dashboardTopbar}>
        <div
          className={styles.brandGroup}
          onClick={() => onNavigate("menu")}
          title="Voltar ao Menu Principal"
        >
          <div className={styles.brandBadge}>
            G<span>L</span>
          </div>
          <span className={styles.brandTitle}>GROW A LIFE</span>
        </div>

        <div className={styles.topbarIdentity}>
          <div className={styles.topbarAvatar}>
            <CountryFlag
              countryId={state.character.countryId}
              className={styles.avatarFlag}
            />
          </div>
          <div className={styles.topbarInfo}>
            <div className={styles.topbarNameGroup}>
              <span className={styles.topbarName}>{fullName}</span>
              <span className={styles.topbarAgeBadge}>
                {state.simulation.exactAge.years} anos
              </span>
            </div>
            <div className={styles.topbarMeta}>
              <span>📅 Ano {state.simulation.currentDate.year}</span>
              <span>📍 {t(`country.${state.character.countryId}`)}</span>
            </div>
          </div>
        </div>

        <div className={styles.topbarBadges}>
          {state.eraId && (
            <span className="badge badge-gold">{t(`era.${state.eraId}`)}</span>
          )}
          <span className="badge badge-blue">{t(`mode.${modeId}`)}</span>
        </div>

        <div className={styles.topbarUtilities}>
          <button
            className={styles.topbarBtn}
            onClick={() =>
              FullscreenService.toggleFullscreen().then(setIsFullscreen)
            }
            title={
              isFullscreen ? "Sair de Tela Cheia (F11)" : "Tela Cheia (F11)"
            }
          >
            {isFullscreen ? "🗗" : "⛶"}
          </button>
          <button
            className={styles.topbarBtn}
            onClick={() => onNavigate("settings")}
            title="Configurações (⚙)"
          >
            ⚙️
          </button>
          <button
            className={styles.topbarBtn}
            onClick={() => onNavigate("menu")}
            title="Menu Inicial"
          >
            🏠
          </button>
        </div>
      </header>

      <div className={styles.mainLayout}>
        {/* NAVEGAÇÃO LATERAL CATEGORIZADA */}
        <aside className={styles.sidebar}>
          <nav className={styles.sidebarNav}>
            {TAB_GROUPS.map((group) => (
              <div key={group.title} className={styles.navGroup}>
                <div className={styles.navGroupTitle}>{group.title}</div>
                {group.tabs.map((tab) => (
                  <button
                    key={tab.id}
                    className={`${styles.navBtn} ${activeTab === tab.id ? styles.navBtnActive : ""}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <span className={styles.navIcon}>{tab.icon}</span>
                    <span className={styles.navLabel}>{tab.label}</span>
                  </button>
                ))}
              </div>
            ))}
          </nav>

          <div className={styles.sidebarProgress}>
            <div className={styles.progressHeader}>
              <span>ENVELHECIMENTO</span>
              <strong>{state.simulation.exactAge.years} / 100 ANOS</strong>
            </div>
            <div className={styles.progressBar}>
              <div
                className={styles.progressFill}
                style={{
                  width: `${Math.min(100, state.simulation.exactAge.years)}%`,
                }}
              />
            </div>
          </div>
        </aside>

        {/* ÁREA CENTRAL E CONTEÚDO */}
        <section className={styles.workspace}>
          {/* BARRA DE ATRIBUTOS E FINANÇAS COMPACTA */}
          <div className={styles.statsSummaryBar}>
            <div className={styles.statsGrid}>
              {STAT_CONFIG.map((stat) => (
                <div
                  key={stat.key}
                  className={styles.statCell}
                  title={t(`stat.${stat.key}`)}
                >
                  <StatBar
                    label={t(`stat.${stat.key}`)}
                    value={
                      state.character.attributes[
                        stat.key as keyof typeof state.character.attributes
                      ]
                    }
                    color={stat.color}
                    icon={stat.icon}
                  />
                </div>
              ))}
            </div>
            <div className={styles.financePill}>
              <span>💵 Saldo:</span>
              <strong>${state.finances.balance.toLocaleString()}</strong>
            </div>
            <button
              className={`${styles.lifePulsePill} ${styles[getLifePressure(state)]}`}
              onClick={() => setActiveTab("activities")}
              title="Abrir centro de equilíbrio da vida"
            >
              <span>🧭 Equilíbrio</span>
              <strong>
                {getWellbeingAverage(state.wellbeing).toFixed(0)}%
              </strong>
            </button>
          </div>

          {/* FOCAL CORE FEED */}
          <main className={styles.feed}>
            {isLifeOver && (
              <section className={styles.lifeEnded}>
                <span>🕯️</span>
                <div>
                  <small>FIM DA VIDA</small>
                  <h2>
                    {fullName} faleceu aos{" "}
                    {state.lifeEnd?.age ?? state.simulation.exactAge.years} anos
                  </h2>
                  <p>
                    {state.lifeEnd?.description ?? "Esta vida chegou ao fim."}
                  </p>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => onNavigate("menu")}
                >
                  Voltar ao menu
                </button>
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

            <div className={styles.tabContent}>
              {activeTab === "timeline" && (
                <div className={styles.timeline}>
                  <div className={styles.timelineHeader}>
                    <h3>📜 Histórico & Linha do Tempo</h3>
                    <span className={styles.timelineCount}>
                      {state.timeline.length} eventos registrados
                    </span>
                  </div>
                  {state.timeline.length === 0 ? (
                    <p className={styles.empty}>{t("game.timeline.empty")}</p>
                  ) : (
                    [...state.timeline].reverse().map((entry) => (
                      <div key={entry.id} className={styles.entry}>
                        <div className={styles.entryDate}>
                          {entry.occurredAt.day}/{entry.occurredAt.month}/
                          {entry.occurredAt.year}
                        </div>
                        <div className={styles.entryText}>
                          <span className={styles.entryTitle}>
                            {t(entry.titleKey)}
                          </span>
                          <span className={styles.entryDesc}>
                            {t(entry.descriptionKey)}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === "education" && (
                <div className={styles.schoolPanel}>
                  <div className={styles.schoolHeader}>
                    <div className={styles.schoolIcon}>🎓</div>
                    <div>
                      <span className={styles.schoolEyebrow}>
                        {t("edu.panel.title")}
                      </span>
                      <h3>{t(educationStage.label)}</h3>
                      <p>
                        {state.education.isEnrolled
                          ? t("edu.status.enrolled")
                          : t("edu.status.not_enrolled")}
                      </p>
                    </div>
                    <span
                      className={`badge ${state.education.isEnrolled ? "badge-blue" : "badge-gold"}`}
                    >
                      {t(`edu.level.${state.education.level}`)}
                    </span>
                  </div>

                  {state.simulation.exactAge.years >= 4 ? (
                    <div className={styles.schoolMetrics}>
                      <div className={styles.schoolMetric}>
                        <span>{t("edu.progress")}</span>
                        <strong>{state.education.progress}%</strong>
                        <div className={styles.schoolProgress}>
                          <i
                            style={{ width: `${state.education.progress}%` }}
                          />
                        </div>
                      </div>
                      <div className={styles.schoolMetric}>
                        <span>{t("edu.performance")}</span>
                        <strong>{state.education.performance}%</strong>
                        <div className={styles.schoolProgress}>
                          <i
                            style={{ width: `${state.education.performance}%` }}
                          />
                        </div>
                      </div>
                      <div className={styles.schoolStat}>
                        <span>⚡ {t("stat.energy")}</span>
                        <strong>{state.character.attributes.energy}</strong>
                      </div>
                      <div className={styles.schoolStat}>
                        <span>🧠 {t("stat.intelligence")}</span>
                        <strong>
                          {state.character.attributes.intelligence}
                        </strong>
                      </div>
                    </div>
                  ) : (
                    <div className={styles.schoolLocked}>
                      <span>🧸</span>
                      <div>
                        <strong>{t("edu.early_years.title")}</strong>
                        <p>{t("edu.early_years.description")}</p>
                      </div>
                    </div>
                  )}

                  <div className={styles.schoolBody}>
                    <section className={styles.schoolCard}>
                      <h4>{t("edu.available_activities")}</h4>
                      {educationStage.activities.length > 0 ? (
                        <div className={styles.activityGrid}>
                          {educationStage.activities.map((activity) => (
                            <span key={activity}>
                              {activityLabel(activity)}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className={styles.empty}>{t("edu.no_activities")}</p>
                      )}
                    </section>
                    <section className={styles.schoolCard}>
                      <h4>{t("edu.actions")}</h4>
                      <p>
                        {state.simulation.exactAge.years < 4
                          ? t("edu.too_young_hint")
                          : state.education.isEnrolled
                            ? t("edu.study_hint")
                            : t("edu.enroll_hint")}
                      </p>
                      <div className={styles.schoolActions}>
                        {state.education.isEnrolled ? (
                          <>
                            <button
                              className="btn btn-primary"
                              onClick={studyEducation}
                              disabled={
                                isPending ||
                                state.character.attributes.energy < 10
                              }
                            >
                              {t("edu.study")}
                            </button>
                            <button
                              className="btn btn-secondary"
                              onClick={leaveEducation}
                              disabled={isPending}
                            >
                              {t("edu.leave")}
                            </button>
                          </>
                        ) : state.simulation.exactAge.years >= 4 ? (
                          <button
                            className="btn btn-primary"
                            onClick={enrollEducation}
                            disabled={isPending}
                          >
                            {t("edu.enroll")}
                          </button>
                        ) : null}
                      </div>
                    </section>
                    {state.development.learningProfileRevealed && (
                      <section className={styles.schoolCard}>
                        <h4>🧠 {learningProfile.name}</h4><p>{learningProfile.description}</p>
                        <div className={styles.activityGrid}>{learningProfile.strengths.map((strength) => <span key={strength}>Força: {strength}</span>)}</div>
                        <small>Desafio: {learningProfile.challenge}. Perfil de aprendizagem do jogo; não é diagnóstico médico.</small>
                      </section>
                    )}
                    {state.education.isEnrolled && state.simulation.exactAge.years >= 6 && state.simulation.exactAge.years <= 18 && (
                      <section className={styles.schoolCard}>
                        <h4>📝 Prova anual opcional</h4><p>{examEligibility.allowed ? "Escolha uma abordagem. A prova melhora conhecimento, mas custa energia e pode gerar estresse." : examEligibility.reason}</p>
                        <div className={styles.schoolActions}><button className="btn btn-primary" disabled={controlsDisabled || !examEligibility.allowed} onClick={() => takeExamAction("prepared")}>Preparar com calma</button><button className="btn btn-secondary" disabled={controlsDisabled || !examEligibility.allowed} onClick={() => takeExamAction("creative")}>Resolver criativamente</button><button className="btn btn-secondary" disabled={controlsDisabled || !examEligibility.allowed} onClick={() => takeExamAction("quick")}>Fazer rapidamente</button></div>
                        {state.education.examHistory.length > 0 && <small>Última nota: {state.education.examHistory.at(-1)?.score}/100 · {state.education.examHistory.length} prova(s)</small>}
                      </section>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "career" && (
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
                  disabled={controlsDisabled}
                />
              )}

              {activeTab === "business" && (
                <BusinessPanel state={state} locale={i18n.language} />
              )}

              {activeTab === "relationships" && (
                <RelationshipsPanel
                  state={state}
                  onAction={interactWithNpc}
                  disabled={controlsDisabled}
                />
              )}

              {activeTab === "family" && (
                <FamilyPanel
                  state={state}
                  onMarry={marryCharacter}
                  onHaveChild={haveChildAction}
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

              {(activeTab === "crime" || activeTab === "social") && (
                <div className={styles.placeholderPanel}>
                  <div style={{ fontSize: 48 }}>⚡</div>
                  <h3>Atividades & Ações</h3>
                  <p>
                    Esta área fará parte das próximas atividades interativas do
                    personagem.
                  </p>
                </div>
              )}

              {activeTab === "news" && (
                <div className={styles.placeholderPanel}>
                  <div style={{ fontSize: 48 }}>📰</div>
                  <h3>{t("news.panel.title")}</h3>
                  {state.simulation.exactAge.years < 6 ? (
                    <p>{t("news.locked")}</p>
                  ) : (
                    <p>{t("news.no_headlines")}</p>
                  )}
                </div>
              )}
            </div>

            {lastError && <div className={styles.error}>{lastError}</div>}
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
              <button disabled={controlsDisabled} id="btn-next-event" className={styles.nextEventButton} onClick={() => { setActiveTab(state.career.jobId === "football_player" ? "career" : examEligibility.allowed ? "education" : "timeline"); nextPlayableEventAction(); }}>▶ Próximo evento</button>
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
      </div>
    </div>
  );
}
