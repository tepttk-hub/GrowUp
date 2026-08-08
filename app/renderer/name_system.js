// GROWUP - Sistema Probabilístico de Nomes, Sobrenomes, Demografia e Imigração (v2.0)

class GlobalizationSystem {
    /**
     * Retorna o índice contínuo de globalização (0.0 a 1.0) para qualquer ano da história.
     */
    static getGlobalizationIndex(year) {
        if (year <= -3000) return 0.0;
        if (year <= 1453) return 0.02 + ((year + 3000) / 4453) * 0.06; // 0.02 - 0.08
        if (year <= 1750) return 0.08 + ((year - 1453) / 297) * 0.07;  // 0.08 - 0.15
        if (year <= 1910) return 0.15 + ((year - 1750) / 160) * 0.20;  // 0.15 - 0.35
        if (year <= 1945) return 0.35 + ((year - 1910) / 35) * 0.10;   // 0.35 - 0.45 (WW1 e WW2)
        if (year <= 1979) return 0.45 + ((year - 1945) / 34) * 0.25;   // 0.45 - 0.70 (Pós-Guerra)
        if (year <= 2000) return 0.70 + ((year - 1979) / 21) * 0.18;   // 0.70 - 0.88 (Era Digital)
        return Math.min(0.98, 0.88 + ((year - 2000) / 30) * 0.10);      // 0.88 - 0.98 (Contemporâneo)
    }
}

class AssimilationSystem {
    /**
     * Calcula o nível de assimilação cultural (0.0 a 1.0) para o primeiro nome e sobrenome.
     */
    static calculateAssimilation(generation, urbanizationFactor, globalizationIndex) {
        // G0 (nativo): 1.0 assimilação local
        if (generation <= 0) return { firstName: 1.0, surname: 1.0 };

        // G1 (imigrante direto): preserva fortemente a origem
        // G2 (filho de imigrante): começa a adotar a cultura local/global
        // G3 (neto): alta assimilação local
        // G4+ (bisneto+): quase totalmente assimilado
        const genWeight = Math.min(1.0, generation / 3.5);
        
        const firstNameAssimilation = Math.min(1.0, (genWeight * 0.6) + (urbanizationFactor * 0.2) + (globalizationIndex * 0.2));
        
        // Sobrenome é muito mais inerte que o primeiro nome
        const surnameAssimilation = Math.min(0.4, (genWeight * 0.25) + (globalizationIndex * 0.15));

        return {
            firstName: firstNameAssimilation,
            surname: surnameAssimilation
        };
    }
}

class DemographicEngine {
    constructor(demographicsData) {
        this.data = demographicsData;
    }

    /**
     * Utilitário estocástico de seleção ponderada.
     */
    weightedRandomChoice(candidates, weightFn) {
        if (!candidates || candidates.length === 0) return null;
        
        const weights = candidates.map(c => Math.max(0.0001, weightFn(c)));
        const totalWeight = weights.reduce((sum, w) => sum + w, 0);
        
        if (totalWeight <= 0) {
            return candidates[Math.floor(Math.random() * candidates.length)];
        }

        let rand = Math.random() * totalWeight;
        for (let i = 0; i < candidates.length; i++) {
            rand -= weights[i];
            if (rand <= 0) {
                return candidates[i];
            }
        }
        return candidates[candidates.length - 1];
    }

    /**
     * Seleciona a etnia/origem de um indivíduo com base no país de nascimento, ano e diásporas.
     */
    selectOrigin(country, year) {
        if (!this.data || !this.data.ModernEra) return "Brasileiros";

        const modernData = this.data.ModernEra;
        const countryDiaspora = modernData.diasporas ? modernData.diasporas[country] : null;

        if (!countryDiaspora) {
            // Se o país não tem diáspora mapeada no JSON, retorna nativo ou origem genérica
            return `${country}s` || "Brasileiros";
        }

        const nativeGroup = countryDiaspora.native;
        const groups = countryDiaspora.groups || {};

        // Construir candidatos: [Grupo Nativo, ...Grupos de Imigrantes]
        const candidates = [nativeGroup, ...Object.keys(groups)];

        return this.weightedRandomChoice(candidates, (group) => {
            if (group === nativeGroup) {
                // O grupo nativo domina historicamente, diminuindo ligeiramente com o ano e globalização
                const glob = GlobalizationSystem.getGlobalizationIndex(year);
                return Math.max(0.35, 1.0 - (glob * 0.45));
            }

            const info = groups[group];
            if (!info) return 0.05;

            // Interpolação de peso baseada no ano histórico
            if (year < info.startYear) return 0.001; // Quase inexistente antes do início da imigração

            // Interpolar entre pontos de peso (weight1914, weight1940, weight1980, weight2020)
            if (year <= 1914) return info.weight1914 || 0.05;
            if (year <= 1940) return info.weight1940 || info.weight1914 || 0.10;
            if (year <= 1980) return info.weight1980 || info.weight1940 || 0.20;
            return info.weight2020 || info.weight1980 || 0.30;
        });
    }

    /**
     * Busca um nome próprio no banco de dados respeitando gênero, época histórica e internacionalidade.
     */
    selectFirstName(origin, gender, year, usedNames = new Set(), allowGlobal = false) {
        if (!this.data || !this.data.ModernEra || !this.data.ModernEra.name_database) {
            return gender === 'masculino' ? "John" : "Jane";
        }

        const namePool = this.data.ModernEra.name_database.filter(n => n.gender === gender);
        const globalizationIndex = GlobalizationSystem.getGlobalizationIndex(year);

        // Pontuar cada nome de acordo com os 10 fatores
        const chosen = this.weightedRandomChoice(namePool, (n) => {
            let score = 1.0;

            // 1. Origem cultural (combina com a origem do personagem ou é de origem globalizada)
            if (n.origin === origin) {
                score *= 3.5;
            } else if (allowGlobal) {
                // Em épocas de alta globalização, nomes internacionais de outras culturas ganham peso
                score *= (n.internationality || 0.5) * (0.2 + globalizationIndex * 1.5);
            } else {
                score *= 0.05; // Baixa probabilidade para origem diferente em eras não-globalizadas
            }

            // 2. Popularidade Histórica no Ano
            if (n.periods) {
                let periodKey = "2020";
                if (year <= 1880) periodKey = "1850";
                else if (year <= 1925) periodKey = "1914";
                else if (year <= 1960) periodKey = "1940";
                else if (year <= 2000) periodKey = "1980";
                
                const popScore = n.periods[periodKey] !== undefined ? n.periods[periodKey] : 0.5;
                score *= popScore;
            }

            // 3. Penalidade se o nome já foi usado na família
            if (usedNames.has(n.name)) {
                score *= 0.001;
            }

            return score;
        });

        const firstName = chosen ? chosen.name : (gender === 'masculino' ? "Arthur" : "Helena");
        usedNames.add(firstName);
        return firstName;
    }

    /**
     * Busca um sobrenome autêntico da etnia/origem.
     */
    selectSurname(origin) {
        if (!this.data || !this.data.ModernEra || !this.data.ModernEra.surname_database) {
            return { surname: "Silva", convention: "FirstName Surname" };
        }

        const surnamePool = this.data.ModernEra.surname_database.filter(s => s.origin === origin);
        
        let chosen = null;
        if (surnamePool.length > 0) {
            chosen = this.weightedRandomChoice(surnamePool, (s) => s.persistence || 0.9);
        } else {
            // Fallback para qualquer sobrenome do banco
            chosen = this.data.ModernEra.surname_database[Math.floor(Math.random() * this.data.ModernEra.surname_database.length)];
        }

        return chosen ? chosen : { surname: "Silva", convention: "FirstName Surname" };
    }

    /**
     * Gera uma família completa com memória multi-geracional e probabilidades contínuas.
     */
    generateFamilyDemographics(eraId, year, customRegion = null, playerGender = 'masculino') {
        // Tratar eras antigas (Idade da Pedra / Idade Média)
        if (eraId === "StoneAge" || eraId === "MiddleAges") {
            const eraSet = this.data ? this.data[eraId] : null;
            if (!eraSet) return this.fallbackDemographics();

            const region = customRegion && eraSet.regions.includes(customRegion) 
                ? customRegion 
                : eraSet.regions[Math.floor(Math.random() * eraSet.regions.length)];
            
            const demoMap = eraSet.demographics[region] || {};
            const origins = Object.keys(demoMap);
            const fatherOrigin = this.weightedRandomChoice(origins, o => demoMap[o]);
            const motherOrigin = this.weightedRandomChoice(origins, o => demoMap[o]);

            const fatherNamesData = eraSet.names[fatherOrigin] || {};
            const motherNamesData = eraSet.names[motherOrigin] || {};

            const usedNames = new Set();

            const fList = fatherNamesData.male || ["Grok"];
            const fFirst = fList[Math.floor(Math.random() * fList.length)];
            usedNames.add(fFirst);

            const mList = motherNamesData.female || ["Uma"];
            let mFirst = mList[Math.floor(Math.random() * mList.length)];
            let attempts = 0;
            while (usedNames.has(mFirst) && attempts < 10) {
                mFirst = mList[Math.floor(Math.random() * mList.length)];
                attempts++;
            }
            usedNames.add(mFirst);

            const pList = (playerGender === 'masculino' ? fatherNamesData.male : fatherNamesData.female) || fList;
            let pFirst = pList[Math.floor(Math.random() * pList.length)];
            attempts = 0;
            while (usedNames.has(pFirst) && attempts < 10) {
                pFirst = pList[Math.floor(Math.random() * pList.length)];
                attempts++;
            }

            const fatherSurname = (fatherNamesData.surnames && fatherNamesData.surnames.length > 0) 
                ? fatherNamesData.surnames[Math.floor(Math.random() * fatherNamesData.surnames.length)] 
                : "";
            
            const motherSurname = (motherNamesData.surnames && motherNamesData.surnames.length > 0) 
                ? motherNamesData.surnames[Math.floor(Math.random() * motherNamesData.surnames.length)] 
                : "";

            const playerSurname = fatherSurname;

            return {
                region,
                globalizationIndex: 0.0,
                generationSinceMigration: 0,
                heritage: fatherOrigin === motherOrigin ? [fatherOrigin] : [fatherOrigin, motherOrigin],
                parents: {
                    father: { origin: fatherOrigin, name: fFirst, surname: fatherSurname, full: fatherSurname ? `${fFirst} ${fatherSurname}` : fFirst },
                    mother: { origin: motherOrigin, name: mFirst, surname: motherSurname, full: motherSurname ? `${mFirst} ${motherSurname}` : mFirst }
                },
                player: {
                    first: pFirst,
                    surname: playerSurname,
                    full: playerSurname ? `${pFirst} ${playerSurname}` : pFirst
                }
            };
        }

        // Eras Modernas / Históricas (IndustrialAge, WorldWar1, WorldWar2, ModernAge)
        const countryList = this.data.ModernEra ? this.data.ModernEra.countries : ["Brasil"];
        const region = customRegion && countryList.includes(customRegion) 
            ? customRegion 
            : countryList[Math.floor(Math.random() * countryList.length)];

        const globalizationIndex = GlobalizationSystem.getGlobalizationIndex(year);

        // Sortear origens dos pais
        const fatherOrigin = this.selectOrigin(region, year);
        let motherOrigin = this.selectOrigin(region, year);

        // Calcular se o pai ou mãe são de grupo imigrante
        const nativeGroup = this.data.ModernEra.diasporas && this.data.ModernEra.diasporas[region]
            ? this.data.ModernEra.diasporas[region].native 
            : `${region}s`;

        let generationSinceMigration = 0;
        if (fatherOrigin !== nativeGroup || motherOrigin !== nativeGroup) {
            // Se algum dos pais é de etnia imigrante, sorteia a geração da família (G1 a G3+)
            generationSinceMigration = Math.floor(Math.random() * 3) + 1; // 1, 2 ou 3
        }

        const usedNames = new Set();

        // Gerar nomes dos pais
        const fatherFirstName = this.selectFirstName(fatherOrigin, 'masculino', year - 25, usedNames, false);
        const fatherSurnameObj = this.selectSurname(fatherOrigin);

        const motherFirstName = this.selectFirstName(motherOrigin, 'feminino', year - 23, usedNames, false);
        const motherSurnameObj = this.selectSurname(motherOrigin);

        const fatherFull = `${fatherFirstName} ${fatherSurnameObj.surname}`;
        const motherFull = `${motherFirstName} ${motherSurnameObj.surname}`;

        // Gerar nome do jogador
        // Em eras com alta globalização ou gerações avançadas, o jogador pode ter primeiro nome internacionalizado
        const allowGlobalName = (globalizationIndex > 0.4 || generationSinceMigration >= 2);
        const playerFirstName = this.selectFirstName(fatherOrigin, playerGender, year, usedNames, allowGlobalName);

        // Herança de Sobrenome realista
        let playerSurname = fatherSurnameObj.surname;
        const convention = fatherSurnameObj.convention || "FirstName Surname";

        if (convention === "FirstName MaternalSurname PaternalSurname") {
            // Ex: Brasil / Portugal -> Sobrenome da Mãe + Sobrenome do Pai
            playerSurname = `${motherSurnameObj.surname} ${fatherSurnameObj.surname}`;
        } else if (convention === "FirstName PaternalSurname MaternalSurname") {
            // Ex: Espanha / Colômbia -> Sobrenome do Pai + Sobrenome da Mãe
            playerSurname = `${fatherSurnameObj.surname} ${motherSurnameObj.surname}`;
        } else if (convention === "Surname FirstName") {
            playerSurname = fatherSurnameObj.surname;
        }

        const heritage = [];
        heritage.push(fatherOrigin);
        if (motherOrigin !== fatherOrigin) {
            heritage.push(motherOrigin);
        }

        return {
            region,
            globalizationIndex,
            generationSinceMigration,
            heritage,
            parents: {
                father: { origin: fatherOrigin, name: fatherFirstName, surname: fatherSurnameObj.surname, full: fatherFull },
                mother: { origin: motherOrigin, name: motherFirstName, surname: motherSurnameObj.surname, full: motherFull }
            },
            player: {
                first: playerFirstName,
                surname: playerSurname,
                full: convention === "Surname FirstName" ? `${playerSurname} ${playerFirstName}` : `${playerFirstName} ${playerSurname}`
            }
        };
    }

    fallbackDemographics() {
        return {
            region: "Brasil",
            globalizationIndex: 0.5,
            generationSinceMigration: 0,
            heritage: ["Brasileiros"],
            parents: {
                father: { origin: "Brasileiros", name: "João", surname: "Silva", full: "João Silva" },
                mother: { origin: "Brasileiros", name: "Maria", surname: "Oliveira", full: "Maria Oliveira" }
            },
            player: { first: "Gabriel", surname: "Oliveira Silva", full: "Gabriel Oliveira Silva" }
        };
    }
}

// Exportar para qualquer ambiente (Electron Renderer, Browser, Node.js)
if (typeof globalThis !== 'undefined') {
    globalThis.GlobalizationSystem = GlobalizationSystem;
    globalThis.AssimilationSystem = AssimilationSystem;
    globalThis.DemographicEngine = DemographicEngine;
}
if (typeof window !== 'undefined') {
    window.GlobalizationSystem = GlobalizationSystem;
    window.AssimilationSystem = AssimilationSystem;
    window.DemographicEngine = DemographicEngine;
}
if (typeof global !== 'undefined') {
    global.GlobalizationSystem = GlobalizationSystem;
    global.AssimilationSystem = AssimilationSystem;
    global.DemographicEngine = DemographicEngine;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { GlobalizationSystem, AssimilationSystem, DemographicEngine };
}
