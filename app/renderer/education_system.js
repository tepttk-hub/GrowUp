/**
 * GROWUP — Education, Skills & Habit System (v7.0)
 * Manages school enrollment, era-adapted apprenticeships, active study actions,
 * school clubs, daily activity limits, and skill progression.
 */
class EducationSystem {
    constructor(engine) {
        this.engine = engine;
    }

    /**
     * Process daily school/training step for enrolled students aged 6 to 18
     */
    processSchoolDay(state, dayOfWeek) {
        if (state.ageYears < 6 || state.ageYears > 18) return;
        if (!state.isAlive) return;

        // Initialize school state if not present
        if (!state.schoolState) {
            this.enrollStudent(state);
        }

        const school = state.schoolState;
        if (!school.isEnrolled) return;

        // Operate Monday to Friday (dayOfWeek 1 to 5)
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
            title: '⚠️ Conflito de Horário: Educação vs Trabalho',
            icon: '⏰',
            description: `Seu turno de trabalho como "${state.job}" coincide exatamente com o horário das atividades de treinamento/aulas de hoje. Como deseja proceder?`
        };

        const modalOptions = [
            {
                text: '🏫 Priorizar Aulas e Treinamento (Faltar ao Trabalho)',
                action: () => {
                    school.attendedDays = (school.attendedDays || 0) + 1;
                    school.attendanceRate = Math.round((school.attendedDays / school.totalSchoolDays) * 100);
                    school.performance = Math.min(100, (school.performance || 70) + 5);
                    state.jobPerformance = Math.max(0, (state.jobPerformance || 50) - 15);
                    this.engine.addTimelineLog(`🏫 Você priorizou o treinamento/estudos! O supervisor descontou sua ausência.`);
                }
            },
            {
                text: '💼 Priorizar Turno de Trabalho (Faltar às Aulas)',
                action: () => {
                    school.attendanceRate = Math.round(((school.attendedDays || 0) / school.totalSchoolDays) * 100);
                    school.performance = Math.max(10, (school.performance || 70) - 8);
                    state.money += state.jobSalary || 50;
                    state.jobPerformance = Math.min(100, (state.jobPerformance || 50) + 10);
                    this.engine.addTimelineLog(`💼 Você cumpriu seu turno no trabalho! Recebeu +$${state.jobSalary}, mas sua frequência escolar/treinamento sofreu impacto.`);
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

    getEraEducationTitle(era) {
        switch (era) {
            case 'AgeOfExploration': return '⛵ Aprendizado Marítimo & Guildas Náuticas';
            case 'MiddleAges': return '🏰 Instrução Feudal & Ofícios da Guilda';
            case 'StoneAge': return '🦣 Tradição Oral & Sobrevivência Tribal';
            case 'IndustrialAge': return '🏭 Escola Técnica & Instrução Industrial';
            case 'ModernAge':
            default: return '🎓 Vida Escolar & Formação Acadêmica';
        }
    }

    enrollStudent(state) {
        const isSecondary = state.ageYears >= 12;
        let institution = '';

        if (state.currentEra === 'AgeOfExploration') {
            institution = isSecondary ? 'Escola de Cartografia & Pilotagem da Armada' : 'Instrução Mercante da Casa de Contratação';
        } else if (state.currentEra === 'MiddleAges') {
            institution = isSecondary ? 'Guilda de Artesãos & Estudo Hermético' : 'Aprendizado no Monastério da Vila';
        } else if (state.currentEra === 'StoneAge') {
            institution = 'Círculo de Tradição Oral da Tribo';
        } else {
            institution = isSecondary
                ? (state.currentEra === 'ModernAge' ? 'Colégio Estadual de Ensino Médio' : 'Escola de Formação Secundária')
                : (state.currentEra === 'ModernAge' ? 'Escola Primária Municipal' : 'Escola Básica Comunitária');
        }

        state.schoolState = {
            isEnrolled: true,
            institution: institution,
            gradeLevel: isSecondary ? `${state.ageYears - 11}º Ano` : `${state.ageYears - 5}º Ano`,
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
            action: `Conclusão da Formação (Nota Final: ${Math.round(state.schoolState.performance)})`
        });

        if (window.gameModal) {
            window.gameModal.show({
                title: '🎓 Formação Concluída!',
                icon: '🎓',
                description: `Parabéns! Você completou sua formação aos 18 anos de idade na instituição ${state.schoolState.institution}.`,
                details: `Nota Final: ${Math.round(state.schoolState.performance)}/100 | Frequência: ${state.schoolState.attendanceRate}%\nAgora você possui a formação necessária para carreiras qualificadas!`,
                confirmText: 'Celebrar Conclusão'
            });
        }
    }

    performActivity(state, actId) {
        if (!state.attributes) return;
        if (!state.dailyActivityCounts) state.dailyActivityCounts = {};

        const todayKey = `${state.day}_${actId}`;
        const count = state.dailyActivityCounts[todayKey] || 0;
        if (count >= 1) {
            if (window.gameModal) {
                window.gameModal.show({
                    title: '⏳ Cooldown de Atividade',
                    icon: '⏳',
                    description: 'Você já praticou esta atividade hoje. Avance o tempo para recuperar energia.',
                    confirmText: 'Entendido'
                });
            }
            return;
        }

        const activities = {
            study_math: { title: 'Estudar Matemática', costEnergy: 10, skill: 'mathematics', xp: 25, desc: 'Pode melhorar Matemática e Raciocínio Lógico.' },
            study_navigation: { title: 'Estudar Navegação & Cartografia', costEnergy: 12, skill: 'navigation', xp: 30, desc: 'Pode melhorar Navegação Náutica e Cartografia.' },
            read_literature: { title: 'Ler Literatura & Histórias', costEnergy: 8, skill: 'literacy', xp: 20, desc: 'Pode melhorar Alfabetização e Escrita.' },
            practice_sports: { title: 'Praticar Esportes / Exercícios', costEnergy: 15, skill: 'physical_conditioning', xp: 30, desc: 'Pode melhorar Condicionamento Físico e Saúde.' },
            join_debate: { title: 'Clube de Debate & Oratória', costEnergy: 10, skill: 'public_speaking', xp: 25, desc: 'Pode melhorar Oratória e Liderança.' },
            craft_practice: { title: 'Prática de Artesanato & Ofícios', costEnergy: 12, skill: 'craftsmanship', xp: 25, desc: 'Pode melhorar Artesanato e Engenharia.' }
        };

        const act = activities[actId];
        if (!act) return;

        if (state.attributes.energy < act.costEnergy) {
            if (window.gameModal) {
                window.gameModal.show({
                    title: '⚡ Cansaço Acumulado',
                    icon: '⚡',
                    description: `Energia insuficiente (Necessário: ${act.costEnergy}%). Avance o tempo para descansar.`,
                    confirmText: 'Entendido'
                });
            }
            return;
        }

        state.attributes.energy = Math.max(0, state.attributes.energy - act.costEnergy);
        state.dailyActivityCounts[todayKey] = count + 1;

        if (this.engine.addSkillExperience) {
            this.engine.addSkillExperience(act.skill, act.xp);
        }

        if (state.schoolState && state.schoolState.isEnrolled) {
            state.schoolState.performance = Math.min(100, (state.schoolState.performance || 70) + 2);
        }

        this.engine.addTimelineLog(`📝 Atividade Realizada: ${act.title} (${act.desc})`);
        this.engine.updateUI();
    }

    renderSchoolUI(state) {
        const container = document.getElementById('schoolPanelContainer');
        const headerEl = document.getElementById('schoolPanelHeader');
        if (!container) return;

        const eraTitle = this.getEraEducationTitle(state.currentEra);
        if (headerEl) headerEl.innerText = eraTitle;

        if (state.ageYears < 6) {
            container.innerHTML = `
                <div class="card-option-btn" style="text-align:center; padding:30px;">
                    <div style="font-size:2.5rem; margin-bottom:10px;">🧸</div>
                    <b>Infância Pré-Escolar</b>
                    <div style="font-size:0.85rem; color:var(--text-muted); margin-top:6px;">
                        A vida de estudos e treinamento iniciará aos 6 anos de idade.
                    </div>
                </div>
            `;
            return;
        }

        const school = state.schoolState || {
            institution: 'Formação Básica',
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
                        ${school.hasGraduated ? 'Formação Concluída' : 'Em Cursamento'}
                    </span>
                </div>
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:16px;">
                <div style="background:rgba(255,255,255,0.04); padding:12px; border-radius:8px; text-align:center;">
                    <div style="font-size:0.75rem; color:var(--text-muted);">Desempenho / Nota</div>
                    <div style="font-size:1.4rem; font-weight:700; color:var(--accent-gold);">${Math.round(school.performance)}/100</div>
                </div>
                <div style="background:rgba(255,255,255,0.04); padding:12px; border-radius:8px; text-align:center;">
                    <div style="font-size:0.75rem; color:var(--text-muted);">Frequência / Presença</div>
                    <div style="font-size:1.4rem; font-weight:700; color:#38b2ac;">${Math.round(school.attendanceRate)}%</div>
                </div>
            </div>

            <div class="panel-header">📚 Atividades & Estudos Práticos de Hoje</div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:10px; margin-bottom:16px;">
                <button class="card-option-btn btn-act-math" style="text-align:left;">
                    <b>📐 Estudar Matemática</b>
                    <div style="font-size:0.75rem; color:var(--text-muted);">Gasta 10% Energia · Melhora Matemática</div>
                </button>
                <button class="card-option-btn btn-act-nav" style="text-align:left;">
                    <b>⛵ Navegação & Cartografia</b>
                    <div style="font-size:0.75rem; color:var(--text-muted);">Gasta 12% Energia · Melhora Navegação</div>
                </button>
                <button class="card-option-btn btn-act-lit" style="text-align:left;">
                    <b>📖 Ler Literatura</b>
                    <div style="font-size:0.75rem; color:var(--text-muted);">Gasta 8% Energia · Melhora Alfabetização</div>
                </button>
                <button class="card-option-btn btn-act-sport" style="text-align:left;">
                    <b>⚽ Praticar Esportes</b>
                    <div style="font-size:0.75rem; color:var(--text-muted);">Gasta 15% Energia · Melhora Físico</div>
                </button>
                <button class="card-option-btn btn-act-debate" style="text-align:left;">
                    <b>🗣️ Clube de Debate</b>
                    <div style="font-size:0.75rem; color:var(--text-muted);">Gasta 10% Energia · Melhora Oratória</div>
                </button>
                <button class="card-option-btn btn-act-craft" style="text-align:left;">
                    <b>🔨 Prática de Ofícios</b>
                    <div style="font-size:0.75rem; color:var(--text-muted);">Gasta 12% Energia · Melhora Artesanato</div>
                </button>
            </div>

            <div class="panel-header" style="margin-top:16px;">📜 Histórico Acadêmico</div>
            <div style="background:rgba(0,0,0,0.2); padding:12px; border-radius:8px;">
                ${historyLines || '<div style="font-size:0.8rem; color:var(--text-muted);">Nenhum registro anterior.</div>'}
            </div>
        `;

        container.querySelector('.btn-act-math').addEventListener('click', () => this.performActivity(state, 'study_math'));
        container.querySelector('.btn-act-nav').addEventListener('click', () => this.performActivity(state, 'study_navigation'));
        container.querySelector('.btn-act-lit').addEventListener('click', () => this.performActivity(state, 'read_literature'));
        container.querySelector('.btn-act-sport').addEventListener('click', () => this.performActivity(state, 'practice_sports'));
        container.querySelector('.btn-act-debate').addEventListener('click', () => this.performActivity(state, 'join_debate'));
        container.querySelector('.btn-act-craft').addEventListener('click', () => this.performActivity(state, 'craft_practice'));
    }
}

window.EducationSystem = EducationSystem;
