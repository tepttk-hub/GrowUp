// GROWUP — Narrative Depth, Zero-Blank Cards & Epitaph Audit Suite (v6.0)
const fs = require('fs');
const path = require('path');

const { GameDate, HistoricalValidator, TimelineSystem, GameConsistencyValidator } = require('../app/renderer/historical_engine.js');
const { NarrativeEngine, EpitaphGenerator } = require('../app/renderer/narrative_engine.js');
const { JobSystem } = require('../app/renderer/job_system.js');

console.log("==========================================================================");
console.log("🚀 EXECUTANDO SUÍTE DE TESTES DE PROFUNDIDADE NARRATIVA & EPITÁFIOS (v6.0)");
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

const engineMock = {
    jobsData: [
        { id: "farmer", title: "Agricultor", era: "MiddleAges", salary: 30 },
        { id: "software_engineer", title: "Engenheiro de Software", era: "ModernAge", salary: 200 }
    ],
    addTimelineLog: (msg) => {}
};

const narrativeEngine = new NarrativeEngine([]);
const jobSys = new JobSystem(engineMock);

// -----------------------------------------------------------------------------
// TESTE 1: AUSÊNCIA COMPLETA DE CARDS VAZIOS (MICRO-EVENTOS AMBIENTAIS)
// -----------------------------------------------------------------------------
console.log("\n--- 1. Teste de Eliminação de Cards Vazios (Micro-Eventos Ambientais) ---");

const eras = ["StoneAge", "MiddleAges", "AgeOfExploration", "IndustrialAge", "ModernAge", "WorldWar2"];

eras.forEach(era => {
    const state = { currentEra: era, ageYears: 25, birthRegion: "Brasil", job: "Nenhum", attributes: { happiness: 50, intelligence: 50 } };
    const ambient = narrativeEngine.generateAmbientMicroEvent(state);

    assert(ambient !== null, `Micro-evento ambiental gerado com sucesso para era ${era}`);
    assert(ambient.title && ambient.description && ambient.options.length >= 2, `Conteúdo atmosférico rico gerado sem card em branco para era ${era}`);
});

// -----------------------------------------------------------------------------
// TESTE 2: GERAÇÃO DE EPITÁFIO NARRATIVO HISTÓRICO NO FIM DA VIDA
// -----------------------------------------------------------------------------
console.log("\n--- 2. Teste do Gerador de Epitáfio e Biografia Histórica ---");

const stateDead = {
    playerName: "Helena",
    playerSurname: "Oliveira Santos",
    ageYears: 74,
    currentEra: "AgeOfExploration",
    birthRegion: "China",
    job: "Navegadora Mercante",
    money: 850000,
    childrenData: [{}, {}, {}]
};

const epitaph = EpitaphGenerator.generateEpitaph(stateDead);

assert(typeof epitaph === 'string' && epitaph.length > 50, "Epitáfio biográfico gerado com sucesso");
assert(epitaph.includes("Helena Oliveira Santos") && epitaph.includes("74 anos") && epitaph.includes("China"), "Epitáfio contém nome, idade e localização precisas");
assert(epitaph.includes("850000") || epitaph.includes("fortuna extraordinária"), "Epitáfio reconhece a conquista patrimonial");

// -----------------------------------------------------------------------------
// TESTE 3: PROMOÇÃO DE CARREIRA E EVOLUÇÃO PROFISSIONAL
// -----------------------------------------------------------------------------
console.log("\n--- 3. Teste de Promoção de Carreira por Desempenho ---");

const stateWorker = {
    job: "Engenheiro de Software",
    jobLevel: 1,
    jobPerformance: 100,
    jobSalary: 200,
    attributes: { health: 90, intelligence: 80 }
};

jobSys.checkPromotion(stateWorker);

assert(stateWorker.jobLevel === 2, "Nível do cargo incrementado para 2 após desempenho 100%");
assert(stateWorker.jobSalary === 250, "Salário diário aumentado em +25% (200 -> 250)");

// -----------------------------------------------------------------------------
// RELATÓRIO FINAL
// -----------------------------------------------------------------------------
console.log("\n==========================================================================");
console.log(`📊 RELATÓRIO FINAL DA PROFUNDIDADE NARRATIVA: Total: ${totalPassed + totalFailed} | Aprovados: ${totalPassed} | Falhas: ${totalFailed}`);
console.log("==========================================================================");

if (totalFailed > 0) {
    process.exit(1);
}
