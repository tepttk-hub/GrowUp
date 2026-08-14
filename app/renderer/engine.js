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
            grandparents: {
                paternal: { grandfather: null, grandmother: null },
                maternal: { grandfather: null, grandmother: null }
            },
            // Campos de identidade separados (v4.0)
            ethnicOrigin: null,
            nationality: null,
            citizenship: [],
            culturalBackground: null,
            namingTradition: null,
            assimilationLevel: 1.0,
            migrationHistory: [],
            familyLineage: null,
            childrenData: [],
            familyTreeHistory: [],
            generationCount: 1,
            timelineLogs: [],
            seenEventIds: new Set(),
            isAutoPlaying: false,
            activeTab: 'tabLife',
            jobCooldownDays: 0,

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
        this.aiEvaluator = typeof AIInterviewEvaluator !== 'undefined' ? new AIInterviewEvaluator() : null;

        // Novos Motores Narrativos, de Personalidade e Históricos
        this.traitMgr = typeof BehavioralTraitManager !== 'undefined' ? new BehavioralTraitManager() : null;
        this.npcMgr = typeof NPCManager !== 'undefined' ? new NPCManager() : null;
        this.narrativeEngine = typeof NarrativeEngine !== 'undefined' ? new NarrativeEngine() : null;
        this.timelineSys = typeof TimelineSystem !== 'undefined' ? new TimelineSystem() : null;
    }

    async init() {
        await this.loadJSONData();
        
        this.portraitMgr = new PortraitManager('portraitCanvas');
        this.cardSys = new EventCardSystem('eventCardBox', (opt, evt) => this.onEventOptionChosen(opt, evt));
        this.dialogueMgr = new DialogueManager('dialogueModal', (effects, log, behDelta, relDelta) => this.applyDialogueEffects(effects, log, behDelta, relDelta));
        
        this.educationSystem = typeof EducationSystem !== 'undefined' ? new EducationSystem(this) : null;
        this.financeSystem = typeof FinanceSystem !== 'undefined' ? new FinanceSystem(this) : null;
        this.jobSystem = typeof JobSystem !== 'undefined' ? new JobSystem(this) : null;
        this.newsEngine = typeof HistoricalNewsManager !== 'undefined' ? new HistoricalNewsManager(this) : null;
        this.militarySystem = typeof MilitarySystem !== 'undefined' ? new MilitarySystem(this) : null;

        this.setupMenuUI();
        this.setupTabNavigation();
        this.setupSimulationUI();
        this.renderErasCatalog();
        this.renderFiguresCatalog();
        this.populateRegionSelect();
        
        this.tryAutoLoadSave();
    }

    async loadJSONData() {
        try {
            const erasRes = await fetch('../data/eras.json');
            this.erasData = await erasRes.json();
            
            const eventsRes = await fetch('../data/events.json');
            this.eventsData = await eventsRes.json();

            if (this.narrativeEngine) {
                this.narrativeEngine.setEventsData(this.eventsData);
            }

            const jobsRes = await fetch('../data/jobs.json');
            this.jobsData = await jobsRes.json();

            const figuresRes = await fetch('../data/historical_figures.json');
            this.figuresData = await figuresRes.json();

            const demoRes = await fetch('../data/demographics.json');
            this.demographicsData = await demoRes.json();

            try {
                const ww2Res = await fetch('../data/ww2_countries.json');
                this.ww2CountriesData = await ww2Res.json();
            } catch (e) {}

            try {
                const cfgRes = await fetch('../data/game_config.json');
                this.gameConfig = await cfgRes.json();
            } catch (e) {}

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

        const filterContainer = document.getElementById('historyFilterContainer');
        if (filterContainer) {
            filterContainer.querySelectorAll('button').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    filterContainer.querySelectorAll('button').forEach(b => b.classList.remove('active'));
                    e.currentTarget.classList.add('active');
                    const filter = e.currentTarget.getAttribute('data-filter');
                    this.renderFilteredHistory(filter);
                });
            });
        }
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
        } else if (tabId === 'tabFamily') {
            this.updateFamilyUI();
        } else if (tabId === 'tabFinance') {
            this.updateHousingPanel();
        } else if (tabId === 'tabNews') {
            this.renderNewsUI();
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

        const btnWW2 = document.getElementById('btnWW2Mode');
        if (btnWW2) {
            btnWW2.addEventListener('click', () => {
                this.closeModal('startSubmenuModal');
                this.renderWW2Catalog();
                this.openModal('ww2Modal');
            });
        }

        const btnCloseWW2 = document.getElementById('btnCloseWW2');
        if (btnCloseWW2) {
            btnCloseWW2.addEventListener('click', () => this.closeModal('ww2Modal'));
        }

        document.getElementById('btnCustomLife').addEventListener('click', () => {
            this.closeModal('startSubmenuModal');
            const eraSelect = document.getElementById('selectEra');
            if (eraSelect) this.populateRegionSelect(eraSelect.value);
            this.openModal('customLifeModal');
        });

        // Quando troca a era, atualiza as regiões/países automaticamente
        const eraSelect = document.getElementById('selectEra');
        if (eraSelect) {
            eraSelect.addEventListener('change', () => {
                this.populateRegionSelect(eraSelect.value);
            });
        }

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
                <div style="font-size:0.75rem; color:var(--accent-gold);">${fig.period || ''}</div>
                <p style="font-size:0.75rem; color:var(--text-muted); margin-top:4px;">${fig.bio}</p>
            `;

            item.addEventListener('click', () => {
                this.closeModal('figuresModal');
                this.startHistoricalLife(fig.id);
            });
            grid.appendChild(item);
        });
    }

    // ===========================================================================
    // POPULATE REGION SELECT (Country/Region) for Custom Life — Dinâmico por Era
    // ===========================================================================
    populateRegionSelect(eraId = 'ModernAge') {
        const select = document.getElementById('selectRegion');
        if (!select) return;

        // Limpa opções existentes
        select.innerHTML = '';

        // Opção padrão: aleatório
        const randomOption = document.createElement('option');
        randomOption.value = 'random';
        randomOption.textContent = '🎲 Sorteado Aleatoriamente';
        select.appendChild(randomOption);

        if (eraId === 'WorldWar2') {
            const ww2Countries = [
                { val: "EUA", name: "🇺🇸 Estados Unidos" },
                { val: "Alemanha", name: "🇩🇪 Alemanha" },
                { val: "Rússia", name: "🇷🇺 União Soviética / Rússia" },
                { val: "China", name: "🇨🇳 China" },
                { val: "Reino Unido", name: "🇬🇧 Reino Unido" },
                { val: "Brasil", name: "🇧🇷 Brasil" },
                { val: "Japão", name: "🇯🇵 Japão" },
                { val: "Itália", name: "🇮🇹 Itália" },
                { val: "França", name: "🇫🇷 França" }
            ];
            ww2Countries.forEach(c => {
                const opt = document.createElement('option');
                opt.value = c.val;
                opt.textContent = c.name;
                select.appendChild(opt);
            });
            return;
        }

        if (!this.demographicsData) return;

        // Mapeia eras do jogo para chaves do demographics.json
        const eraKeyMap = {
            'StoneAge': 'StoneAge',
            'MiddleAges': 'MiddleAges',
            'IndustrialAge': 'ModernEra',
            'WorldWar1': 'ModernEra',
            'ModernAge': 'ModernEra'
        };
        const demoKey = eraKeyMap[eraId] || 'ModernEra';
        const eraData = this.demographicsData[demoKey];
        if (!eraData) return;

        // ModernEra usa "countries", eras antigas usam "regions"
        const locations = eraData.countries || eraData.regions || [];

        // Emojis por era para as opções ficarem mais visuais
        const eraEmoji = {
            'StoneAge': '🏕️',
            'MiddleAges': '🏰',
            'ModernEra': '🏙️'
        };
        const emoji = eraEmoji[demoKey] || '📍';

        locations.forEach(loc => {
            const opt = document.createElement('option');
            opt.value = loc;
            opt.textContent = `${emoji} ${loc}`;
            select.appendChild(opt);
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

    generateChild() {
        if (!this.state.parents || !this.state.birthRegion) return null;

        const childGender = Math.random() > 0.5 ? 'masculino' : 'feminino';
        let childFirst = childGender === 'masculino' ? "Gabriel" : "Helena";
        let childSurname = this.state.playerSurname || "Silva";

        if (this.demoEngine && this.demographicsData) {
            const fatherOrigin = (this.state.parents && this.state.parents.father && this.state.parents.father.origin) 
                ? this.state.parents.father.origin 
                : "Brasileiros";
            
            const usedNames = new Set([this.state.playerName, this.state.parents.father.name, this.state.parents.mother.name]);
            if (this.state.childrenData) {
                this.state.childrenData.forEach(c => usedNames.add(c.name));
            }

            childFirst = this.demoEngine.selectFirstName(fatherOrigin, childGender, this.state.year, usedNames, true);
        }

        const newChild = {
            name: childFirst,
            surname: childSurname,
            full: `${childFirst} ${childSurname}`,
            gender: childGender,
            birthYear: this.state.year,
            age: 0,
            heritage: [...(this.state.heritage || ["Brasileiros"])],
            birthRegion: this.state.birthRegion,
            attributes: {
                health: Math.floor(Math.random() * 20 + 80),
                intelligence: Math.floor(Math.random() * 30 + 50),
                happiness: Math.floor(Math.random() * 30 + 70),
                appearance: Math.floor(Math.random() * 30 + 50),
                energy: 100,
                reputation: Math.floor(this.state.attributes.reputation * 0.5 + 25),
                discipline: Math.floor(Math.random() * 30 + 40),
                luck: Math.floor(Math.random() * 40 + 30)
            }
        };

        if (!this.state.childrenData) this.state.childrenData = [];
        this.state.childrenData.push(newChild);
        this.state.relationship.childrenCount = this.state.childrenData.length;
        
        this.addTimelineLog(`👶 NASCIMENTO: Nasceu seu filho(a) ${newChild.full}!`);
        this.updateUI();
        return newChild;
    }

    embodyChild(childIndex) {
        if (!this.state.childrenData || !this.state.childrenData[childIndex]) return;

        const child = this.state.childrenData[childIndex];

        // 1. Guardar antepassado na arvore familiar
        if (!this.state.familyTreeHistory) this.state.familyTreeHistory = [];
        this.state.familyTreeHistory.push({
            name: this.state.playerName,
            surname: this.state.playerSurname,
            full: `${this.state.playerName} ${this.state.playerSurname}`,
            ageAtDeath: this.state.ageYears,
            era: this.state.currentEra,
            job: this.state.job,
            reputation: this.state.attributes.reputation,
            money: this.state.money,
            generation: this.state.generationCount || 1
        });

        // 2. Herança Patrimonial (75% do dinheiro)
        const inheritedMoney = Math.floor(this.state.money * 0.75);
        const repBonus = Math.floor(this.state.attributes.reputation * 0.25);

        // 3. Incrementar Geração
        this.state.generationCount = (this.state.generationCount || 1) + 1;

        // 4. Transicionar Estado para o Filho Herdeiro
        const prevPlayerFull = `${this.state.playerName} ${this.state.playerSurname}`;
        const childAge = Math.max(0, child.age);
        const childBirthYear = this.state.year - childAge;

        this.state.playerName = child.name;
        this.state.playerSurname = child.surname;
        this.state.gender = child.gender;
        this.state.ageYears = childAge;
        this.state.birthYear = childBirthYear;
        this.state.birthMonth = Math.floor(Math.random() * 12) + 1;
        this.state.birthDay = Math.floor(Math.random() * 28) + 1;
        this.state.day = 1;
        this.state.characterId = `NPC_${Math.random().toString(36).substr(2, 9)}_${childBirthYear}`;
        this.state.birthRegion = child.birthRegion || this.state.birthRegion || "Brasil";
        this.state.heritage = child.heritage ? [...child.heritage] : ["Brasileiros"];
        this.state.money = Math.max(50, inheritedMoney);
        this.state.job = "Nenhum";
        this.state.jobPerformance = 0;
        this.state.jobSalary = 0;
        this.state.attributes = { ...child.attributes };
        this.state.attributes.reputation = Math.min(100, (this.state.attributes.reputation || 50) + repBonus);

        // Os pais da nova geração passam a ser o antepassado falecido
        const fatherBirthYear = Math.max(-10000, childBirthYear - 25);
        this.state.parents = {
            father: { characterId: `NPC_father_${Date.now()}`, origin: child.heritage ? child.heritage[0] : "Brasileiros", name: prevPlayerFull, surname: child.surname, full: prevPlayerFull, birthYear: fatherBirthYear },
            mother: { characterId: `NPC_mother_${Date.now()}`, origin: (child.heritage && child.heritage[1]) || "Brasileiros", name: "Mãe", surname: child.surname, full: `Mãe ${child.surname}`, birthYear: fatherBirthYear }
        };

        // Reconstrução dos Avós para a Nova Geração
        this.state.grandparents = {
            paternal: {
                grandfather: { characterId: `NPC_pat_gf_${Date.now()}`, full: `Avô Paterno ${child.surname}`, birthYear: fatherBirthYear - 25 },
                grandmother: { characterId: `NPC_pat_gm_${Date.now()}`, full: `Avó Paterna ${child.surname}`, birthYear: fatherBirthYear - 23 }
            },
            maternal: {
                grandfather: { characterId: `NPC_mat_gf_${Date.now()}`, full: `Avô Materno ${child.surname}`, birthYear: fatherBirthYear - 26 },
                grandmother: { characterId: `NPC_mat_gm_${Date.now()}`, full: `Avó Materna ${child.surname}`, birthYear: fatherBirthYear - 24 }
            }
        };

        // Remover o filho encarnado dos filhos vivos
        this.state.childrenData = (this.state.childrenData || []).filter((_, idx) => idx !== childIndex);
        this.state.relationship = { isMarried: false, spouseName: null, childrenCount: this.state.childrenData.length };
        this.state.isAlive = true;

        // Reiniciar Timeline para a Nova Geração
        if (typeof TimelineSystem !== 'undefined') {
            this.timelineSys = new TimelineSystem();
        }

        // Fechar modal de morte
        this.closeModal('deathModal');

        const logMsg = `🏛️ DINASTIA (Geração ${this.state.generationCount}): ${child.full} assumiu a liderança da dinastia ${child.surname} herdando $${inheritedMoney} moedas aos ${childAge} anos!`;
        this.launchSimulation(logMsg);
    }

    // ==========================================================================
    // 3. INÍCIO DE JOGO & ISOLAMENTO ESTRITO DE ESTADO DE VIDA
    // ==========================================================================
    resetLifeState() {
        this.state.lifeId = `life_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
        this.state.timelineLogs = [];
        this.state.seenEventIds = new Set();
        this.state.pendingEvent = null;
        this.state.day = 1;
        this.state.month = 1;
        this.state.dayInMonth = 1;
        this.state.educationHistory = [];
        this.state.schoolState = null;
        this.state.financialHistory = [];
        this.state.newsHistory = [];
        this.state.militaryState = null;
        this.state.job = "Nenhum";
        this.state.jobId = null;
        this.state.jobLevel = 1;
        this.state.jobPerformance = 0;
        this.state.jobSalary = 0;
        this.state.childrenData = [];
        this.state.relationships = {};
        this.state.dailyActivityCounts = {};

        // Initializing the 16 core skills
        this.state.skills = {
            literacy: 1,
            writing: 1,
            mathematics: 1,
            navigation: 0,
            cartography: 0,
            astronomy: 0,
            leadership: 1,
            public_speaking: 1,
            physical_conditioning: 5,
            craftsmanship: 1,
            trading: 1,
            languages: 1,
            seamanship: 0,
            medicine: 0,
            engineering: 0,
            artistic_ability: 1
        };
        this.state.skillXp = {};

        if (this.traitMgr) {
            this.traitMgr = new BehavioralTraitManager();
        }
        if (this.npcMgr) {
            this.npcMgr.npcs.clear();
        }
        if (this.narrativeEngine) {
            this.narrativeEngine.delayedConsequences = [];
            this.narrativeEngine.seenEvents = new Set();
        }
    }

    addSkillExperience(skillKey, amount) {
        if (!this.state.skills) this.state.skills = {};
        if (!this.state.skillXp) this.state.skillXp = {};

        const currentLvl = this.state.skills[skillKey] || 0;
        if (currentLvl >= 10) return; // Max level 10

        const currentXp = (this.state.skillXp[skillKey] || 0) + amount;
        const requiredXp = (currentLvl + 1) * 50;

        if (currentXp >= requiredXp) {
            this.state.skills[skillKey] = currentLvl + 1;
            this.state.skillXp[skillKey] = currentXp - requiredXp;
            this.addTimelineLog(`⭐ SUA HABILIDADE EVOLUIU: ${this.getSkillName(skillKey)} alcançou o Nível ${this.state.skills[skillKey]}!`);
        } else {
            this.state.skillXp[skillKey] = currentXp;
        }

        this.renderSkillsPanel();
    }

    getSkillName(key) {
        const names = {
            literacy: "Alfabetização",
            writing: "Escrita & Redação",
            mathematics: "Matemática",
            navigation: "Navegação Náutica",
            cartography: "Cartografia & Mapas",
            astronomy: "Astronomia",
            leadership: "Liderança",
            public_speaking: "Oratória",
            physical_conditioning: "Condicionamento Físico",
            craftsmanship: "Artesanato & Ofícios",
            trading: "Comércio & Negociação",
            languages: "Idiomas & Linguística",
            seamanship: "Marinharia & Vedações",
            medicine: "Medicina & Herbologia",
            engineering: "Engenharia & Mecânica",
            artistic_ability: "Habilidade Artística"
        };
        return names[key] || key;
    }

    renderSkillsPanel() {
        const container = document.getElementById('skillsPanelContainer');
        if (!container) return;
        container.innerHTML = '';

        // Sub-navigation bar
        const subNav = document.createElement('div');
        subNav.style.display = 'flex';
        subNav.style.gap = '8px';
        subNav.style.marginBottom = '16px';
        subNav.style.flexWrap = 'wrap';

        const subTabs = [
            { id: 'activities', label: '🎯 Atividades Disponíveis' },
            { id: 'habits', label: '🔄 Hábitos Ativos' },
            { id: 'skills', label: '⭐ Habilidades' },
            { id: 'schedule', label: '📅 Agenda' }
        ];

        let activeSubTab = 'activities';

        subTabs.forEach(st => {
            const btn = document.createElement('button');
            btn.className = `btn-time ${st.id === activeSubTab ? 'active' : ''}`;
            btn.innerText = st.label;
            btn.style.fontSize = '0.85rem';
            btn.style.padding = '6px 12px';
            btn.onclick = () => {
                activeSubTab = st.id;
                subNav.querySelectorAll('button').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                renderContent();
            };
            subNav.appendChild(btn);
        });

        container.appendChild(subNav);

        const contentArea = document.createElement('div');
        container.appendChild(contentArea);

        const renderContent = () => {
            contentArea.innerHTML = '';

            if (activeSubTab === 'activities') {
                const activities = [
                    {
                        name: "Estudar Navegação",
                        desc: "Praticar leitura de mapas e observação de estrelas.",
                        time: "3 horas",
                        energy: "Média (20)",
                        money: "$10",
                        benefit: "Pode melhorar Navegação e Cartografia",
                        useful: "Marinheiro, Navegador, Cartógrafo Naval"
                    },
                    {
                        name: "Ler Livros Clássicos",
                        desc: "Leitura focada para expansão de vocabulário e intelecto.",
                        time: "2 horas",
                        energy: "Baixa (15)",
                        money: "$0",
                        benefit: "Pode aumentar Inteligência",
                        useful: "Professor, Escritor, Desenvolvedor"
                    },
                    {
                        name: "Treino Físico Intenso",
                        desc: "Fortalecimento muscular e condicionamento cardiovascular.",
                        time: "2 horas",
                        energy: "Alta (30)",
                        money: "$5",
                        benefit: "Pode melhorar Saúde e Resistência",
                        useful: "Atleta, Militar, Gladiador"
                    }
                ];

                activities.forEach(act => {
                    const card = document.createElement('div');
                    card.className = 'panel-premium';
                    card.style.marginBottom = '12px';
                    card.style.padding = '14px';
                    card.style.background = 'var(--bg-surface)';
                    card.style.border = '1px solid var(--border-color)';
                    card.style.borderRadius = '10px';
                    card.innerHTML = `
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <h4 style="margin:0; color:var(--accent-gold); font-size:1.05rem;">${act.name}</h4>
                            <span style="font-size:0.75rem; color:var(--text-muted);">Tempo: ${act.time}</span>
                        </div>
                        <p style="font-size:0.85rem; color:var(--text-main); margin:8px 0;">${act.desc}</p>
                        <div style="font-size:0.78rem; color:var(--text-muted); display:flex; flex-direction:column; gap:4px; margin-bottom:10px;">
                            <div>⚡ <b>Energia:</b> ${act.energy} | 💰 <b>Custo:</b> ${act.money}</div>
                            <div>✨ <b>Benefício Geral:</b> ${act.benefit}</div>
                            <div>💼 <b>Útil para:</b> ${act.useful}</div>
                        </div>
                        <button class="btn-menu-primary" style="width:100%; padding:8px; font-size:0.85rem;">
                            ▶️ Realizar Atividade
                        </button>
                    `;
                    contentArea.appendChild(card);
                });
            } else if (activeSubTab === 'habits') {
                const habits = [
                    { name: "Leitura Diária", progress: 45, level: 2, status: "Positivo (+Inteligência)" },
                    { name: "Exercício Físico", progress: 60, level: 3, status: "Positivo (+Saúde)" },
                    { name: "Poupar Dinheiro", progress: 20, level: 1, status: "Positivo (+Economia)" }
                ];

                habits.forEach(hb => {
                    const card = document.createElement('div');
                    card.style.background = 'var(--bg-surface)';
                    card.style.border = '1px solid var(--border-color)';
                    card.style.borderRadius = '8px';
                    card.style.padding = '12px';
                    card.style.marginBottom = '8px';
                    card.innerHTML = `
                        <div style="display:flex; justify-content:space-between; font-size:0.9rem; margin-bottom:4px;">
                            <b>${hb.name}</b>
                            <span style="color:var(--accent-gold);">Nível ${hb.level}</span>
                        </div>
                        <div style="background:rgba(255,255,255,0.1); height:8px; border-radius:4px; overflow:hidden; margin-bottom:4px;">
                            <div style="background:var(--accent-teal, #38b2ac); width:${hb.progress}%; height:100%;"></div>
                        </div>
                        <div style="font-size:0.75rem; color:var(--text-muted); display:flex; justify-content:space-between;">
                            <span>Progresso: ${hb.progress}%</span>
                            <span>Efeito: ${hb.status}</span>
                        </div>
                    `;
                    contentArea.appendChild(card);
                });
            } else if (activeSubTab === 'skills') {
                const skills = this.state.skills || { study: 2, fitness: 3, social: 1 };
                const skillXp = this.state.skillXp || { study: 40, fitness: 80, social: 20 };

                Object.keys(skills).forEach(key => {
                    const level = skills[key] || 0;
                    const xp = skillXp[key] || 0;
                    const nextReq = (level + 1) * 50;
                    const pct = Math.min(100, Math.round((xp / nextReq) * 100));

                    const card = document.createElement('div');
                    card.className = 'card-option-btn';
                    card.style.marginBottom = '8px';
                    card.innerHTML = `
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                            <b>${this.getSkillName(key)}</b>
                            <span style="color:var(--accent-gold); font-weight:bold;">Nível ${level}/10</span>
                        </div>
                        <div style="background:rgba(255,255,255,0.1); height:8px; border-radius:4px; overflow:hidden;">
                            <div style="background:var(--accent-gold); width:${pct}%; height:100%;"></div>
                        </div>
                        <div style="font-size:0.7rem; color:var(--text-muted); text-align:right; margin-top:2px;">XP: ${xp}/${nextReq} (${pct}%)</div>
                    `;
                    contentArea.appendChild(card);
                });
            } else if (activeSubTab === 'schedule') {
                contentArea.innerHTML = `
                    <div style="background:var(--bg-surface); border:1px solid var(--border-color); border-radius:10px; padding:16px;">
                        <h4 style="margin-top:0; color:var(--accent-gold);">📅 Agenda Diária & Rotina</h4>
                        <p style="font-size:0.85rem; color:var(--text-muted); line-height:1.5;">
                            Sua agenda equilibra turnos de trabalho, estudos e descanso. Avançar o dia executa automaticamente sua rotina diária configurada.
                        </p>
                        <div style="font-size:0.85rem; display:flex; flex-direction:column; gap:8px; margin-top:12px;">
                            <div>⏰ <b>08:00 - 12:00:</b> Turno de Trabalho / Estudo Primário</div>
                            <div>🍱 <b>12:00 - 14:00:</b> Almoço e Descanso</div>
                            <div>📘 <b>14:00 - 18:00:</b> Atividades Práticas & Hábitos</div>
                        </div>
                    </div>
                `;
            }
        };

        renderContent();
    }

    startDefaultLife() {
        this.resetLifeState();
        const isWW2 = this.state.currentEra === 'WorldWar2';
        const startAge = isWW2 ? 18 : 0;
        const gender = 'masculino';
        const demo = this.generateDemographics(this.state.currentEra, null, gender);

        this._applyDemoToState(demo, gender);
        this.state.ageYears = startAge;
        this.state.year = this.getStartYearForEra(this.state.currentEra);
        this.state.day = 1;
        this.state.birthYear = this.state.year - startAge;
        this.state.birthMonth = Math.floor(Math.random() * 12) + 1;
        this.state.birthDay = Math.floor(Math.random() * 28) + 1;
        this.state.isAlive = true;
        this.state.job = "Nenhum";
        this.state.jobPerformance = 0;
        this.state.jobSalary = 0;
        this.state.money = isWW2 ? 100 : 50;
        this.state.attributes = { health: 100, intelligence: 60, happiness: 80, appearance: 65, energy: 100, reputation: 50, discipline: 50, luck: 50 };
        this.state.relationship = { isMarried: false, spouseName: null, childrenCount: 0 };
        this.state.isChief = false;
        this.state.isHistorical = false;
        this.state.figureId = null;
        this.state.characterId = "default_person";

        const logMsg = isWW2 ? "🎖️ REGRA ESPECIAL 2ª GUERRA MUNDIAL: Você inicia a vida aos 18 Anos em 1939!" : `📜 Vida iniciada na era: ${this.getEraName(this.state.currentEra)}`;
        this.launchSimulation(logMsg);
    }

    setRandomStartingAttributes() {
        const attrCfg = this.gameConfig?.starting_attributes || {
            health: { min: 70, max: 100 },
            intelligence: { min: 40, max: 80 },
            happiness: { min: 50, max: 90 },
            appearance: { min: 40, max: 80 },
            reputation: { min: 30, max: 70 },
            discipline: { min: 30, max: 70 },
            luck: { min: 30, max: 80 }
        };

        const getRnd = (key) => {
            const c = attrCfg[key] || { min: 40, max: 80 };
            return Math.floor(Math.random() * (c.max - c.min + 1)) + c.min;
        };

        this.state.attributes = {
            health: getRnd('health'),
            intelligence: getRnd('intelligence'),
            happiness: getRnd('happiness'),
            appearance: getRnd('appearance'),
            energy: 100,
            reputation: getRnd('reputation'),
            discipline: getRnd('discipline'),
            luck: getRnd('luck')
        };
    }

    renderWW2Catalog() {
        const grid = document.getElementById('ww2CountriesGrid');
        if (!grid) return;
        grid.innerHTML = '';

        const countries = (this.ww2CountriesData && this.ww2CountriesData.length >= 9)
            ? this.ww2CountriesData
            : [
                { id: "japan", name: "Japão", flag: "🇯🇵", side: "Eixo", description: "Participe das estratégias navais no Pacífico, racionamento insular e aviação." },
                { id: "germany", name: "Alemanha", flag: "🇩🇪", side: "Eixo", description: "Enfrente dilemas morais entre apoiar, resistir clandestinamente ou evitar o regime nazista." },
                { id: "italy", name: "Itália", flag: "🇮🇹", side: "Eixo / Partisans", description: "Escolha entre a fidelidade ao regime fascista ou a aliança secreta com os partisanos italianos." },
                { id: "brazil", name: "Brasil", flag: "🇧🇷", side: "Aliados", description: "Integre a Força Expedicionária Brasileira (FEB) nos combates da Itália (Monte Castello) e patrulha do Atlântico." },
                { id: "uk", name: "Reino Unido", flag: "🇬🇧", side: "Aliados", description: "Resista aos bombardeios Blitz da Luftwaffe, operações da RAF e transmissão de rádio da BBC." },
                { id: "usa", name: "Estados Unidos", flag: "🇺🇸", side: "Aliados", description: "Lidere a produção fabril e operações navais no Pacífico e desembarques na Europa." },
                { id: "china", name: "China", flag: "🇨🇳", side: "Aliados", description: "Defenda o território contra a ocupação na Ásia em frentes de resistência cívica." },
                { id: "ussr", name: "União Soviética / Rússia", flag: "🇷🇺", side: "Aliados", description: "Participe da defesa heroica no front oriental, batalhas urbanas e esforço fabril nos Urais." },
                { id: "france", name: "França", flag: "🇫🇷", side: "Aliados / Resistência", description: "Enfrente os anos de ocupação, a Resistência Francesa (Maquis), as Forças da França Livre e a Libertação." }
            ];

        countries.forEach(c => {
            const card = document.createElement('div');
            card.className = 'era-card';
            card.style.cursor = 'pointer';
            card.innerHTML = `
                <div style="font-size: 1.3rem; margin-bottom: 6px; font-weight: bold;">${c.flag} ${c.name}</div>
                <div style="font-size: 0.75rem; color: var(--accent-gold); font-weight: 700; text-transform: uppercase; margin-bottom: 8px;">
                    Lado: ${c.side}
                </div>
                <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 12px;">${c.description}</p>
                <button class="btn-menu-primary btn-select-ww2-country" style="width: 100%; padding: 8px; font-size: 0.85rem;" data-country="${c.id}">
                    🚀 Jogar pela ${c.name}
                </button>
            `;
            card.querySelector('.btn-select-ww2-country').addEventListener('click', () => {
                this.startWW2Life(c.id);
            });
            grid.appendChild(card);
        });
    }

    startWW2Life(countryId) {
        this.resetLifeState();
        this.state.gameMode = 'WorldWar2';
        this.state.currentEra = 'WorldWar2';
        this.state.year = 1939;
        this.state.day = 1;
        this.state.birthYear = 1921;
        this.state.birthMonth = 1;
        this.state.birthDay = 1;
        this.state.ageYears = 18;

        const countryMap = {
            'usa': 'EUA',
            'germany': 'Alemanha',
            'ussr': 'Rússia',
            'china': 'China',
            'uk': 'Reino Unido',
            'brazil': 'Brasil',
            'japan': 'Japão',
            'italy': 'Itália',
            'france': 'França'
        };
        const targetCountry = countryMap[countryId] || 'Brasil';
        const gender = Math.random() > 0.5 ? 'masculino' : 'feminino';

        const demo = this.generateDemographics('WorldWar2', targetCountry, gender);
        this._applyDemoToState(demo, gender);

        this.state.currentEra = 'WorldWar2';
        this.state.year = 1939;
        this.state.ageYears = 18;
        this.state.isAlive = true;
        this.state.job = "Nenhum";
        this.state.jobPerformance = 0;
        this.state.jobSalary = 0;

        const socialClass = 'media';
        const cfg = this.gameConfig?.social_classes?.[socialClass];
        const minM = cfg ? cfg.money_min : 100;
        const maxM = cfg ? cfg.money_max : 500;
        this.state.money = Math.floor(Math.random() * (maxM - minM + 1)) + minM;

        this.setRandomStartingAttributes();

        this.state.relationship = { isMarried: false, spouseName: null, childrenCount: 0 };
        this.state.isChief = false;
        this.state.isHistorical = false;
        this.state.figureId = null;
        this.state.characterId = "ww2_person";

        this.closeModal('ww2Modal');
        this.closeModal('startSubmenuModal');
        this.launchSimulation(`💥 MODO 2ª GUERRA MUNDIAL: Sorteado ${this.state.playerName} (${this.state.nationality || targetCountry}) aos 18 Anos em 1939!`);
    }

    startRandomLife() {
        this.resetLifeState();
        const eras = ["StoneAge", "MiddleAges", "AgeOfExploration", "IndustrialAge", "ModernAge"];
        const randEra = eras[Math.floor(Math.random() * eras.length)];

        // Personagens fictícios e anônimos apenas (sem figuras históricas famosas)
        const isWW2 = randEra === 'WorldWar2';
        const startAge = isWW2 ? 18 : 0;
        const gender = Math.random() > 0.5 ? 'masculino' : 'feminino';

        let targetRegion = null;
        if (isWW2) {
            const ww2Countries = ["EUA", "Alemanha", "Rússia", "China", "Reino Unido", "Brasil", "Japão", "Itália"];
            targetRegion = ww2Countries[Math.floor(Math.random() * ww2Countries.length)];
        }

        const demo = this.generateDemographics(randEra, targetRegion, gender);

        this._applyDemoToState(demo, gender);
        this.state.currentEra = randEra;
        this.state.ageYears = startAge;
        this.state.year = this.getStartYearForEra(randEra);
        this.state.day = 1;
        this.state.birthYear = this.state.year - startAge;
        this.state.birthMonth = Math.floor(Math.random() * 12) + 1;
        this.state.birthDay = Math.floor(Math.random() * 28) + 1;

        this.state.isAlive = true;
        this.state.job = "Nenhum";
        this.state.jobPerformance = 0;
        this.state.jobSalary = 0;

        const socialClass = 'media';
        const cfg = this.gameConfig?.social_classes?.[socialClass];
        const minM = cfg ? cfg.money_min : 100;
        const maxM = cfg ? cfg.money_max : 500;
        this.state.money = Math.floor(Math.random() * (maxM - minM + 1)) + minM;

        this.setRandomStartingAttributes();

        this.state.relationship = { isMarried: false, spouseName: null, childrenCount: 0 };
        this.state.isChief = false;
        this.state.isHistorical = false;
        this.state.figureId = null;
        this.state.characterId = "random_person";

        const logMsg = isWW2 ? `💥 REGRA ESPECIAL 2ª GUERRA: Sorteado ${this.state.playerName} aos 18 Anos em 1939!` : `🎲 Vida Aleatória sorteada em ${randEra}!`;
        this.launchSimulation(logMsg);
    }

    startCustomLife() {
        this.resetLifeState();
        const eraSelect = document.getElementById('selectEra');
        const selectedEra = eraSelect ? eraSelect.value : 'ModernAge';
        this.state.currentEra = selectedEra;

        const isWW2 = selectedEra === 'WorldWar2';
        const startAge = isWW2 ? 18 : 0;

        const gender = document.getElementById('selectGender').value;
        const socialClass = document.getElementById('selectSocialClass').value;
        const familyType = document.getElementById('selectFamily').value;
        const skin = document.getElementById('selectSkin').value;

        let inputRegion = document.getElementById('selectRegion') ? document.getElementById('selectRegion').value : null;
        if (isWW2 && (!inputRegion || inputRegion === 'random')) {
            const ww2Countries = ["EUA", "Alemanha", "Rússia", "China", "Reino Unido", "Brasil", "Japão", "Itália"];
            inputRegion = ww2Countries[Math.floor(Math.random() * ww2Countries.length)];
        }

        const demo = this.generateDemographics(selectedEra, inputRegion !== 'random' ? inputRegion : null, gender);

        const scConfig = this.gameConfig?.social_classes?.[socialClass];
        let initialMoney = 50;
        if (scConfig) {
            initialMoney = Math.floor(Math.random() * (scConfig.money_max - scConfig.money_min + 1)) + scConfig.money_min;
        } else {
            if (socialClass === 'pobre') initialMoney = Math.floor(Math.random() * 41) + 10;
            else if (socialClass === 'rica') initialMoney = Math.floor(Math.random() * 900001) + 100000;
            else initialMoney = Math.floor(Math.random() * 401) + 100;
        }

        this._applyDemoToState(demo, gender);
        this.state.socialClass = socialClass;
        this.state.familyType = familyType;
        this.state.skinColor = skin;
        this.state.ageYears = startAge;
        this.state.year = this.getStartYearForEra(this.state.currentEra);
        this.state.day = 1;
        this.state.birthYear = this.state.year - startAge;
        this.state.birthMonth = Math.floor(Math.random() * 12) + 1;
        this.state.birthDay = Math.floor(Math.random() * 28) + 1;

        this.state.isAlive = true;
        this.state.job = "Nenhum";
        this.state.jobPerformance = 0;
        this.state.jobSalary = 0;
        this.state.money = initialMoney;

        this.setRandomStartingAttributes();

        this.state.relationship = { isMarried: false, spouseName: null, childrenCount: 0 };
        this.state.isChief = false;
        this.state.isHistorical = false;
        this.state.figureId = null;
        this.state.characterId = "custom_person";

        const eraNames = {
            'StoneAge': 'Idade da Pedra', 'MiddleAges': 'Idade Média', 'IndustrialAge': 'Revolução Industrial',
            'WorldWar1': '1ª Guerra Mundial', 'WorldWar2': '2ª Guerra Mundial', 'ModernAge': 'Era Moderna'
        };
        const eraLabel = eraNames[selectedEra] || selectedEra;
        const regionLabel = (inputRegion && inputRegion !== 'random') ? ` em ${inputRegion}` : '';
        const logMsg = isWW2
            ? `🎨 Personagem customizado criado para a 2ª Guerra Mundial (18 Anos)!`
            : `🎨 Vida customizada criada para ${this.state.playerName}${regionLabel} — ${eraLabel}!`;
        this.launchSimulation(logMsg);
    }

    // ── Aplica o resultado do DemographicEngine ao state de forma completa ────
    _applyDemoToState(demo, gender) {
        this.state.playerName       = demo.player.first;
        this.state.playerSurname    = demo.player.surname;
        this.state.gender           = gender;
        this.state.birthRegion      = demo.region;
        this.state.heritage         = demo.heritage || [];
        this.state.parents          = demo.parents;
        this.state.grandparents     = demo.grandparents || { paternal: { grandfather: null, grandmother: null }, maternal: { grandfather: null, grandmother: null } };
        // Identidade expandida
        this.state.ethnicOrigin     = demo.ethnicOrigin     || (demo.heritage && demo.heritage[0]) || null;
        this.state.nationality      = demo.nationality      || demo.region    || null;
        this.state.citizenship      = demo.citizenship      || [demo.region]  || [];
        this.state.culturalBackground = demo.culturalBackground || null;
        this.state.namingTradition  = demo.namingTradition  || null;
        this.state.assimilationLevel = demo.assimilationLevel !== undefined ? demo.assimilationLevel : 1.0;
        this.state.migrationHistory = demo.migrationHistory || [];
        this.state.familyLineage    = demo.lineage          || null;
    }

    startHistoricalLife(figId) {
        this.resetLifeState();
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
        this.state.characterId = fig.id;
        this.state.figureId = fig.id;
        this.state.timelineLogs = [];
        this.state.seenEventIds.clear();

        this.launchSimulation(`👑 Você encarnou a figura histórica: ${fig.name}! (${fig.unique_trait})`);
    }

    getStartYearForEra(eraKey) {
        switch (eraKey) {
            case 'StoneAge': return -10000;
            case 'MiddleAges': return 1347;
            case 'AgeOfExploration': return 1500;
            case 'IndustrialAge': return 1850;
            case 'ModernAge':
            default: return 2026;
        }
    }

    updateTimeControlVisibility() {
        const isWW2 = (this.state.currentEra === 'WorldWar2' || this.state.modeId === 'ww2');
        const dayWeekMonthGrid = document.getElementById('timeControlsGrid');
        const extendedGroup = document.getElementById('extendedTimeGroup');

        if (dayWeekMonthGrid) {
            dayWeekMonthGrid.style.display = isWW2 ? 'grid' : 'none';
        }
        if (extendedGroup) {
            extendedGroup.style.display = isWW2 ? 'none' : 'grid';
        }
    }

    launchSimulation(welcomeLog) {
        const eraThemeMap = {
            'StoneAge': 'stone_age',
            'MiddleAges': 'middle_ages',
            'AgeOfExploration': 'exploration',
            'IndustrialAge': 'industrial',
            'ModernAge': 'modern',
            'WorldWar1': 'ww1',
            'WorldWar2': 'ww2'
        };

        document.body.setAttribute('data-era', eraThemeMap[this.state.currentEra] || 'ww2');
        this.showScreen('simScreen');
        this.switchTab('tabLife');
        this.updatePortrait();
        this.renderJobsList();
        this.updateTimeControlVisibility();
        this.updateUI();
        if (welcomeLog) this.addTimelineLog(welcomeLog);

        if (this.state.pendingEvent) {
            this.setAdvanceButtonsEnabled(false);
            this.cardSys.renderCard(this.state.pendingEvent);
        } else {
            this.setAdvanceButtonsEnabled(true);
            this.triggerEventForAge();
        }
    }

    // ==========================================================================
    // 4. CONTROLE DE TEMPO
    // ==========================================================================
    setupSimulationUI() {
        const dayBtn = document.getElementById('btnTimeDay');
        if (dayBtn) dayBtn.addEventListener('click', () => this.advanceTime(1));

        const weekBtn = document.getElementById('btnTimeWeek');
        if (weekBtn) weekBtn.addEventListener('click', () => this.advanceTime(7));

        const monthBtn = document.getElementById('btnTimeMonth');
        if (monthBtn) monthBtn.addEventListener('click', () => this.advanceTime(30));

        const m6Btn = document.getElementById('btnTime6Months');
        if (m6Btn) m6Btn.addEventListener('click', () => this.advanceTime(180));

        const yrBtn = document.getElementById('btnTimeYear');
        if (yrBtn) yrBtn.addEventListener('click', () => this.advanceTime(365));

        const mainAgeUpBtn = document.getElementById('btnMainAgeUp');
        if (mainAgeUpBtn) {
            mainAgeUpBtn.addEventListener('click', () => {
                const isWW2 = (this.state.currentEra === 'WorldWar2' || this.state.modeId === 'ww2');
                this.advanceTime(isWW2 ? 1 : 365);
            });
        }

        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
                e.preventDefault();
                const isWW2 = (this.state.currentEra === 'WorldWar2' || this.state.modeId === 'ww2');
                this.advanceTime(isWW2 ? 1 : 365);
            }
        });

        const workShiftBtn = document.getElementById('btnWorkShiftDedicated');
        if (workShiftBtn) {
            workShiftBtn.addEventListener('click', () => {
                if (!this.state.isAlive) return;
                const currentJobObj = this.jobsData.find(j => j.title === this.state.job);
                if (currentJobObj) this.workShift(currentJobObj);
            });
        }

        const reunionBtn = document.getElementById('btnFamilyReunion');
        if (reunionBtn) {
            reunionBtn.addEventListener('click', () => {
                if (!this.state.isAlive) return;
                this.organizeFamilyReunion();
            });
        }

        const resignBtn = document.getElementById('btnResignJob');
        if (resignBtn) {
            resignBtn.addEventListener('click', () => {
                if (!this.state.isAlive) return;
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
    }

    validateTimeSkip(currentYear, currentEra, daysRequested) {
        const isWarEra = currentEra === 'WorldWar1' || currentEra === 'WorldWar2';
        const isWarYear = (currentYear >= 1914 && currentYear <= 1918) || (currentYear >= 1939 && currentYear <= 1945);

        if ((isWarEra || isWarYear) && daysRequested > 30) {
            return {
                valid: false,
                reason: "⚠️ RESTRIÇÃO DE TEMPO DE GUERRA: Durante Guerras Mundiais, o tempo só pode ser avançado em até 1 Mês (1 dia, 1 semana ou 1 mês)."
            };
        }
        return { valid: true };
    }

    checkMortality() {
        if (!this.state.isAlive) return true;

        const age = this.state.ageYears || 0;
        const attrs = this.state.attributes || {};

        // 1. Morte por falência de saúde
        if (attrs.health <= 0) {
            this.addTimelineLog("💔 Falecimento: Sua saúde esgotou-se completamente.");
            this.triggerDeath();
            return true;
        }

        // 2. Desgaste biológico natural com a idade
        if (age > 60) {
            const decay = age >= 80 ? 4 : (age >= 70 ? 2 : 1);
            attrs.health = Math.max(0, attrs.health - decay);
            if (attrs.health <= 0) {
                this.addTimelineLog("🪦 Falecimento: Seu corpo sucumbiu ao desgaste do tempo.");
                this.triggerDeath();
                return true;
            }
        }

        // 3. Checagem de mortalidade por velhice (65 a 95 anos)
        if (age >= 65) {
            const baseDeathProb = (age - 65) * 0.035 + (100 - attrs.health) * 0.005;
            if (Math.random() < baseDeathProb || age >= 95) {
                this.addTimelineLog(`🪦 Falecimento Natural por velhice aos ${age} Anos de idade.`);
                this.triggerDeath();
                return true;
            }
        }

        return false;
    }

    advanceTime(days) {
        if (!this.state.isAlive) return;

        const isWW2 = (this.state.currentEra === 'WorldWar2' || this.state.modeId === 'ww2');
        if (!isWW2 && days < 180) {
            console.warn("Avanços de tempo inferiores a 6 meses são bloqueados fora do modo Segunda Guerra Mundial.");
            return;
        }
        if (isWW2 && days >= 180) {
            console.warn("Atalhos de 6 meses / 1 ano são bloqueados no modo Segunda Guerra Mundial.");
            return;
        }

        if (this.state.pendingEvent) {
            if (window.gameModal) {
                window.gameModal.show({
                    title: '🛑 Decisão Pendente',
                    icon: '🛑',
                    description: 'Você precisa tomar uma decisão no evento ativo antes de avançar o tempo!',
                    confirmText: 'Entendido'
                });
            }
            return;
        }

        if (this.state.currentEra === 'WorldWar2' && this.state.year >= 1945) {
            this.triggerWW2EndVictory();
            return;
        }

        // Decrementar Cooldown de Candidatura a Emprego
        if (this.state.jobCooldownDays > 0) {
            this.state.jobCooldownDays = Math.max(0, this.state.jobCooldownDays - days);
        }

        // 1. Validação de Tempo de Guerra no Backend
        const skipValidation = this.validateTimeSkip(this.state.year, this.state.currentEra, days);
        if (!skipValidation.valid) {
            if (window.gameModal) {
                window.gameModal.show({
                    title: '⏳ Avanço Temporal Restrito',
                    icon: '💥',
                    description: skipValidation.reason,
                    confirmText: 'Entendido'
                });
            }
            this.addTimelineLog(skipValidation.reason);
            return;
        }

        // 2. Checagem de Transição de Fronteira Histórica (1914 e 1939)
        const targetYearCandidate = this.state.year + Math.floor((this.state.day + days) / 365);
        if (this.state.year < 1914 && targetYearCandidate >= 1914) {
            this.state.year = 1914;
            this.state.ageYears += (1914 - this.state.year);
            this.state.currentEra = 'WorldWar1';
            this.addTimelineLog("💥 FRONTEIRA HISTÓRICA: Eclodiu a 1ª Guerra Mundial (1914)! Avanços longos bloqueados.");
            this.updatePortrait();
            this.updateUI();
            this.triggerEventForAge();
            return;
        }

        if (this.state.year < 1939 && targetYearCandidate >= 1939) {
            this.state.year = 1939;
            this.state.ageYears += (1939 - this.state.year);
            this.state.currentEra = 'WorldWar2';
            this.addTimelineLog("💥 FRONTEIRA HISTÓRICA: Eclodiu a 2ª Guerra Mundial (1939)! Avanços longos bloqueados.");
            this.updatePortrait();
            this.updateUI();
            this.triggerEventForAge();
            return;
        }

        // Execução do Pipeline Unificado de Simulação Diária
        for (let d = 0; d < days; d++) {
            if (!this.state.isAlive) break;

            if (typeof this.state.day !== 'number' || isNaN(this.state.day)) {
                this.state.day = 1;
            }

            this.state.day += 1;
            if (this.state.day > 365) {
                this.state.day = 1;
                this.state.year += 1;
                this.state.ageYears = (this.state.ageYears || 0) + 1;

                this.addTimelineLog(`🎂 Virada de Ano: ${this.state.year} (Idade: ${this.state.ageYears} Anos)!`);

                if (this.checkMortality()) {
                    break;
                }

                if (this.state.currentEra === 'WorldWar2' && this.state.year >= 1945) {
                    this.state.year = 1945;
                    if (!this.state.achievements) this.state.achievements = {};
                    this.state.achievements.achiev_ww2_complete = true;
                    this.triggerWW2EndVictory();
                    break;
                }

                // Trigar evento garantido na virada de ano e pausar o avanço se houver decisão pendente
                this.triggerEventForAge();
                if (this.state.pendingEvent) {
                    break;
                }
            }

            const dayOfWeek = ((this.state.day - 1) % 7) + 1;
            if (this.educationSystem) this.educationSystem.processSchoolDay(this.state, dayOfWeek);
            if (this.financeSystem) {
                this.financeSystem.processDailyShift(this.state, dayOfWeek);
                this.financeSystem.processDailyLivingExpenses(this.state);
            }
        }

        this.updatePortrait();
        this.updateUI();
        if (this.militarySystem) {
            this.militarySystem.processMilitaryStep(this.state, days);
        }
        if (this.newsEngine) {
            this.newsEngine.generateEditionForCurrentStep(this.state);
            this.renderNewsUI();
        }

        if (!this.state.pendingEvent && this.state.isAlive) {
            let eventChance = 0.25;
            if (days >= 365) eventChance = 1.0;
            else if (days >= 180) eventChance = 0.85;
            else if (days >= 30) eventChance = 0.70;
            else if (days >= 7) eventChance = 0.40;

            if (Math.random() <= eventChance) {
                this.triggerEventForAge();
            } else {
                if (this.narrativeEngine) {
                    const ambientEvt = this.narrativeEngine.generateAmbientMicroEvent(this.state);
                    this.state.pendingEvent = ambientEvt;
                    this.setAdvanceButtonsEnabled(false);
                    this.cardSys.renderCard(ambientEvt);
                } else {
                    this.cardSys.renderBlankCard();
                }
            }
        }
    }

    normalizeEraId(era) {
        if (!era) return 'contemporary_age';
        const map = {
            'StoneAge': 'stone_age',
            'AncientAge': 'ancient_age',
            'MiddleAges': 'middle_ages',
            'AgeOfExploration': 'exploration_age',
            'IndustrialAge': 'modern_age',
            'ModernAge': 'contemporary_age',
            'WorldWar1': 'modern_age',
            'WorldWar2': 'ww2'
        };
        return map[era] || era.toLowerCase();
    }

    triggerEventForAge(specificJobReq = null) {
        if (!this.state.isAlive) return;

        if (!specificJobReq && this.state.heritage && this.state.heritage.length > 0 && Math.random() < 0.25) {
            const eth = this.state.heritage[Math.floor(Math.random() * this.state.heritage.length)];
            const culturalEvent = this.generateCulturalEvent(eth);
            if (culturalEvent) {
                this.state.pendingEvent = culturalEvent;
                this.setAdvanceButtonsEnabled(false);
                this.cardSys.renderCard(culturalEvent);
                return;
            }
        }

        if (this.narrativeEngine) {
            const contextualEvt = this.narrativeEngine.selectContextualEvent(this.state, this.traitMgr, this.npcMgr);
            if (contextualEvt) {
                this.state.pendingEvent = contextualEvt;
                this.setAdvanceButtonsEnabled(false);
                this.cardSys.renderCard(contextualEvt);
                return;
            }
        }

        const currentNormEra = this.normalizeEraId(this.state.currentEra || this.state.eraId);
        const age = this.state.ageYears ?? 0;

        const eligible = (this.eventsData || []).filter(evt => {
            const minAge = evt.min_age ?? evt.minimumAge ?? 0;
            const maxAge = evt.max_age ?? evt.maximumAge ?? 100;
            const ageValid = age >= minAge && age <= maxAge;
            
            const evtNormEra = this.normalizeEraId(evt.era || (evt.eraIds && evt.eraIds[0]));
            const eraValid = !evt.era || evt.era === 'ANY' || evtNormEra === currentNormEra;
            
            return ageValid && eraValid;
        });

        if (eligible.length === 0) {
            if (!specificJobReq && this.narrativeEngine) {
                const ambientEvt = this.narrativeEngine.generateAmbientMicroEvent(this.state);
                this.state.pendingEvent = ambientEvt;
                this.setAdvanceButtonsEnabled(false);
                this.cardSys.renderCard(ambientEvt);
            } else {
                if (!specificJobReq) this.cardSys.renderBlankCard();
            }
            return;
        }

        const chosen = eligible[Math.floor(Math.random() * eligible.length)];
        this.state.pendingEvent = chosen;
        this.setAdvanceButtonsEnabled(false);
        this.cardSys.renderCard(chosen);
    }

    setAdvanceButtonsEnabled(enabled) {
        ['btnAdvanceDay', 'btnAdvanceWeek', 'btnAdvanceMonth', 'btnAdvance6Months', 'btnAdvanceYear', 'btnAutoPlay'].forEach(id => {
            const btn = document.getElementById(id);
            if (btn) btn.disabled = !enabled;
        });
    }

    onEventOptionChosen(option, eventData) {
        this.state.pendingEvent = null;
        this.setAdvanceButtonsEnabled(true);

        let outcome = option;
        if (this.narrativeEngine && option.outcomes) {
            outcome = this.narrativeEngine.evaluateChoiceOutcome(option, eventData, this.state, this.traitMgr, eventData ? eventData.targetNPC : null);
        }

        const attrs = this.state.attributes;

        if (outcome.health_delta) attrs.health = Math.min(100, Math.max(0, attrs.health + outcome.health_delta));
        if (outcome.intelligence_delta) attrs.intelligence = Math.min(100, Math.max(0, attrs.intelligence + outcome.intelligence_delta));
        if (outcome.happiness_delta) attrs.happiness = Math.min(100, Math.max(0, attrs.happiness + outcome.happiness_delta));
        if (outcome.appearance_delta) attrs.appearance = Math.min(100, Math.max(0, attrs.appearance + outcome.appearance_delta));
        if (outcome.energy_delta) attrs.energy = Math.min(100, Math.max(0, attrs.energy + outcome.energy_delta));
        if (outcome.reputation_delta) attrs.reputation = Math.min(100, Math.max(0, attrs.reputation + outcome.reputation_delta));
        if (outcome.discipline_delta) attrs.discipline = Math.min(100, Math.max(0, attrs.discipline + outcome.discipline_delta));
        if (outcome.luck_delta) attrs.luck = Math.min(100, Math.max(0, attrs.luck + outcome.luck_delta));

        if (outcome.wealth_delta) this.state.money = Math.max(0, this.state.money + outcome.wealth_delta);

        // Atualizar Traços Comportamentais Internos
        if (this.traitMgr && outcome.behavioral_delta) {
            this.traitMgr.applyDeltas(outcome.behavioral_delta);
        }

        // Atualizar Relacionamento do NPC envolvido
        if (eventData && eventData.targetNPC && outcome.relationship_delta) {
            eventData.targetNPC.modifyRelationship(outcome.relationship_delta);
            if (outcome.log) {
                eventData.targetNPC.addMemory(outcome.log, this.state.ageYears, this.state.currentEra);
            }
        }

        if (outcome.log) {
            this.addTimelineLog(`🎯 ${outcome.log}`);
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

    // Cooldown de candidatura de 1 a 7 dias
    applyJobCooldown(customDays = null) {
        this.state.jobCooldownDays = customDays || Math.floor(Math.random() * 7) + 1;
        this.addTimelineLog(`⏳ Você poderá procurar outro emprego em ${this.state.jobCooldownDays} dias.`);
        this.updateJobPanel();
        this.renderJobsList();
    }

    applyForJob(job) {
        if (this.jobSystem) {
            return this.jobSystem.applyForJob(this.state, job);
        }
        if (this.state.jobCooldownDays > 0) {
            if (window.gameModal) {
                window.gameModal.show({
                    title: '⏳ Intervalo Ativo',
                    icon: '⏳',
                    description: `Aguarde! Você poderá procurar outro emprego em ${this.state.jobCooldownDays} dias.`,
                    confirmText: 'Entendido'
                });
            }
            return;
        }

        this.selectedCandidateJob = job;

        if (this.state.currentEra === 'StoneAge') {
            this.hireJob(job);
            return;
        }

        const titleEl = document.getElementById('interviewJobTitle');
        const eraBadgeEl = document.getElementById('interviewEraBadge');
        const questionTextEl = document.getElementById('interviewQuestionText');
        const choicesContainer = document.getElementById('interviewChoicesContainer');
        const aiContainer = document.getElementById('interviewAiFreeTextContainer');

        if (titleEl) titleEl.innerText = `Entrevista: ${job.title}`;
        if (eraBadgeEl) eraBadgeEl.innerText = `Era: ${this.getEraName(job.era)}`;
        if (questionTextEl) questionTextEl.innerText = job.interview_question || "O recrutador pergunta: 'Por que você é a pessoa certa para esta vaga?'";

        if (choicesContainer) {
            choicesContainer.innerHTML = '';
            const options = job.quiz_options || [
                { text: "Demonstrar disciplina exemplar e dedicação total ao trabalho", correct: true, weight: 40 },
                { text: "Exigir pagamento antecipado sem demonstrar compromisso", correct: false, weight: 10 },
                { text: "Recusar responder a perguntas sobre suas qualificações", correct: false, weight: 5 },
                { text: "Fazer piadas inadequadas com a banca examinadora", correct: false, weight: 15 }
            ];

            options.forEach((opt, idx) => {
                const btn = document.createElement('button');
                btn.className = 'card-option-btn';
                btn.innerHTML = `<span>${opt.text}</span> <span style="color:var(--accent-gold);">Responder ➔</span>`;
                btn.addEventListener('click', async () => {
                    this.closeModal('jobInterviewModal');
                    const evalResult = this.aiEvaluator ? await this.aiEvaluator.evaluateInterview(job, this.state, null, idx) : { approved: opt.correct, feedback: opt.correct ? "Aprovado!" : "Reprovado!" };
                    if (evalResult.approved) {
                        if (window.gameModal) {
                            window.gameModal.show({
                                title: '✅ Aprovado na Entrevista!',
                                icon: '🎉',
                                description: evalResult.feedback,
                                confirmText: 'Começar a Trabalhar'
                            });
                        }
                        this.hireJob(job, 15);
                    } else {
                        if (window.gameModal) {
                            window.gameModal.show({
                                title: '❌ Reprovado na Entrevista',
                                icon: '💼',
                                description: evalResult.feedback,
                                confirmText: 'Entendido'
                            });
                        }
                        this.applyJobCooldown();
                    }
                });
                choicesContainer.appendChild(btn);
            });
        }

        if (aiContainer) {
            const btnSubmitAi = document.getElementById('btnSubmitAiInterview');
            const inputAi = document.getElementById('interviewAiTextInput');
            if (btnSubmitAi && inputAi) {
                btnSubmitAi.onclick = async () => {
                    const text = inputAi.value;
                    this.closeModal('jobInterviewModal');
                    const evalResult = this.aiEvaluator ? await this.aiEvaluator.evaluateInterview(job, this.state, text, null) : { approved: false, feedback: "IA Indisponível" };
                    if (evalResult.approved) {
                        if (window.gameModal) {
                            window.gameModal.show({
                                title: '✅ Aprovado na Entrevista!',
                                icon: '🎉',
                                description: evalResult.feedback,
                                confirmText: 'Começar a Trabalhar'
                            });
                        }
                        this.hireJob(job, 15);
                    } else {
                        if (window.gameModal) {
                            window.gameModal.show({
                                title: '❌ Reprovado na Entrevista',
                                icon: '💼',
                                description: evalResult.feedback,
                                confirmText: 'Entendido'
                            });
                        }
                        this.applyJobCooldown();
                    }
                };
            }
        }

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
            if (window.gameModal) {
                window.gameModal.show({
                    title: '⚠️ Cansaço Acumulado',
                    icon: '⚡',
                    description: 'Energia insuficiente! Avance o tempo para recuperar sua energia.',
                    confirmText: 'Entendido'
                });
            }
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

    getDaysInMonth(year, month) {
        const absYear = Math.abs(year);
        const isLeap = (absYear % 4 === 0 && absYear % 100 !== 0) || (absYear % 400 === 0);
        const monthDays = [31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
        return monthDays[Math.max(0, Math.min(11, month - 1))];
    }

    getExactCurrentDate() {
        let year = this.state.year;
        let dayOfYear = Math.max(1, this.state.day || 1);
        let month = 1;
        let dayOfMonth = dayOfYear;

        for (let m = 1; m <= 12; m++) {
            const dim = this.getDaysInMonth(year, m);
            if (dayOfMonth <= dim) {
                month = m;
                break;
            }
            dayOfMonth -= dim;
        }
        if (month > 12) month = 12;
        return { year, month, day: dayOfMonth };
    }

    calculateExactAge() {
        const birthDate = {
            year: (typeof this.state.birthYear === 'number') ? this.state.birthYear : (this.state.year - (this.state.ageYears || 0)),
            month: this.state.birthMonth || 1,
            day: this.state.birthDay || 1
        };
        const currentDate = this.getExactCurrentDate();

        let years = currentDate.year - birthDate.year;
        let months = currentDate.month - birthDate.month;
        let days = currentDate.day - birthDate.day;

        if (days < 0) {
            months -= 1;
            let prevMonth = currentDate.month - 1;
            let prevMonthYear = currentDate.year;
            if (prevMonth < 1) {
                prevMonth = 12;
                prevMonthYear -= 1;
            }
            const dim = this.getDaysInMonth(prevMonthYear, prevMonth);
            days += dim;
        }

        if (months < 0) {
            years -= 1;
            months += 12;
        }

        if (years < 0) {
            years = 0;
            months = 0;
            days = 0;
        }

        return { years, months, days, year: currentDate.year };
    }

    updateUI() {
        if (window.MainUIController) {
            window.MainUIController.renderAll(this.state, (choiceId) => {
                const evt = this.state.pendingEvent;
                if (evt && evt.choices) {
                    const chosenOption = evt.choices.find(c => c.id === choiceId) || evt.choices[0];
                    if (chosenOption) this.onEventOptionChosen(chosenOption, evt);
                }
            });
        }

        const nameEl = document.getElementById('charFullName');
        if (nameEl) {
            nameEl.innerText = this.state.playerSurname
                ? `${this.state.playerName} ${this.state.playerSurname}`
                : this.state.playerName;
        }

        let occupationStr = this.state.job;
        if (!occupationStr || occupationStr === "Nenhum") {
            if (this.state.ageYears < 6) {
                occupationStr = "Infância 🧸";
            } else if (this.state.ageYears < 18 && this.state.schoolState && this.state.schoolState.isEnrolled) {
                occupationStr = "Estudante 🎓";
            } else {
                occupationStr = "Sem Profissão";
            }
        }

        document.getElementById('charSubTitle').innerText = `${occupationStr} | Era: ${this.getEraName(this.state.currentEra)}`;

        // Identidade expandida (v4.0)
        const heritageEl = document.getElementById('charHeritage');
        if (heritageEl) {
            let idLine = '';
            if (this.state.ethnicOrigin) {
                idLine = `🧬 ${this.state.ethnicOrigin}`;
                if (this.state.nationality) idLine += ` · 🌍 ${this.state.nationality}`;
                if (this.state.migrationHistory && this.state.migrationHistory.length > 0) {
                    idLine += ` · 🚢 Família Imigrante`;
                }
            } else {
                const heritage = this.state.heritage || [];
                idLine = `Nascimento: ${this.state.birthRegion || 'Desconhecido'}`;
                if (heritage.length > 0) idLine = `Origem: ${heritage.join(' & ')} | ${idLine}`;
            }
            heritageEl.innerText = idLine;
        }

        const exactAge = this.calculateExactAge();
        const isEn = this.state.settings && this.state.settings.language === 'en';
        const ageStr = isEn
            ? `Year: ${exactAge.year} | Age: ${exactAge.years} years, ${exactAge.months} months, and ${exactAge.days} days`
            : `Ano: ${exactAge.year} | Idade: ${exactAge.years} anos, ${exactAge.months} meses e ${exactAge.days} dias`;
        const badge = document.getElementById('charAgeYearBadge');
        if (badge) badge.innerText = ageStr;

        this.updateFamilyUI();

        if (this.educationSystem) this.educationSystem.renderSchoolUI(this.state);
        if (this.financeSystem) this.financeSystem.renderFinanceUI(this.state);
        if (this.jobSystem) this.jobSystem.renderJobsUI(this.state, document.getElementById('jobsListContainer'));
        this.renderSkillsPanel();

        const isWarEra = this.state.currentEra === 'WorldWar1' || this.state.currentEra === 'WorldWar2';
        const isWarYear = (this.state.year >= 1914 && this.state.year <= 1918) || (this.state.year >= 1939 && this.state.year <= 1945);
        const extTimeGroup = document.getElementById('extendedTimeGroup');
        if (extTimeGroup) {
            extTimeGroup.style.display = (isWarEra || isWarYear) ? 'none' : 'grid';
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

        this.renderNewsUI();
    }

    renderNewsUI() {
        const container = document.getElementById('newsContainer');
        if (!container || !this.newsEngine || typeof HistoricalNewsRenderer === 'undefined') return;

        const edition = this.newsEngine.getLatestEdition(this.state);
        container.innerHTML = HistoricalNewsRenderer.renderEdition(edition, this.state);
    }

    getEraName(eraKey) {
        if (eraKey === 'WorldWar2') return "2ª Guerra Mundial (1939-1945)";
        if (eraKey === 'WorldWar1') return "1ª Guerra Mundial (1914-1918)";
        const eraObj = this.erasData.find(e => e.id === eraKey);
        return eraObj ? eraObj.name : "Era Histórica";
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

        container.innerHTML = '';
        if (!this.state.familyAffinity) {
            this.state.familyAffinity = { father: 85, mother: 85 };
        }

        // ── Helper: card interativo de membro da família ───────────────────────
        const createInteractiveCard = (title, nameStr, originStr, memberKey, childIdx = null, extraBtns = '') => {
            const keyStr = childIdx !== null ? `child_${childIdx}` : memberKey;
            const aff = this.state.familyAffinity[keyStr] !== undefined ? this.state.familyAffinity[keyStr] : 85;
            return `
                <div class="card-option-btn" style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px;background:var(--bg-card);border:1px solid var(--border-color);border-radius:10px;padding:12px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <div>
                            <b>${title}: ${nameStr}</b>
                            <div style="font-size:0.75rem;color:var(--text-muted);">${originStr}</div>
                        </div>
                        <div style="font-size:0.8rem;font-weight:700;color:var(--accent-gold);">Afinidade: ${aff}%</div>
                    </div>
                    <div style="display:flex;gap:6px;margin-top:4px;">
                        <button class="btn-time" onclick="window.growUpApp.interactFamily('${memberKey}','talk',${childIdx})" style="flex:1;">💬 Conversar (+5%)</button>
                        <button class="btn-time" onclick="window.growUpApp.interactFamily('${memberKey}','ask_money',${childIdx})" style="flex:1;">💵 Pedir Ajuda</button>
                        <button class="btn-time" onclick="window.growUpApp.interactFamily('${memberKey}','gift',${childIdx})" style="flex:1;background:var(--accent-gold);color:#000;">🎁 Presentear ($30)</button>
                        ${extraBtns}
                    </div>
                </div>`;
        };

        // ── Helper: card de ancestral (avó/avô) clicável ─────────────────────
        const createAncestorCard = (anc, role) => {
            if (!anc) return '';
            const birthInfo = anc.birthCountry ? `Nasceu em ${anc.birthCountry}${anc.birthYear ? ` (c. ${anc.birthYear})` : ''}` : '';
            const migInfo   = anc.migrationCause ? `🚢 ${anc.migrationCause}` : '';
            return `
                <div style="background:rgba(255,255,255,0.04);border:1px solid var(--border-color);border-radius:8px;padding:10px;margin-bottom:6px;cursor:pointer;"
                     onclick="window.growUpApp.showAncestorModal('${role}')"
                     title="Clique para ver detalhes">
                    <div style="display:flex;justify-content:space-between;align-items:start;">
                        <div>
                            <b style="font-size:0.85rem;">${role}: ${anc.full || anc.firstName || '?'}</b>
                            <div style="font-size:0.72rem;color:var(--text-muted);margin-top:2px;">
                                🧬 ${anc.origin || '?'} · ${birthInfo}
                            </div>
                            ${migInfo ? `<div style="font-size:0.70rem;color:#a78bfa;margin-top:2px;">${migInfo}</div>` : ''}
                        </div>
                        <span style="font-size:0.7rem;color:var(--text-muted);margin-top:2px;">ℹ️</span>
                    </div>
                </div>`;
        };

        // ── 1. IDENTIDADE FAMILIAR ────────────────────────────────────────────
        if (this.state.ethnicOrigin || this.state.culturalBackground) {
            const citizenshipStr = this.state.citizenship && this.state.citizenship.length > 0
                ? this.state.citizenship.join(' + ')
                : (this.state.nationality || '');
            container.innerHTML += `
                <div style="background:linear-gradient(135deg,rgba(167,139,250,0.12),rgba(99,102,241,0.08));border:1px solid rgba(167,139,250,0.3);border-radius:10px;padding:12px;margin-bottom:14px;">
                    <div style="font-size:0.7rem;color:#a78bfa;font-weight:700;letter-spacing:1px;text-transform:uppercase;margin-bottom:6px;">IDENTIDADE FAMILIAR</div>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:0.78rem;">
                        <div><span style="color:var(--text-muted);">Origem Étnica:</span><br><b>${this.state.ethnicOrigin || '—'}</b></div>
                        <div><span style="color:var(--text-muted);">Naturalidade:</span><br><b>${this.state.birthRegion || '—'}</b></div>
                        <div><span style="color:var(--text-muted);">Cidadania:</span><br><b>${citizenshipStr || '—'}</b></div>
                        <div><span style="color:var(--text-muted);">Contexto Cultural:</span><br><b>${this.state.culturalBackground || '—'}</b></div>
                    </div>
                </div>`;
        }

        // ── 2. AVÓS ────────────────────────────────────────────────────────────
        const gp = this.state.grandparents;
        if (gp && (gp.paternal.grandfather || gp.paternal.grandmother || gp.maternal.grandfather || gp.maternal.grandmother)) {
            container.innerHTML += `<h4 style="color:var(--accent-gold);font-size:0.85rem;margin:10px 0 6px 0;">👴👵 Avós</h4>`;
            container.innerHTML += createAncestorCard(gp.paternal.grandfather, 'Avô Paterno');
            container.innerHTML += createAncestorCard(gp.paternal.grandmother, 'Avó Paterna');
            container.innerHTML += createAncestorCard(gp.maternal.grandfather, 'Avô Materno');
            container.innerHTML += createAncestorCard(gp.maternal.grandmother, 'Avó Materna');
        }

        // ── 3. PAIS ────────────────────────────────────────────────────────────
        if (this.state.parents.father && this.state.parents.father.name) {
            const fBirth = this.state.parents.father.birthCountry
                ? `Origem: ${this.state.parents.father.origin} · Nasceu em ${this.state.parents.father.birthCountry}`
                : `Origem: ${this.state.parents.father.origin}`;
            container.innerHTML += createInteractiveCard('👨 Pai', this.state.parents.father.full, fBirth, 'father');
        }
        if (this.state.parents.mother && this.state.parents.mother.name) {
            const mBirth = this.state.parents.mother.birthCountry
                ? `Origem: ${this.state.parents.mother.origin} · Nasceu em ${this.state.parents.mother.birthCountry}`
                : `Origem: ${this.state.parents.mother.origin}`;
            container.innerHTML += createInteractiveCard('👩 Mãe', this.state.parents.mother.full, mBirth, 'mother');
        }

        // ── 4. FILHOS ──────────────────────────────────────────────────────────
        if (this.state.childrenData && this.state.childrenData.length > 0) {
            container.innerHTML += `<h4 style="color:var(--accent-gold);font-size:0.9rem;margin:12px 0 6px 0;">👶 Seus Filhos (Herdeiros da Dinastia)</h4>`;
            this.state.childrenData.forEach((c, idx) => {
                const embodyBtn = !this.state.isAlive
                    ? `<button class="btn-time" onclick="window.growUpApp.embodyChild(${idx})" style="flex:1;background:#22c55e;color:#000;">🔄 Reencarnar</button>`
                    : '';
                container.innerHTML += createInteractiveCard('Filho(a)', c.full, `Idade: ${c.age} Anos | Saúde: ${c.attributes.health}%`, 'child', idx, embodyBtn);
            });
        }

        // ── 5. HISTÓRICO MIGRATÓRIO ────────────────────────────────────────────
        const mHist = this.state.migrationHistory;
        if (mHist && mHist.length > 0) {
            container.innerHTML += `<h4 style="color:var(--accent-gold);font-size:0.85rem;margin:14px 0 8px 0;">🚢 Histórico Migratório Familiar</h4>`;

            // Reúne países únicos em ordem para a linha do tempo
            const countries = [];
            mHist.forEach(m => {
                if (!countries.includes(m.from)) countries.push(m.from);
                if (!countries.includes(m.destination)) countries.push(m.destination);
            });

            // Linha do tempo visual
            const timelineItems = mHist.map(m => {
                const flag = this._getCountryFlag(m.from);
                const flagDest = this._getCountryFlag(m.destination);
                return `
                    <div style="display:flex;align-items:start;gap:10px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.05);">
                        <div style="min-width:40px;text-align:center;">
                            <div style="font-size:1.2rem;">${flag}</div>
                            <div style="font-size:0.6rem;color:var(--text-muted);margin-top:1px;">${m.year}</div>
                        </div>
                        <div style="flex:1;">
                            <div style="font-size:0.78rem;font-weight:700;color:var(--text-primary);">${m.person}</div>
                            <div style="font-size:0.72rem;color:var(--text-muted);margin:2px 0;">
                                ${flag} ${m.from} → ${flagDest} ${m.destination}
                            </div>
                            <div style="font-size:0.70rem;color:#a78bfa;">${m.cause}</div>
                        </div>
                    </div>`;
            }).join('');

            container.innerHTML += `
                <div style="background:rgba(99,102,241,0.06);border:1px solid rgba(99,102,241,0.2);border-radius:10px;padding:12px;margin-bottom:10px;">
                    ${timelineItems}
                </div>`;
        }

        // ── 6. ANTEPASSADOS GERAÇÃO ANTERIOR ──────────────────────────────────
        if (this.state.familyTreeHistory && this.state.familyTreeHistory.length > 0) {
            container.innerHTML += `<h4 style="color:var(--accent-gold);font-size:0.9rem;margin:12px 0 6px 0;">📜 Linhagem Ancestral</h4>`;
            this.state.familyTreeHistory.forEach(anc => {
                container.innerHTML += `
                    <div class="card-option-btn" style="margin-bottom:6px;opacity:0.85;">
                        <div>
                            <b>Geração ${anc.generation}: ${anc.full}</b>
                            <div style="font-size:0.75rem;color:var(--text-muted);">
                                Viveu ${anc.ageAtDeath} Anos (${anc.job || 'Camponês'}) | Patrimônio Deixado: $${anc.money}
                            </div>
                        </div>
                    </div>`;
            });
        }

        if (container.innerHTML === '') {
            container.innerHTML = `<div style="color:var(--text-muted);font-size:0.9rem;">Órfão ou sem família conhecida.</div>`;
        }
    }

    // ── Retorna bandeira emoji para um país ───────────────────────────────────
    _getCountryFlag(country) {
        const flags = {
            'Brasil': '🇧🇷', 'Japão': '🇯🇵', 'Itália': '🇮🇹', 'Alemanha': '🇩🇪',
            'França': '🇫🇷', 'EUA': '🇺🇸', 'Portugal': '🇵🇹', 'Espanha': '🇪🇸',
            'Argentina': '🇦🇷', 'México': '🇲🇽', 'Rússia': '🇷🇺', 'China': '🇨🇳',
            'Índia': '🇮🇳', 'Coreia do Sul': '🇰🇷', 'Turquia': '🇹🇷',
            'Polônia': '🇵🇱', 'Ucrânia': '🇺🇦', 'Reino Unido': '🇬🇧',
            'Canadá': '🇨🇦', 'Austrália': '🇦🇺', 'Argélia': '🇩🇿',
            'Líbano': '🇱🇧', 'Bolívia': '🇧🇴', 'Venezuela': '🇻🇪',
            'Peru': '🇵🇪', 'Chile': '🇨🇱', 'Colômbia': '🇨🇴',
            'Haiti': '🇭🇹', 'Marrocos': '🇲🇦', 'Tunísia': '🇹🇳'
        };
        return flags[country] || '🌍';
    }

    // ── Modal de detalhes de ancestral ────────────────────────────────────────
    showAncestorModal(role) {
        const gp = this.state.grandparents;
        if (!gp) return;

        const roleMap = {
            'Avô Paterno':  gp.paternal && gp.paternal.grandfather,
            'Avó Paterna':  gp.paternal && gp.paternal.grandmother,
            'Avô Materno':  gp.maternal && gp.maternal.grandfather,
            'Avó Materna':  gp.maternal && gp.maternal.grandmother
        };
        const anc = roleMap[role];
        if (!anc) return;

        const flag = this._getCountryFlag(anc.birthCountry);
        const flagLive = this._getCountryFlag(anc.liveCountry);
        const msg = [
            `👤 ${role}: ${anc.full || anc.firstName}`,
            `🧬 Origem: ${anc.origin || '?'}`,
            `${flag} Nascimento: ${anc.birthCountry || '?'}${anc.birthYear ? ' (c. ' + anc.birthYear + ')' : ''}`,
            anc.liveCountry && anc.liveCountry !== anc.birthCountry
                ? `${flagLive} Viveu em: ${anc.liveCountry}`
                : '',
            anc.migrationCause ? `🚢 Motivo da Migração:\n${anc.migrationCause}` : ''
        ].filter(Boolean).join('\n');

        alert(msg);
    }

    interactFamily(memberKey, actionType, index = null) {
        if (!this.state.familyAffinity) this.state.familyAffinity = { father: 85, mother: 85 };

        let memberName = "Parente";
        let keyStr = memberKey;

        if (memberKey === 'father') memberName = (this.state.parents && this.state.parents.father) ? this.state.parents.father.name : "Pai";
        if (memberKey === 'mother') memberName = (this.state.parents && this.state.parents.mother) ? this.state.parents.mother.name : "Mãe";
        if (memberKey === 'child' && index !== null && this.state.childrenData && this.state.childrenData[index]) {
            memberName = this.state.childrenData[index].name;
            keyStr = `child_${index}`;
        }

        const currentAff = this.state.familyAffinity[keyStr] !== undefined ? this.state.familyAffinity[keyStr] : 85;

        if (actionType === 'talk') {
            this.state.familyAffinity[keyStr] = Math.min(100, currentAff + 5);
            this.state.attributes.happiness = Math.min(100, this.state.attributes.happiness + 5);
            this.addTimelineLog(`💬 Você conversou carinhosamente com ${memberName} (+5% Afinidade, +5 Felicidade).`);
        } else if (actionType === 'ask_money') {
            if (currentAff < 35) {
                this.addTimelineLog(`❌ ${memberName} recusou te dar dinheiro devido à baixa afinidade (${currentAff}%).`);
            } else {
                const giftMoney = Math.floor(Math.random() * 25 + 15);
                this.state.money += giftMoney;
                this.state.familyAffinity[keyStr] = Math.max(0, currentAff - 4);
                this.addTimelineLog(`💵 ${memberName} te deu $${giftMoney} moedas de ajuda financeira!`);
            }
        } else if (actionType === 'gift') {
            if (this.state.money < 30) {
                alert("💰 Você precisa de pelo menos $30 moedas para comprar um presente.");
                return;
            }
            this.state.money -= 30;
            this.state.familyAffinity[keyStr] = Math.min(100, currentAff + 15);
            this.state.attributes.happiness = Math.min(100, this.state.attributes.happiness + 10);
            this.addTimelineLog(`🎁 Você presenteou ${memberName} (+15% Afinidade, +10 Felicidade)!`);
        }

        this.updateUI();
        this.updateFamilyUI();
    }

    organizeFamilyReunion() {
        if (this.state.money < 60) {
            alert("💰 Você precisa de $60 moedas para organizar uma Reunião Familiar.");
            return;
        }

        this.state.money -= 60;
        if (!this.state.familyAffinity) this.state.familyAffinity = { father: 85, mother: 85 };

        Object.keys(this.state.familyAffinity).forEach(k => {
            this.state.familyAffinity[k] = Math.min(100, this.state.familyAffinity[k] + 12);
        });

        this.state.attributes.happiness = Math.min(100, this.state.attributes.happiness + 15);
        this.addTimelineLog(`🍗 REUNIÃO FAMILIAR: A família se reuniu em uma grande celebração (+12% Afinidade Geral, +15 Felicidade)!`);
        this.updateUI();
        this.updateFamilyUI();
    }

    getHousingCatalog() {
        return {
            StoneAge: [
                { id: 'stone_1', name: 'Abrigo Aberto', price: 0, energyBonus: 0, healthBonus: 0, repBonus: 0, desc: 'Dorme ao relento sob as estrelas.' },
                { id: 'stone_2', name: 'Cabana de Peles', price: 40, energyBonus: 5, healthBonus: 5, repBonus: 2, desc: 'Proteção contra o vento e frio.' },
                { id: 'stone_3', name: 'Caverna Protegida de Pedra', price: 120, energyBonus: 10, healthBonus: 10, repBonus: 5, desc: 'Caverna seca e segura com fogueira.' }
            ],
            MiddleAges: [
                { id: 'med_1', name: 'Choupana de Palha', price: 0, energyBonus: 0, healthBonus: 0, repBonus: 0, desc: 'Cabana simples no feudo.' },
                { id: 'med_2', name: 'Casa de Madeira na Vila', price: 150, energyBonus: 8, healthBonus: 5, repBonus: 5, desc: 'Construção acolhedora na vila urbana.' },
                { id: 'med_3', name: 'Sobrado Feudal de Pedra', price: 600, energyBonus: 15, healthBonus: 12, repBonus: 15, desc: 'Residência espaçosa para comerciantes.' },
                { id: 'med_4', name: 'Castelo / Fortaleza Feudal', price: 2500, energyBonus: 25, healthBonus: 20, repBonus: 35, desc: 'Fortaleza com guardas e salões de banquete.' }
            ],
            IndustrialAge: [
                { id: 'ind_1', name: 'Cortiço Urbano Operário', price: 0, energyBonus: 0, healthBonus: -2, repBonus: 0, desc: 'Alojamento apertado perto das fábricas.' },
                { id: 'ind_2', name: 'Casa Geminada de Tijolos', price: 200, energyBonus: 8, healthBonus: 5, repBonus: 5, desc: 'Casa modesta para a família.' },
                { id: 'ind_3', name: 'Residência Vitoriana', price: 800, energyBonus: 15, healthBonus: 10, repBonus: 20, desc: 'Casa elegante com jardim e lareiras.' },
                { id: 'ind_4', name: 'Palacete da Elite Industrial', price: 3000, energyBonus: 25, healthBonus: 20, repBonus: 40, desc: 'Mansão luxuosa na área nobre.' }
            ],
            WorldWar1: [
                { id: 'ww1_1', name: 'Apartamento de Cortiço', price: 0, energyBonus: 0, healthBonus: 0, repBonus: 0, desc: 'Moradia simples do início do século XX.' },
                { id: 'ww1_2', name: 'Casa de Cidade Confortável', price: 300, energyBonus: 10, healthBonus: 5, repBonus: 10, desc: 'Bons aposentos em bairro residencial.' },
                { id: 'ww1_3', name: 'Palacete da Belle Époque', price: 1500, energyBonus: 20, healthBonus: 15, repBonus: 30, desc: 'Residência clássica de alto padrão.' }
            ],
            WorldWar2: [
                { id: 'ww2_1', name: 'Quarto Alugado no Centro', price: 0, energyBonus: 0, healthBonus: 0, repBonus: 0, desc: 'Quarto modesto na cidade.' },
                { id: 'ww2_2', name: 'Casa Familiar Confortável', price: 400, energyBonus: 10, healthBonus: 8, repBonus: 12, desc: 'Residência segura para a família.' },
                { id: 'ww2_3', name: 'Mansão Residencial com Abrigo', price: 2000, energyBonus: 22, healthBonus: 15, repBonus: 35, desc: 'Ampla mansão com abrigo subterrâneo.' }
            ],
            ModernAge: [
                { id: 'mod_1', name: 'Apartamento Studio Simples', price: 0, energyBonus: 0, healthBonus: 0, repBonus: 0, desc: 'Studio compacto e funcional.' },
                { id: 'mod_2', name: 'Apartamento Residencial de 2 Quartos', price: 500, energyBonus: 10, healthBonus: 8, repBonus: 12, desc: 'Apartamento moderno bem localizado.' },
                { id: 'mod_3', name: 'Casa em Condomínio Fechado', price: 1800, energyBonus: 18, healthBonus: 15, repBonus: 25, desc: 'Segurança, área de lazer e espaço.' },
                { id: 'mod_4', name: 'Cobertura Penthouse de Luxo', price: 5000, energyBonus: 28, healthBonus: 20, repBonus: 50, desc: 'O ápice do conforto com vista panorâmica.' }
            ]
        };
    }

    updateHousingPanel() {
        const container = document.getElementById('housingListContainer');
        const finCurrent = document.getElementById('finCurrentHousing');
        if (!container) return;

        const eraHousings = this.getHousingCatalog()[this.state.currentEra] || this.getHousingCatalog()['StoneAge'];
        const currentHousing = eraHousings.find(h => h.id === this.state.currentHousingId) || eraHousings[0];

        if (finCurrent) finCurrent.innerText = `${currentHousing.name}`;

        container.innerHTML = '';
        eraHousings.forEach(h => {
            const isOwned = (this.state.currentHousingId === h.id) || (!this.state.currentHousingId && h.price === 0);
            const canAfford = this.state.money >= h.price;

            container.innerHTML += `
                <div class="card-option-btn" style="display:flex; justify-content:space-between; align-items:center; background:${isOwned ? 'rgba(212,175,55,0.15)' : 'var(--bg-card)'}; border:${isOwned ? '1px solid var(--accent-gold)' : '1px solid var(--border-color)'}; border-radius:10px; padding:12px;">
                    <div>
                        <b>${h.name} ${isOwned ? ' (Moradia Atual)' : ''}</b>
                        <div style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;">${h.desc}</div>
                        <div style="font-size:0.75rem; color:var(--accent-gold); margin-top:4px;">
                            Preço: $${h.price} | Bônus: +${h.healthBonus}% Saúde, +${h.energyBonus}% Energia, +${h.repBonus}% Reputação
                        </div>
                    </div>
                    ${isOwned 
                        ? `<span style="font-weight:700; color:var(--accent-gold);">✓ Em Uso</span>`
                        : `<button class="btn-time" onclick="window.growUpApp.buyHousing('${h.id}')" ${!canAfford ? 'disabled style="opacity:0.5;"' : 'style="background:var(--accent-gold); color:#000;"'}>
                            Comprar ($${h.price})
                          </button>`
                    }
                </div>
            `;
        });
    }

    buyHousing(housingId) {
        const eraHousings = this.getHousingCatalog()[this.state.currentEra] || this.getHousingCatalog()['StoneAge'];
        const housing = eraHousings.find(h => h.id === housingId);
        if (!housing) return;

        if (this.state.money < housing.price) {
            alert("💰 Moedas insuficientes para adquirir esta moradia.");
            return;
        }

        this.state.money -= housing.price;
        this.state.currentHousingId = housing.id;
        
        this.state.attributes.health = Math.min(100, this.state.attributes.health + housing.healthBonus);
        this.state.attributes.energy = Math.min(100, this.state.attributes.energy + housing.energyBonus);
        this.state.attributes.reputation = Math.min(100, this.state.attributes.reputation + housing.repBonus);

        this.addTimelineLog(`🏠 MORADIA: Você adquiriu a nova residência: ${housing.name}!`);
        this.updateUI();
        this.updateHousingPanel();
    }

    generateCulturalEvent(ethnicGroup) {
        const culturalPool = {
            "Italianos": {
                id: `cult_italianos_${Date.now()}`,
                title: "🇮🇹 Festa Tradicional da Comunidade Italiana",
                category: "cultura",
                text: "A associação comunitária da sua etnia está organizando um grande banquete festivo com música e culinária tradicional.",
                options: [
                    { text: "Participar com entusiasmo e ajudar na organização", happiness_delta: 15, reputation_delta: 10, wealth_delta: -15, log: "Você celebrou as tradições da comunidade italiana com alegria!" },
                    { text: "Economizar dinheiro e passar o dia descansando", happiness_delta: 5, energy_delta: 10, log: "Você optou por um dia tranquilo em casa." }
                ]
            },
            "Argelinos": {
                id: `cult_argelinos_${Date.now()}`,
                title: "🇩🇿 Reunião da Diáspora Argelina",
                category: "cultura",
                text: "Parentes e membros da comunidade se reúnem para compartilhar chá, histórias de seus ancestrais e discutir a cultura familiar.",
                options: [
                    { text: "Ouvir as memórias dos mais velhos e compartilhar o chá", happiness_delta: 15, intelligence_delta: 5, log: "Você fortaleceu os laços com a sabedoria ancestral da sua família." },
                    { text: "Focar em seus estudos e projetos pessoais", intelligence_delta: 10, discipline_delta: 5, log: "Você aproveitou o tempo para focar nas suas metas." }
                ]
            },
            "Japoneses": {
                id: `cult_japoneses_${Date.now()}`,
                title: "🇯🇵 Festival Cultural Tradicional (Matsuri)",
                category: "cultura",
                text: "Sua família e a comunidade celebram o festival anual de preservação das artes, caligrafia e disciplina comunitária.",
                options: [
                    { text: "Demonstrar disciplina e participar das apresentações", discipline_delta: 15, reputation_delta: 10, log: "Sua disciplina foi elogiada por todos na comunidade!" },
                    { text: "Apenas prestigiar como espectador", happiness_delta: 10, log: "Você apreciou a beleza das apresentações culturais." }
                ]
            },
            "Marroquinos": {
                id: `cult_marroquinos_${Date.now()}`,
                title: "🇲🇦 Celebração Comunitária e Culinária",
                category: "cultura",
                text: "Uma tradicional refeição de cuscuz e chá de hortelã reúne vizinhos e familiares para celebrar a união da comunidade.",
                options: [
                    { text: "Compartilhar a refeição e ajudar a servir os convidados", happiness_delta: 15, reputation_delta: 10, log: "Sua hospitalidade foi calorosamente recebida por todos." },
                    { text: "Agradecer o convite e fazer uma breve caminhada", health_delta: 5, log: "Você fez uma agradável caminhada pela vizinhança." }
                ]
            },
            "Libaneses": {
                id: `cult_libaneses_${Date.now()}`,
                title: "🇱🇧 Feira de Comércio da Comunidade Levantina",
                category: "cultura",
                text: "Comerciantes e famílias da comunidade se reúnem em uma feira local promovendo intercâmbio comercial e cultural.",
                options: [
                    { text: "Fazer contatos comerciais e prestigiar a feira", wealth_delta: 35, reputation_delta: 10, log: "Você fez excelentes contatos comerciais durante o evento!" },
                    { text: "Apenas passear pelas barracas", happiness_delta: 10, log: "Você se divertiu conhecendo os produtos da feira." }
                ]
            },
            "Alemães": {
                id: `cult_alemaes_${Date.now()}`,
                title: "🇩🇪 Encontro da Associação Cultural Germânica",
                category: "cultura",
                text: "A comunidade promove um concerto de música e exposição de artesanato técnico e industrial da região.",
                options: [
                    { text: "Participar do concerto e aprender técnicas de artesanato", intelligence_delta: 10, discipline_delta: 10, log: "Você aprimorou seu conhecimento técnico e cultural!" },
                    { text: "Aproveitar o dia em repouso", energy_delta: 15, log: "Você repôs suas energias para a semana." }
                ]
            },
            "Haitianos": {
                id: `cult_haitianos_${Date.now()}`,
                title: "🇭🇹 Círculo de Solidariedade da Diáspora",
                category: "cultura",
                text: "Membros da comunidade haitiana organizam uma roda de apoio mútuo, música e auxílio a recém-chegados.",
                options: [
                    { text: "Contribuir com apoio e boas-vindas aos recém-chegados", happiness_delta: 15, reputation_delta: 15, log: "Sua solidariedade fortaleceu a unidade da comunidade!" },
                    { text: "Enviar uma mensagem de apoio", happiness_delta: 5, log: "Você expressou sua solidariedade com carinho." }
                ]
            },
            "Bolivianos": {
                id: `cult_bolivianos_${Date.now()}`,
                title: "🇧🇴 Festa Comunitária Folclórica",
                category: "cultura",
                text: "Danças tradicionais e trajes coloridos marcam a celebração das origens e raízes andinas da sua família.",
                options: [
                    { text: "Dançar e vestir os trajes festivos tradicionais", happiness_delta: 20, energy_delta: -10, log: "Você celebrou suas raízes andinas com muita dança e cor!" },
                    { text: "Fotografar e guardar as recordações do evento", intelligence_delta: 5, happiness_delta: 10, log: "Você guardou belas recordações fotográficas da festa." }
                ]
            },
            "Venezuelanos": {
                id: `cult_venezuelanos_${Date.now()}`,
                title: "🇻🇪 Encontro Cultural e Gastronômico",
                category: "cultura",
                text: "Amigos e familiares se reúnem para preparar arepas tradicionais e compartilhar histórias de superação.",
                options: [
                    { text: "Cozinhar junto com a família e cantar músicas tradicionais", happiness_delta: 15, reputation_delta: 10, log: "Você viveu um momento inesquecível de união familiar!" },
                    { text: "Aproveitar a boa comida e conversar quietamente", happiness_delta: 10, log: "Você saboreou a comida típica em boa companhia." }
                ]
            }
        };

        return culturalPool[ethnicGroup] || null;
    }

    addTimelineLog(msg, type = 'general', importance = 'normal') {
        if (!this.timelineSys && typeof TimelineSystem !== 'undefined') {
            this.timelineSys = new TimelineSystem();
        }

        if (this.timelineSys) {
            const dateStr = typeof GameDate !== 'undefined'
                ? GameDate.formatDateString(this.state.year, this.state.month || 1, this.state.dayInMonth || 1)
                : `Ano ${this.state.year}`;

            const eventObj = {
                characterId: this.state.characterId || 'CHAR_PLAYER',
                year: this.state.year,
                month: this.state.month || 1,
                day: this.state.dayInMonth || 1,
                dateString: dateStr,
                type: type,
                title: msg,
                description: `Registrado aos ${this.state.ageYears} anos de idade.`,
                importance: importance
            };

            const added = this.timelineSys.addEvent(eventObj);
            if (added) {
                this.state.timelineLogs = this.timelineSys.getFormattedLogs();
            }
        } else {
            if (!this.state.timelineLogs.includes(msg)) {
                this.state.timelineLogs.unshift(msg);
                if (this.state.timelineLogs.length > 50) this.state.timelineLogs.pop();
            }
        }

        const feed = document.getElementById('logFeed');
        const feedFull = document.getElementById('logFeedFull');

        const html = this.state.timelineLogs.map(l => `<div class="log-item">${l}</div>`).join('');
        if (feed) feed.innerHTML = html;
        if (feedFull) feedFull.innerHTML = html;
    }

    renderFilteredHistory(filter = 'all') {
        const feedFull = document.getElementById('logFeedFull');
        if (!feedFull) return;

        let filtered = this.state.timelineLogs;
        if (filter === 'family') {
            filtered = this.state.timelineLogs.filter(l => l.includes('👨') || l.includes('👩') || l.includes('👶') || l.includes('família') || l.includes('mãe') || l.includes('pai'));
        } else if (filter === 'friends') {
            filtered = this.state.timelineLogs.filter(l => l.includes('🤝') || l.includes('amigo') || l.includes('colega') || l.includes('👤'));
        } else if (filter === 'job') {
            filtered = this.state.timelineLogs.filter(l => l.includes('💼') || l.includes('emprego') || l.includes('trabalho') || l.includes('salário'));
        } else if (filter === 'conflict') {
            filtered = this.state.timelineLogs.filter(l => l.includes('⚔️') || l.includes('💥') || l.includes('briga') || l.includes('discussão') || l.includes('conflito'));
        }

        feedFull.innerHTML = filtered.map(l => `<div class="log-item">${l}</div>`).join('');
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
    // 8. SISTEMA DE MORTE E DINASTIA
    // ==========================================================================
    triggerDeath() {
        this.state.isAlive = false;
        if (this.autoInterval) clearInterval(this.autoInterval);

        const deathModal = document.getElementById('deathModal');
        const deathSummary = document.getElementById('deathSummaryBox');
        const dynastyOptions = document.getElementById('dynastyOptionsBox');

        const epitaphText = typeof EpitaphGenerator !== 'undefined'
            ? EpitaphGenerator.generateEpitaph(this.state)
            : `Viveu ${this.state.ageYears} Anos na era ${this.getEraName(this.state.currentEra)} (Geração ${this.state.generationCount || 1})`;

        deathSummary.innerHTML = `
            <div style="text-align: center; margin-bottom: 16px;">
                <div style="font-size: 3.5rem;">📜</div>
                <h2 style="font-family:'Cinzel', serif; color:var(--accent-gold); font-size:1.6rem; margin-top:8px;">
                    In Memoriam: ${this.state.playerName} ${this.state.playerSurname}
                </h2>
                <p style="font-size:0.85rem; color:#cbd5e0; line-height:1.5; font-style:italic; max-width:500px; margin:8px auto 0 auto;">
                    ${epitaphText}
                </p>
            </div>

            <div style="background:var(--bg-surface); border:1px solid var(--border-color); border-radius:12px; padding:14px; margin-bottom:14px;">
                <h4 style="color:var(--accent-gold); margin-bottom:6px;">📊 Resumo da Jornada</h4>
                <p>• <b>Profissão Final:</b> ${this.state.job}</p>
                <p>• <b>Riqueza Acumulada:</b> $${this.state.money} moedas</p>
                <p>• <b>Reputação Final:</b> ${this.state.attributes.reputation}%</p>
            </div>

            <div style="max-height:140px; overflow-y:auto; background:rgba(0,0,0,0.4); padding:10px; border-radius:8px;">
                <h4 style="font-size:0.8rem; color:var(--text-muted); margin-bottom:6px;">📜 Marcos Gravados na História:</h4>
                ${this.state.timelineLogs.slice(0, 8).map(l => `<div style="font-size:0.75rem; color:#cbd5e0; margin-bottom:4px;">${l}</div>`).join('')}
            </div>
        `;

        if (dynastyOptions) {
            if (this.state.childrenData && this.state.childrenData.length > 0) {
                const inheritedMoney = Math.floor(this.state.money * 0.75);
                let childrenCards = '';
                
                this.state.childrenData.forEach((c, idx) => {
                    childrenCards += `
                        <button class="btn-menu-primary" onclick="window.growUpApp.embodyChild(${idx})" style="display:flex; justify-content:space-between; align-items:center; text-align:left; padding:10px 14px; margin-bottom:6px; background:linear-gradient(135deg, rgba(212,175,55,0.15), rgba(0,0,0,0.4)); border:1px solid var(--accent-gold);">
                            <div>
                                <b>🎮 Encarnar ${c.full}</b> (${c.age} Anos)
                                <div style="font-size:0.75rem; color:#cbd5e0;">Saúde: ${c.attributes.health}% | Inteligência: ${c.attributes.intelligence}%</div>
                            </div>
                            <span style="font-size:1.2rem; color:var(--accent-gold);">➡️</span>
                        </button>
                    `;
                });

                dynastyOptions.innerHTML = `
                    <div style="background:var(--bg-surface); border:1px solid var(--accent-gold); border-radius:12px; padding:14px; margin-bottom:10px;">
                        <h4 style="color:var(--accent-gold); font-size:1rem; margin-bottom:6px;">🏛️ Continuar a Dinastia (Geração ${(this.state.generationCount || 1) + 1})</h4>
                        <p style="font-size:0.8rem; color:var(--text-muted); margin-bottom:10px;">
                            Escolha um dos seus herdeiros para dar prosseguimento ao legado da família ${this.state.playerSurname} e receber $${inheritedMoney} moedas de herança:
                        </p>
                        ${childrenCards}
                    </div>
                `;
            } else {
                dynastyOptions.innerHTML = `
                    <div style="font-size:0.8rem; color:var(--text-muted); text-align:center; padding:8px;">
                        ⚠️ Este personagem não deixou herdeiros diretos para continuar a dinastia.
                    </div>
                `;
            }
        }

        deathModal.classList.add('active');
        document.getElementById('btnRestartGame').onclick = () => {
            deathModal.classList.remove('active');
            this.showScreen('menuScreen');
        };
    }

    triggerWW2EndVictory() {
        this.state.isAlive = false;
        if (this.autoInterval) clearInterval(this.autoInterval);

        const deathModal = document.getElementById('deathModal');
        const deathSummary = document.getElementById('deathSummaryBox');

        deathSummary.innerHTML = `
            <div style="text-align: center; margin-bottom: 20px;">
                <div style="font-size: 3.5rem;">🕊️</div>
                <h2 style="font-family:'Cinzel', serif; color:var(--accent-gold); font-size:1.6rem; margin-top:8px;">
                    1945: Conclusão da Segunda Guerra Mundial
                </h2>
                <div style="font-size:0.8rem; color:var(--accent-gold); font-weight:700; margin-top:4px;">
                    🏆 CONQUISTA DESBLOQUEADA: "Concluiu o período da Segunda Guerra Mundial"
                </div>
                <p style="font-size:0.9rem; color:var(--text-muted); margin-top:6px;">
                    Você sobreviveu e testemunhou o fim do maior conflito da história moderna.
                </p>
            </div>
        `;

        if (deathModal) deathModal.classList.add('active');
        const btnRestart = document.getElementById('btnRestartGame');
        if (btnRestart) {
            btnRestart.onclick = () => {
                deathModal.classList.remove('active');
                this.showScreen('menuScreen');
            };
        }
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.growUpApp = new GrowUpGameEngine();
    window.growUpApp.init();
});
