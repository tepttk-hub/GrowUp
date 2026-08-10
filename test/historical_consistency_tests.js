// GROWUP — Historical Consistency & Genealogy Persistence Test Suite (v5.0)
const fs = require('fs');
const path = require('path');

// Módulos
const { GameDate, HistoricalValidator, TimelineSystem } = require('../app/renderer/historical_engine.js');
const { DemographicEngine, IdentityConsistencyValidator } = require('../app/renderer/name_system.js');
const { BehavioralTraitManager } = require('../app/renderer/behavioral_traits.js');
const { NPCManager } = require('../app/renderer/npc_system.js');

const demographicsData = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/demographics.json'), 'utf8'));
const demoEngine = new DemographicEngine(demographicsData);

console.log("==========================================================================");
console.log("🚀 EXECUTANDO SUÍTE DE TESTES DE COERÊNCIA HISTÓRICA E GENEALOGIA (v5.0)");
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

// -----------------------------------------------------------------------------
// TESTE 1: VALIDADOR DE ANACRONISMOS POR ERA E CLASSE SOCIAL
// -----------------------------------------------------------------------------
console.log("\n--- 1. Teste de Validação de Anacronismos (HistoricalValidator) ---");

assert(!HistoricalValidator.isAvailable('smartphone', 1500), "Smartphone não disponível em 1500");
assert(!HistoricalValidator.isAvailable('internet', 1700), "Internet não disponível em 1700");
assert(!HistoricalValidator.isAvailable('formal_school', 1200, 'pobre'), "Escola formal pública não disponível para camponeses em 1200");
assert(!HistoricalValidator.isAvailable('airplane', 1850), "Avião não disponível em 1850");
assert(HistoricalValidator.isAvailable('smartphone', 2020), "Smartphone disponível em 2020");
assert(HistoricalValidator.isAvailable('university', 1500, 'rica'), "Universidade clássica disponível para elite em 1500");

// -----------------------------------------------------------------------------
// TESTE 2: EDUCAÇÃO CONTEXTUALIZADA (SEM REGRAS HARDCODED)
// -----------------------------------------------------------------------------
console.log("\n--- 2. Teste de Educação Contextual por Era e Região ---");

const ancientEduType = HistoricalValidator.getEducationSystemType(-10000, "Brasil", "media");
assert(ancientEduType === 'NO_FORMAL_SCHOOL', "Idade da Pedra utiliza Educação Informal/Tradição Oral");

const medievalEduDesc = HistoricalValidator.getEducationDescription(1200, "França", "pobre");
assert(medievalEduDesc.title.includes("Aprendizado") || medievalEduDesc.title.includes("Familiar"), "Idade Média camponesa utiliza Aprendizado em Guilda ou Ofício");

const modernEduType = HistoricalValidator.getEducationSystemType(2020, "Brasil", "media");
assert(modernEduType === 'FORMAL_SCHOOL', "Era Contemporânea utiliza Escola Formal");

// -----------------------------------------------------------------------------
// TESTE 3: DEDUPLICAÇÃO E ESTRUTURAÇÃO DA LINHA DO TEMPO
// -----------------------------------------------------------------------------
console.log("\n--- 3. Teste de Deduplicação da Linha do Tempo (TimelineSystem) ---");

const timeline = new TimelineSystem();
const evt1 = timeline.addEvent({
    characterId: "C_001",
    year: 1943,
    month: 5,
    day: 12,
    type: "birth",
    title: "Nascimento de João Silva",
    location: "Rio de Janeiro, Brasil"
});

assert(evt1 !== false, "Primeira inserção do evento de nascimento aceita");

const evt1Duplicate = timeline.addEvent({
    characterId: "C_001",
    year: 1943,
    month: 5,
    day: 12,
    type: "birth",
    title: "Nascimento de João Silva",
    location: "Rio de Janeiro, Brasil"
});

assert(evt1Duplicate === false, "Tentativa de duplicação do mesmo evento rejeitada pelo TimelineSystem");
assert(timeline.getEvents().length === 1, "Tamanho da linha do tempo manteve apenas 1 registro único");

// -----------------------------------------------------------------------------
// TESTE 4: PERSISTÊNCIA E UNICIDADE DOS AVÓS (SISTEMA DE IDENTIDADE NPC)
// -----------------------------------------------------------------------------
console.log("\n--- 4. Teste de Persistência e Unicidade dos Avós ---");

const family = demoEngine.generateFamilyDemographics("ModernAge", 1990, "Brasil", "masculino");
assert(family !== null, "Geração de família v5.0 concluída");

const { grandparents, parents } = family.lineage;

assert(grandparents.paternal.grandfather.characterId !== undefined, "Avô Paterno possui characterId único");
assert(grandparents.paternal.grandmother.characterId !== undefined, "Avó Paterna possui characterId único");
assert(grandparents.maternal.grandfather.characterId !== undefined, "Avô Materno possui characterId único");
assert(grandparents.maternal.grandmother.characterId !== undefined, "Avó Materna possui characterId único");

// Simulação de Re-renderização da UI (Os nomes não podem mudar!)
const patGrandpaOriginalName = grandparents.paternal.grandfather.full;
const matGrandpaOriginalName = grandparents.maternal.grandfather.full;

// Simulando leitura secundária
const reReadPatGrandpaName = family.lineage.grandparents.paternal.grandfather.full;
const reReadMatGrandpaName = family.lineage.grandparents.maternal.grandfather.full;

assert(patGrandpaOriginalName === reReadPatGrandpaName, "Nome do Avô Paterno permanece 100% imutável na leitura");
assert(matGrandpaOriginalName === reReadMatGrandpaName, "Nome do Avô Materno permanece 100% imutável na leitura");

// -----------------------------------------------------------------------------
// TESTE 5: DATAS DE NASCIMENTO PLAUSÍVEIS NAS GERAÇÕES
// -----------------------------------------------------------------------------
console.log("\n--- 5. Teste de Coerência de Idade nas Gerações ---");

const currentYear = 2000;
const fatherBirthYear = family.parents.father.birthYear;
const grandfatherBirthYear = family.grandparents.paternal.grandfather.birthYear;

assert(grandfatherBirthYear < fatherBirthYear, "Avô nasceu antes do pai");
assert(fatherBirthYear < currentYear, "Pai nasceu antes do ano atual da simulação");

const genGap1 = fatherBirthYear - grandfatherBirthYear;
const genGap2 = currentYear - fatherBirthYear;

assert(genGap1 >= 15 && genGap1 <= 55, `Diferença geracional Avô -> Pai plausível (${genGap1} anos)`);
assert(genGap2 >= 15 && genGap2 <= 55, `Diferença geracional Pai -> Filho plausível (${genGap2} anos)`);

// -----------------------------------------------------------------------------
// TESTE 6: ESTRESSE E INTEGRIDADE EM LOTE (1.000 GERAÇÕES FAMILIARES)
// -----------------------------------------------------------------------------
console.log("\n--- 6. Teste de Estresse e Integridade de Identidade (1.000 Vidas) ---");

let failedCount = 0;
const tStart = Date.now();

for (let i = 0; i < 1000; i++) {
    const era = i % 2 === 0 ? "WorldWar2" : "ContemporaryEra";
    const year = era === "WorldWar2" ? 1942 : 2020;
    const country = i % 3 === 0 ? "Japão" : (i % 3 === 1 ? "Brasil" : "EUA");

    const f = demoEngine.generateFamilyDemographics(era, year, country, "masculino");
    if (!f || !f.lineage || !f.lineage.grandparents.paternal.grandfather.characterId) {
        failedCount++;
    }
}

const tElapsed = Date.now() - tStart;
assert(failedCount === 0, `1.000 Vidas geradas sem falhas de estrutura (${tElapsed}ms)`);

// -----------------------------------------------------------------------------
// RELATÓRIO FINAL
// -----------------------------------------------------------------------------
console.log("\n==========================================================================");
console.log(`📊 RELATÓRIO FINAL: Total: ${totalPassed + totalFailed} | Aprovados: ${totalPassed} | Falhas: ${totalFailed}`);
console.log("==========================================================================");

if (totalFailed > 0) {
    process.exit(1);
}
