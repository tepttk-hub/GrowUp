import { useState, useEffect } from "react";
import { useGameStore } from "../../../state/gameStore";
import { formatDate } from "../../../domain/time/SimulationDate";
import { formatExactAge } from "../../../domain/time/ExactAge";
import type { GameModeId } from "../../../domain/modes/ModeDefinition";
import { EventModal } from "../../components/Modal/EventModal";
import { StatBar } from "../../components/HUD/StatBar";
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
    startDatingCharacter,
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
  const isPrehistoric = state.eraId === "stone_age";
  const isPending = !!state.pendingEvent;
  const isLifeOver = state.status === "dead";
  const controlsDisabled = isPending || isLifeOver;
  const guidance = getLifeGuidance(state);

  const fullName = state.character.surname
    ? `${state.character.name} ${state.character.surname}`
    : state.character.name;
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
  const timelineGroups = [...state.timeline]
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
  const timelineText = (value: string) => {
    const translated = t(value);
    if (translated !== value) return translated;
    const known: Record<string, string> = {
      "timeline.citizenship.title": "Nova cidadania adquirida",
      "timeline.citizenship.description":
        "Você concluiu o processo e passou a ter uma nova cidadania.",
      "friend.action.study_together": "Estudo em conjunto",
      "friend.action.study": "Estudo em conjunto",
      "friend.action.play": "Tempo de lazer juntos",
      "friend.action.invite_club": "Convite para um grupo",
    };
    if (known[value]) return known[value];
    if (/^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$/i.test(value)) {
      const readable = value.split(".").at(-1)?.replaceAll("_", " ") ?? value;
      return readable.charAt(0).toUpperCase() + readable.slice(1);
    }
    return value;
  };
  const formatYearLabel = (year: number) =>
    year < 0
      ? `${Math.abs(year).toLocaleString("pt-BR")} a.C.`
      : year.toLocaleString("pt-BR");
  const tabGroups = isPrehistoric
    ? TAB_GROUPS.map((group) => ({
        ...group,
        tabs: group.tabs.map((tab) => ({
          ...tab,
          label:
            (
              {
                education: "Aprender com o Clã",
                career: "Papel no Clã",
                business: "Trocas & Recursos",
                migration: "Mudar de Acampamento",
                news: "Histórias Orais",
                crime: "Regras do Clã",
                social: "Prestígio na Tribo",
              } as Partial<Record<GameTab, string>>
            )[tab.id] ?? tab.label,
        })),
      }))
    : TAB_GROUPS;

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
            <CharacterPortrait
              appearance={state.character.appearance}
              gender={state.character.gender}
              eraId={state.eraId}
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
                {state.simulation.exactAge.years === 1 ? "ano" : "anos"}
              </span>
            </div>
            <div className={styles.topbarMeta}>
              <span>
                📅 Ano {formatYearLabel(state.simulation.currentDate.year)}
              </span>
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
            {tabGroups.map((group) => (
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
              <span>{getCurrencyProfile(state).icon} Saldo:</span>
              <strong>{formatMoney(state, state.finances.balance)}</strong>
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
                    {state.lifeEnd?.age ?? state.simulation.exactAge.years}{" "}
                    {(state.lifeEnd?.age ?? state.simulation.exactAge.years) ===
                    1
                      ? "ano"
                      : "anos"}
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
                  {state.timeline.length === 0 ? (
                    <p className={styles.empty}>{t("game.timeline.empty")}</p>
                  ) : (
                    timelineGroups.map((group) => (
                      <section className={styles.yearChapter} key={group.year}>
                        <header>
                          <span>ANO</span>
                          <strong>
                            {group.year < 0
                              ? `${Math.abs(group.year)} a.C.`
                              : group.year}
                          </strong>
                          <small>{group.entries.length} marco(s)</small>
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
                  onExam={takeExamAction}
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
                  <BusinessPanel state={state} locale={i18n.language} />
                ))}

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
                  onStartDating={startDatingCharacter}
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
                  <div style={{ fontSize: 48 }}>
                    {isPrehistoric ? "🔥" : "📰"}
                  </div>
                  <h3>
                    {isPrehistoric
                      ? "Histórias ao redor do fogo"
                      : t("news.panel.title")}
                  </h3>
                  {state.simulation.exactAge.years < 6 ? (
                    <p>
                      {isPrehistoric
                        ? "Você ainda é pequeno demais para acompanhar relatos longos do clã."
                        : t("news.locked")}
                    </p>
                  ) : (
                    <p>
                      {isPrehistoric
                        ? "Caçadas, mudanças do tempo e histórias dos antepassados chegam pela voz de viajantes e pessoas mais velhas — nunca por leitura."
                        : t("news.no_headlines")}
                    </p>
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
                    ? "Próxima partida"
                    : "Fazer prova anual"}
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
              <span>STATUS</span>
              <b>{state.status === "active" ? "● Vivo" : state.status}</b>
            </header>
            {STAT_CONFIG.slice(0, 4).map((stat) => (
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
              </div>
            ))}
          </section>
          <section>
            <header>
              <span>FINANÇAS</span>
            </header>
            <strong className={styles.railMoney}>
              {formatMoney(state, state.finances.balance)}
            </strong>
            <small>{getCurrencyProfile(state).label} · residência atual</small>
            <div className={styles.railSplit}>
              <span>
                Entradas
                <b>{formatMoney(state, state.finances.annualIncome, true)}</b>
              </span>
              <span>
                Saídas
                <b>{formatMoney(state, state.finances.annualExpenses, true)}</b>
              </span>
            </div>
          </section>
          <section>
            <header>
              <span>RELAÇÕES</span>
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
                    {recentRelationship.relation} · afinidade{" "}
                    {Math.round(recentRelationship.affinity)}
                  </small>
                </span>
              </div>
            ) : (
              <p>Ainda não há amizades. Elas surgem com idade e convivência.</p>
            )}
            <button onClick={() => setActiveTab("relationships")}>
              Abrir relações
            </button>
          </section>
          <section className={styles.railMilestone}>
            <header>
              <span>{guidance.chapter}</span>
            </header>
            <strong className={styles.guidanceHeadline}>
              {guidance.headline}
            </strong>
            <div className={styles.guidanceGoals}>
              {guidance.goals.map((goal) => (
                <button
                  key={goal.id}
                  onClick={() => setActiveTab(goal.destination)}
                >
                  <span>{goal.icon}</span>
                  <i>
                    <b>{goal.title}</b>
                    <small>{goal.detail}</small>
                    <em>
                      <u style={{ width: `${goal.progress}%` }} />
                    </em>
                  </i>
                  <strong>{goal.progress}%</strong>
                </button>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
