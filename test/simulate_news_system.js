// GROWUP — Historical News System Audit & Test Suite
const fs = require('fs');
const path = require('path');

const { GameDate, HistoricalValidator } = require('../app/renderer/historical_engine.js');
const { NewsRelevanceScorer, HistoricalNewsGenerator, HistoricalNewsManager, HistoricalNewsRenderer } = require('../app/renderer/news_system.js');

console.log("==========================================================================");
console.log("🚀 EXECUTANDO SUÍTE DE TESTES DO SISTEMA DE NOTÍCIAS DESACOPLADO");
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

const newsManager = new HistoricalNewsManager({});

// -----------------------------------------------------------------------------
// TESTE 1: GERAÇÃO DE NOTÍCIAS PARA TODAS AS ERAS HISTÓRICAS
// -----------------------------------------------------------------------------
console.log("\n--- 1. Teste de Edições de Notícias por Era ---");

const eras = [
    { era: 'StoneAge', year: -10000, region: 'Brasil' },
    { era: 'MiddleAges', year: 1347, region: 'Itália' },
    { era: 'AgeOfExploration', year: 1500, region: 'Portugal' },
    { era: 'IndustrialAge', year: 1850, region: 'Reino Unido' },
    { era: 'WorldWar2', year: 1942, region: 'Alemanha' },
    { era: 'ModernAge', year: 2026, region: 'Japão' }
];

eras.forEach(e => {
    const state = {
        currentEra: e.era,
        year: e.year,
        month: 5,
        dayInMonth: 10,
        birthRegion: e.region,
        ageYears: 30,
        playerName: "Arthur",
        playerSurname: "Silva",
        newsHistory: {}
    };

    const edition = newsManager.generateEditionForCurrentStep(state);

    assert(edition !== null && edition.items.length >= 2, `Edição de notícias gerada com sucesso para a era ${e.era}`);
    assert(edition.items[0].sourceEventId !== undefined, `Manchete contém sourceEventId rastreável (${edition.items[0].sourceEventId})`);
    
    const renderedHTML = HistoricalNewsRenderer.renderEdition(edition, state);
    assert(typeof renderedHTML === 'string' && renderedHTML.length > 100, `Renderizador visual de época gerado para a era ${e.era}`);
});

// -----------------------------------------------------------------------------
// TESTE 2: SCORER DE RELEVÂNCIA CONTEXTUAL (PROXIMIDADE E DESTAQUE DO JOGADOR)
// -----------------------------------------------------------------------------
console.log("\n--- 2. Teste do NewsRelevanceScorer e Pontuação de Relevância ---");

const stateFamous = {
    currentEra: 'ModernAge',
    year: 2026,
    month: 8,
    dayInMonth: 9,
    birthRegion: 'Brasil',
    ageYears: 35,
    playerName: "Miguel",
    playerSurname: "Vilela",
    money: 850000,
    job: "Engenheiro de Software",
    jobLevel: 3,
    childrenData: [{ full: "Lucas Vilela", age: 0 }],
    newsHistory: {}
};

const famousEdition = newsManager.generateEditionForCurrentStep(stateFamous);

const playerItem = famousEdition.items.find(item => item.scope === 'Você');
assert(playerItem !== undefined, "Notícia com destaque do jogador foi gerada devido à alta relevância");
assert(playerItem.relevanceScore > 50, `Pontuação de relevância do feito do jogador calculada corretamente (Score: ${playerItem.relevanceScore})`);

// -----------------------------------------------------------------------------
// TESTE 3: LEITURA PASSIVA E IMUTABILIDADE ABSOLUTA AO ABRIR A ABA
// -----------------------------------------------------------------------------
console.log("\n--- 3. Teste de Leitura Passiva e Imutabilidade ---");

const stateStable = {
    currentEra: 'IndustrialAge',
    year: 1888,
    month: 5,
    dayInMonth: 13,
    birthRegion: 'Brasil',
    ageYears: 40,
    playerName: "Joaquim",
    playerSurname: "Nabuco",
    newsHistory: {}
};

// Gerar a edição durante avanço temporal
const initialEdition = newsManager.generateEditionForCurrentStep(stateStable);

// Simular abrir a aba 50 vezes consecutivas (leitura pura)
for (let i = 0; i < 50; i++) {
    const passiveRead = newsManager.getLatestEdition(stateStable);
    if (passiveRead.id !== initialEdition.id) {
        assert(false, "Edição foi alterada indevidamente durante leitura passiva!");
    }
}

assert(Object.keys(stateStable.newsHistory).length === 1, "Histórico manteve exatamente 1 edição salva sem qualquer duplicação ou re-sorteio de texto ao reabrir a aba");

// -----------------------------------------------------------------------------
// RELATÓRIO FINAL
// -----------------------------------------------------------------------------
console.log("\n==========================================================================");
console.log(`📊 RELATÓRIO FINAL DO SISTEMA DE NOTÍCIAS DESACOPLADO: Total: ${totalPassed + totalFailed} | Aprovados: ${totalPassed} | Falhas: ${totalFailed}`);
console.log("==========================================================================");

if (totalFailed > 0) {
    process.exit(1);
}
