// GROWUP - AI Interview Evaluator Architecture (ai_interview.js)
// Módulo preparado para avaliação de entrevistas de emprego via IA com resposta em texto livre e fallback local.

class AIInterviewEvaluator {
    constructor(apiEndpoint = null) {
        this.apiEndpoint = apiEndpoint;
        this.maxCharLimit = 500;
    }

    validateInput(text) {
        if (!text || typeof text !== 'string') return { valid: false, error: "Resposta em branco ou inválida." };
        const trimmed = text.trim();
        if (trimmed.length === 0) return { valid: false, error: "Por favor, escreva uma resposta antes de enviar." };
        if (trimmed.length > this.maxCharLimit) return { valid: false, error: `Sua resposta excede o limite máximo de ${this.maxCharLimit} caracteres.` };
        return { valid: true, text: trimmed };
    }

    async evaluateInterview(job, characterState, freeTextResponse = null, selectedOptionIndex = null) {
        // Se foi enviada resposta em texto livre e a API de IA estiver configurada
        if (freeTextResponse !== null && this.apiEndpoint) {
            const validation = this.validateInput(freeTextResponse);
            if (!validation.valid) {
                return { approved: false, score: 0, feedback: validation.error, fallbackUsed: false };
            }

            try {
                const response = await fetch(this.apiEndpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        jobId: job.id,
                        jobTitle: job.title,
                        era: job.era,
                        userResponse: validation.text,
                        characterAttributes: characterState.attributes
                    })
                });

                if (response.ok) {
                    const result = await response.json();
                    return {
                        approved: result.approved,
                        score: result.score,
                        feedback: result.feedback,
                        fallbackUsed: false
                    };
                }
            } catch (err) {
                console.warn("⚠️ API de IA indisponível. Utilizando fallback local...", err);
            }
        }

        // FALLBACK LOCAL: Avaliação baseada nas 4 alternativas + Qualificações do Personagem (Requisito 8)
        return this.evaluateLocalInterview(job, characterState, selectedOptionIndex);
    }

    evaluateLocalInterview(job, characterState, selectedOptionIndex) {
        const options = job.quiz_options || [];
        const chosenOpt = options[selectedOptionIndex] || options[0];

        // Peso da Resposta Selecionada (0 a 40)
        const choiceScore = chosenOpt?.correct ? (chosenOpt.weight || 40) : (chosenOpt?.weight || 10);

        // Ponderação dos Atributos do Personagem (Inteligência, Disciplina, Reputação)
        const attrs = characterState.attributes || {};
        const intContrib = (attrs.intelligence || 50) * 0.25;
        const discContrib = (attrs.discipline || 50) * 0.20;
        const repContrib = (attrs.reputation || 50) * 0.15;

        // Fator aleatório moderado (-5 a +5)
        const randomFactor = Math.floor(Math.random() * 11) - 5;

        const totalScore = Math.floor(choiceScore + intContrib + discContrib + repContrib + randomFactor);
        const passingScore = job.passing_score || 55;
        const approved = totalScore >= passingScore;

        let feedback = "";
        if (approved) {
            feedback = chosenOpt?.feedback_success || `Sua postura e qualificações impressionaram o recrutador! (Pontuação: ${totalScore}/${passingScore})`;
        } else {
            feedback = chosenOpt?.feedback_fail || `Sua resposta ou qualificações não atingiram o nível esperado para o cargo. (Pontuação: ${totalScore}/${passingScore})`;
        }

        return {
            approved,
            score: totalScore,
            passingScore,
            feedback,
            fallbackUsed: true
        };
    }
}

window.AIInterviewEvaluator = AIInterviewEvaluator;
