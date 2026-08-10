/**
 * GROWUP — Education & School System (v4.6)
 * Manages school enrollment, attendance, performance, exams, active school choices,
 * and work vs school schedule conflicts (ages 16–18).
 */
class EducationSystem {
    constructor(engine) {
        this.engine = engine;
    }

    /**
     * Process daily school step for enrolled students aged 6 to 18
     */
    processSchoolDay(state, dayOfWeek) {
        if (state.ageYears < 6 || state.ageYears > 18) return;
        if (!state.isAlive) return;

        const eduType = typeof HistoricalValidator !== 'undefined'
            ? HistoricalValidator.getEducationSystemType(state.year, state.birthRegion || 'Brasil', state.socialClass || 'media')
            : 'FORMAL_SCHOOL';

        // Em eras sem escola formal (ex: Idade da Pedra, Média camponesa), a educação é informal
        if (eduType !== 'FORMAL_SCHOOL') {
            if (!state.educationHistory) state.educationHistory = [];
            if (state.ageYears === 6 && !state.educationHistory.some(h => h.age === 6)) {
                const desc = HistoricalValidator.getEducationDescription(state.year, state.birthRegion || 'Brasil', state.socialClass || 'media');
                state.educationHistory.push({
                    year: state.year,
                    age: state.ageYears,
                    action: `${desc.title}`
                });
            }
            return;
        }

        // Initialize school state if not present
        if (!state.schoolState) {
            this.enrollStudent(state);
        }

        const school = state.schoolState;
        if (!school.isEnrolled) return;

        // School operates Monday to Friday (dayOfWeek 1 to 5)
        const isSchoolDay = dayOfWeek >= 1 && dayOfWeek <= 5;
        if (!isSchoolDay) return;

        school.totalSchoolDays = (school.totalSchoolDays || 0) + 1;

        // Check for Schedule Conflict if character is working (ages 16–18)
        if (state.ageYears >= 16 && state.job && state.job !== "Nenhum") {
            if (Math.random() < 0.20) {
                this.triggerWorkSchoolConflict(state);
                return;
            }
        }

        school.attendedDays = (school.attendedDays || 0) + 1;
        school.attendanceRate = Math.round((school.attendedDays / school.totalSchoolDays) * 100);

        // Daily performance drift influenced by intelligence & discipline
        const attrs = state.attributes || {};
        const bonus = ((attrs.intelligence || 50) + (attrs.discipline || 50)) / 200;
        const dailyPerfDelta = (Math.random() * 0.4 + 0.1) * bonus;
        school.performance = Math.min(100, Math.max(10, (school.performance || 60) + dailyPerfDelta));

        // Graduation check at age 18
        if (state.ageYears >= 18 && !school.hasGraduated) {
            this.graduateStudent(state);
        }
    }

    triggerWorkSchoolConflict(state) {
        const school = state.schoolState;
        const eventData = {
            id: 'evt_school_work_conflict',
            title: '⚠️ Conflito de Horário: Escola vs Trabalho',
            icon: '⏰',
            description: `Seu turno de trabalho como "${state.job}" coincide exatamente com o horário das aulas de prova da escola hoje. Como deseja proceder?`
        };

        const modalOptions = [
            {
                text: '🏫 Priorizar Aulas e Exame na Escola (Faltar ao Trabalho)',
                action: () => {
                    school.attendedDays = (school.attendedDays || 0) + 1;
                    school.attendanceRate = Math.round((school.attendedDays / school.totalSchoolDays) * 100);
                    school.performance = Math.min(100, (school.performance || 70) + 5);
                    state.jobPerformance = Math.max(0, (state.jobPerformance || 50) - 15);
                    this.engine.addTimelineLog(`🏫 Você priorizou as aulas na escola! Desempenho escolar subiu, mas o supervisor do trabalho descontou sua ausência.`);
                }
            },
            {
                text: '💼 Priorizar Turno de Trabalho (Faltar à Escola)',
                action: () => {
                    school.attendanceRate = Math.round(((school.attendedDays || 0) / school.totalSchoolDays) * 100);
                    school.performance = Math.max(10, (school.performance || 70) - 8);
                    state.money += state.jobSalary || 50;
                    state.jobPerformance = Math.min(100, (state.jobPerformance || 50) + 10);
                    this.engine.addTimelineLog(`💼 Você cumpriu seu turno no trabalho! Recebeu +$${state.jobSalary}, mas sua frequência escolar e nota sofreram impacto.`);
                }
            }
        ];

        state.pendingEvent = eventData;
        if (this.engine.setAdvanceButtonsEnabled) this.engine.setAdvanceButtonsEnabled(false);

        if (window.gameModal) {
            window.gameModal.show({
                title: eventData.title,
                icon: eventData.icon,
                description: eventData.description,
                options: modalOptions
            });
        }
    }

    enrollStudent(state) {
        const isSecondary = state.ageYears >= 12;
        const institution = isSecondary
            ? (state.currentEra === 'ModernAge' ? 'Colégio Estadual de Ensino Médio' : 'Escola de Formação Secundária')
            : (state.currentEra === 'ModernAge' ? 'Escola Primária Municipal' : 'Escola Básica Comunitária');

        state.schoolState = {
            isEnrolled: true,
            institution: institution,
            gradeLevel: isSecondary ? `${state.ageYears - 11}º Ano do Ensino Médio` : `${state.ageYears - 5}º Ano Primário`,
            performance: 75,
            attendanceRate: 100,
            totalSchoolDays: 0,
            attendedDays: 0,
            hasGraduated: false,
            diploma: state.education || 'primary'
        };

        if (!state.educationHistory) state.educationHistory = [];
        state.educationHistory.push({
            year: state.year,
            age: state.ageYears,
            action: `Matriculado em ${institution}`
        });
    }

    graduateStudent(state) {
        if (!state.schoolState) return;
        state.schoolState.hasGraduated = true;
        state.schoolState.isEnrolled = false;
        state.schoolState.diploma = 'secondary';
        state.education = 'secondary';

        if (!state.educationHistory) state.educationHistory = [];
        state.educationHistory.push({
            year: state.year,
            age: state.ageYears,
            action: `Formatura com Diploma do Ensino Médio (Nota Final: ${Math.round(state.schoolState.performance)})`
        });

        if (window.gameModal) {
            window.gameModal.show({
                title: '🎓 Formatura Concluída!',
                icon: '🎓',
                description: `Parabéns! Você completou o Ensino Médio aos 18 anos de idade na instituição ${state.schoolState.institution}.`,
                details: `Nota Final: ${Math.round(state.schoolState.performance)}/100 | Frequência: ${state.schoolState.attendanceRate}%\nAgora você possui o Diploma do Ensino Médio necessário para carreiras qualificadas e de escritório!`,
                confirmText: 'Celebrar Formatura'
            });
        }
    }

    renderSchoolUI(state) {
        const container = document.getElementById('schoolPanelContainer');
        if (!container) return;

        if (state.ageYears < 6) {
            container.innerHTML = `
                <div class="card-option-btn" style="text-align:center; padding:30px;">
                    <div style="font-size:2.5rem; margin-bottom:10px;">🧸</div>
                    <b>Infância Pré-Escolar</b>
                    <div style="font-size:0.85rem; color:var(--text-muted); margin-top:6px;">
                        A vida escolar iniciará aos 6 anos de idade (quando disponível na era).
                    </div>
                </div>
            `;
            return;
        }

        const eduType = typeof HistoricalValidator !== 'undefined'
            ? HistoricalValidator.getEducationSystemType(state.year, state.birthRegion || 'Brasil', state.socialClass || 'media')
            : 'FORMAL_SCHOOL';

        if (eduType !== 'FORMAL_SCHOOL') {
            const desc = HistoricalValidator.getEducationDescription(state.year, state.birthRegion || 'Brasil', state.socialClass || 'media');
            container.innerHTML = `
                <div class="card-option-btn" style="text-align:center; padding:24px; margin-bottom:16px;">
                    <div style="font-size:2.5rem; margin-bottom:10px;">${desc.icon}</div>
                    <h3 style="color:var(--accent-gold); margin-bottom:8px;">${desc.title}</h3>
                    <p style="font-size:0.9rem; color:var(--text-body); line-height:1.5;">${desc.description}</p>
                </div>
                <div class="panel-header">📜 Histórico de Aprendizado</div>
                <div style="background:rgba(0,0,0,0.2); padding:12px; border-radius:8px;">
                    ${(state.educationHistory || []).map(h => `<div style="font-size:0.8rem; color:var(--text-muted);">• Ano ${h.year} (${h.age} anos): ${h.action}</div>`).join('') || '<div style="font-size:0.8rem; color:var(--text-muted);">Tradição oral e aprendizado diário.</div>'}
                </div>
            `;
            return;
        }

        const school = state.schoolState || {
            institution: 'Escola Básica',
            gradeLevel: 'Em Andamento',
            performance: 75,
            attendanceRate: 100,
            hasGraduated: state.ageYears >= 18
        };

        const historyLines = (state.educationHistory || []).map(h => 
            `<div style="font-size:0.8rem; color:var(--text-muted);">• Ano ${h.year} (${h.age} anos): ${h.action}</div>`
        ).join('');

        container.innerHTML = `
            <div class="card-option-btn" style="margin-bottom:12px;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <div>
                        <h4 style="margin:0; font-size:1.1rem; color:var(--accent-gold);">🏫 ${school.institution}</h4>
                        <div style="font-size:0.85rem; color:var(--text-muted);">${school.gradeLevel} ${school.hasGraduated ? '(Concluído 🎓)' : ''}</div>
                    </div>
                    <span class="badge" style="background:var(--accent-gold); color:#000; font-weight:700;">
                        ${school.hasGraduated ? 'Diploma Obtido' : 'Em Cursamento'}
                    </span>
                </div>
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:16px;">
                <div style="background:rgba(255,255,255,0.04); padding:12px; border-radius:8px; text-align:center;">
                    <div style="font-size:0.75rem; color:var(--text-muted);">Desempenho Escolar</div>
                    <div style="font-size:1.4rem; font-weight:700; color:var(--accent-gold);">${Math.round(school.performance)}/100</div>
                </div>
                <div style="background:rgba(255,255,255,0.04); padding:12px; border-radius:8px; text-align:center;">
                    <div style="font-size:0.75rem; color:var(--text-muted);">Frequência de Aulas</div>
                    <div style="font-size:1.4rem; font-weight:700; color:#38b2ac;">${Math.round(school.attendanceRate)}%</div>
                </div>
            </div>

            <div class="panel-header" style="margin-top:16px;">📜 Histórico Acadêmico</div>
            <div style="background:rgba(0,0,0,0.2); padding:12px; border-radius:8px;">
                ${historyLines || '<div style="font-size:0.8rem; color:var(--text-muted);">Nenhum registro anterior.</div>'}
            </div>
        `;
    }
}

window.EducationSystem = EducationSystem;
