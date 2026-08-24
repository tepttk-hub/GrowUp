import type { GameState } from "../../../domain/GameState";
import { JOBS_SEED } from "../../../data/careers/jobs-seed";
import {
  canApplyForJob,
  getJobRequirementProgress,
} from "../../../application/services/CareerService";
import styles from "./CareerPanel.module.css";
import { formatMoney } from "../../../application/services/EconomyPresentationService";
import { useMemo, useState } from "react";
import { getCareerDirections } from "../../../application/services/CareerPotentialService";
import type {
  FootballTrainingFocus,
  GoalZone,
  ShotStyle,
} from "../../../application/services/FootballCareerService";

interface Props {
  state: GameState;
  translate: (key: string) => string;
  onApply: (id: string) => void;
  onAnswerInterview: (optionId: string) => void;
  onQuit: () => void;
  onRefresh: () => void;
  onWorkHarder: () => void;
  onRequestRaise: () => void;
  onRequestPromotion: () => void;
  onSetHours: (hours: number) => void;
  onRetire: () => void;
  onFootballShot: (zone: GoalZone, style: ShotStyle) => void;
  onFootballTraining: (focus: FootballTrainingFocus) => void;
  disabled: boolean;
}

const humanize = (value: string) =>
  value
    .replaceAll("_", " ")
    .split(/\s+/)
    .map((word) => (word ? word[0]!.toLocaleUpperCase() + word.slice(1) : word))
    .join(" ");

export function CareerPanel({
  state,
  translate,
  onApply,
  onAnswerInterview,
  onQuit,
  onRefresh,
  onWorkHarder,
  onRequestRaise,
  onRequestPromotion,
  onSetHours,
  onRetire,
  onFootballShot,
  onFootballTraining,
  disabled,
}: Props) {
  const isMedicalCareer = [
    "clan_healer",
    "ancient_physician",
    "midwife",
    "ship_surgeon",
    "doctor",
    "nurse",
    "paramedic",
  ].includes(state.career.jobId ?? "");
  const isTeachingCareer = state.career.jobId === "teacher";
  const [vacancyFilter, setVacancyFilter] = useState<
    "recommended" | "eligible" | "all"
  >("recommended");
  const [careerView, setCareerView] = useState<"home" | "jobs">("home");
  const [shotStyle, setShotStyle] = useState<ShotStyle>("placed");
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);
  const companyById = new Map(
    state.world.companies.map((company) => [company.id, company]),
  );
  const currentJob = JOBS_SEED.find((job) => job.id === state.career.jobId);
  const title = (key: string) => {
    const result = translate(key);
    if (result !== key) return result;
    return key.startsWith("job.")
      ? humanize(key.replace(/^job\./, "").replace(/\.(title|desc)$/, ""))
      : key;
  };
  const interview = state.career.pendingInterview;
  const question = interview?.questions[interview.currentQuestionIndex];
  const currentTitle =
    state.career.jobTitle && state.career.jobTitle !== currentJob?.titleKey
      ? humanize(state.career.jobTitle)
      : currentJob
        ? title(currentJob.titleKey)
        : "";
  const rankTotal = (currentJob?.careerProgression.length ?? 0) + 1;
  const vacancyRows = useMemo(
    () =>
      state.world.jobMarket.vacancies
        .map((vacancy) => {
          const job = JOBS_SEED.find((item) => item.id === vacancy.jobId);
          if (!job) return null;
          const eligibility = canApplyForJob(job, state);
          const skillFit = Object.entries(job.skillsRequired ?? {}).reduce(
            (sum, [skill, required]) =>
              sum +
              Math.min(
                100,
                ((state.skills.skills[skill]?.level ?? 0) /
                  Math.max(1, required)) *
                  100,
              ),
            0,
          );
          const skillCount = Object.keys(job.skillsRequired ?? {}).length;
          const fit = Math.round(
            Math.min(
              100,
              (eligibility.canApply ? 45 : 10) +
                state.character.attributes.discipline * 0.18 +
                state.character.attributes.confidence * 0.18 +
                (skillCount ? (skillFit / skillCount) * 0.19 : 19),
            ),
          );
          return { vacancy, job, eligibility, fit };
        })
        .filter((row): row is NonNullable<typeof row> => !!row)
        .sort((a, b) => b.fit - a.fit),
    [state],
  );
  const visibleVacancies = vacancyRows.filter(
    (row) =>
      vacancyFilter === "all" ||
      (vacancyFilter === "eligible" ? row.eligibility.canApply : row.fit >= 55),
  );
  const promotionReady =
    !!currentJob &&
    (state.career.monthsInRole ?? 0) >= 12 &&
    state.career.performance >= 72;
  const nextStep = !currentJob
    ? vacancyRows.some((row) => row.eligibility.canApply)
      ? "Escolha uma vaga recomendada e conclua as três etapas da entrevista."
      : "Desenvolva habilidades nas Atividades ou avance sua educação para liberar vagas."
    : promotionReady
      ? "Você já atende aos requisitos para solicitar uma promoção."
      : `Próximo marco: ${Math.max(0, 12 - (state.career.monthsInRole ?? 0)).toFixed(0)} meses e desempenho de pelo menos 72%.`;
  const age = state.simulation.exactAge.years;
  const directions = getCareerDirections(state).slice(0, 3);

  if (age < 16) {
    const phase =
      age < 4
        ? {
            eyebrow: "COMEÇOS",
            title: "O mundo ainda cabe no colo de alguém",
            body: "Cuidado, afeto e pequenas descobertas ocupam seus dias. Trabalho ainda não faz parte desta história.",
            icon: "◌",
          }
        : age < 12
          ? {
              eyebrow: "CURIOSIDADES",
              title: "Brincar também revela quem você está se tornando",
              body: "Escola, jogos, esportes e amizades despertam interesses sem decidir seu futuro por você.",
              icon: "✦",
            }
          : {
              eyebrow: "PRIMEIROS CAMINHOS",
              title: "Algumas possibilidades começam a ganhar forma",
              body: "Experimente atividades, clubes e estudos. Aos poucos, suas escolhas abrem caminhos para a vida adulta.",
              icon: "⌁",
            };
    return (
      <div className={styles.panel}>
        <header className={`${styles.header} ${styles.youthHeader}`}>
          <div>
            <span>{phase.eyebrow}</span>
            <h3>{phase.title}</h3>
            <p>{phase.body}</p>
          </div>
        </header>
        <section className={`${styles.childhoodPath} ${styles.lifePrelude}`}>
          <div className={styles.pathIcon}>{phase.icon}</div>
          <div>
            <small>
              {age < 4
                ? "O QUE IMPORTA AGORA"
                : age < 12
                  ? "SEU DIA A DIA"
                  : "ANTES DO PRIMEIRO EMPREGO"}
            </small>
            <h4>
              {age < 4
                ? "Sentir segurança e descobrir o mundo"
                : age < 12
                  ? "Encontrar coisas que dão vontade de voltar amanhã"
                  : "Conhecer talentos sem transformar tudo em trabalho"}
            </h4>
            <p>
              {age < 4
                ? "As pessoas ao redor, a casa e os primeiros acontecimentos escrevem este começo."
                : age < 12
                  ? "Visite Escola e Atividades para estudar, brincar, praticar esportes e participar de clubes."
                  : "Clubes, cursos e experiências podem facilitar oportunidades depois dos 16 anos."}
            </p>
          </div>
        </section>
        {age >= 12 && (
          <section className={styles.compass}>
            <div className={styles.title}>
              <div>
                <span>DIREÇÕES OBSERVADAS</span>
                <h4>O que sua história sugere hoje</h4>
              </div>
            </div>
            <div className={styles.directionGrid}>
              {directions.map((direction) => (
                <article key={direction.id}>
                  <span>{direction.icon}</span>
                  <div>
                    <strong>{direction.name}</strong>
                    <small>
                      {direction.evidence.length
                        ? "Há experiências da sua vida apontando para este caminho."
                        : "Experimente algo novo para conhecer melhor este caminho."}
                    </small>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  if (!currentJob && !interview && careerView === "home") {
    const careerHistory = state.timeline
      .filter((entry) => entry.category === "career")
      .slice(-3)
      .reverse();
    return (
      <div className={`${styles.panel} ${styles.careerLanding}`}>
        <header>
          <span>TRABALHO</span>
          <h2>{state.career.retired ? "Sua carreira foi concluída" : "Você está procurando emprego"}</h2>
          <p>
            {state.career.retired
              ? `Sua pensão mensal é ${formatMoney(state, state.career.pension ?? 0)}.`
              : "Escolha como quer começar. Você poderá entender cada carreira antes de se candidatar."}
          </p>
        </header>
        {!state.career.retired && (
          <div className={styles.careerLandingActions}>
            <button type="button" className={styles.findWork} onClick={() => setCareerView("jobs")}>
              <span>⌕</span><div><strong>Encontrar emprego</strong><small>Veja vagas abertas e candidate-se.</small></div><b>→</b>
            </button>
            <button type="button" onClick={() => { setVacancyFilter("all"); setCareerView("jobs"); }}>
              <span>⌁</span><div><strong>Explorar carreiras</strong><small>Conheça caminhos e requisitos, mesmo bloqueados.</small></div><b>→</b>
            </button>
          </div>
        )}
        <section className={styles.careerHistory}>
          <small>HISTÓRICO PROFISSIONAL</small>
          {careerHistory.length ? careerHistory.map((entry) => (
            <div key={entry.id}><strong>{title(entry.titleKey)}</strong><span>{title(entry.descriptionKey)}</span></div>
          )) : <p>Sua primeira experiência profissional ainda será escrita.</p>}
        </section>
      </div>
    );
  }

  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <div>
          <span>{currentJob ? "SUA CARREIRA" : "VAGAS"}</span>
          <h3>{currentJob ? "Seu trabalho atual" : "Encontre uma oportunidade"}</h3>
          <p>
            {currentJob
              ? "Trabalhe, acompanhe sua trajetória e escolha o próximo passo."
              : "Abra os detalhes para entender a profissão e os requisitos antes de se candidatar."}
          </p>
        </div>
        {!currentJob && <button className={styles.backToCareer} type="button" onClick={() => setCareerView("home")}>← Voltar</button>}
      </header>

      {currentJob && <section className={styles.nextStep}>
        <span>🧭</span>
        <div>
          <small>PRÓXIMO PASSO RECOMENDADO</small>
          <strong>{nextStep}</strong>
        </div>
      </section>}

      {interview && question && (
        <section className={styles.interview}>
          <div className={styles.interviewHeader}>
            <span>
              {interview.jobId === "football_player" ? "PENEIRA" : "ENTREVISTA"}{" "}
              • ETAPA {interview.currentQuestionIndex + 1}/
              {interview.questions.length}
            </span>
            <strong>{humanize(interview.jobId)}</strong>
            <small>
              Responda com coerência; a avaliação permanece confidencial.
            </small>
          </div>
          <div className={styles.interviewProgress}>
            {interview.questions.map((_, index) => (
              <i
                key={index}
                className={
                  index <= interview.currentQuestionIndex
                    ? styles.interviewStepActive
                    : ""
                }
              />
            ))}
          </div>
          <h4>{translate(question.textKey)}</h4>
          <div className={styles.answers}>
            {question.options.map((option) => (
              <button
                key={option.id}
                disabled={disabled}
                onClick={() => onAnswerInterview(option.id)}
              >
                {translate(option.textKey)}
              </button>
            ))}
          </div>
        </section>
      )}

      {currentJob ? (
        <>
          <section className={styles.current}>
            <div className={styles.briefcase}>💼</div>
            <div>
              <span>EMPREGO ATUAL</span>
              <h4>{currentTitle}</h4>
              <p>
                Nível {(state.career.rankIndex ?? 0) + 1} de {rankTotal} ·{" "}
                {(state.career.monthsInRole ?? 0).toFixed(0)} meses no cargo
              </p>
            </div>
            <div className={styles.salary}>
              <small>Salário mensal</small>
              <strong>{formatMoney(state, state.career.salary)}</strong>
              <span>{state.career.weeklyHours ?? 40}h por semana</span>
            </div>
          </section>
          {state.career.jobId === "football_player" &&
            state.career.football && (
              <section className={styles.footballHub}>
                <div className={styles.footballStats}>
                  <div>
                    <small>PARTIDAS</small>
                    <strong>{state.career.football.matchesPlayed}</strong>
                  </div>
                  <div>
                    <small>GOLS</small>
                    <strong>{state.career.football.goals}</strong>
                  </div>
                  <div>
                    <small>ASSISTÊNCIAS</small>
                    <strong>{state.career.football.assists}</strong>
                  </div>
                  <div>
                    <small>CONDIÇÃO</small>
                    <strong>
                      {state.career.football.condition.toFixed(0)}%
                    </strong>
                  </div>
                </div>
                {state.career.football.injuryDaysRemaining > 0 && (
                  <div className={styles.injuryNotice}>
                    🩹 Em recuperação por{" "}
                    {state.career.football.injuryDaysRemaining} dias. Condição,
                    energia, saúde, estresse e carga influenciam novas lesões.
                  </div>
                )}
                {!state.career.football.pendingMatch && (
                  <div className={styles.shotStyles}>
                    {(
                      [
                        ["finishing", "🎯 Finalização"],
                        ["fitness", "🏃 Condicionamento"],
                        ["recovery", "🩹 Recuperação"],
                      ] as Array<[FootballTrainingFocus, string]>
                    ).map(([focus, label]) => (
                      <button
                        type="button"
                        key={focus}
                        disabled={
                          disabled ||
                          (state.career.football!.injuryDaysRemaining > 0 &&
                            focus !== "recovery")
                        }
                        onClick={() => onFootballTraining(focus)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
                {state.career.football.pendingMatch && (
                  <div className={styles.matchMoment}>
                    <div className={styles.matchBrief}>
                      <small>
                        {state.career.football.pendingMatch.minute}' · CONTRA{" "}
                        {state.career.football.pendingMatch.opponent.toUpperCase()}
                      </small>
                      <h4>
                        {state.career.football.pendingMatch.situation ===
                        "penalty"
                          ? "Pênalti decisivo"
                          : state.career.football.pendingMatch.situation ===
                              "free_kick"
                            ? "Falta na entrada da área"
                            : "Cara a cara com o goleiro"}
                      </h4>
                      <p>
                        O goleiro parece inclinado para{" "}
                        {state.career.football.pendingMatch.goalkeeperBias ===
                        "left"
                          ? "a esquerda"
                          : state.career.football.pendingMatch
                                .goalkeeperBias === "right"
                            ? "a direita"
                            : "o centro"}
                        . Escolha a finalização e depois o alvo.
                      </p>
                      <div className={styles.shotStyles}>
                        {(
                          [
                            ["placed", "🎯 Colocada"],
                            ["power", "💥 Forte"],
                            ["chip", "🪶 Cobertura"],
                          ] as Array<[ShotStyle, string]>
                        ).map(([style, label]) => (
                          <button
                            type="button"
                            key={style}
                            className={
                              shotStyle === style ? styles.shotStyleActive : ""
                            }
                            onClick={() => setShotStyle(style)}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div
                      className={styles.goal}
                      aria-label="Escolha onde finalizar"
                    >
                      {(
                        [
                          ["top_left", "↖"],
                          ["top_center", "↑"],
                          ["top_right", "↗"],
                          ["low_left", "↙"],
                          ["center", "●"],
                          ["low_right", "↘"],
                        ] as Array<[GoalZone, string]>
                      ).map(([zone, label]) => (
                        <button
                          key={zone}
                          disabled={disabled}
                          onClick={() => onFootballShot(zone, shotStyle)}
                          aria-label={`Chutar em ${humanize(zone)}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}
          <section className={styles.dashboard}>
            <div>
              <span>Desempenho</span>
              <strong>{state.career.performance.toFixed(0)}%</strong>
              <i>
                <b style={{ width: `${state.career.performance}%` }} />
              </i>
            </div>
            <div>
              <span>Experiência</span>
              <strong>{(state.career.experience / 12).toFixed(1)} anos</strong>
              <small>
                Ganhos: {formatMoney(state, state.career.lifetimeEarnings ?? 0)}
              </small>
            </div>
            <div>
              <span>Reputação</span>
              <strong>{state.reputations.professional.toFixed(0)}%</strong>
              <small>
                Energia: {state.character.attributes.energy.toFixed(0)}
              </small>
            </div>
          </section>
          <section className={styles.workplaceActions}>
            <div className={styles.title}>
              <div>
                <span>AÇÕES PROFISSIONAIS</span>
                <h4>Gerencie sua carreira</h4>
              </div>
            </div>
            <div className={styles.actionGrid}>
              <button onClick={onWorkHarder} disabled={disabled}>
                <b>
                  {state.career.jobId === "programmer" ||
                  state.career.jobId === "game_developer"
                    ? "💻 Concluir entrega técnica"
                    : isMedicalCareer
                      ? "🩺 Cumprir plantão de cuidado"
                      : isTeachingCareer
                        ? "📚 Preparar e ministrar aula"
                        : "⚡ Trabalhar mais"}
                </b>
                <small>
                  {state.career.jobId === "programmer" ||
                  state.career.jobId === "game_developer"
                    ? "Pratique programação, melhore desempenho e ganhe reputação"
                    : isMedicalCareer
                      ? "Ganhe experiência de cuidado, mas administre energia e estresse"
                      : isTeachingCareer
                        ? "Desenvolva comunicação, reputação acadêmica e desempenho"
                        : "Exige energia e aumenta a pressão da rotina"}
                </small>
              </button>
              <button onClick={onRequestRaise} disabled={disabled}>
                <b>💵 Pedir aumento</b>
                <small>Depende de desempenho</small>
              </button>
              <button onClick={onRequestPromotion} disabled={disabled}>
                <b>📈 Pedir promoção</b>
                <small>12 meses e 72%+</small>
              </button>
              <button onClick={onRetire} disabled={disabled}>
                <b>🏖️ Aposentar</b>
                <small>60 anos ou 20 de carreira</small>
              </button>
            </div>
            <div className={styles.hours}>
              <span>Jornada semanal</span>
              {[32, 40, 50, 60].map((hours) => (
                <button
                  key={hours}
                  className={
                    (state.career.weeklyHours ?? 40) === hours
                      ? styles.selectedHour
                      : ""
                  }
                  onClick={() => onSetHours(hours)}
                  disabled={disabled}
                >
                  {hours}h
                </button>
              ))}
              <button
                className={styles.danger}
                onClick={onQuit}
                disabled={disabled}
              >
                Pedir demissão
              </button>
            </div>
          </section>
        </>
      ) : null}

      <div className={styles.title}>
        <div>
          <span>VAGAS ABERTAS</span>
          <h4>Escolha uma oportunidade</h4>
        </div>
        <button
          className="btn btn-secondary"
          onClick={onRefresh}
          disabled={disabled || !!interview}
        >
          Buscar novas vagas
        </button>
      </div>
      <div className={styles.filters}>
        <button
          className={vacancyFilter === "recommended" ? styles.filterActive : ""}
          onClick={() => setVacancyFilter("recommended")}
        >
          Para você
        </button>
        <button
          className={vacancyFilter === "eligible" ? styles.filterActive : ""}
          onClick={() => setVacancyFilter("eligible")}
        >
          Disponíveis
        </button>
        <button
          className={vacancyFilter === "all" ? styles.filterActive : ""}
          onClick={() => setVacancyFilter("all")}
        >
          Todas
        </button>
      </div>
      {visibleVacancies.length ? (
        <div className={styles.jobs}>
          {visibleVacancies.map(({ vacancy, job, eligibility, fit }) => {
            const company = vacancy.companyId
              ? companyById.get(vacancy.companyId)
              : undefined;
            return (
              <article
                key={vacancy.id}
                className={fit >= 70 ? styles.recommendedJob : ""}
              >
                <div className={styles.fit}>
                  <strong>
                    {eligibility.canApply
                      ? fit >= 70
                        ? "Combina com suas habilidades"
                        : "Você atende aos requisitos"
                      : fit >= 55
                        ? "Você possui parte dos requisitos"
                        : "Preparação necessária"}
                  </strong>
                </div>
                <div className={styles.jobTop}>
                  <div>
                    <strong>{title(job.titleKey)}</strong>
                    <small>
                      {company?.name ?? "Empregador local"} ·{" "}
                      {job.scheduleDaysPerWeek} dias/semana
                    </small>
                  </div>
                </div>
                <p>{title(job.descriptionKey)}</p>
                <div className={styles.jobBottom}>
                  <div>
                    <strong>
                      {formatMoney(state, vacancy.salary)}
                      <small>/mês</small>
                    </strong>
                    <span>
                      {job.careerProgression.length + 1} níveis de carreira
                    </span>
                  </div>
                  <div className={styles.jobActions}>
                    <button
                      className="btn btn-secondary"
                      aria-expanded={expandedJobId === job.id}
                      onClick={() =>
                        setExpandedJobId(
                          expandedJobId === job.id ? null : job.id,
                        )
                      }
                    >
                      {expandedJobId === job.id ? "Fechar detalhes" : "Ver detalhes"}
                    </button>
                    <button
                      className="btn btn-primary"
                      title={eligibility.reason}
                      disabled={
                        disabled ||
                        !!interview ||
                        !eligibility.canApply ||
                        state.career.jobId === job.id
                      }
                      onClick={() => onApply(vacancy.id)}
                    >
                      {state.career.jobId === job.id
                        ? "Emprego atual"
                        : eligibility.canApply
                          ? "Candidatar-se"
                          : "Ainda não disponível"}
                    </button>
                  </div>
                </div>
                {expandedJobId === job.id && (
                  <div className={styles.requirements}>
                    <div>
                      <strong>Como chegar a esta carreira</strong>
                      <small>
                        Você pode se preparar no seu ritmo. Os números são metas
                        do jogo, não exigências da vida real.
                      </small>
                    </div>
                    {getJobRequirementProgress(job, state).map(
                      (requirement) => (
                        <article
                          key={requirement.id}
                          className={
                            requirement.met ? styles.requirementMet : ""
                          }
                        >
                          <span>{requirement.met ? "✓" : "○"}</span>
                          <div>
                            <strong>{requirement.label}</strong>
                            <small>
                              {requirement.met
                                ? "Concluído"
                                : requirement.route}
                            </small>
                          </div>
                        </article>
                      ),
                    )}
                    {job.id === "football_player" && (
                      <p className={styles.routeHint}>
                        ⚽ Rota rápida: Equipe escolar → treinos → peneira aos
                        16. Também é possível chegar praticando esportes fora da
                        escola.
                      </p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className={styles.empty}>
          Nenhuma vaga corresponde a este filtro. Experimente “Todas” ou
          desenvolva novas habilidades.
        </div>
      )}
    </div>
  );
}
