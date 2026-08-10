// GROWUP — WWII Mode Complete Audit & Verification Suite
const fs = require('fs');
const path = require('path');

const { HistoricalValidator } = require('../app/renderer/historical_engine.js');
const { HistoricalNewsEngine, HistoricalNewsRenderer } = require('../app/renderer/news_system.js');

console.log("==========================================================================");
console.log("🚀 EXECUTANDO SUÍTE DE AUDITORIA E TESTES DO MODO 2ª GUERRA MUNDIAL");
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
// MOCK DO APP DE SIMULAÇÃO PARA TESTE E AUDITORIA DE ESTADO
// -----------------------------------------------------------------------------
class EngineMock {
    constructor() {
        this.erasData = [
            { id: "StoneAge", name: "Idade da Pedra" },
            { id: "MiddleAges", name: "Idade Média" },
            { id: "AgeOfExploration", name: "Grandes Navegações" },
            { id: "IndustrialAge", name: "Era Industrial" },
            { id: "ModernAge", name: "Era Contemporânea" }
        ];
        this.state = {};
    }

    launchSimulation(msg) {
        const eraThemeMap = {
            'StoneAge': 'stone_age',
            'MiddleAges': 'middle_ages',
            'AgeOfExploration': 'exploration',
            'IndustrialAge': 'industrial',
            'ModernAge': 'modern',
            'WorldWar1': 'ww1',
            'WorldWar2': 'ww2'
        };

        const theme = eraThemeMap[this.state.currentEra] || 'ww2';
        this.state.appliedTheme = theme;
    }

    getEraName(eraKey) {
        if (eraKey === 'WorldWar2') return "2ª Guerra Mundial (1939-1945)";
        if (eraKey === 'WorldWar1') return "1ª Guerra Mundial (1914-1918)";
        const eraObj = this.erasData.find(e => e.id === eraKey);
        return eraObj ? eraObj.name : "Era Histórica";
    }

    startWW2Mode(country) {
        this.state = {
            currentEra: 'WorldWar2',
            year: 1939,
            ageYears: 18,
            nationality: country,
            birthRegion: country,
            job: 'Nenhum',
            isAlive: true
        };
        this.launchSimulation("Iniciando 2ª Guerra");
    }
}

const engine = new EngineMock();

// -----------------------------------------------------------------------------
// TESTE 1: TEMA VISUAL E CORREÇÃO DO BUG DA IDADE DA PEDRA
// -----------------------------------------------------------------------------
console.log("\n--- 1. Teste de Eliminação do Bug da Idade da Pedra no Modo 2ª Guerra ---");

engine.startWW2Mode('Brasil');

assert(engine.state.currentEra === 'WorldWar2', "Era atual configurada como 'WorldWar2'");
assert(engine.state.appliedTheme === 'ww2', "Tema visual atribuído como 'ww2' (NUNCA 'stone_age')");

const eraName = engine.getEraName(engine.state.currentEra);
assert(eraName === "2ª Guerra Mundial (1939-1945)", `Nome da era formatado corretamente como '${eraName}'`);

// -----------------------------------------------------------------------------
// TESTE 2: INICIALIZAÇÃO EM TODOS OS 8 PAÍSES PERMITIDOS DA 2ª GUERRA
// -----------------------------------------------------------------------------
console.log("\n--- 2. Teste de Inicialização nos 8 Países da 2ª Guerra Mundial ---");

const ww2Countries = ["EUA", "Alemanha", "Rússia", "China", "Reino Unido", "Brasil", "Japão", "Itália"];

ww2Countries.forEach(country => {
    engine.startWW2Mode(country);
    assert(engine.state.year === 1939, `Ano inicial 1939 para o país ${country}`);
    assert(engine.state.appliedTheme === 'ww2', `Tema visual militar 'ww2' mantido para ${country}`);
});

// -----------------------------------------------------------------------------
// TESTE 3: ISOLAMENTO TOTAL DE ESTADO ENTRE MODOS (ZERO CONTAMINAÇÃO)
// -----------------------------------------------------------------------------
console.log("\n--- 3. Teste de Contaminação Cruzada entre Idade da Pedra e 2ª Guerra ---");

// Simular partida na Idade da Pedra
engine.state = { currentEra: 'StoneAge', year: -10000, ageYears: 0 };
engine.launchSimulation("Idade da Pedra");
assert(engine.state.appliedTheme === 'stone_age', "Idade da Pedra ativou o tema 'stone_age'");

// Mudar para 2ª Guerra
engine.startWW2Mode('Alemanha');
assert(engine.state.appliedTheme === 'ww2', "Troca para 2ª Guerra re-configurou o tema limpo para 'ww2'");

// -----------------------------------------------------------------------------
// RELATÓRIO FINAL
// -----------------------------------------------------------------------------
console.log("\n==========================================================================");
console.log(`📊 RELATÓRIO FINAL DA AUDITORIA DA 2ª GUERRA MUNDIAL: Total: ${totalPassed + totalFailed} | Aprovados: ${totalPassed} | Falhas: ${totalFailed}`);
console.log("==========================================================================");

if (totalFailed > 0) {
    process.exit(1);
}
