// GROWUP — Military System & Chronology Audit Suite
const fs = require('fs');
const path = require('path');

const { GameDate, HistoricalValidator } = require('../app/renderer/historical_engine.js');
const { MilitarySystem } = require('../app/renderer/military_system.js');

console.log("==========================================================================");
console.log("🚀 EXECUTANDO SUÍTE DE TESTES DO SISTEMA MILITAR E CRONOLOGIA");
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
    addTimelineLog: (msg) => {}
};

const militarySys = new MilitarySystem(engineMock);

// -----------------------------------------------------------------------------
// TESTE 1: PROTEÇÃO DE MENORES DE IDADE (SEM COMBATE/ALISTAMENTO PARA MENORES DE 18)
// -----------------------------------------------------------------------------
console.log("\n--- 1. Teste de Proteção Cronológica para Menores de Idade ---");

const stateYoung = {
    currentEra: 'WorldWar2',
    year: 1940,
    ageYears: 14,
    birthRegion: 'Brasil',
    militaryStatus: 'civilian',
    schoolState: { isEnrolled: true, level: 'middle_school' },
    isAlive: true
};

const isEligibleYoung = militarySys.checkEligibility(stateYoung);
assert(isEligibleYoung === false, "Personagem de 14 anos NÃO é elegível para alistamento ou combate");

militarySys.processMilitaryStep(stateYoung, 30);
assert(stateYoung.militaryStatus === 'civilian', "Status militar permanece como 'civilian' para menor de idade");

// -----------------------------------------------------------------------------
// TESTE 2: CONVOCAÇÃO E ELEGIBILIDADE AO ATINGIR 18 ANOS EM 1940
// -----------------------------------------------------------------------------
console.log("\n--- 2. Teste de Convocação ao Atingir 18 Anos na 2ª Guerra ---");

const stateAdult = {
    currentEra: 'WorldWar2',
    year: 1940,
    ageYears: 18,
    birthRegion: 'Brasil',
    militaryStatus: 'civilian',
    schoolState: { isEnrolled: false, level: 'high_school' },
    isAlive: true
};

const isEligibleAdult = militarySys.checkEligibility(stateAdult);
assert(isEligibleAdult === true, "Personagem de 18 anos em 1940 é elegível para convocação militar");

militarySys.processMilitaryStep(stateAdult, 1);
assert(stateAdult.militaryStatus === 'drafted' || stateAdult.militaryStatus === 'training', "Status militar transicionou para 'drafted' ou 'training'");

// -----------------------------------------------------------------------------
// TESTE 3: CONCLUSÃO DE TREINAMENTO E DESLOCAMENTO PARA O FRONT
// -----------------------------------------------------------------------------
console.log("\n--- 3. Teste de Treinamento Básico (Bootcamp) e Deslocamento ---");

const stateTraining = {
    currentEra: 'WorldWar2',
    year: 1941,
    ageYears: 19,
    birthRegion: 'EUA',
    militaryStatus: 'training',
    militaryTrainingDays: 50,
    isAlive: true
};

militarySys.processMilitaryStep(stateTraining, 15); // +15 dias = 65 dias (>= 60)
assert(stateTraining.militaryStatus === 'active_service', "Transição concluída de 'training' para 'active_service' (Front)");

// -----------------------------------------------------------------------------
// TESTE 4: DESMOBILIZAÇÃO AUTOMÁTICA E VOLTA PARA CASA EM 1945
// -----------------------------------------------------------------------------
console.log("\n--- 4. Teste de Fim de Conflito e Desmobilização em 1945 ---");

const statePostWar = {
    currentEra: 'WorldWar2',
    year: 1946,
    ageYears: 24,
    birthRegion: 'Reino Unido',
    militaryStatus: 'active_service',
    isAlive: true
};

militarySys.processMilitaryStep(statePostWar, 1);
assert(statePostWar.militaryStatus === 'veteran', "Soldado em serviço ativo foi desmobilizado com honras após 1945");

// -----------------------------------------------------------------------------
// RELATÓRIO FINAL
// -----------------------------------------------------------------------------
console.log("\n==========================================================================");
console.log(`📊 RELATÓRIO FINAL DA AUDITORIA MILITAR E CRONOLÓGICA: Total: ${totalPassed + totalFailed} | Aprovados: ${totalPassed} | Falhas: ${totalFailed}`);
console.log("==========================================================================");

if (totalFailed > 0) {
    process.exit(1);
}
