import { useState } from "react";
import type { GameState } from "../../../domain/GameState";
import {
  getAgeStage,
  getEducationModel,
} from "../../../domain/education/EducationDefinition";
import { educationActivityLabel } from "../../../domain/education/EducationActivityLabels";
import {
  canTakeAnnualExam,
  EDUCATION_CLUBS,
  type ExamStrategy,
} from "../../../application/services/EducationService";
import { LEARNING_PROFILE_INFO } from "../../../application/services/DevelopmentService";
import {
  getAvailableCourses,
  getCourse,
} from "../../../domain/education/CourseDefinition";
import styles from "./EducationPanel.module.css";

interface Props {
  state: GameState;
  locale: string;
  translate: (key: string) => string;
  onEnroll: (courseId?: string) => void;
  onLeave: () => void;
  onStudy: () => void;
  onSkip: () => void;
  onExam: (strategy: ExamStrategy) => void;
  onChangeCourse: (courseId: string) => void;
  onJoinClub: (clubId: string) => void;
  onPracticeClub: (clubId: string) => void;
  disabled: boolean;
}

const practiceIcon = (activity: string) => {
  if (activity.includes("read") || activity.includes("latin")) return "📖";
  if (activity.includes("write") || activity.includes("newspaper")) return "✍️";
  if (activity.includes("sport") || activity.includes("training")) return "🏃";
  if (
    activity.includes("navigation") ||
    activity.includes("map") ||
    activity.includes("cartography")
  )
    return "🧭";
  if (activity.includes("music")) return "🎵";
  if (activity.includes("hunt")) return "🏹";
  if (activity.includes("fire")) return "🔥";
  if (activity.includes("craft") || activity.includes("tool")) return "🪨";
  if (activity.includes("play")) return "🧩";
  if (activity.includes("stor")) return "🗣️";
  if (activity.includes("science") || activity.includes("astronomy"))
    return "🔭";
  return "📚";
};

export function EducationPanel({
  state,
  locale,
  translate,
  onEnroll,
  onLeave,
  onStudy,
  onSkip,
  onExam,
  onChangeCourse,
  onJoinClub,
  onPracticeClub,
  disabled,
}: Props) {
  const age = state.simulation.exactAge.years;
  const prehistoric = state.eraId === "stone_age";
  const model = getEducationModel(state.eraId ?? "contemporary_age");
  const stage = getAgeStage(model, age);
  const stageIndex = model.stages.findIndex((item) => item === stage);
  const exam = canTakeAnnualExam(state);
  const profile = LEARNING_PROFILE_INFO[state.development.learningProfile];
  const courses = getAvailableCourses(state);
  const currentCourse = getCourse(state.education.currentCourseId);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const levelLabel = prehistoric
    ? "Tradição oral"
    : translate(`edu.level.${state.education.level}`);
  const stageLabel =
    translate(stage.label) === stage.label
      ? educationActivityLabel(stage.label.replace("edu.stage.", ""), locale)
      : translate(stage.label);
  const activityName = (activity: string) => {
    const key = `activity.${activity}.title`;
    const translated = translate(key);
    return translated === key
      ? educationActivityLabel(activity, locale)
      : translated;
  };
  const nextStep =
    age < 4
      ? "Cresça por meio de cuidado, brincadeiras e observação. Ações de estudo começam aos 4 anos."
      : !state.education.isEnrolled
        ? prehistoric
          ? "Comece a aprender com pessoas experientes do clã."
          : "Entre em uma trilha de ensino para desenvolver conhecimento e liberar novas possibilidades."
        : exam.allowed
          ? "A prova anual está disponível. Você pode fazê-la agora ou continuar estudando."
          : state.education.progress >= 80
            ? "Você está na reta final desta etapa. Mais uma sessão de estudo pode concluir o ciclo."
            : prehistoric
              ? "Pratique uma habilidade com um adulto do clã e observe como ela é usada na vida real."
              : "Faça uma sessão de estudo para aumentar progresso, desempenho e conhecimento.";

  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <div>
          <span>
            {prehistoric ? "CENTRAL DE APRENDIZADO" : "CENTRAL DE ESTUDOS"}
          </span>
          <h3>
            {prehistoric
              ? "Aprenda vivendo com o clã"
              : "Construa conhecimento, não apenas notas"}
          </h3>
          <p>
            {prehistoric
              ? "Observe, pratique e receba orientação de familiares e pessoas experientes — sem escola, escrita ou provas."
              : "Acompanhe sua etapa, estude com propósito, faça provas opcionais e entenda claramente o próximo marco."}
          </p>
        </div>
        <div className={styles.statusCard}>
          <small>STATUS ATUAL</small>
          <strong>
            {age < 4
              ? "Primeiros anos"
              : state.education.isEnrolled
                ? "Em aprendizado"
                : "Fora de uma trilha"}
          </strong>
          <span>{stageLabel}</span>
        </div>
      </header>

      <section className={styles.nextStep}>
        <span>🧭</span>
        <div>
          <small>PRÓXIMO PASSO RECOMENDADO</small>
          <strong>{nextStep}</strong>
        </div>
      </section>

      {age < 4 ? (
        <section className={styles.earlyYears}>
          <span>🧸</span>
          <div>
            <small>DESENVOLVIMENTO INICIAL</small>
            <h4>Antes de estudar, existe descobrir</h4>
            <p>
              Nesta fase você aprende pelo cuidado, pelos sentidos, pelo
              movimento e pela presença da família. Nenhuma matrícula ou prova é
              necessária.
            </p>
          </div>
          <b>Disponível aos 4</b>
        </section>
      ) : (
        <>
          <section className={styles.current}>
            <div className={styles.schoolIcon}>{prehistoric ? "🔥" : "🎓"}</div>
            <div>
              <span>{prehistoric ? "TRILHA DO CLÃ" : "ETAPA ATUAL"}</span>
              <h4>{currentCourse?.name ?? stageLabel}</h4>
              <p>
                {state.education.isEnrolled
                  ? prehistoric
                    ? "Aprendizado ativo por observação e prática."
                    : currentCourse
                      ? `${levelLabel} · ${currentCourse.description}`
                      : `${levelLabel} · progresso acompanhado`
                  : "Você ainda não iniciou esta trilha de aprendizagem."}
              </p>
            </div>
            <div className={styles.stageBadge}>
              <small>FASE</small>
              <strong>
                {stageIndex + 1}/{model.stages.length}
              </strong>
              <span>{levelLabel}</span>
            </div>
          </section>

          {!prehistoric && state.education.isEnrolled && currentCourse && (
            <section className={styles.courseSection}>
              <div className={styles.title}><div><span>FORMAÇÃO ATUAL</span><h4>Mudar de curso</h4></div><small>Parte do progresso anterior será aproveitada</small></div>
              <div className={styles.courseGrid}>{courses.filter(course => course.id !== currentCourse.id).map(course => <button type="button" key={course.id} onClick={() => onChangeCourse(course.id)} disabled={disabled}><span>{course.icon}</span><div><strong>{course.name}</strong><small>{course.description}</small></div><b>Mudar</b></button>)}</div>
            </section>
          )}

          <section className={styles.dashboard}>
            <div>
              <span>Progresso da etapa</span>
              <strong>{Math.round(state.education.progress)}%</strong>
              <i>
                <b style={{ width: `${state.education.progress}%` }} />
              </i>
            </div>
            <div>
              <span>Desempenho</span>
              <strong>{Math.round(state.education.performance)}%</strong>
              <i>
                <b style={{ width: `${state.education.performance}%` }} />
              </i>
            </div>
            <div>
              <span>Conhecimento</span>
              <strong>
                {Math.round(state.character.attributes.intelligence)}
              </strong>
              <small>
                Energia disponível:{" "}
                {Math.round(state.character.attributes.energy)}
              </small>
            </div>
            <div>
              <span>Presença</span>
              <strong>{state.education.attendanceDays} dias</strong>
              <small>{state.education.absenceDays} falta(s) · {state.education.failedYears} reprovação(ões)</small>
            </div>
          </section>

          {!prehistoric &&
            !state.education.isEnrolled &&
            courses.length > 0 && (
              <section className={styles.courseSection}>
                <div className={styles.title}>
                  <div>
                    <span>ESCOLHA SUA FORMAÇÃO</span>
                    <h4>
                      {age >= 18
                        ? "Qual curso você quer fazer?"
                        : "Formações que já podem entrar no seu plano"}
                    </h4>
                  </div>
                  <small>
                    {selectedCourseId
                      ? "1 curso selecionado"
                      : "Escolha antes da matrícula"}
                  </small>
                </div>
                <p className={styles.courseIntro}>
                  A escolha influencia o conhecimento desenvolvido e os caminhos
                  profissionais que ficarão mais acessíveis. Você poderá mudar
                  depois, mas perderá o progresso da formação atual.
                </p>
                <div className={styles.courseGrid}>
                  {courses.map((course) => (
                    <button
                      type="button"
                      key={course.id}
                      className={
                        selectedCourseId === course.id
                          ? styles.selectedCourse
                          : ""
                      }
                      onClick={() => setSelectedCourseId(course.id)}
                    >
                      <span>{course.icon}</span>
                      <div>
                        <strong>{course.name}</strong>
                        <small>{course.description}</small>
                        <em>{course.careerPaths.join(" · ")}</em>
                      </div>
                      <b>
                        {selectedCourseId === course.id
                          ? "✓ Escolhido"
                          : "Escolher"}
                      </b>
                    </button>
                  ))}
                </div>
              </section>
            )}

          <section className={styles.actionsSection}>
            <div className={styles.title}>
              <div>
                <span>AÇÕES DE APRENDIZADO</span>
                <h4>O que você quer fazer agora?</h4>
              </div>
            </div>
            <div className={styles.actionGrid}>
              {state.education.isEnrolled ? (
                <>
                  <button
                    onClick={onStudy}
                    disabled={
                      disabled || state.character.attributes.energy < 10
                    }
                  >
                    <b>
                      {prehistoric
                        ? "🪶 Praticar com um adulto"
                        : "📘 Fazer uma sessão de estudo"}
                    </b>
                    <small>-10 energia · aumenta progresso e desempenho</small>
                  </button>
                  <button onClick={onLeave} disabled={disabled}>
                    <b>
                      {prehistoric
                        ? "⏸️ Pausar aprendizado"
                        : "🚪 Sair da etapa atual"}
                    </b>
                    <small>
                      Interrompe a trilha sem apagar o que foi aprendido
                    </small>
                  </button>
                  {!prehistoric && <button onClick={onSkip} disabled={disabled || state.education.lastStudyDay === state.simulation.dayOfSimulation}><b>🌤️ Faltar hoje</b><small>Reduz estresse, mas prejudica desempenho e disciplina</small></button>}
                </>
              ) : (
                <button
                  className={styles.primaryAction}
                  onClick={() => onEnroll(selectedCourseId || undefined)}
                  disabled={
                    disabled ||
                    (!prehistoric &&
                      age >= 18 &&
                      courses.length > 0 &&
                      !selectedCourseId)
                  }
                >
                  <b>
                    {prehistoric
                      ? "🔥 Começar aprendizado do clã"
                      : selectedCourseId
                        ? `🎓 Matricular em ${getCourse(selectedCourseId)?.name}`
                        : "🎓 Iniciar esta etapa de ensino"}
                  </b>
                  <small>
                    {!prehistoric &&
                    age >= 18 &&
                    courses.length > 0 &&
                    !selectedCourseId
                      ? "Escolha um curso acima para continuar"
                      : "Libera estudo, progresso e avaliações compatíveis"}
                  </small>
                </button>
              )}
            </div>
          </section>
        </>
      )}

      <section className={styles.curriculumSection}>
        <div className={styles.title}>
          <div>
            <span>
              {prehistoric ? "PRÁTICAS DA FASE" : "CONTEÚDOS E ATIVIDADES"}
            </span>
            <h4>
              {prehistoric
                ? "O que pode ser aprendido agora"
                : "Currículo da sua etapa atual"}
            </h4>
          </div>
          <small>{stage.activities.length} opções desta fase</small>
        </div>
        {stage.activities.length ? (
          <div className={styles.practiceGrid}>
            {stage.activities.map((activity) => (
              <article key={activity}>
                <span>{practiceIcon(activity)}</span>
                <div>
                  <strong>{activityName(activity)}</strong>
                  <small>
                    {prehistoric
                      ? "Ensinado por demonstração e prática"
                      : "Conteúdo disponível nesta etapa"}
                  </small>
                </div>
                <b>Disponível</b>
              </article>
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            Nenhuma atividade independente está disponível nesta idade.
          </div>
        )}
      </section>

      {!prehistoric && state.education.isEnrolled && (
        <section className={styles.curriculumSection}>
          <div className={styles.title}><div><span>VIDA ESCOLAR</span><h4>Clubes e convivência</h4></div><small>{state.education.clubIds.length}/2 clubes ativos</small></div>
          <div className={styles.practiceGrid}>{EDUCATION_CLUBS.filter(club => state.simulation.exactAge.years >= club.minimumAge && (club.eras as readonly string[]).includes(state.eraId ?? 'contemporary_age')).map(club => {
            const joined = state.education.clubIds.includes(club.id);
            return <article key={club.id}><span>{club.icon}</span><div><strong>{club.name}</strong><small>{club.id === 'sports' ? 'Treine, dispute uma peneira e abra o caminho para o futebol profissional' : 'Prática, novas amizades e desenvolvimento fora das aulas'}</small></div><button className="btn btn-secondary" disabled={disabled || (!joined && state.education.clubIds.length >= 2) || (joined && state.education.lastClubPracticeDay === state.simulation.dayOfSimulation)} onClick={() => joined ? onPracticeClub(club.id) : onJoinClub(club.id)}>{joined ? (state.education.lastClubPracticeDay === state.simulation.dayOfSimulation ? 'Treino concluído' : 'Treinar') : 'Entrar'}</button></article>
          })}</div>
          {state.education.clubIds.includes('sports') && <div className={styles.sportsPath}><strong>⚽ Seu caminho no futebol</strong><span>1. Equipe escolar</span><span>2. Treinar até preparo 6 e potencial 6</span><span>3. Aos 16, abra Carreira e participe da peneira</span><span>4. Receba contrato e jogue as partidas</span></div>}
        </section>
      )}

      {state.development.learningProfileRevealed && (
        <section className={styles.profile}>
          <div className={styles.profileIcon}>🧠</div>
          <div>
            <small>SEU JEITO DE APRENDER</small>
            <h4>{profile.name}</h4>
            <p>{profile.description}</p>
            <div>
              {profile.strengths.map((strength) => (
                <span key={strength}>✓ {strength}</span>
              ))}
            </div>
            <em>
              Desafio: {profile.challenge}. Este é um perfil do jogo, não um
              diagnóstico médico.
            </em>
          </div>
        </section>
      )}

      {model.hasExams &&
        state.education.isEnrolled &&
        age >= 6 &&
        age <= 18 && (
          <section className={styles.exam}>
            <div className={styles.examHeader}>
              <div>
                <span>AVALIAÇÃO ANUAL OPCIONAL</span>
                <h4>
                  {exam.allowed
                    ? "Escolha como enfrentar a prova"
                    : "Avaliação indisponível agora"}
                </h4>
                <p>
                  {exam.allowed
                    ? "Cada estratégia combina de maneira diferente com disciplina, criatividade, confiança e seu perfil de aprendizagem."
                    : exam.reason}
                </p>
              </div>
              <div>
                <small>HISTÓRICO</small>
                <strong>{state.education.examHistory.length}</strong>
                <span>provas realizadas</span>
              </div>
            </div>
            <div className={styles.examActions}>
              <button
                disabled={disabled || !exam.allowed}
                onClick={() => onExam("prepared")}
              >
                <b>📚 Preparar com calma</b>
                <small>Usa disciplina e custa mais energia</small>
              </button>
              <button
                disabled={disabled || !exam.allowed}
                onClick={() => onExam("creative")}
              >
                <b>💡 Resolver criativamente</b>
                <small>Usa criatividade e confiança</small>
              </button>
              <button
                disabled={disabled || !exam.allowed}
                onClick={() => onExam("quick")}
              >
                <b>⚡ Fazer rapidamente</b>
                <small>Menos energia, resultado mais imprevisível</small>
              </button>
            </div>
            {state.education.examHistory.length > 0 && (
              <div className={styles.lastExam}>
                <span>Último resultado</span>
                <strong>{state.education.examHistory.at(-1)?.score}/100</strong>
                <small>Ano {state.education.examHistory.at(-1)?.year}</small>
              </div>
            )}
          </section>
        )}

      <section className={styles.pathSection}>
        <div className={styles.title}>
          <div>
            <span>TRILHA DE DESENVOLVIMENTO</span>
            <h4>Etapas desta época</h4>
          </div>
        </div>
        <div className={styles.path}>
          {model.stages.map((item, index) => (
            <article
              key={`${item.label}-${item.minAge}`}
              className={
                index === stageIndex
                  ? styles.currentStage
                  : index < stageIndex
                    ? styles.completedStage
                    : ""
              }
            >
              <i>{index < stageIndex ? "✓" : index + 1}</i>
              <div>
                <strong>
                  {translate(item.label) === item.label
                    ? educationActivityLabel(
                        item.label.replace("edu.stage.", ""),
                        locale,
                      )
                    : translate(item.label)}
                </strong>
                <small>
                  {item.minAge}–{item.maxAge} anos
                </small>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
