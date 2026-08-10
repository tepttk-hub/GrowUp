/**
 * InterviewSystem.js
 * Modern job interview scoring system with 3 sequential questions.
 * Passing score: 90 out of 120 (75%).
 * Score values are hidden before choice selection.
 */

export const INTERVIEW_QUESTIONS = [
  {
    question: "Como você lida com prazos apertados sob alta pressão?",
    options: [
      { text: "Priorizo tarefas críticas e comunico o progresso com transparência.", score: 40 },
      { text: "Trabalho até mais tarde para entregar o máximo possível.", score: 25 },
      { text: "Peço para adiar o prazo para não me estressar.", score: 10 }
    ]
  },
  {
    question: "Qual é o seu posicionamento diante de feedbacks construtivos?",
    options: [
      { text: "Absorvo a crítica, analiso os pontos de melhoria e ajusto minha prática.", score: 40 },
      { text: "Escuto com atenção, mas mantenho minha forma habitual de trabalhar.", score: 25 },
      { text: "Fico desconfortável e tento justificar meus erros.", score: 10 }
    ]
  },
  {
    question: "Como você reage quando um colega de equipe comete um erro num projeto?",
    options: [
      { text: "Ofereço apoio para corrigir a falha e evitar repetições no futuro.", score: 40 },
      { text: "Aviso o gestor para que a responsabilidade seja atribuída corretamente.", score: 25 },
      { text: "Ignoro e foco apenas na minha parte do trabalho.", score: 10 }
    ]
  }
];

export class InterviewSystem {
  static PASSING_SCORE = 90;
  static MAXIMUM_SCORE = 120;

  static generateSession(job) {
    return {
      jobId: job.id,
      jobTitle: job.title,
      currentQuestionIndex: 0,
      scores: [],
      questions: JSON.parse(JSON.stringify(INTERVIEW_QUESTIONS))
    };
  }

  static submitAnswer(session, optionIndex) {
    if (!session || session.currentQuestionIndex >= session.questions.length) {
      return { completed: true };
    }

    const currentQ = session.questions[session.currentQuestionIndex];
    const selectedOption = currentQ.options[optionIndex] || currentQ.options[2];
    
    session.scores.push(selectedOption.score);
    session.currentQuestionIndex += 1;

    const completed = session.currentQuestionIndex >= session.questions.length;
    let totalScore = 0;
    let approved = false;

    if (completed) {
      totalScore = session.scores.reduce((a, b) => a + b, 0);
      approved = totalScore >= this.PASSING_SCORE;
    }

    return {
      completed,
      scoreAdded: selectedOption.score,
      currentQuestionIndex: session.currentQuestionIndex,
      totalScore,
      approved
    };
  }
}
