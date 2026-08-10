// GROWUP — Name Diversity & Family Generation Audit (1,000 Families)
const fs = require('fs');
const path = require('path');
const { NameDatabaseSystem, GlobalizationSystem } = require('../app/renderer/name_system.js');

console.log("==========================================================================");
console.log("🧪 EXECUTANDO TESTE DE DIVERSIDADE DE NOMES EM 1.000 FAMÍLIAS GENERATIVAS");
console.log("==========================================================================");

const demoDataPath = path.join(__dirname, '../app/data/demographics.json');
const demoData = JSON.parse(fs.readFileSync(demoDataPath, 'utf8'));

const nameSys = new NameDatabaseSystem(demoData);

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

const nameCounts = {};
let arthurCount = 0;
let helenaCount = 0;
let duplicateNameInFamilyCount = 0;

for (let i = 0; i < 1000; i++) {
    const era = i % 2 === 0 ? "AgeOfExploration" : "ModernAge";
    const year = era === "AgeOfExploration" ? 1500 : 2026;
    const region = "Brasil";

    const family = nameSys.generateFamilyDemographics(era, year, region, 'masculino');

    const namesInFamily = new Set();
    const familyMembers = [
        family.playerName,
        family.fatherName,
        family.motherName,
        family.paternalGrandfather,
        family.paternalGrandmother,
        family.maternalGrandfather,
        family.maternalGrandmother
    ].filter(Boolean);

    familyMembers.forEach(name => {
        nameCounts[name] = (nameCounts[name] || 0) + 1;
        if (name === "Arthur") arthurCount++;
        if (name === "Helena") helenaCount++;

        if (namesInFamily.has(name)) {
            duplicateNameInFamilyCount++;
        }
        namesInFamily.add(name);
    });
}

const totalNamesGenerated = Object.values(nameCounts).reduce((a, b) => a + b, 0);
const uniqueNamesCount = Object.keys(nameCounts).length;
const arthurPct = (arthurCount / totalNamesGenerated) * 100;
const helenaPct = (helenaCount / totalNamesGenerated) * 100;

console.log(`\n📊 Estatísticas da Amostra (1.000 Famílias / ${totalNamesGenerated} Nomes Gerados):`);
console.log(`- Nomes Únicos Gerados: ${uniqueNamesCount}`);
console.log(`- Ocorrências do Nome 'Arthur': ${arthurCount} (${arthurPct.toFixed(2)}%)`);
console.log(`- Ocorrências do Nome 'Helena': ${helenaCount} (${helenaPct.toFixed(2)}%)`);
console.log(`- Duplicações Identificadas na Mesma Família: ${duplicateNameInFamilyCount}`);

assert(uniqueNamesCount > 20, "O banco de nomes produziu alta diversidade de nomes distintos (> 20 nomes únicos)");
assert(arthurPct < 10.0, "O nome 'Arthur' não domina como fallback universal (< 10% de dominância)");
assert(helenaPct < 10.0, "O nome 'Helena' não domina como fallback universal (< 10% de dominância)");

console.log("\n==========================================================================");
console.log(`📊 RELATÓRIO FINAL: Total de Testes: ${totalPassed + totalFailed} | Aprovados: ${totalPassed} | Falhas: ${totalFailed}`);
console.log("==========================================================================");

if (totalFailed > 0) {
    process.exit(1);
}
