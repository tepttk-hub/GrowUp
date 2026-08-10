// GROWUP - Sistema de Linhagem Familiar, Demografia Histórica e Identidade Contextualizada (v4.0)
// Módulos: GlobalizationSystem, AssimilationSystem, FamilyLineageSystem,
//          HistoricalDemographicValidator, IdentityConsistencyValidator, DemographicEngine

// =============================================================================
// 1. GLOBALIZAÇÃO — Índice contínuo histórico
// =============================================================================
class GlobalizationSystem {
    static getGlobalizationIndex(year) {
        if (year <= -3000) return 0.0;
        if (year <= 1453)  return 0.02 + ((year + 3000) / 4453) * 0.06;
        if (year <= 1750)  return 0.08 + ((year - 1453) / 297) * 0.07;
        if (year <= 1910)  return 0.15 + ((year - 1750) / 160) * 0.20;
        if (year <= 1945)  return 0.35 + ((year - 1910) / 35) * 0.10;
        if (year <= 1979)  return 0.45 + ((year - 1945) / 34) * 0.25;
        if (year <= 2000)  return 0.70 + ((year - 1979) / 21) * 0.18;
        return Math.min(0.98, 0.88 + ((year - 2000) / 30) * 0.10);
    }
}

// =============================================================================
// 2. ASSIMILAÇÃO — Cálculo do nível cultural por geração
// =============================================================================
class AssimilationSystem {
    static calculateAssimilation(generation, urbanizationFactor, globalizationIndex) {
        if (generation <= 0) return { firstName: 1.0, surname: 1.0 };
        const genWeight = Math.min(1.0, generation / 3.5);
        return {
            firstName: Math.min(1.0, (genWeight * 0.6) + (urbanizationFactor * 0.2) + (globalizationIndex * 0.2)),
            surname:   Math.min(0.4, (genWeight * 0.25) + (globalizationIndex * 0.15))
        };
    }
}

// =============================================================================
// 3. LINHAGEM FAMILIAR — Geração progressiva e causal de ancestrais
// =============================================================================
class FamilyLineageSystem {
    constructor(demographicsData) {
        this.data = demographicsData;
        this._demoEngine = null; // preenchido após DemographicEngine ser criado
    }

    // Retorna o DemographicEngine (evita dependência circular)
    _getDE() { return this._demoEngine; }

    // -------------------------------------------------------------------------
    // Gera a linhagem familiar completa: avós + pais + jogador
    // Retorna um FamilyLineage object com ancestors[], parents, migrationHistory[]
    // -------------------------------------------------------------------------
    generateLineage(country, year, globalizationIndex, playerGender = 'masculino', usedNames = new Set()) {
        const de = this._getDE();
        if (!de) return null;

        const nativeGroup    = de.getNativeOriginForCountry(country);
        const populationProf = this._getHistoricalProfile(country, year);

        // ── Avós Paternos ─────────────────────────────────────────────────────
        const grandpaFatherOrigin = this._pickOriginFromProfile(populationProf, nativeGroup, year, 2);
        const grandpaMother_pOrigin = this._pickOriginFromProfile(populationProf, nativeGroup, year, 2);

        const gpfYear  = year - 60 + Math.floor(Math.random() * 10);
        const gpfBirth = this._pickBirthCountry(grandpaFatherOrigin, country, year - 60, nativeGroup);
        const grandpaF = this._buildAncestor(grandpaFatherOrigin, 'masculino', gpfYear, gpfBirth, country, 2, usedNames);

        const gpmYear  = year - 58 + Math.floor(Math.random() * 10);
        const gpmBirth = this._pickBirthCountry(grandpaMother_pOrigin, country, year - 58, nativeGroup);
        const grandpaM = this._buildAncestor(grandpaMother_pOrigin, 'feminino', gpmYear, gpmBirth, country, 2, usedNames);

        // ── Avós Maternos ─────────────────────────────────────────────────────
        const grandmaFatherOrigin  = this._pickOriginFromProfile(populationProf, nativeGroup, year, 2);
        const grandmaMother_mOrigin = this._pickOriginFromProfile(populationProf, nativeGroup, year, 2);

        const gmfYear  = year - 62 + Math.floor(Math.random() * 10);
        const gmfBirth = this._pickBirthCountry(grandmaFatherOrigin, country, year - 62, nativeGroup);
        const grandmaF = this._buildAncestor(grandmaFatherOrigin, 'masculino', gmfYear, gmfBirth, country, 2, usedNames);

        const gmmYear  = year - 60 + Math.floor(Math.random() * 10);
        const gmmBirth = this._pickBirthCountry(grandmaMother_mOrigin, country, year - 60, nativeGroup);
        const grandmaM = this._buildAncestor(grandmaMother_mOrigin, 'feminino', gmmYear, gmmBirth, country, 2, usedNames);

        // ── Pais ──────────────────────────────────────────────────────────────
        // Origem dos pais é influenciada pelos avós (herança familiar)
        const fatherOrigin = this._inheritOrigin(grandpaF.origin, grandpaM.origin, populationProf, nativeGroup, year, globalizationIndex);
        const motherOrigin = this._inheritOrigin(grandmaF.origin, grandmaM.origin, populationProf, nativeGroup, year, globalizationIndex);

        const fatherYear  = year - 28 + Math.floor(Math.random() * 6);
        const fatherBirth = this._pickBirthCountry(fatherOrigin, country, fatherYear, nativeGroup);
        const father = this._buildAncestor(fatherOrigin, 'masculino', fatherYear, fatherBirth, country, 1, usedNames);
        // Sobrenome do pai herdado do avô paterno
        father.surname = grandpaF.surname;
        father.full    = this._assembleName(father.firstName, father.surname, fatherOrigin);

        const motherYear  = year - 26 + Math.floor(Math.random() * 6);
        const motherBirth = this._pickBirthCountry(motherOrigin, country, motherYear, nativeGroup);
        const mother = this._buildAncestor(motherOrigin, 'feminino', motherYear, motherBirth, country, 1, usedNames);
        mother.surname = grandmaF.surname;
        mother.full    = this._assembleName(mother.firstName, mother.surname, motherOrigin);

        // ── Migração Histórica ─────────────────────────────────────────────────
        const migrationHistory = this._buildMigrationHistory(
            [grandpaF, grandpaM, grandmaF, grandmaM, father, mother],
            country, year
        );

        // ── Geração desde a migração (para assimilação) ───────────────────────
        const firstMigration = migrationHistory.find(m => m.destination === country);
        let generationSinceMigration = 0;
        if (firstMigration) {
            generationSinceMigration = Math.max(0, Math.round((year - firstMigration.year) / 25));
        }

        return {
            country,
            year,
            nativeGroup,
            globalizationIndex,
            generationSinceMigration,
            grandparents: {
                paternal: { grandfather: grandpaF, grandmother: grandpaM },
                maternal: { grandfather: grandmaF, grandmother: grandmaM }
            },
            father,
            mother,
            migrationHistory,
            heritage: [...new Set([fatherOrigin, motherOrigin, grandpaF.origin, grandmaF.origin])]
        };
    }

    // ── Seleciona origem com base no perfil histórico da população ────────────
    _pickOriginFromProfile(profile, nativeGroup, year, ancestorGenOffset = 0) {
        if (!profile) return nativeGroup;
        if ((year >= 1914 && year <= 1945) && nativeGroup === 'Japoneses') {
            return nativeGroup;
        }
        const adjustedYear = year - (ancestorGenOffset * 25);
        const keys   = Object.keys(profile);
        const values = Object.values(profile);
        const total  = values.reduce((s, v) => s + v, 0);
        let rand = Math.random() * total;
        for (let i = 0; i < keys.length; i++) {
            rand -= values[i];
            if (rand <= 0) return keys[i];
        }
        return nativeGroup;
    }

    // ── Herda origem dos filhos com base nos pais (genética cultural) ──────────
    _inheritOrigin(gfOrigin, gmOrigin, profile, nativeGroup, year, globalizationIndex) {
        // Se avós têm a mesma origem → filho quase sempre herda
        if (gfOrigin === gmOrigin) {
            return Math.random() < 0.92 ? gfOrigin : this._pickOriginFromProfile(profile, nativeGroup, year, 1);
        }
        // Avós de origens diferentes → filho pode herdar uma das duas ou ser do país
        const roll = Math.random();
        if (roll < 0.45) return gfOrigin;
        if (roll < 0.90) return gmOrigin;
        return this._pickOriginFromProfile(profile, nativeGroup, year, 1);
    }

    // ── Determina país de nascimento do ancestral ──────────────────────────────
    _pickBirthCountry(origin, destinationCountry, year, nativeGroup) {
        // Se a origem é nativa do país → nasceu no país
        if (origin === nativeGroup) return destinationCountry;

        // Verifica se há migração histórica desse grupo para o país
        const migKey = `${origin}_${destinationCountry}`;
        const migData = this.data && this.data.ModernEra && this.data.ModernEra.migration_causes
            ? this.data.ModernEra.migration_causes[migKey]
            : null;

        if (migData && year >= migData.startYear) {
            // Probabilidade de ter nascido já no país destino aumenta com gerações
            const yearsAfterStart = year - migData.startYear;
            const probBornInDest  = Math.min(0.90, yearsAfterStart / 60);
            return Math.random() < probBornInDest ? destinationCountry : this._originCountry(origin);
        }

        // Sem dados históricos específicos → probabilidade genérica
        const yearsEstimated = year - 1900;
        const probBornLocal  = Math.min(0.80, Math.max(0, yearsEstimated) / 80);
        return Math.random() < probBornLocal ? destinationCountry : this._originCountry(origin);
    }

    // Retorna um país de origem plausível para o grupo étnico
    _originCountry(origin) {
        const originToCountry = {
            "Japoneses": "Japão", "Italianos": "Itália", "Alemães": "Alemanha",
            "Franceses": "França", "Espanhóis": "Espanha", "Portugueses": "Portugal",
            "Americanos": "EUA", "Russos": "Rússia", "Coreanos": "Coreia do Sul",
            "Chineses": "China", "Indianos": "Índia", "Poloneses": "Polônia",
            "Turcos": "Turquia", "Mexicanos": "México", "Argentinos": "Argentina",
            "Argelinos": "Argélia", "Marroquinos": "Marrocos", "Tunisianos": "Tunísia",
            "Libaneses": "Líbano", "Haitianos": "Haiti", "Bolivianos": "Bolívia",
            "Venezuelanos": "Venezuela", "Ucranianos": "Ucrânia"
        };
        return originToCountry[origin] || "País Desconhecido";
    }

    // ── Constrói o objeto de um ancestral com todos os campos ─────────────────
    _buildAncestor(origin, gender, birthYear, birthCountry, liveCountry, generation, usedNames = new Set()) {
        const de = this._getDE();
        const firstName = de ? de.selectFirstName(origin, gender, birthYear, usedNames, false) : (gender === 'masculino' ? 'João' : 'Maria');
        const surnameObj = de ? de.selectSurname(origin, birthCountry) : { surname: 'Silva', convention: 'FirstName Surname' };

        // Causa de migração (se não nasceu no país de vida)
        let migrationCause = null;
        if (birthCountry !== liveCountry) {
            migrationCause = this._pickMigrationCause(origin, liveCountry, birthYear);
        }

        const characterId = `NPC_${Math.random().toString(36).substr(2, 9)}_${birthYear}`;

        return {
            characterId,
            origin,
            gender,
            birthYear,
            birthCountry,
            liveCountry,
            generation,       // 0 = nativo, 1 = 1ª geração, 2 = 2ª geração, etc.
            firstName,
            surname: surnameObj.surname,
            convention: surnameObj.convention || 'FirstName Surname',
            full: this._assembleName(firstName, surnameObj.surname, origin),
            migrationCause
        };
    }

    // ── Monta o nome completo respeitando convenção cultural ──────────────────
    _assembleName(firstName, surname, origin) {
        const eastAsian = ['Japoneses', 'Chineses', 'Coreanos'];
        if (eastAsian.includes(origin)) {
            return `${surname} ${firstName}`;
        }
        return `${firstName} ${surname}`;
    }

    // ── Seleciona causa de migração historicamente plausível ──────────────────
    _pickMigrationCause(origin, destinationCountry, year) {
        const migKey = `${origin}_${destinationCountry}`;
        const migData = this.data && this.data.ModernEra && this.data.ModernEra.migration_causes
            ? this.data.ModernEra.migration_causes[migKey]
            : null;

        if (migData && migData.causes && migData.causes.length > 0) {
            const causeLabels = {
                "contrato_café":           "Contrato de trabalho nas fazendas de café",
                "trabalho_agrícola":        "Trabalho agrícola",
                "oportunidade_econômica":  "Oportunidade econômica",
                "fuga_pobreza_rural":       "Fuga da pobreza rural",
                "fome_na_itália":           "Grande Fome na Itália",
                "colonização_agrícola":    "Colonização agrícola",
                "fuga_desemprego":         "Fuga do desemprego",
                "colonização":             "Colonização",
                "fuga_guerras_napoleônicas": "Fuga das guerras napoleônicas",
                "perseguição_política":    "Perseguição política",
                "aventura":               "Espírito aventureiro e busca por nova vida",
                "programa_trabalhador_convidado": "Programa de trabalhador convidado (Gastarbeiter)",
                "trabalho_industrial":    "Trabalho industrial na reconstrução pós-guerra",
                "reconstrução_pós_guerra": "Participação na reconstrução pós-guerra",
                "grande_fome":            "Grande Fome da Irlanda",
                "fuga_perseguição_britânica": "Fuga da perseguição britânica",
                "independência_colonial": "Independência colonial e cidadania Commonwealth",
                "cidadania_commonwealth": "Direito à cidadania Commonwealth",
                "oportunidade_profissional": "Oportunidade profissional",
                "fuga_instabilidade_otomana": "Fuga da instabilidade do Império Otomano",
                "comércio":               "Comércio e negócios",
                "redes_familiares":       "Redes familiares e reunificação",
                "crise_econômica_venezuela": "Crise econômica na Venezuela",
                "hiperinflação":         "Hiperinflação e colapso econômico",
                "refugiados":            "Condição de refugiado",
                "colonização_japonesa":  "Colonização e anexação japonesa",
                "trabalho_forçado":      "Trabalho forçado durante ocupação",
                "fuga_nazismo":          "Fuga do nazismo e perseguição",
                "pogroms_russas":        "Fuga dos pogroms da Rússia czarista",
                "fuga_guerra_civil":     "Fuga da guerra civil",
                "bracero_program":       "Programa Bracero (acordo laboral EUA-México)",
                "tratado_guadalupe_hidalgo": "Tratado de Guadalupe Hidalgo (1848)",
                // Japão pós-guerra
                "trabalho_entretenimento":               "Trabalho na indústria de entretenimento",
                "casamento_internacional":               "Casamento com cidadão japonês",
                "ocupação_militar_pós_guerra":           "Ocupação militar americana pós-guerra (1945–1952)",
                "bases_militares":                       "Presença em base militar americana no Japão",
                "cooperação_comercial":                  "Cooperação comercial e tecnológica",
                "casamento_entre_soldados_americanos_e_japonesas": "Casamento entre soldados americanos e cidadãs japonesas",
                "bases_militares_permanentes":           "Permanência em base militar americana",
                "dekassegui_retorno_ancestral":          "Dekassegui — retorno ao Japão por ancestralidade japonesa",
                "crise_brasil_1990":                     "Crise econômica brasileira e hiperinflação (1990s)",
                "estudo_e_trabalho":                     "Programa de estudos e trabalho",
                "programa_trabalhador_técnico":          "Programa de trabalhador técnico estrangeiro (日本語: 技能実習)",
                "enfermagem_e_cuidados":                 "Programa de enfermagem e cuidados de idosos",
                "tecnologia_da_informação":              "Setor de tecnologia da informação",
                "fuga_instabilidade_política":           "Fuga da instabilidade política"
            };
            const rawCause = migData.causes[Math.floor(Math.random() * migData.causes.length)];
            return causeLabels[rawCause] || rawCause;
        }

        // Causas genéricas por época
        if (year < 1914) return "Oportunidade econômica e busca por nova vida";
        if (year < 1945) return "Migração por razões econômicas ou familiares";
        if (year < 1975) return "Oportunidade de trabalho e reunificação familiar";
        return "Mobilidade internacional e oportunidade econômica";
    }

    // ── Constrói o histórico de migrações para a linha do tempo familiar ──────
    _buildMigrationHistory(ancestors, destinationCountry, year) {
        const history = [];
        for (const anc of ancestors) {
            if (anc.birthCountry && anc.birthCountry !== destinationCountry) {
                history.push({
                    person: anc.full,
                    origin: anc.origin,
                    from: anc.birthCountry,
                    destination: destinationCountry,
                    year: anc.birthYear + 15 + Math.floor(Math.random() * 15),
                    cause: anc.migrationCause || "Migração familiar"
                });
            }
        }
        // Ordenar cronologicamente
        history.sort((a, b) => a.year - b.year);
        return history;
    }

    // ── Obtém perfil histórico de população interpolado por ano ───────────────
    _getHistoricalProfile(country, year) {
        if (!this.data || !this.data.ModernEra || !this.data.ModernEra.historical_population_profiles) {
            return null;
        }
        const profiles = this.data.ModernEra.historical_population_profiles[country];
        if (!profiles) return null;

        const keys = Object.keys(profiles).map(Number).sort((a, b) => a - b);
        if (keys.length === 0) return null;
        if (year <= keys[0]) return profiles[keys[0]];
        if (year >= keys[keys.length - 1]) return profiles[keys[keys.length - 1]];

        // Interpolação linear entre os dois pontos mais próximos
        for (let i = 0; i < keys.length - 1; i++) {
            if (year >= keys[i] && year <= keys[i + 1]) {
                const t = (year - keys[i]) / (keys[i + 1] - keys[i]);
                const pA = profiles[keys[i]];
                const pB = profiles[keys[i + 1]];
                const merged = {};
                const allKeys = [...new Set([...Object.keys(pA), ...Object.keys(pB)])];
                for (const k of allKeys) {
                    merged[k] = ((pA[k] || 0) * (1 - t)) + ((pB[k] || 0) * t);
                }
                return merged;
            }
        }
        return profiles[keys[keys.length - 1]];
    }
}

// =============================================================================
// 4. VALIDADOR DEMOGRÁFICO HISTÓRICO — Verificação de plausibilidade
// =============================================================================
class HistoricalDemographicValidator {
    constructor(demographicsData) {
        this.data = demographicsData;
        this._lsys = null; // preenchido após FamilyLineageSystem ser criado
    }

    // ── Valida se a combinação de identidade é historicamente plausível ───────
    validate(familyProfile, year, country) {
        if (!familyProfile) return { valid: true };

        const { fatherOrigin, motherOrigin, migrationHistory } = familyProfile;
        const nativeGroup = familyProfile.nativeGroup || this._getNative(country);

        // Combinações nativas homogêneas são sempre válidas
        if (fatherOrigin === nativeGroup && motherOrigin === nativeGroup) {
            return { valid: true, probability: 1.0 };
        }

        // Verifica probabilidade histórica da combinação
        const prob = this._getCombinationProbability(fatherOrigin, motherOrigin, country, year, nativeGroup);

        // Combinações raras requerem histórico migratório
        if (prob < 0.05) {
            if (!migrationHistory || migrationHistory.length === 0) {
                return {
                    valid: false,
                    reason: `Combinação ${fatherOrigin}+${motherOrigin} no ${country} em ${year} sem histórico migratório plausível.`,
                    probability: prob
                };
            }
        }

        return { valid: true, probability: prob };
    }

    // ── Calcula probabilidade de uma combinação étnica em dado contexto ───────
    _getCombinationProbability(originA, originB, country, year, nativeGroup) {
        if (!this.data || !this.data.ModernEra) return 0.1;

        const diasporas = this.data.ModernEra.diasporas[country];
        if (!diasporas) return originA === nativeGroup && originB === nativeGroup ? 1.0 : 0.05;

        const groups = diasporas.groups || {};

        const weightA = originA === nativeGroup
            ? Math.max(0.6, 1.0 - GlobalizationSystem.getGlobalizationIndex(year) * 0.4)
            : this._getGroupWeight(groups[originA], year);

        const weightB = originB === nativeGroup
            ? Math.max(0.6, 1.0 - GlobalizationSystem.getGlobalizationIndex(year) * 0.4)
            : this._getGroupWeight(groups[originB], year);

        return weightA * weightB;
    }

    _getGroupWeight(groupData, year) {
        if (!groupData) return 0.01;
        if (year < groupData.startYear) return 0.001;
        if (year <= 1914) return groupData.weight1914 || 0.05;
        if (year <= 1940) return groupData.weight1940 || groupData.weight1914 || 0.10;
        if (year <= 1980) return groupData.weight1980 || groupData.weight1940 || 0.20;
        return groupData.weight2020 || groupData.weight1980 || 0.30;
    }

    _getNative(country) {
        const map = {
            "Japão": "Japoneses", "China": "Chineses", "Índia": "Indianos",
            "Alemanha": "Alemães", "França": "Franceses", "EUA": "Americanos",
            "Brasil": "Brasileiros", "Portugal": "Portugueses", "Espanha": "Espanhóis",
            "Reino Unido": "Ingleses", "Itália": "Italianos", "México": "Mexicanos",
            "Argentina": "Argentinos", "Rússia": "Russos", "Coreia do Sul": "Coreanos",
            "Turquia": "Turcos", "Polônia": "Poloneses", "Ucrânia": "Ucranianos"
        };
        return map[country] || "Brasileiros";
    }

    // ── Verifica se precisa de histórico migratório para combinação ───────────
    requiresMigrationHistory(origin, country, year) {
        if (origin === this._getNative(country)) return false;
        const prob = this._getCombinationProbability(origin, origin, country, year, this._getNative(country));
        return prob < 0.05;
    }
}

// =============================================================================
// 5. VALIDADOR DE CONSISTÊNCIA DE IDENTIDADE — Verificação pós-geração
// =============================================================================
class IdentityConsistencyValidator {
    // Mapa de sobrenomes por grupo étnico — para detecção de incongruências
    static _groupSurnameMap = {
        "Japoneses":   ["Tanaka", "Sato", "Suzuki", "Yamamoto", "Watanabe", "Ito", "Kobayashi", "Kato", "Yoshida", "Yamada", "Nakamura", "Kimura"],
        "Italianos":   ["Rossi", "Ferrari", "Esposito", "Ricci", "Marino", "Greco", "Bruno", "Gallo", "Conti", "De Luca", "Mancini"],
        "Alemães":     ["Müller", "Schmidt", "Weber", "Wagner", "Fischer"],
        "Russos":      ["Ivanov", "Petrov", "Sidorov", "Kozlov", "Novikov", "Morozov"],
        "Americanos":  ["Smith", "Johnson", "Williams", "Brown", "Jones"],
        "Coreanos":    ["Kim", "Lee", "Park", "Choi", "Jung", "Kang"],
        "Poloneses":   ["Kowalski", "Wiśniewski", "Wójcik", "Kowalczyk", "Kamiński", "Lewandowski"],
        "Turcos":      ["Yılmaz", "Kaya", "Demir", "Şahin", "Çelik", "Yıldız"],
        "Mexicanos":   ["Hernández", "López", "Martínez", "González", "Pérez", "Ramírez"],
        "Argentinos":  ["Martínez", "Rodríguez", "Gómez", "Díaz", "Álvarez", "Torres"],
        "Brasileiros": ["Silva", "Oliveira", "Santos", "Souza", "Lima"],
        "Franceses":   ["Martin", "Bernard", "Dubois", "Leroy", "Moreau"],
        "Espanhóis":   ["García", "Fernández", "Sánchez"]
    };

    static validate(familyProfile, year) {
        if (!familyProfile) return { valid: true };

        const { fatherOrigin, motherOrigin, playerSurname, country } = familyProfile;

        // Família homogênea: ambos os pais da mesma origem
        if (fatherOrigin && fatherOrigin === motherOrigin) {
            const expectedSurnames = IdentityConsistencyValidator._groupSurnameMap[fatherOrigin];
            if (expectedSurnames && playerSurname) {
                // Verifica se o sobrenome pertence a um grupo DIFERENTE e não relacionado
                for (const [group, surnames] of Object.entries(IdentityConsistencyValidator._groupSurnameMap)) {
                    if (group === fatherOrigin) continue;
                    // Grupos étnicos com presença histórica no país NÃO devem ser sinalizados
                    if (surnames.includes(playerSurname)) {
                        // Verifica se há histórico migratório que justifique
                        if (!familyProfile.migrationHistory || familyProfile.migrationHistory.length === 0) {
                            return {
                                valid: false,
                                reason: `Família ${fatherOrigin} em ${country} (${year}) recebeu sobrenome de ${group} (${playerSurname}) sem histórico migratório.`,
                                expectedOrigin: fatherOrigin
                            };
                        }
                    }
                }
            }
        }

        return { valid: true };
    }
}

// =============================================================================
// 6. MOTOR DEMOGRÁFICO — Orchestração central
// =============================================================================
class DemographicEngine {
    constructor(demographicsData) {
        this.data = demographicsData;
        this._lineageSys = new FamilyLineageSystem(demographicsData);
        this._lineageSys._demoEngine = this;
        this._validator  = new HistoricalDemographicValidator(demographicsData);
    }

    // ─── Mapeamento de país → grupo nativo ────────────────────────────────────
    getNativeOriginForCountry(country) {
        const countryMap = {
            "Japão":        "Japoneses",
            "China":        "Chineses",
            "Índia":        "Indianos",
            "Alemanha":     "Alemães",
            "França":       "Franceses",
            "EUA":          "Americanos",
            "Brasil":       "Brasileiros",
            "Portugal":     "Portugueses",
            "Espanha":      "Espanhóis",
            "Colômbia":     "Colombianos",
            "Reino Unido":  "Ingleses",
            "Canadá":       "Canadenses",
            "Argélia":      "Argelinos",
            "Austrália":    "Australianos",
            "Rússia":       "Russos",
            "Itália":       "Italianos",
            "México":       "Mexicanos",
            "Argentina":    "Argentinos",
            "Coreia do Sul":"Coreanos",
            "Turquia":      "Turcos",
            "Polônia":      "Poloneses",
            "Ucrânia":      "Ucranianos",
            "Peru":         "Peruanos",
            "Chile":        "Chilenos"
        };
        return countryMap[country] || `${country}s`;
    }

    // ─── Seleção ponderada estocástica ────────────────────────────────────────
    weightedRandomChoice(candidates, weightFn) {
        if (!candidates || candidates.length === 0) return null;
        const weights   = candidates.map(c => Math.max(0.0001, weightFn(c)));
        const total     = weights.reduce((s, w) => s + w, 0);
        if (total <= 0) return candidates[Math.floor(Math.random() * candidates.length)];
        let rand = Math.random() * total;
        for (let i = 0; i < candidates.length; i++) {
            rand -= weights[i];
            if (rand <= 0) return candidates[i];
        }
        return candidates[candidates.length - 1];
    }

    // ─── Seleção de origem usando perfil histórico + diásporas ───────────────
    selectOrigin(country, year) {
        if (!this.data || !this.data.ModernEra) return "Brasileiros";

        // Tenta usar perfil histórico de população (mais preciso)
        const profiles = this.data.ModernEra.historical_population_profiles;
        if (profiles && profiles[country]) {
            return this._lineageSys._pickOriginFromProfile(
                this._lineageSys._getHistoricalProfile(country, year),
                this.getNativeOriginForCountry(country),
                year
            );
        }

        // Fallback: sistema de diásporas com pesos por época
        const modernData  = this.data.ModernEra;
        const nativeGroup = this.getNativeOriginForCountry(country);
        const countryDia  = modernData.diasporas ? modernData.diasporas[country] : null;
        if (!countryDia) return nativeGroup;

        const groups     = countryDia.groups || {};
        const candidates = [nativeGroup, ...Object.keys(groups)];

        return this.weightedRandomChoice(candidates, (group) => {
            if (group === nativeGroup) {
                return Math.max(0.60, 1.0 - GlobalizationSystem.getGlobalizationIndex(year) * 0.40);
            }
            const info = groups[group];
            if (!info) return 0.05;
            if (year < info.startYear) return 0.001;
            if (year <= 1914) return info.weight1914 || 0.05;
            if (year <= 1940) return info.weight1940 || info.weight1914 || 0.10;
            if (year <= 1980) return info.weight1980 || info.weight1940 || 0.20;
            return info.weight2020 || info.weight1980 || 0.30;
        });
    }

    // ─── Seleção de nome próprio ──────────────────────────────────────────────
    selectFirstName(origin, gender, year, usedNames = new Set(), allowGlobal = false) {
        const maleFallbacks = ["Lucas", "Gabriel", "Matheus", "Pedro", "Felipe", "Guilherme", "Rafael", "Rodrigo", "Bernardo", "Enzo", "Miguel", "Thiago", "Vinicius", "Diego", "Eduardo", "Gustavo", "Leonardo", "Bruno", "Caio", "Henrique"];
        const femaleFallbacks = ["Sophia", "Alice", "Julia", "Isabella", "Manuela", "Laura", "Luiza", "Valentina", "Giovanna", "Beatriz", "Mariana", "Camila", "Carolina", "Gabriela", "Lara", "Letícia", "Rafaela", "Clara", "Lívia", "Fernanda"];

        if (!this.data || !this.data.ModernEra || !this.data.ModernEra.name_database) {
            const fallbackList = gender === 'masculino' ? maleFallbacks : femaleFallbacks;
            const unused = fallbackList.filter(n => !usedNames.has(n));
            const pick = unused.length > 0 ? unused[Math.floor(Math.random() * unused.length)] : fallbackList[Math.floor(Math.random() * fallbackList.length)];
            usedNames.add(pick);
            return pick;
        }

        let namePool = this.data.ModernEra.name_database.filter(n => n.gender === gender);
        let availablePool = namePool.filter(n => !usedNames.has(n.name));
        if (availablePool.length === 0) availablePool = namePool;

        if (!allowGlobal) {
            const originPool = availablePool.filter(n => n.origin === origin);
            if (originPool.length > 0) availablePool = originPool;
        }

        const glob = GlobalizationSystem.getGlobalizationIndex(year);
        const chosen = this.weightedRandomChoice(availablePool, (n) => {
            let score = 1.0;
            if (n.origin === origin) {
                score *= 5.0;
            } else if (allowGlobal) {
                score *= (n.internationality || 0.5) * (0.2 + glob * 1.5);
            } else {
                score *= 0.1;
            }
            if (n.periods) {
                let pk = "2020";
                if (year <= 1880) pk = "1850";
                else if (year <= 1925) pk = "1914";
                else if (year <= 1960) pk = "1940";
                else if (year <= 2000) pk = "1980";
                score *= (n.periods[pk] !== undefined ? n.periods[pk] : 0.5);
            }
            if (usedNames.has(n.name)) score *= 0.001;
            return Math.max(0.01, score);
        });

        let firstName = chosen ? chosen.name : null;
        if (!firstName) {
            const fallbackList = gender === 'masculino' ? maleFallbacks : femaleFallbacks;
            const unused = fallbackList.filter(n => !usedNames.has(n));
            firstName = unused.length > 0 ? unused[Math.floor(Math.random() * unused.length)] : fallbackList[Math.floor(Math.random() * fallbackList.length)];
        }

        usedNames.add(firstName);
        return firstName;
    }

    // ─── Seleção de sobrenome autêntico ──────────────────────────────────────
    selectSurname(origin, country = "Brasil") {
        if (!this.data || !this.data.ModernEra || !this.data.ModernEra.surname_database) {
            return { surname: "Silva", convention: "FirstName Surname" };
        }

        let pool = this.data.ModernEra.surname_database.filter(s => s.origin === origin);
        if (pool.length === 0) {
            const fallback = this.getNativeOriginForCountry(country);
            pool = this.data.ModernEra.surname_database.filter(s => s.origin === fallback);
        }
        if (pool.length === 0) {
            pool = this.data.ModernEra.surname_database.filter(s => s.origin === "Brasileiros");
        }

        return this.weightedRandomChoice(pool, s => s.persistence || 0.9) || { surname: "Silva", convention: "FirstName Surname" };
    }

    // ─── GERAÇÃO COMPLETA DA FAMÍLIA ──────────────────────────────────────────
    generateFamilyDemographics(eraId, year, customRegion = null, playerGender = 'masculino') {
        // ── Eras Primitivas (Pedra, Idade Média) ──────────────────────────────
        if (eraId === "StoneAge" || eraId === "MiddleAges") {
            return this._generateAncientEra(eraId, year, customRegion, playerGender);
        }

        // ── Eras Modernas ─────────────────────────────────────────────────────
        const countryList = this.data && this.data.ModernEra ? this.data.ModernEra.countries : ["Brasil"];
        const country = customRegion && countryList.includes(customRegion)
            ? customRegion
            : countryList[Math.floor(Math.random() * countryList.length)];

        const globIdx   = GlobalizationSystem.getGlobalizationIndex(year);
        const nativeGrp = this.getNativeOriginForCountry(country);

        const usedNames = new Set();
        // Gera linhagem familiar completa passando o usedNames
        const lineage = this._lineageSys.generateLineage(country, year, globIdx, playerGender, usedNames);
        if (!lineage) return this.fallbackDemographics();

        const { father, mother, migrationHistory, grandparents, generationSinceMigration, heritage } = lineage;

        usedNames.add(father.firstName);
        usedNames.add(mother.firstName);

        // Regra de permissão de nomes globais
        const isWarEra        = (eraId === 'WorldWar1' || eraId === 'WorldWar2' || (year >= 1914 && year <= 1945));
        const isNativeHomo    = (father.origin === nativeGrp && mother.origin === nativeGrp);
        let allowGlobal       = false;
        if (!isNativeHomo || generationSinceMigration >= 2) {
            allowGlobal = (globIdx > 0.7 || year >= 1990);
        }
        if (isWarEra && isNativeHomo) allowGlobal = false;

        const playerFirst   = this.selectFirstName(father.origin, playerGender, year, usedNames, allowGlobal);

        // Sobrenome do jogador herdado do pai (que já vem do avô paterno via lineage)
        let playerSurname = father.surname;
        const convention  = this.data.ModernEra.surname_database.find(s => s.surname === father.surname)?.convention || 'FirstName Surname';
        if (convention === "FirstName MaternalSurname PaternalSurname") {
            playerSurname = (mother.surname === father.surname) ? father.surname : `${mother.surname} ${father.surname}`;
        } else if (convention === "FirstName PaternalSurname MaternalSurname") {
            playerSurname = (father.surname === mother.surname) ? father.surname : `${father.surname} ${mother.surname}`;
        }

        const playerFull = (convention === "Surname FirstName")
            ? `${playerSurname} ${playerFirst}`
            : `${playerFirst} ${playerSurname}`;

        // Campos de identidade separados (conforme especificado no prompt)
        const ethnicOrigin      = heritage.length === 1 ? heritage[0] : heritage.slice(0, 2).join(' + ');
        const nationality       = country;
        const citizenship       = [country];
        const culturalBackground = generationSinceMigration === 0
            ? nativeGrp
            : (generationSinceMigration === 1 ? `Imigrante ${father.origin}` : `${father.origin} assimilado`);
        const assimilationLevel  = AssimilationSystem.calculateAssimilation(generationSinceMigration, 0.5, globIdx).firstName;
        const namingTradition   = convention;

        const familyDemo = {
            region:                country,
            globalizationIndex:    globIdx,
            generationSinceMigration,
            heritage,
            nativeGroup:           nativeGrp,
            ethnicOrigin,
            nationality,
            citizenship,
            culturalBackground,
            assimilationLevel,
            namingTradition,
            migrationHistory,
            lineage,
            parents: {
                father: {
                    origin:  father.origin,
                    name:    father.firstName,
                    surname: father.surname,
                    full:    father.full,
                    birthCountry: father.birthCountry,
                    birthYear:    father.birthYear
                },
                mother: {
                    origin:  mother.origin,
                    name:    mother.firstName,
                    surname: mother.surname,
                    full:    mother.full,
                    birthCountry: mother.birthCountry,
                    birthYear:    mother.birthYear
                }
            },
            grandparents: {
                paternal: {
                    grandfather: grandparents.paternal.grandfather,
                    grandmother: grandparents.paternal.grandmother
                },
                maternal: {
                    grandfather: grandparents.maternal.grandfather,
                    grandmother: grandparents.maternal.grandmother
                }
            },
            player: {
                first:   playerFirst,
                surname: playerSurname,
                full:    playerFull
            },
            // Alias para engine.js
            fatherOrigin: father.origin,
            motherOrigin: mother.origin,
            playerSurname,
            country
        };

        // ── Validação de consistência ─────────────────────────────────────────
        const consistency = IdentityConsistencyValidator.validate(familyDemo, year);
        if (!consistency.valid) {
            const fixedSurnameObj = this.selectSurname(father.origin, country);
            familyDemo.player.surname = fixedSurnameObj.surname;
            familyDemo.player.full    = playerFull.replace(playerSurname, fixedSurnameObj.surname);
            familyDemo.playerSurname  = fixedSurnameObj.surname;
        }

        return familyDemo;
    }

    // ─── Eras Primitivas (StoneAge / MiddleAges) ───────────────────────────────
    _generateAncientEra(eraId, year, customRegion, playerGender) {
        const eraSet = this.data ? this.data[eraId] : null;
        if (!eraSet) return this.fallbackDemographics();

        const region = customRegion && eraSet.regions.includes(customRegion)
            ? customRegion
            : eraSet.regions[Math.floor(Math.random() * eraSet.regions.length)];

        const demoMap   = eraSet.demographics[region] || {};
        const origins   = Object.keys(demoMap);
        const fatherOrg = this.weightedRandomChoice(origins, o => demoMap[o]);
        const motherOrg = this.weightedRandomChoice(origins, o => demoMap[o]);

        const fData = eraSet.names[fatherOrg] || {};
        const mData = eraSet.names[motherOrg] || {};
        const usedNames = new Set();

        const fList  = fData.male || ["Grok"];
        const fFirst = fList[Math.floor(Math.random() * fList.length)];
        usedNames.add(fFirst);

        const mList  = mData.female || ["Uma"];
        let mFirst   = mList[Math.floor(Math.random() * mList.length)];
        let att = 0;
        while (usedNames.has(mFirst) && att++ < 10) mFirst = mList[Math.floor(Math.random() * mList.length)];
        usedNames.add(mFirst);

        const pList  = (playerGender === 'masculino' ? fData.male : fData.female) || fList;
        let pFirst   = pList[Math.floor(Math.random() * pList.length)];
        att = 0;
        while (usedNames.has(pFirst) && att++ < 10) pFirst = pList[Math.floor(Math.random() * pList.length)];

        const fSurname = fData.surnames?.length > 0 ? fData.surnames[Math.floor(Math.random() * fData.surnames.length)] : "";
        const mSurname = mData.surnames?.length > 0 ? mData.surnames[Math.floor(Math.random() * mData.surnames.length)] : "";

        return {
            region,
            globalizationIndex: 0.0,
            generationSinceMigration: 0,
            heritage: fatherOrg === motherOrg ? [fatherOrg] : [fatherOrg, motherOrg],
            ethnicOrigin: fatherOrg,
            nationality: region,
            citizenship: [region],
            culturalBackground: fatherOrg,
            assimilationLevel: 1.0,
            namingTradition: fData.convention || "FirstName",
            migrationHistory: [],
            migrationHistory: [],
            lineage: {
                grandparents: {
                    paternal: {
                        grandfather: { characterId: `NPC_gf_pat_${Date.now()}_${year - 50}`, origin: fatherOrg, firstName: fFirst, surname: fSurname, full: fSurname ? `Avô ${fFirst} ${fSurname}` : `Avô ${fFirst}`, birthCountry: region, birthYear: year - 55 },
                        grandmother: { characterId: `NPC_gm_pat_${Date.now()}_${year - 48}`, origin: fatherOrg, firstName: mFirst, surname: fSurname, full: fSurname ? `Avó ${mFirst} ${fSurname}` : `Avó ${mFirst}`, birthCountry: region, birthYear: year - 53 }
                    },
                    maternal: {
                        grandfather: { characterId: `NPC_gf_mat_${Date.now()}_${year - 52}`, origin: motherOrg, firstName: fFirst, surname: mSurname, full: mSurname ? `Avô ${fFirst} ${mSurname}` : `Avô ${fFirst}`, birthCountry: region, birthYear: year - 54 },
                        grandmother: { characterId: `NPC_gm_mat_${Date.now()}_${year - 49}`, origin: motherOrg, firstName: mFirst, surname: mSurname, full: mSurname ? `Avó ${mFirst} ${mSurname}` : `Avó ${mFirst}`, birthCountry: region, birthYear: year - 52 }
                    }
                }
            },
            grandparents: {
                paternal: {
                    grandfather: { characterId: `NPC_gf_pat_${Date.now()}_${year - 50}`, origin: fatherOrg, firstName: fFirst, surname: fSurname, full: fSurname ? `Avô ${fFirst} ${fSurname}` : `Avô ${fFirst}`, birthCountry: region, birthYear: year - 55 },
                    grandmother: { characterId: `NPC_gm_pat_${Date.now()}_${year - 48}`, origin: fatherOrg, firstName: mFirst, surname: fSurname, full: fSurname ? `Avó ${mFirst} ${fSurname}` : `Avó ${mFirst}`, birthCountry: region, birthYear: year - 53 }
                },
                maternal: {
                    grandfather: { characterId: `NPC_gf_mat_${Date.now()}_${year - 52}`, origin: motherOrg, firstName: fFirst, surname: mSurname, full: mSurname ? `Avô ${fFirst} ${mSurname}` : `Avô ${mFirst}`, birthCountry: region, birthYear: year - 54 },
                    grandmother: { characterId: `NPC_gm_mat_${Date.now()}_${year - 49}`, origin: motherOrg, firstName: mFirst, surname: mSurname, full: mSurname ? `Avó ${mFirst} ${mSurname}` : `Avó ${mFirst}`, birthCountry: region, birthYear: year - 52 }
                }
            },
            parents: {
                father: { origin: fatherOrg, name: fFirst, surname: fSurname, full: fSurname ? `${fFirst} ${fSurname}` : fFirst, birthCountry: region, birthYear: year - 28 },
                mother: { origin: motherOrg, name: mFirst, surname: mSurname, full: mSurname ? `${mFirst} ${mSurname}` : mFirst, birthCountry: region, birthYear: year - 26 }
            },
            player: {
                first: pFirst,
                surname: fSurname,
                full: fSurname ? `${pFirst} ${fSurname}` : pFirst
            }
        };
    }

    // ─── Fallback de segurança ────────────────────────────────────────────────
    fallbackDemographics() {
        return {
            region: "Brasil",
            globalizationIndex: 0.5,
            generationSinceMigration: 0,
            heritage: ["Brasileiros"],
            ethnicOrigin: "Brasileiros",
            nationality: "Brasil",
            citizenship: ["Brasil"],
            culturalBackground: "Brasileiros",
            assimilationLevel: 1.0,
            namingTradition: "FirstName MaternalSurname PaternalSurname",
            migrationHistory: [],
            lineage: null,
            grandparents: {
                paternal: {
                    grandfather: { origin: "Brasileiros", firstName: "José", surname: "Santos", full: "José Santos", birthCountry: "Brasil", birthYear: null, gender: "masculino" },
                    grandmother: { origin: "Brasileiros", firstName: "Rosa", surname: "Santos", full: "Rosa Santos", birthCountry: "Brasil", birthYear: null, gender: "feminino" }
                },
                maternal: {
                    grandfather: { origin: "Brasileiros", firstName: "Carlos", surname: "Oliveira", full: "Carlos Oliveira", birthCountry: "Brasil", birthYear: null, gender: "masculino" },
                    grandmother: { origin: "Brasileiros", firstName: "Lurdes", surname: "Oliveira", full: "Lurdes Oliveira", birthCountry: "Brasil", birthYear: null, gender: "feminino" }
                }
            },
            parents: {
                father: { origin: "Brasileiros", name: "João", surname: "Silva", full: "João Silva", birthCountry: "Brasil", birthYear: null },
                mother: { origin: "Brasileiros", name: "Maria", surname: "Oliveira", full: "Maria Oliveira", birthCountry: "Brasil", birthYear: null }
            },
            player: { first: "Gabriel", surname: "Oliveira Silva", full: "Gabriel Oliveira Silva" }
        };
    }
}

// =============================================================================
// Exportações universais (Electron Renderer, Browser, Node.js)
// =============================================================================
if (typeof globalThis !== 'undefined') {
    globalThis.GlobalizationSystem          = GlobalizationSystem;
    globalThis.AssimilationSystem           = AssimilationSystem;
    globalThis.FamilyLineageSystem          = FamilyLineageSystem;
    globalThis.HistoricalDemographicValidator = HistoricalDemographicValidator;
    globalThis.IdentityConsistencyValidator = IdentityConsistencyValidator;
    globalThis.DemographicEngine            = DemographicEngine;
}
if (typeof window !== 'undefined') {
    window.GlobalizationSystem              = GlobalizationSystem;
    window.AssimilationSystem               = AssimilationSystem;
    window.FamilyLineageSystem              = FamilyLineageSystem;
    window.HistoricalDemographicValidator   = HistoricalDemographicValidator;
    window.IdentityConsistencyValidator     = IdentityConsistencyValidator;
    window.DemographicEngine               = DemographicEngine;
}
if (typeof global !== 'undefined') {
    global.GlobalizationSystem              = GlobalizationSystem;
    global.AssimilationSystem               = AssimilationSystem;
    global.FamilyLineageSystem              = FamilyLineageSystem;
    global.HistoricalDemographicValidator   = HistoricalDemographicValidator;
    global.IdentityConsistencyValidator     = IdentityConsistencyValidator;
    global.DemographicEngine               = DemographicEngine;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        GlobalizationSystem, AssimilationSystem, FamilyLineageSystem,
        HistoricalDemographicValidator, IdentityConsistencyValidator, DemographicEngine
    };
}
