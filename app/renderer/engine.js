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
            childrenData: [],
            familyTreeHistory: [],
            generationCount: 1,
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
        } else if (tabId === 'tabFamily') {
            this.updateFamilyUI();
        } else if (tabId === 'tabFinance') {
            this.updateHousingPanel();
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

        // 4. Transicionar Estado para o Filho
        const prevPlayerFull = `${this.state.playerName} ${this.state.playerSurname}`;
        this.state.playerName = child.name;
        this.state.playerSurname = child.surname;
        this.state.gender = child.gender;
        this.state.ageYears = Math.max(0, child.age);
        this.state.birthRegion = child.birthRegion;
        this.state.heritage = [...child.heritage];
        this.state.money = Math.max(50, inheritedMoney);
        this.state.job = "Nenhum";
        this.state.jobPerformance = 0;
        this.state.jobSalary = 0;
        this.state.attributes = { ...child.attributes };
        this.state.attributes.reputation = Math.min(100, this.state.attributes.reputation + repBonus);

        // Os pais da nova geracao passam a ser o antepassado falecido
        this.state.parents = {
            father: { origin: child.heritage[0] || "Brasileiros", name: prevPlayerFull, surname: child.surname, full: prevPlayerFull },
            mother: { origin: child.heritage[1] || child.heritage[0] || "Brasileiros", name: "Mãe", surname: child.surname, full: `Mãe ${child.surname}` }
        };

        // Remover o filho encarnado dos filhos vivos
        this.state.childrenData = this.state.childrenData.filter((_, idx) => idx !== childIndex);
        this.state.relationship = { isMarried: false, spouseName: null, childrenCount: this.state.childrenData.length };
        this.state.isAlive = true;

        // Fechar modal de morte
        this.closeModal('deathModal');

        const logMsg = `🏛️ DINASTIA (Geração ${this.state.generationCount}): ${child.full} assumiu a liderança da dinastia ${child.surname} herdando $${inheritedMoney} moedas!`;
        this.launchSimulation(logMsg);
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

        const reunionBtn = document.getElementById('btnFamilyReunion');
        if (reunionBtn) {
            reunionBtn.addEventListener('click', () => this.organizeFamilyReunion());
        }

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

            // Atualizar idades dos filhos
            if (this.state.childrenData) {
                this.state.childrenData.forEach(c => {
                    c.age = Math.max(0, this.state.year - c.birthYear);
                });
            }

            this.addTimelineLog(`🎂 Você completou ${this.state.ageYears} anos de idade (Ano ${this.state.year}).`);

            // Sorteio de nascimento de filhos na fase adulta (20 a 42 anos)
            if (this.state.ageYears >= 20 && this.state.ageYears <= 42) {
                const currentChildren = this.state.childrenData ? this.state.childrenData.length : 0;
                if (currentChildren < 3 && Math.random() < 0.25) {
                    this.generateChild();
                }
            }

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

        if (!specificJobReq && this.state.heritage && this.state.heritage.length > 0 && Math.random() < 0.30) {
            const eth = this.state.heritage[Math.floor(Math.random() * this.state.heritage.length)];
            const culturalEvent = this.generateCulturalEvent(eth);
            if (culturalEvent) {
                this.cardSys.renderCard(culturalEvent);
                return;
            }
        }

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

        container.innerHTML = '';
        if (!this.state.familyAffinity) {
            this.state.familyAffinity = { father: 85, mother: 85 };
        }
        
        const createInteractiveCard = (title, nameStr, originStr, memberKey, childIdx = null) => {
            const keyStr = childIdx !== null ? `child_${childIdx}` : memberKey;
            const aff = this.state.familyAffinity[keyStr] !== undefined ? this.state.familyAffinity[keyStr] : 85;

            return `
                <div class="card-option-btn" style="display:flex; flex-direction:column; gap:8px; margin-bottom:10px; background:var(--bg-card); border:1px solid var(--border-color); border-radius:10px; padding:12px;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <div>
                            <b>${title}: ${nameStr}</b>
                            <div style="font-size:0.75rem; color:var(--text-muted);">${originStr}</div>
                        </div>
                        <div style="font-size:0.8rem; font-weight:700; color:var(--accent-gold);">Afinidade: ${aff}%</div>
                    </div>
                    <div style="display:flex; gap:6px; margin-top:4px;">
                        <button class="btn-time" onclick="window.growUpApp.interactFamily('${memberKey}', 'talk', ${childIdx})" style="flex:1;">💬 Conversar (+5%)</button>
                        <button class="btn-time" onclick="window.growUpApp.interactFamily('${memberKey}', 'ask_money', ${childIdx})" style="flex:1;">💵 Pedir Ajuda</button>
                        <button class="btn-time" onclick="window.growUpApp.interactFamily('${memberKey}', 'gift', ${childIdx})" style="flex:1; background:var(--accent-gold); color:#000;">🎁 Presentear ($30)</button>
                    </div>
                </div>
            `;
        };

        // 1. Pais
        if (this.state.parents.father && this.state.parents.father.name) {
            container.innerHTML += createInteractiveCard('Pai', this.state.parents.father.full, `Origem: ${this.state.parents.father.origin}`, 'father');
        }
        if (this.state.parents.mother && this.state.parents.mother.name) {
            container.innerHTML += createInteractiveCard('Mãe', this.state.parents.mother.full, `Origem: ${this.state.parents.mother.origin}`, 'mother');
        }

        // 2. Filhos
        if (this.state.childrenData && this.state.childrenData.length > 0) {
            container.innerHTML += `<h4 style="color:var(--accent-gold); font-size:0.9rem; margin: 12px 0 6px 0;">👶 Seus Filhos (Herdeiros da Dinastia)</h4>`;
            this.state.childrenData.forEach((c, idx) => {
                container.innerHTML += createInteractiveCard('Filho(a)', c.full, `Idade: ${c.age} Anos | Saúde: ${c.attributes.health}%`, 'child', idx);
            });
        }

        // 3. Antepassados
        if (this.state.familyTreeHistory && this.state.familyTreeHistory.length > 0) {
            container.innerHTML += `<h4 style="color:var(--accent-gold); font-size:0.9rem; margin: 12px 0 6px 0;">📜 Linhagem Ancestral (Antepassados)</h4>`;
            this.state.familyTreeHistory.forEach(anc => {
                container.innerHTML += `
                    <div class="card-option-btn" style="margin-bottom:6px; opacity:0.85;">
                        <div>
                            <b>Geração ${anc.generation}: ${anc.full}</b>
                            <div style="font-size:0.75rem; color:var(--text-muted);">
                                Viveu ${anc.ageAtDeath} Anos (${anc.job || 'Camponês'}) | Patrimônio Deixado: $${anc.money}
                            </div>
                        </div>
                    </div>
                `;
            });
        }

        if (container.innerHTML === '') {
            container.innerHTML = `<div style="color:var(--text-muted); font-size: 0.9rem;">Órfão ou sem família conhecida.</div>`;
        }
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
    // 8. SISTEMA DE MORTE E DINASTIA
    // ==========================================================================
    triggerDeath() {
        this.state.isAlive = false;
        if (this.autoInterval) clearInterval(this.autoInterval);

        const deathModal = document.getElementById('deathModal');
        const deathSummary = document.getElementById('deathSummaryBox');
        const dynastyOptions = document.getElementById('dynastyOptionsBox');

        deathSummary.innerHTML = `
            <div style="text-align: center; margin-bottom: 16px;">
                <div style="font-size: 3.5rem;">📜</div>
                <h2 style="font-family:'Cinzel', serif; color:var(--accent-gold); font-size:1.6rem; margin-top:8px;">
                    In Memoriam: ${this.state.playerName} ${this.state.playerSurname}
                </h2>
                <p style="font-size:0.9rem; color:var(--text-muted);">
                    Viveu ${this.state.ageYears} Anos na era ${this.getEraName(this.state.currentEra)} (Geração ${this.state.generationCount || 1})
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
}

window.addEventListener('DOMContentLoaded', () => {
    window.growUpApp = new GrowUpGameEngine();
    window.growUpApp.init();
});
