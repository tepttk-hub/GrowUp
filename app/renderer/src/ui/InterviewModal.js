/**
 * InterviewModal.js
 * Modal interface for sequential job interview questions.
 */

import { InGameModal } from "./InGameModal.js";
import { InterviewSystem } from "../careers/InterviewSystem.js";
import { SaveManager } from "../persistence/SaveManager.js";

export class InterviewModal {
  static startInterview(gameState, job, onComplete) {
    const session = InterviewSystem.generateSession(job);
    this.renderQuestion(gameState, job, session, onComplete);
  }

  static renderQuestion(gameState, job, session, onComplete) {
    const currentQ = session.questions[session.currentQuestionIndex];

    const choices = currentQ.options.map((opt, idx) => ({
      text: opt.text,
      callback: () => {
        const result = InterviewSystem.submitAnswer(session, idx);
        if (result.completed) {
          if (result.approved) {
            gameState.job = {
              jobId: job.id,
              title: job.title,
              dailySalary: job.dailySalary,
              hiredDate: { ...gameState.currentDate }
            };
            gameState.timeline.push({
              year: gameState.currentDate.year,
              age: gameState.exactAge.years,
              title: "Novo Emprego",
              description: `Aprovado na entrevista para ${job.title} com pontuação ${result.totalScore}/120.`
            });
            SaveManager.saveGame(gameState);

            InGameModal.show({
              title: "Aprovado na Entrevista!",
              message: `Parabéns! Sua pontuação foi de ${result.totalScore}/120 (${Math.round((result.totalScore/120)*100)}%). Você foi contratado para ${job.title}.`
            });
          } else {
            InGameModal.show({
              title: "Candidatura Recusada",
              message: `Infelizmente sua pontuação foi de ${result.totalScore}/120 (${Math.round((result.totalScore/120)*100)}%). O mínimo necessário era 90 pontos (75%).`
            });
          }
          if (onComplete) onComplete(result);
        } else {
          // Render next question
          this.renderQuestion(gameState, job, session, onComplete);
        }
      }
    }));

    InGameModal.show({
      title: `Entrevista: ${job.title} (${session.currentQuestionIndex + 1}/3)`,
      message: currentQ.question,
      choices
    });
  }
}
