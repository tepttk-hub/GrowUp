// GROWUP - Engine & Systems Manager (Phase 2 Expanded + Job Tab + Interview System)

class GrowUpGameEngine {
    constructor() {
        this.erasData = [];
        this.eventsData = [];
        this.jobsData = [];
        this.figuresData = [];
        this.demographicsData = null;
        
        this.state = {
            playerName: "Aruan",
            playerSurname: "do Vale",
            currentEra: "StoneAge",
            year: -10000,
            day: 1,
            ageYears: 0,
            isAlive: true,
            job: "Nenhum",
            jobPerformance: 0,
            jobSalary: 0,
            gender: "masculino",
            socialClass: "media",
            familyType: "pequena",
            skinColor: "#FFE0BD",
            money: 50,
            
            attributes: {
                health: 100,
                intelligence: 50,
                happiness: 80,
                appearance: 60,
                energy: 100,
                reputation: 50,
                discipline: 50,
                luck: 50
            },

            relationship: {
                isMarried: false,
                spouseName: null,
                childrenCount: 0
            },

            isChief: false,
            isHistorical: false,
            figureId: null,
            birthRegion: "Desconhecida",
            heritage: [],
            parents: {
                father: { origin: "", name: "", surname: "" },
                mother: { origin: "", name: "", surname: "" }
            },
            timelineLogs: [],
            seenEventIds: new Set(),
            isAutoPlaying: false,
            activeTab: 'tabLife',

            settings: {
                soundEnabled: true,
                language: 'pt-BR'
            }
        };

        this.portraitMgr = null;
        this.cardSys = null;
        this.dialogueMgr = null;
        this.autoInterval = null;
        this.selectedCandidateJob = null;
    }

    async init() {
        await this.loadJSONData();
        
        this.portraitMgr = new PortraitManager('portraitCanvas');
        this.cardSys = new EventCardSystem('eventCardBox', (opt, evt) => this.onEventOptionChosen(opt, evt));
        this.dialogueMgr = new DialogueManager('dialogueModal', (effects, log) => this.applyDialogueEffects(effects, log));

        this.setupMenuUI();
        this.setupTabNavigation();
        this.setupSimulationUI();
        this.renderErasCatalog();
        this.renderFiguresCatalog();
        
        this.tryAutoLoadSave();
    }

    async loadJSONData() {
        try {
            const erasRes = await fetch('../../data/eras.json');
            this.erasData = await erasRes.json();
            
            const eventsRes = await fetch('../../data/events.json');
            this.eventsData = await eventsRes.json();

            const jobsRes = await fetch('../../data/jobs.json');
            this.jobsData = await jobsRes.json();

            const figuresRes = await fetch('../../data/historical_figures.json');
            this.figuresData = await figuresRes.json();

            const demoRes = await fetch('../../data/demographics.json');
            this.demographicsData = await demoRes.json();

            if (typeof DemographicEngine !== 'undefined') {
                this.demoEngine = new DemographicEngine(this.demographicsData);
            }
        } catch (err) {
            console.warn("⚠️ Carregando dados locais...", err);
        }
    }

    // ==========================================================================
    // 1. GERENCIAMENTO DE ABAS DEDICADAS (VIDA, TRABALHO, FAMÍLIA, FINANÇAS)
    // ==========================================================================
    setupTabNavigation() {
        document.querySelectorAll('.sim-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const targetTab = e.currentTarget.getAttribute('data-tab');
                this.switchTab(targetTab);
            });
        });

        document.getElementById('btnCloseInterview').addEventListener('click', () => {
            this.closeModal('jobInterviewModal');
        });
    }

    switchTab(tabId) {
        this.state.activeTab = tabId;
        document.querySelectorAll('.sim-tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

        const targetBtn = document.querySelector(`.sim-tab-btn[data-tab="${tabId}"]`);
        const targetPanel = document.getElementById(tabId);

        if (targetBtn) targetBtn.classList.add('active');
        if (targetPanel) targetPanel.classList.add('active');

        if (tabId === 'tabJob') {
            this.updateJobPanel();
        }
    }

    // ==========================================================================
    // 2. SISTEMA DE TELAS E MENUS
    // ==========================================================================
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const target = document.getElementById(screenId);
        if (target) target.classList.add('active');

        if (screenId === 'simScreen' && this.portraitMgr) {
            setTimeout(() => this.portraitMgr.resize(), 100);
        }
    }

    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.add('active');
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.remove('active');
    }

    setupMenuUI() {
        document.getElementById('btnStartSubmenu').addEventListener('click', () => this.openModal('startSubmenuModal'));
        document.getElementById('btnCloseSubmenu').addEventListener('click', () => this.closeModal('startSubmenuModal'));

        document.getElementById('btnRandomLife').addEventListener('click', () => {
            this.closeModal('startSubmenuModal');
            this.startRandomLife();
        });

        document.getElementById('btnCustomLife').addEventListener('click', () => {
            this.closeModal('startSubmenuModal');
            this.openModal('customLifeModal');
        });
        document.getElementById('btnCloseCustom').addEventListener('click', () => this.closeModal('customLifeModal'));
        document.getElementById('btnLaunchCustom').addEventListener('click', () => {
            this.closeModal('customLifeModal');
            this.startCustomLife();
        });

        document.getElementById('btnOpenEras').addEventListener('click', () => this.openModal('erasModal'));
        document.getElementById('btnCloseEras').addEventListener('click', () => this.closeModal('erasModal'));

        document.getElementById('btnOpenFigures').addEventListener('click', () => this.openModal('figuresModal'));
        document.getElementById('btnCloseFigures').addEventListener('click', () => this.closeModal('figuresModal'));

        document.getElementById('btnOpenConfig').addEventListener('click', () => this.openModal('configModal'));
        document.getElementById('btnCloseConfig').addEventListener('click', () => this.closeModal('configModal'));

        document.getElementById('btnSaveGameDisk').addEventListener('click', () => this.saveGameToDisk());
        document.getElementById('btnLoadGameDisk').addEventListener('click', () => this.loadGameFromDisk());
        document.getElementById('btnResetSave').addEventListener('click', () => {
            if (confirm("Deseja resetar o progresso salvo em disco?")) {
                localStorage.removeItem('growup_local_save');
                alert("Save resetado com sucesso.");
            }
        });
        document.getElementById('btnToggleSound').addEventListener('click', (e) => {
            this.state.settings.soundEnabled = !this.state.settings.soundEnabled;
            e.currentTarget.innerText = this.state.settings.soundEnabled ? "🔊 Som: Ativado" : "🔇 Som: Desativado";
        });

        document.getElementById('headerLogoBtn').addEventListener('click', () => {
            if (confirm("Deseja retornar ao Menu Inicial? O progresso será mantido.")) {
                this.showScreen('menuScreen');
            }
        });
    }

    renderErasCatalog() {
        const grid = document.getElementById('erasCatalogGrid');
        if (!grid) return;

        grid.innerHTML = '';
        this.erasData.forEach(era => {
            const item = document.createElement('div');
            item.className = 'era-card-item available';
            item.innerHTML = `
                <div class="era-card-tag">Jogável 100%</div>
                <h3 class="era-card-name">${era.name}</h3>
                <div class="era-card-period">${era.period}</div>
                <p style="font-size:0.75rem; color:var(--text-muted); line-height:1.4;">${era.description}</p>
            `;

            item.addEventListener('click', () => {
                this.closeModal('erasModal');
                this.state.currentEra = era.id;
                this.startDefaultLife();
            });
            grid.appendChild(item);
        });
    }

    renderFiguresCatalog() {
        const grid = document.getElementById('figuresCatalogGrid');
        if (!grid) return;

        grid.innerHTML = '';
        this.figuresData.forEach(fig => {
            const item = document.createElement('div');
            item.className = 'figure-item-card';
            item.innerHTML = `
                <div style="font-size:1.8rem; margin-bottom:4px;">👑</div>
                <h3 class="figure-name">${fig.name}</h3>
                <div style="font-size:0.75rem; color:var(--accent-gold);">${fig.unique_trait}</div>
                <p style="font-size:0.75rem; color:var(--text-muted); margin-top:4px;">${fig.bio}</p>
            `;

            item.addEventListener('click', () => {
                this.closeModal('figuresModal');
                this.startHistoricalLife(fig.id);
            });
            grid.appendChild(item);
        });
    }

    // ==========================================================================
    // NOVA DEMOGRAFIA E NOMES
    // ==========================================================================

    generateName(demoSet, origin, gender, usedFirstNames = new Set(), allowGlobal = false, isContemporaryEra = false) {
        if (!demoSet || !demoSet.names) {
            return { first: gender === 'masculino' ? "John" : "Jane", surname: "Doe" };
        }
        
        // Dados de Sobrenome: ESTRITAMENTE vinculados à etnia/nacionalidade real da pessoa
        const surnameData = demoSet.names[origin] || demoSet.names["others"];

        // Dados de Primeiro Nome: Só se internacionaliza na Era Contemporânea (pós-1950)
        let firstOrigin = origin;
        if (isContemporaryEra && allowGlobal && Math.random() < 0.25) {
            const allOrigins = Object.keys(demoSet.names);
            firstOrigin = allOrigins[Math.floor(Math.random() * allOrigins.length)];
        }
        const firstNameData = demoSet.names[firstOrigin] || surnameData;
        const firstList = gender === 'masculino' ? firstNameData.male : firstNameData.female;
        
        let first = firstList[Math.floor(Math.random() * firstList.length)];
        let attempts = 0;
        while (usedFirstNames && usedFirstNames.has(first) && attempts < 25) {
            first = firstList[Math.floor(Math.random() * firstList.length)];
            attempts++;
        }
        if (usedFirstNames) usedFirstNames.add(first);
        
        let surname = "";
        let full = first;

        if (surnameData.convention !== "FirstName" && surnameData.surnames && surnameData.surnames.length > 0) {
            if (surnameData.convention === "FirstName Surname" || surnameData.convention === "FirstName PaternalSurname") {
                surname = surnameData.surnames[Math.floor(Math.random() * surnameData.surnames.length)];
                full = `${first} ${surname}`;
            } else if (surnameData.convention === "Surname FirstName") {
                surname = surnameData.surnames[Math.floor(Math.random() * surnameData.surnames.length)];
                full = `${surname} ${first}`;
            } else if (surnameData.convention.includes("MaternalSurname") && surnameData.convention.includes("PaternalSurname")) {
                const surnameMat = surnameData.surnames[Math.floor(Math.random() * surnameData.surnames.length)];
                let surnamePat = surnameData.surnames[Math.floor(Math.random() * surnameData.surnames.length)];
                let patAttempts = 0;
                while (surnamePat === surnameMat && surnameData.surnames.length > 1 && patAttempts < 10) {
                    surnamePat = surnameData.surnames[Math.floor(Math.random() * surnameData.surnames.length)];
                    patAttempts++;
                }
                
                if (surnameData.convention === "FirstName MaternalSurname PaternalSurname") {
                    surname = `${surnameMat} ${surnamePat}`;
                    full = `${first} ${surnameMat} ${surnamePat}`;
                } else if (surnameData.convention === "FirstName PaternalSurname MaternalSurname") {
                    surname = `${surnamePat} ${surnameMat}`;
                    full = `${first} ${surnamePat} ${surnameMat}`;
                }
            }
        }
        
        return { first, surname, full, origin };
    }

    generateDemographics(eraId, customRegion = null, playerGender = 'masculino') {
        if (!this.demoEngine && typeof DemographicEngine !== 'undefined' && this.demographicsData) {
            this.demoEngine = new DemographicEngine(this.demographicsData);
        }

        if (this.demoEngine) {
            const currentYear = this.state ? this.state.year : this.getStartYearForEra(eraId);
            return this.demoEngine.generateFamilyDemographics(eraId, currentYear, customRegion, playerGender);
        }

        return {
            region: "Desconhecida",
            heritage: [],
            parents: { father: null, mother: null },
            player: { first: "Alexandre", surname: "do Vale" }
        };
    }

    // ==========================================================================
    // 3. INÍCIO DE JOGO & REGRA ESPECIAL DA 2ª GUERRA MUNDIAL
    // ==========================================================================
    startDefaultLife() {
        const isWW2 = this.state.currentEra === 'WorldWar2';
        const startAge = isWW2 ? 18 : 0;
        const gender = 'masculino';
        const demo = this.generateDemographics(this.state.currentEra, null, gender);

        this.state.playerName = demo.player.first;
        this.state.playerSurname = demo.player.surname;
        this.state.birthRegion = demo.region;
        this.state.heritage = demo.heritage;
        this.state.parents = demo.parents;
        this.state.gender = gender;
        this.state.ageYears = startAge;
        this.state.year = this.getStartYearForEra(this.state.currentEra);
        this.state.isAlive = true;
        this.state.job = "Nenhum";
        this.state.jobPerformance = 0;
        this.state.jobSalary = 0;
        this.state.money = isWW2 ? 100 : 50;
        this.state.attributes = { health: 100, intelligence: 60, happiness: 80, appearance: 65, energy: 100, reputation: 50, discipline: 50, luck: 50 };
        this.state.relationship = { isMarried: false, spouseName: null, childrenCount: 0 };
        this.state.isChief = false;
        this.state.isHistorical = false;
        this.state.timelineLogs = [];
        this.state.seenEventIds.clear();

        const logMsg = isWW2 ? "🎖️ REGRA ESPECIAL 2ª GUERRA MUNDIAL: Você inicia a vida aos 18 Anos em 1939!" : `📜 Vida iniciada na era: ${this.getEraName(this.state.currentEra)}`;
        this.launchSimulation(logMsg);
    }

    startRandomLife() {
        const eras = ["StoneAge", "MiddleAges", "IndustrialAge", "WorldWar1", "WorldWar2", "ModernAge"];
        const randEra = eras[Math.floor(Math.random() * eras.length)];

        if (Math.random() < 0.30 && this.figuresData.length > 0) {
            const fig = this.figuresData[Math.floor(Math.random() * this.figuresData.length)];
            this.startHistoricalLife(fig.id);
            return;
        }

        const isWW2 = randEra === 'WorldWar2';
        const startAge = isWW2 ? 18 : 0;
        
        const gender = Math.random() > 0.5 ? 'masculino' : 'feminino';
        const demo = this.generateDemographics(randEra, null, gender);

        this.state.playerName = demo.player.first;
        this.state.playerSurname = demo.player.surname;
        this.state.gender = gender;
        this.state.birthRegion = demo.region;
        this.state.heritage = demo.heritage;
        this.state.parents = demo.parents;
        
        this.state.currentEra = randEra;
        this.state.ageYears = startAge;
        this.state.year = this.getStartYearForEra(randEra);
        this.state.isAlive = true;
        this.state.job = "Nenhum";
        this.state.jobPerformance = 0;
        this.state.jobSalary = 0;
        this.state.money = Math.floor(Math.random() * 100 + 20);
        this.state.attributes = {
            health: Math.floor(Math.random() * 30 + 70),
            intelligence: Math.floor(Math.random() * 40 + 40),
            happiness: Math.floor(Math.random() * 40 + 50),
            appearance: Math.floor(Math.random() * 40 + 40),
            energy: 100,
            reputation: Math.floor(Math.random() * 30 + 40),
            discipline: Math.floor(Math.random() * 40 + 30),
            luck: Math.floor(Math.random() * 50 + 30)
        };
        this.state.relationship = { isMarried: false, spouseName: null, childrenCount: 0 };
        this.state.isChief = false;
        this.state.isHistorical = false;
        this.state.timelineLogs = [];
        this.state.seenEventIds.clear();

        const logMsg = isWW2 ? `💥 REGRA ESPECIAL 2ª GUERRA: Sorteado ${this.state.playerName} aos 18 Anos em 1939!` : `🎲 Vida Aleatória sorteada em ${randEra}!`;
        this.launchSimulation(logMsg);
    }

    startCustomLife() {
        const isWW2 = this.state.currentEra === 'WorldWar2';
        const startAge = isWW2 ? 18 : 0;

        const gender = document.getElementById('selectGender').value;
        const socialClass = document.getElementById('selectSocialClass').value;
        const familyType = document.getElementById('selectFamily').value;
        const skin = document.getElementById('selectSkin').value;
        
        // Obter região customizada ou aleatória
        const inputRegion = document.getElementById('selectRegion') ? document.getElementById('selectRegion').value : null;
        const demo = this.generateDemographics(this.state.currentEra, inputRegion !== 'random' ? inputRegion : null, gender);

        let initialMoney = 50;
        if (socialClass === 'pobre') initialMoney = 15;
        if (socialClass === 'rica') initialMoney = 300;

        this.state.playerName = demo.player.first;
        this.state.playerSurname = demo.player.surname;
        this.state.birthRegion = demo.region;
        this.state.heritage = demo.heritage;
        this.state.parents = demo.parents;
        this.state.gender = gender;
        this.state.socialClass = socialClass;
        this.state.familyType = familyType;
        this.state.skinColor = skin;
        this.state.ageYears = startAge;
        this.state.year = this.getStartYearForEra(this.state.currentEra);
        this.state.isAlive = true;
        this.state.job = "Nenhum";
        this.state.jobPerformance = 0;
        this.state.jobSalary = 0;
        this.state.money = initialMoney;
        this.state.attributes = {
            health: 100,
            intelligence: 60,
            happiness: 85,
            appearance: 65,
            energy: 100,
            reputation: 50,
            discipline: 50,
            luck: 50
        };
        this.state.relationship = { isMarried: false, spouseName: null, childrenCount: 0 };
        this.state.isChief = false;
        this.state.isHistorical = false;
        this.state.timelineLogs = [];
        this.state.seenEventIds.clear();

        const logMsg = isWW2 ? `🎨 Personagem customizado criado para a 2ª Guerra Mundial (18 Anos)!` : `🎨 Vida customizada criada para ${this.state.playerName}!`;
        this.launchSimulation(logMsg);
    }

    startHistoricalLife(figId) {
        const fig = this.figuresData.find(f => f.id === figId);
        if (!fig) return;

        this.state.playerName = fig.name;
        this.state.playerSurname = "";
        this.state.currentEra = fig.era;
        this.state.year = fig.birth_year || 1940;
        this.state.ageYears = 18;
        this.state.isAlive = true;
        this.state.job = fig.unique_trait;
        this.state.jobPerformance = 50;
        this.state.jobSalary = 200;
        this.state.money = 200;
        if (fig.starting_stats) {
            this.state.attributes = { ...fig.starting_stats };
        }
        this.state.isHistorical = true;
        this.state.figureId = fig.id;
        this.state.timelineLogs = [];
        this.state.seenEventIds.clear();

        this.launchSimulation(`👑 Você encarnou a figura histórica: ${fig.name}! (${fig.unique_trait})`);
    }

    getStartYearForEra(eraKey) {
        switch (eraKey) {
            case 'StoneAge': return -10000;
            case 'MiddleAges': return 1347;
            case 'IndustrialAge': return 1850;
            case 'WorldWar1': return 1914;
            case 'WorldWar2': return 1939;
            case 'ModernAge':
            default: return 2026;
        }
    }

    launchSimulation(welcomeLog) {
        const eraThemeMap = {
            'StoneAge': 'stone_age',
            'MiddleAges': 'middle_ages',
            'IndustrialAge': 'industrial',
            'WorldWar1': 'ww1',
            'WorldWar2': 'ww2',
            'ModernAge': 'modern'
        };

        document.body.setAttribute('data-era', eraThemeMap[this.state.currentEra] || 'stone_age');
        this.showScreen('simScreen');
        this.switchTab('tabLife');
        this.updatePortrait();
        this.renderJobsList();
        this.updateUI();
        this.addTimelineLog(welcomeLog);
        this.triggerEventForAge();
    }

    // ==========================================================================
    // 4. CONTROLE DE TEMPO
    // ==========================================================================
    setupSimulationUI() {
        document.getElementById('btnTimeDay').addEventListener('click', () => this.advanceTime(1));
        document.getElementById('btnTimeWeek').addEventListener('click', () => this.advanceTime(7));
        document.getElementById('btnTimeMonth').addEventListener('click', () => this.advanceTime(30));
        document.getElementById('btnTime6Months').addEventListener('click', () => this.advanceTime(180));
        document.getElementById('btnTimeYear').addEventListener('click', () => this.advanceTime(365));

        const autoBtn = document.getElementById('btnAutoPlay');
        autoBtn.addEventListener('click', () => this.toggleAutoPlay(autoBtn));

        document.getElementById('btnWorkShiftDedicated').addEventListener('click', () => {
            const currentJobObj = this.jobsData.find(j => j.title === this.state.job);
            if (currentJobObj) this.workShift(currentJobObj);
        });

        document.getElementById('btnResignJob').addEventListener('click', () => {
            if (confirm("Deseja mesmo pedir demissão da sua profissão atual?")) {
                this.addTimelineLog(`🚪 Você pediu demissão do cargo de ${this.state.job}.`);
                this.state.job = "Nenhum";
                this.state.jobPerformance = 0;
                this.state.jobSalary = 0;
                this.updatePortrait();
                this.updateUI();
                this.updateJobPanel();
            }
        });
    }

    advanceTime(days) {
        if (!this.state.isAlive) return;

        this.state.day += days;
        this.state.attributes.energy = Math.min(100, this.state.attributes.energy + Math.floor(days / 10));

        if (this.state.day >= 365) {
            const yearsPassed = Math.floor(this.state.day / 365);
            this.state.ageYears += yearsPassed;
            this.state.year += yearsPassed;
            this.state.day %= 365;

            this.addTimelineLog(`🎂 Você completou ${this.state.ageYears} anos de idade (Ano ${this.state.year}).`);

            if (this.state.ageYears > 60) {
                const chance = (this.state.ageYears - 60) * 4;
                if (Math.random() * 100 < chance || this.state.attributes.health <= 0) {
                    this.triggerDeath();
                    return;
                }
            }
        }

        this.updatePortrait();
        this.updateUI();

        if (Math.random() < 0.65) {
            this.triggerEventForAge();
        } else {
            this.cardSys.renderBlankCard();
        }
    }

    toggleAutoPlay(btnEl) {
        if (this.state.isAutoPlaying) {
            clearInterval(this.autoInterval);
            this.state.isAutoPlaying = false;
            btnEl.innerText = "▶️ Auto-Avançar";
        } else {
            this.state.isAutoPlaying = true;
            btnEl.innerText = "⏸️ Pausar";
            this.autoInterval = setInterval(() => {
                this.advanceTime(this.state.currentEra === 'WorldWar2' ? 7 : 30);
            }, 650);
        }
    }

    triggerEventForAge(specificJobReq = null) {
        if (!this.state.isAlive) return;

        const eligible = this.eventsData.filter(evt => {
            const ageValid = this.state.ageYears >= (evt.min_age || 0) && this.state.ageYears <= (evt.max_age || 100);
            const eraValid = evt.era === this.state.currentEra || !evt.era;
            
            if (this.state.isHistorical && evt.figure_req) {
                return evt.figure_req === this.state.figureId;
            }

            if (specificJobReq) {
                return eraValid && evt.job_req === specificJobReq;
            }
            if (evt.job_req) {
                return ageValid && eraValid && evt.job_req === this.state.job;
            }
            return ageValid && eraValid;
        });

        if (eligible.length === 0) {
            if (!specificJobReq) this.cardSys.renderBlankCard();
            return;
        }

        const unseen = eligible.filter(e => !this.state.seenEventIds.has(e.id));
        const chosen = unseen.length > 0 ? unseen[Math.floor(Math.random() * unseen.length)] : eligible[Math.floor(Math.random() * eligible.length)];

        this.state.seenEventIds.add(chosen.id);
        if (this.state.seenEventIds.size > 14) this.state.seenEventIds.clear();

        this.cardSys.renderCard(chosen);
    }

    onEventOptionChosen(option, eventData) {
        const attrs = this.state.attributes;

        if (option.health_delta) attrs.health = Math.min(100, Math.max(0, attrs.health + option.health_delta));
        if (option.intelligence_delta) attrs.intelligence = Math.min(100, Math.max(0, attrs.intelligence + option.intelligence_delta));
        if (option.happiness_delta) attrs.happiness = Math.min(100, Math.max(0, attrs.happiness + option.happiness_delta));
        if (option.appearance_delta) attrs.appearance = Math.min(100, Math.max(0, attrs.appearance + option.appearance_delta));
        if (option.energy_delta) attrs.energy = Math.min(100, Math.max(0, attrs.energy + option.energy_delta));
        if (option.reputation_delta) attrs.reputation = Math.min(100, Math.max(0, attrs.reputation + option.reputation_delta));
        if (option.discipline_delta) attrs.discipline = Math.min(100, Math.max(0, attrs.discipline + option.discipline_delta));
        if (option.luck_delta) attrs.luck = Math.min(100, Math.max(0, attrs.luck + option.luck_delta));

        if (option.wealth_delta) this.state.money = Math.max(0, this.state.money + option.wealth_delta);

        if (option.log) {
            this.addTimelineLog(`🎯 ${option.log}`);
        }

        this.updatePortrait();
        this.updateUI();

        if (attrs.health <= 0) {
            this.triggerDeath();
        } else {
            this.cardSys.renderBlankCard("Avance o tempo para continuar sua vida...");
        }
    }

    applyDialogueEffects(effects, logMsg) {
        if (effects) {
            const attrs = this.state.attributes;
            if (effects.happiness) attrs.happiness = Math.min(100, attrs.happiness + effects.happiness);
            if (effects.reputation) attrs.reputation = Math.min(100, attrs.reputation + effects.reputation);
            if (effects.wealth) this.state.money += effects.wealth;
        }
        if (logMsg) this.addTimelineLog(`💬 ${logMsg}`);
        this.updateUI();
    }

    // ==========================================================================
    // 5. SISTEMA DE ENTREVISTA DE EMPREGO & MINI-PROVAS PRÁTICAS
    // ==========================================================================
    renderJobsList() {
        const container = document.getElementById('jobsListContainer');
        if (!container) return;

        container.innerHTML = '';
        const eraJobs = this.jobsData.filter(j => j.era === this.state.currentEra);

        eraJobs.forEach(job => {
            const isCurrent = this.state.job === job.title;
            const btn = document.createElement('div');
            btn.className = 'card-option-btn';
            btn.style.marginBottom = '8px';
            btn.innerHTML = `
                <div>
                    <b>${job.title}</b> ${isCurrent ? '<span style="color:var(--accent-gold); font-size:0.75rem;">(Cargo Atual)</span>' : ''}
                    <div style="font-size:0.75rem; color:var(--text-muted);">${job.description}</div>
                </div>
                <div style="text-align:right;">
                    <span style="color:var(--accent-gold); font-weight:700;">+$${job.salary}</span>
                    <button class="btn-time" style="margin-top:4px; display:block;" ${isCurrent ? 'disabled' : ''}>
                        ${isCurrent ? 'Empregado' : 'Candidatar-se'}
                    </button>
                </div>
            `;

            if (!isCurrent) {
                btn.querySelector('button').addEventListener('click', () => this.applyForJob(job));
            }
            container.appendChild(btn);
        });
    }

    applyForJob(job) {
        this.selectedCandidateJob = job;

        // Idade da Pedra: Contratação tribal direta se requisitos mínimos forem atingidos
        if (this.state.currentEra === 'StoneAge') {
            this.hireJob(job);
            return;
        }

        // Demais Eras: Aciona o Modal de Entrevista / Mini-Prova Prática
        const titleEl = document.getElementById('interviewJobTitle');
        const eraBadgeEl = document.getElementById('interviewEraBadge');
        const questionTextEl = document.getElementById('interviewQuestionText');
        const choicesContainer = document.getElementById('interviewChoicesContainer');

        titleEl.innerText = `Entrevista: ${job.title}`;
        eraBadgeEl.innerText = `Era: ${this.getEraName(job.era)}`;
        questionTextEl.innerText = job.interview_question || "O recrutador pergunta: 'Por que você é a pessoa certa para esta vaga?'";

        choicesContainer.innerHTML = '';
        const options = job.quiz_options || [
            { text: "Demonstrar disciplina exemplar e dedicação total ao trabalho", correct: true },
            { text: "Exigir pagamento antecipado sem demonstrar compromisso", correct: false }
        ];

        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'card-option-btn';
            btn.innerHTML = `<span>${opt.text}</span> <span style="color:var(--accent-gold);">Responder ➔</span>`;
            btn.addEventListener('click', () => {
                this.closeModal('jobInterviewModal');
                if (opt.correct) {
                    alert(`✅ APROVADO NA ENTREVISTA!\nVocê foi contratado como ${job.title}!`);
                    this.hireJob(job, 15);
                } else {
                    alert(`❌ REPROVADO NA ENTREVISTA.\nO recrutador achou sua resposta inadequada. Tente novamente mais tarde.`);
                }
            });
            choicesContainer.appendChild(btn);
        });

        this.openModal('jobInterviewModal');
    }

    hireJob(job, bonusRep = 0) {
        this.state.job = job.title;
        this.state.jobSalary = job.salary;
        this.state.jobPerformance = 25;

        if (bonusRep > 0) {
            this.state.attributes.reputation = Math.min(100, this.state.attributes.reputation + bonusRep);
        }

        this.addTimelineLog(`💼 Você foi contratado como ${job.title}! Salário: $${job.salary}/turno.`);
        this.updatePortrait();
        this.updateUI();
        this.updateJobPanel();
        this.renderJobsList();
    }

    workShift(job) {
        if (this.state.attributes.energy < job.energy_cost) {
            alert("⚠️ Energia insuficiente! Avance o tempo para recuperar sua energia.");
            return;
        }

        this.state.job = job.title;
        this.state.attributes.energy -= job.energy_cost;
        this.state.money += job.salary;
        this.state.jobPerformance = Math.min(100, this.state.jobPerformance + 15);

        if (job.effects_per_shift) {
            const eff = job.effects_per_shift;
            if (eff.reputation) this.state.attributes.reputation = Math.min(100, this.state.attributes.reputation + eff.reputation);
            if (eff.health) this.state.attributes.health = Math.min(100, Math.max(0, this.state.attributes.health + eff.health));
            if (eff.intelligence) this.state.attributes.intelligence = Math.min(100, this.state.attributes.intelligence + eff.intelligence);
        }

        this.addTimelineLog(`💼 Turno cumprido como ${job.title}: +$${job.salary} moedas! Desempenho +15%`);
        this.updatePortrait();
        this.updateUI();
        this.updateJobPanel();

        this.triggerEventForAge(job.title);
    }

    updateJobPanel() {
        const titleEl = document.getElementById('jobCurrentTitle');
        const salaryEl = document.getElementById('jobCurrentSalary');
        const perfValEl = document.getElementById('jobPerfVal');
        const perfFillEl = document.getElementById('jobPerfFill');
        const btnWorkDedicated = document.getElementById('btnWorkShiftDedicated');
        const btnResign = document.getElementById('btnResignJob');

        if (this.state.job !== "Nenhum") {
            titleEl.innerText = this.state.job;
            salaryEl.innerText = `Salário: $${this.state.jobSalary || 40} / turno`;
            perfValEl.innerText = `${this.state.jobPerformance}%`;
            perfFillEl.style.width = `${this.state.jobPerformance}%`;
            btnWorkDedicated.style.display = 'block';
            btnResign.style.display = 'block';
        } else {
            titleEl.innerText = "Nenhum Emprego Ativo";
            salaryEl.innerText = "Escolha um emprego no mural abaixo";
            perfValEl.innerText = "0%";
            perfFillEl.style.width = "0%";
            btnWorkDedicated.style.display = 'none';
            btnResign.style.display = 'none';
        }
    }

    // ==========================================================================
    // 6. UPDATE DE PORTRAIT, UI & TIMELINE
    // ==========================================================================
    updatePortrait() {
        if (!this.portraitMgr) return;

        this.portraitMgr.updateConfig({
            ageYears: this.state.ageYears,
            gender: this.state.gender,
            skinColor: this.state.skinColor,
            job: this.state.job,
            era: this.state.currentEra,
            socialClass: this.state.socialClass,
            isMarried: this.state.relationship.isMarried,
            hasChild: this.state.relationship.childrenCount > 0,
            isChief: this.state.isChief || false,
            isHistorical: this.state.isHistorical,
            figureId: this.state.figureId,
            mood: this.state.attributes.health < 40 ? 'sick' : (this.state.attributes.happiness > 70 ? 'happy' : 'neutral')
        });
    }

    updateUI() {
        document.getElementById('charFullName').innerText = this.state.playerSurname ? `${this.state.playerName} ${this.state.playerSurname}` : this.state.playerName;
        document.getElementById('charSubTitle').innerText = `${this.state.job} | Era: ${this.getEraName(this.state.currentEra)}`;
        
        let heritageText = `Origem: ${this.state.birthRegion || "Desconhecida"}`;
        if (this.state.heritage && this.state.heritage.length > 0) {
            heritageText += ` (${this.state.heritage.join(' & ')})`;
        }
        const heritageEl = document.getElementById('charHeritage');
        if (heritageEl) heritageEl.innerText = heritageText;

        document.getElementById('charAgeYearBadge').innerText = `${this.state.ageYears} Anos | Ano ${this.state.year}`;
        
        this.updateFamilyUI();

        const extTimeGroup = document.getElementById('extendedTimeGroup');
        if (extTimeGroup) {
            extTimeGroup.style.display = (this.state.currentEra === 'WorldWar2') ? 'none' : 'grid';
        }

        const attrs = this.state.attributes;
        this.setAttrBar('valHealth', 'fillHealth', attrs.health);
        this.setAttrBar('valIntelligence', 'fillIntelligence', attrs.intelligence);
        this.setAttrBar('valHappiness', 'fillHappiness', attrs.happiness);
        this.setAttrBar('valAppearance', 'fillAppearance', attrs.appearance);
        this.setAttrBar('valEnergy', 'fillEnergy', attrs.energy);
        this.setAttrBar('valReputation', 'fillReputation', attrs.reputation);
        this.setAttrBar('valDiscipline', 'fillDiscipline', attrs.discipline);
        this.setAttrBar('valLuck', 'fillLuck', attrs.luck);

        document.getElementById('valMoney').innerText = `$${this.state.money}`;
        document.getElementById('finMoney').innerText = `$${this.state.money}`;
        document.getElementById('finSocialClass').innerText = this.state.socialClass;

        const progressPct = Math.min(100, (this.state.ageYears / 80) * 100);
        document.getElementById('timelineProgressFill').style.width = `${progressPct}%`;
    }

    getEraName(eraKey) {
        const eraObj = this.erasData.find(e => e.id === eraKey);
        return eraObj ? eraObj.name : "Idade da Pedra";
    }

    setAttrBar(valId, fillId, value) {
        const valEl = document.getElementById(valId);
        const fillEl = document.getElementById(fillId);
        if (valEl) valEl.innerText = `${value}%`;
        if (fillEl) fillEl.style.width = `${value}%`;
    }

    updateFamilyUI() {
        const container = document.getElementById('familyListContainer');
        if (!container || !this.state.parents) return;

        container.innerHTML = ''; // Limpar container
        
        const createParentCard = (title, parentData) => {
            if (!parentData || !parentData.name) return '';
            return `
                <div class="card-option-btn">
                    <div>
                        <b>${title}: ${parentData.full}</b>
                        <div style="font-size:0.75rem; color:var(--text-muted);">
                            Origem/Etnia: ${parentData.origin} | Afinidade: 85%
                        </div>
                    </div>
                    <button class="btn-time" onclick="alert('Conversa familiar realizada com sucesso!')">💬 Conversar</button>
                </div>
            `;
        };

        if (this.state.parents.father && this.state.parents.father.name) {
            container.innerHTML += createParentCard('Pai', this.state.parents.father);
        }
        if (this.state.parents.mother && this.state.parents.mother.name) {
            container.innerHTML += createParentCard('Mãe', this.state.parents.mother);
        }
        
        if (container.innerHTML === '') {
            container.innerHTML = `<div style="color:var(--text-muted); font-size: 0.9rem;">Órfão ou sem família conhecida.</div>`;
        }
    }

    addTimelineLog(msg) {
        this.state.timelineLogs.unshift(msg);
        if (this.state.timelineLogs.length > 30) this.state.timelineLogs.pop();

        const feed = document.getElementById('logFeed');
        const feedFull = document.getElementById('logFeedFull');

        const html = this.state.timelineLogs.map(l => `<div class="log-item">${l}</div>`).join('');
        if (feed) feed.innerHTML = html;
        if (feedFull) feedFull.innerHTML = html;
    }

    // ==========================================================================
    // 7. SAVE & LOAD EM DISCO
    // ==========================================================================
    async saveGameToDisk() {
        const saveData = {
            state: this.state,
            savedAt: new Date().toISOString()
        };

        if (window.electronAPI) {
            const res = await window.electronAPI.saveGame(saveData);
            if (res.success) {
                alert(`💾 Jogo salvo com sucesso em disco!\nCaminho: ${res.path}`);
            } else {
                alert(`❌ Erro ao salvar: ${res.error}`);
            }
        } else {
            localStorage.setItem('growup_local_save', JSON.stringify(saveData));
            alert("💾 Jogo salvo no localStorage!");
        }
    }

    async loadGameFromDisk() {
        if (window.electronAPI) {
            const res = await window.electronAPI.loadGame();
            if (res.success && res.data) {
                this.state = { ...this.state, ...res.data.state };
                this.launchSimulation("📂 Save carregado do disco com sucesso!");
            } else {
                alert("⚠️ Nenhum arquivo de save encontrado no disco.");
            }
        } else {
            const raw = localStorage.getItem('growup_local_save');
            if (raw) {
                const parsed = JSON.parse(raw);
                this.state = { ...this.state, ...parsed.state };
                this.launchSimulation("📂 Save carregado do localStorage!");
            } else {
                alert("⚠️ Nenhum save encontrado no localStorage.");
            }
        }
    }

    async tryAutoLoadSave() {
        if (window.electronAPI) {
            const res = await window.electronAPI.loadGame();
            if (res.success && res.data) {
                console.log("📂 Auto-load save detectado do disco.");
            }
        }
    }

    // ==========================================================================
    // 8. SISTEMA DE MORTE
    // ==========================================================================
    triggerDeath() {
        this.state.isAlive = false;
        if (this.autoInterval) clearInterval(this.autoInterval);

        const deathModal = document.getElementById('deathModal');
        const deathSummary = document.getElementById('deathSummaryBox');

        deathSummary.innerHTML = `
            <div style="text-align: center; margin-bottom: 20px;">
                <div style="font-size: 3.5rem;">📜</div>
                <h2 style="font-family:'Cinzel', serif; color:var(--accent-gold); font-size:1.6rem; margin-top:8px;">
                    In Memoriam: ${this.state.playerName} ${this.state.playerSurname}
                </h2>
                <p style="font-size:0.9rem; color:var(--text-muted);">
                    Viveu ${this.state.ageYears} Anos na era ${this.getEraName(this.state.currentEra)}
                </p>
            </div>

            <div style="background:var(--bg-surface); border:1px solid var(--border-color); border-radius:12px; padding:16px; margin-bottom:20px;">
                <h4 style="color:var(--accent-gold); margin-bottom:8px;">📊 Resumo da Jornada</h4>
                <p>• <b>Profissão Final:</b> ${this.state.job}</p>
                <p>• <b>Riqueza Acumulada:</b> $${this.state.money} moedas</p>
                <p>• <b>Reputação Final:</b> ${this.state.attributes.reputation}%</p>
            </div>

            <div style="max-height:160px; overflow-y:auto; background:rgba(0,0,0,0.4); padding:10px; border-radius:8px;">
                <h4 style="font-size:0.8rem; color:var(--text-muted); margin-bottom:6px;">📜 Marcos Gravados na História:</h4>
                ${this.state.timelineLogs.slice(0, 8).map(l => `<div style="font-size:0.75rem; color:#cbd5e0; margin-bottom:4px;">${l}</div>`).join('')}
            </div>
        `;

        deathModal.classList.add('active');
        document.getElementById('btnRestartGame').onclick = () => {
            deathModal.classList.remove('active');
            this.showScreen('menuScreen');
        };
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.growUpApp = new GrowUpGameEngine();
    window.growUpApp.init();
});
