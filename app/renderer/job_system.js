/**
 * GROWUP — Job & Employment System (v4.6)
 * Enforces Age 16+ restriction, education prerequisites, and 3-question sequential interviews.
 * Scoring: Strong (40 pts), Acceptable (25 pts), Poor (10 pts). Max 120. Passing >= 90.
 */
class JobSystem {
    constructor(engine) {
        this.engine = engine;
        this.currentInterview = null;
    }

    /**
     * Check if a character can apply for a specific job
     */
    canApply(state, job) {
        if (!state.isAlive) {
            return { allowed: false, reason: 'O personagem não está vivo.' };
        }

        // 1. Strict Age 16+ restriction
        if (state.ageYears < 16) {
            return { allowed: false, reason: 'O mercado de trabalho fica disponível a partir dos 16 anos de idade.' };
        }

        // 2. Specific job minimum age requirement
        const minAge = job.min_age || 16;
        if (state.ageYears < minAge) {
            return { allowed: false, reason: `Esta profissão exige idade mínima de ${minAge} anos.` };
        }

        // 3. Education prerequisite check
        if (job.req_education === 'secondary' && state.education !== 'secondary') {
            return { allowed: false, reason: 'Esta profissão exige Diploma do Ensino Médio. Conclua seus estudos aos 18 anos.' };
        }

        // 4. Skill prerequisite check
        if (job.req_skills) {
            const userSkills = state.skills || {};
            for (const [sk, reqLvl] of Object.entries(job.req_skills)) {
                const userLvl = userSkills[sk] || 0;
                if (userLvl < reqLvl) {
                    const skillName = this.engine.getSkillName ? this.engine.getSkillName(sk) : sk;
                    return { allowed: false, reason: `Exige a habilidade ${skillName} no Nível ${reqLvl} (Seu nível atual: ${userLvl}).` };
                }
            }
        }

        // 5. Attribute checks
        const attrs = state.attributes || {};
        if (job.min_health && (attrs.health || 0) < job.min_health) {
            return { allowed: false, reason: `Saúde insuficiente (Mínimo: ${job.min_health}).` };
        }
        if (job.min_intelligence && (attrs.intelligence || 0) < job.min_intelligence) {
            return { allowed: false, reason: `Inteligência insuficiente (Mínimo: ${job.min_intelligence}).` };
        }

        return { allowed: true, reason: 'Elegível' };
    }

    /**
     * Apply for a job using the 3-question sequential interview system
     */
    applyForJob(state, job) {
        const check = this.canApply(state, job);
        if (!check.allowed) {
            if (window.gameModal) {
                window.gameModal.show({
                    title: '🔒 Candidatura Não Permitida',
                    icon: '🔒',
                    description: check.reason,
                    confirmText: 'Entendido'
                });
            }
            return false;
        }

        // Entry-level StoneAge manual jobs without quiz
        if (!job.interview_questions || job.interview_questions.length === 0) {
            return this.hireDirectly(state, job);
        }

        // Start 3-Question Sequential Interview Flow
        this.currentInterview = {
            job: job,
            questionIndex: 0,
            scores: [],
            totalScore: 0
        };

        this.renderInterviewQuestion(state);
        return true;
    }

    renderInterviewQuestion(state) {
        if (!this.currentInterview) return;
        const { job, questionIndex, scores } = this.currentInterview;
        const qData = job.interview_questions[questionIndex];

        if (!qData) {
            this.evaluateFinalInterview(state);
            return;
        }

        const modalOptions = qData.options.map(opt => ({
            text: opt.text,
            action: () => {
                scores.push(opt.points || 10);
                this.currentInterview.questionIndex += 1;
                if (this.currentInterview.questionIndex < job.interview_questions.length) {
                    this.renderInterviewQuestion(state);
                } else {
                    this.evaluateFinalInterview(state);
                }
            }
        }));

        if (window.gameModal) {
            window.gameModal.show({
                title: `👔 Entrevista: ${job.title}`,
                icon: '💼',
                description: `[Pergunta ${questionIndex + 1} de 3]\n\n${qData.question}`,
                options: modalOptions
            });
        }
    }

    evaluateFinalInterview(state) {
        if (!this.currentInterview) return;
        const { job, scores } = this.currentInterview;
        const totalScore = scores.reduce((sum, pts) => sum + pts, 0);
        this.currentInterview = null;

        // Passing threshold >= 90 out of 120 (75%)
        const isApproved = totalScore >= 90;

        if (isApproved) {
            state.job = job.title;
            state.jobId = job.id;
            state.jobLevel = 1;
            state.jobPerformance = 50;
            state.jobSalary = job.daily_salary || job.salary || 50;

            if (window.gameModal) {
                window.gameModal.show({
                    title: '✅ APROVADO NA ENTREVISTA!',
                    icon: '🎉',
                    description: `Parabéns! Sua pontuação final foi ${totalScore}/120 pontos (Mínimo: 90).\nVocê foi contratado para o cargo de ${job.title}!`,
                    details: `Salário diário: +$${state.jobSalary} por turno trabalhado.`,
                    confirmText: 'Assumir Cargo'
                });
            }
        } else {
            if (window.gameModal) {
                window.gameModal.show({
                    title: '❌ REPROVADO NA ENTREVISTA',
                    icon: '💼',
                    description: `Sua pontuação final foi de ${totalScore}/120 pontos (Mínimo necessário: 90 pontos).\nVocê não atendeu aos critérios mínimos de seleção para ${job.title}.`,
                    details: 'Estude, melhore sua disciplina e tente novamente em outras vagas.',
                    confirmText: 'Entendido'
                });
            }
        }

        if (this.engine.updateUI) this.engine.updateUI();
    }

    checkPromotion(state) {
        if (!state.job || state.job === "Nenhum") return;
        if ((state.jobPerformance || 0) >= 100) {
            state.jobLevel = (state.jobLevel || 1) + 1;
            state.jobPerformance = 60;
            const salaryBonus = Math.floor(state.jobSalary * 0.25);
            state.jobSalary += salaryBonus;

            if (this.engine.addTimelineLog) {
                this.engine.addTimelineLog(`⭐ PROMOÇÃO DE CARREIRA! Você subiu de nível no cargo de ${state.job}! Novo salário: +$${state.jobSalary}/dia.`);
            }

            if (typeof window !== 'undefined' && window.gameModal) {
                window.gameModal.show({
                    title: '⭐ PROMOÇÃO DE CARREIRA!',
                    icon: '🚀',
                    description: `Devido ao seu excelente desempenho profissional, você foi promovido no cargo de ${state.job}!`,
                    details: `Seu salário subiu em +$${salaryBonus} (Novo Salário: $${state.jobSalary}/dia).`,
                    confirmText: 'Continuar Progredindo'
                });
            }
        }
    }

    hireDirectly(state, job) {
        state.job = job.title;
        state.jobId = job.id;
        state.jobSalary = job.daily_salary || job.salary || 50;

        if (window.gameModal) {
            window.gameModal.show({
                title: '✅ Contratado!',
                icon: '💼',
                description: `Você ingressou como ${job.title}!`,
                details: `Salário por turno trabalhado: +$${state.jobSalary}.`,
                confirmText: 'Entendido'
            });
        }
        if (this.engine.updateUI) this.engine.updateUI();
        return true;
    }

    renderJobsUI(state, containerEl) {
        if (!containerEl) return;
        containerEl.innerHTML = '';

        if (state.ageYears < 16) {
            containerEl.innerHTML = `
                <div class="card-option-btn" style="text-align:center; padding:30px; opacity:0.8;">
                    <div style="font-size:2.5rem; margin-bottom:10px;">🔒</div>
                    <b style="color:var(--accent-gold);">Mercado de Trabalho Bloqueado</b>
                    <div style="font-size:0.85rem; color:var(--text-muted); margin-top:8px;">
                        O mercado de trabalho e candidatura a empregos ficam disponíveis a partir dos <b>16 anos de idade</b>.
                    </div>
                </div>
            `;
            return;
        }

        const eraJobs = (this.engine.jobsData || []).filter(j => {
            if (j.era !== state.currentEra) return false;
            if (typeof HistoricalValidator !== 'undefined') {
                const jobKey = j.id || j.title;
                if (!HistoricalValidator.isAvailable(jobKey, state.year, state.socialClass || 'media', state.birthRegion || 'Brasil')) {
                    return false;
                }
            }
            return true;
        });
        if (eraJobs.length === 0) {
            containerEl.innerHTML = '<div style="color:var(--text-muted);">Nenhuma vaga aberta nesta era.</div>';
            return;
        }

        eraJobs.forEach(job => {
            const isCurrent = state.job === job.title;
            const eligibility = this.canApply(state, job);

            let reqSkillStr = '';
            if (job.req_skills) {
                reqSkillStr = Object.entries(job.req_skills).map(([sk, lvl]) => {
                    const skName = this.engine.getSkillName ? this.engine.getSkillName(sk) : sk;
                    return `${skName} Nível ${lvl}`;
                }).join(' · ');
            }

            const card = document.createElement('div');
            card.className = 'card-option-btn';
            card.style.marginBottom = '10px';
            card.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <div>
                        <b>${job.title}</b> ${isCurrent ? '<span style="color:var(--accent-gold); font-size:0.75rem;">(Cargo Atual)</span>' : ''}
                        <div style="font-size:0.75rem; color:var(--text-muted);">${job.description || ''}</div>
                        ${job.req_education ? `<div style="font-size:0.7rem; color:#ecc94b; margin-top:2px;">Exige: Diploma Ensino Médio</div>` : ''}
                        ${reqSkillStr ? `<div style="font-size:0.7rem; color:#e67e22; margin-top:2px;">Requer Habilidades: ${reqSkillStr}</div>` : ''}
                        ${!isCurrent && !eligibility.allowed ? `<div style="font-size:0.7rem; color:#e74c3c; margin-top:2px;">🔒 ${eligibility.reason}</div>` : ''}
                    </div>
                    <div style="text-align:right;">
                        <span style="color:var(--accent-gold); font-weight:700;">+$${job.daily_salary || job.salary}/dia</span>
                        <button class="btn-time" style="margin-top:6px; display:block; width:100%;" ${isCurrent || !eligibility.allowed ? 'disabled' : ''}>
                            ${isCurrent ? 'Empregado' : (eligibility.allowed ? 'Candidatar-se' : 'Bloqueado')}
                        </button>
                    </div>
                </div>
            `;

            if (!isCurrent && eligibility.allowed) {
                card.querySelector('button').addEventListener('click', () => this.applyForJob(state, job));
            }
            containerEl.appendChild(card);
        });
    }
}

if (typeof window !== 'undefined') {
    window.JobSystem = JobSystem;
}

if (typeof module !== 'undefined') {
    module.exports = { JobSystem };
}
