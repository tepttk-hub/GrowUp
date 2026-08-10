const fs = require('fs');
const path = require('path');

// Carrega os dados de demografia
const demoData = JSON.parse(fs.readFileSync(path.join(__dirname, 'app', 'data', 'demographics.json'), 'utf8'));

// Simula o ambiente do browser para as classes do sistema de nomes
globalThis.window = globalThis;

// Carrega as classes
require('./app/renderer/name_system.js');

const engine = new globalThis.DemographicEngine(demoData);

console.log("=== INICIANDO TESTES DE SIMULAÇÃO DE VIDA ===");
let success = 0;
let errors = 0;

function runTest(era, year, country) {
    try {
        const demo = engine.generateFamilyDemographics(era, year, country, 'masculino');
        if (!demo || !demo.player || !demo.player.full) {
            throw new Error(`Falha ao gerar personagem completo para ${country} em ${year}`);
        }
        
        console.log(`[SUCESSO] ${country} (${year}): ${demo.player.full} | Origem: ${demo.ethnicOrigin || 'Nativa'} | Cidadania: ${demo.citizenship.join(', ')}`);
        if (demo.migrationHistory && demo.migrationHistory.length > 0) {
            console.log(`  -> História Migratória: ${demo.migrationHistory.map(m => m.cause).join(' | ')}`);
        }
        success++;
    } catch (e) {
        console.error(`[ERRO] ${country} (${year}):`, e);
        errors++;
    }
}

// Rodar múltiplos testes para forçar as probabilidades a agirem
for (let i = 0; i < 5; i++) {
    runTest('ModernAge', 1960, 'Japão');
    runTest('ModernAge', 1990, 'Japão');
    runTest('ModernAge', 2026, 'Japão');
    runTest('IndustrialAge', 1890, 'Brasil');
    runTest('WorldWar2', 1940, 'Brasil');
    runTest('ModernAge', 2026, 'Brasil');
    runTest('ModernAge', 2020, 'Itália');
    runTest('ModernAge', 1980, 'Argentina');
    runTest('ModernAge', 2010, 'Canadá');
    runTest('WorldWar1', 1915, 'EUA');
}

console.log(`\nResultados: ${success} sucessos, ${errors} erros.`);
