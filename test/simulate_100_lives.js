// GROWUP — Autonomous 100+ Lives Simulation & Consistency Audit Suite (v5.1)
const fs = require('fs');
const path = require('path');

const { GameDate, HistoricalValidator, TimelineSystem, GameConsistencyValidator } = require('../app/renderer/historical_engine.js');
const { DemographicEngine } = require('../app/renderer/name_system.js');
const { BehavioralTraitManager } = require('../app/renderer/behavioral_traits.js');
const { NPCManager } = require('../app/renderer/npc_system.js');

const demographicsData = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/demographics.json'), 'utf8'));
const demoEngine = new DemographicEngine(demographicsData);

console.log("==========================================================================");
console.log("🚀 EXECUTANDO SIMULAÇÃO EM LOTE DE 100+ VIDAS AUTÔNOMAS & VALIDADOR GLOBAL");
console.log("==========================================================================");

let totalPassed = 0;
let totalFailed = 0;

function assert(condition, message) {
    if (condition) {
        console.log(`✅ [SUCESSO] ${message}`);
        totalPassed++;
    } else {
        console.error(`❌ [FALHA] ${message}`);
        totalFailed++;
    }
}

const eras = ["StoneAge", "MiddleAges", "AgeOfExploration", "IndustrialAge", "ModernAge"];
const countries = ["Brasil", "Japão", "EUA", "Alemanha", "Itália", "França", "Reino Unido", "Argentina"];

let totalSimulatedLives = 0;
let totalGenerationsPassed = 0;
let consistencyIssuesCount = 0;

const tStart = Date.now();

for (let lifeIdx = 0; lifeIdx < 100; lifeIdx++) {
    const era = eras[lifeIdx % eras.length];
    const country = countries[lifeIdx % countries.length];
    const socialClass = lifeIdx % 3 === 0 ? 'pobre' : (lifeIdx % 3 === 1 ? 'media' : 'rica');

    // 1. Criar família e personagem
    const startYear = era === "StoneAge" ? -10000 : (era === "MiddleAges" ? 1200 : (era === "AgeOfExploration" ? 1500 : (era === "IndustrialAge" ? 1850 : 2020)));
    const family = demoEngine.generateFamilyDemographics(era, startYear, country, "masculino");

    if (!family || !family.lineage) {
        consistencyIssuesCount++;
        continue;
    }

    const state = {
        characterId: `CHAR_SIM_${lifeIdx}_${Date.now()}`,
        playerName: family.childName || "Arthur",
        playerSurname: family.surname || "Silva",
        gender: "masculino",
        ageYears: 0,
        year: startYear,
        birthYear: startYear,
        birthMonth: 1,
        birthDay: 1,
        day: 1,
        birthRegion: country,
        currentEra: era,
        socialClass: socialClass,
        isAlive: true,
        money: 100,
        parents: family.parents,
        grandparents: family.grandparents,
        childrenData: [],
        timelineLogs: []
    };

    const timelineSys = new TimelineSystem();

    // 2. Simular passagem de vida por 50 anos com saltos variados
    for (let yearStep = 0; yearStep < 50; yearStep++) {
        state.year += 1;
        state.ageYears += 1;

        // Adicionar eventos simulados
        timelineSys.addEvent({
            characterId: state.characterId,
            year: state.year,
            month: 6,
            day: 15,
            dateString: `${state.year}-06-15`,
            type: "general",
            title: `Marco dos ${state.ageYears} Anos de Idade`
        });

        // Testar consistência a cada 10 anos
        if (yearStep % 10 === 0) {
            const charCheck = GameConsistencyValidator.validateCharacter(state);
            const famCheck = GameConsistencyValidator.validateFamily(state);
            const timeCheck = GameConsistencyValidator.validateTimeline(timelineSys, state.year);

            if (!charCheck.valid || !famCheck.valid || !timeCheck.valid) {
                consistencyIssuesCount++;
            }
        }
    }

    // 3. Simular Transição de Dinastia (Geração 2)
    const childHerdeiro = {
        name: "Herdeiro",
        surname: state.playerSurname,
        full: `Herdeiro ${state.playerSurname}`,
        gender: "masculino",
        age: 20,
        birthRegion: country,
        heritage: ["Brasileiros"],
        attributes: { health: 90, intelligence: 70 }
    };

    // Aplicar transição de embodyChild
    const prevYear = state.year;
    const prevFatherFull = `${state.playerName} ${state.playerSurname}`;
    state.playerName = childHerdeiro.name;
    state.ageYears = childHerdeiro.age;
    state.birthYear = prevYear - childHerdeiro.age;
    state.characterId = `NPC_herdeiro_${lifeIdx}_${state.birthYear}`;
    state.parents = {
        father: { characterId: `NPC_father_prev`, full: prevFatherFull, birthYear: prevYear - 50 }
    };

    const postTransCheck = GameConsistencyValidator.validateCharacter(state);
    if (!postTransCheck.valid) {
        consistencyIssuesCount++;
    }

    totalSimulatedLives++;
    totalGenerationsPassed += 2;
}

const tElapsed = Date.now() - tStart;

console.log(`\n--- RESULTADOS DA SIMULAÇÃO EM LOTE ---`);
console.log(`• Vidas Simuladas Completas: ${totalSimulatedLives}`);
console.log(`• Gerações Transicionadas: ${totalGenerationsPassed}`);
console.log(`• Problemas de Consistência Detectados: ${consistencyIssuesCount}`);
console.log(`• Tempo Total de Execução: ${tElapsed}ms`);

assert(totalSimulatedLives >= 100, "100 Vidas completas simuladas com sucesso");
assert(consistencyIssuesCount === 0, "Zero inconsistências de estado, genealogia ou tempo detectadas pelo GameConsistencyValidator");

console.log("\n==========================================================================");
console.log(`📊 RELATÓRIO DA SIMULAÇÃO: Total: ${totalPassed + totalFailed} | Aprovados: ${totalPassed} | Falhas: ${totalFailed}`);
console.log("==========================================================================");

if (totalFailed > 0) {
    process.exit(1);
}
