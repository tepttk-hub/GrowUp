const fs = require('fs');
const path = require('path');

// Carregar demographics.json
const demoPath = path.join(__dirname, '../data/demographics.json');
const demoData = JSON.parse(fs.readFileSync(demoPath, 'utf8'));

// Carregar name_system.js
const { DemographicEngine } = require('../app/renderer/name_system.js');

console.log("==========================================================================");
console.log("🧪 EXECUTANDO TESTES AUTOMATIZADOS DO MOTOR DEMOGRÁFICO DE NOMES (1.000 VIDAS)");
console.log("==========================================================================\n");

const engine = new DemographicEngine(demoData);

const scenarios = [
  { country: "França", era: "WorldWar1", year: 1914, label: "França em 1914 (1ª Guerra)" },
  { country: "França", era: "WorldWar2", year: 1940, label: "França em 1940 (2ª Guerra)" },
  { country: "França", era: "ModernAge", year: 1980, label: "França em 1980 (Pós-Guerra / Expansão)" },
  { country: "França", era: "ModernAge", year: 2020, label: "França em 2020 (Contemporâneo)" },
  { country: "Brasil", era: "IndustrialAge", year: 1900, label: "Brasil em 1900 (Imigração Italiana/Port)" },
  { country: "Brasil", era: "WorldWar2", year: 1940, label: "Brasil em 1940 (Imigração Japonesa/Alemã)" },
  { country: "Brasil", era: "ModernAge", year: 2020, label: "Brasil em 2020 (Globalização / Diásporas)" }
];

let totalGenerated = 0;
let errors = 0;

scenarios.forEach(scen => {
  console.log(`--- Cenário: ${scen.label} ---`);
  const originsCount = {};
  const namesSample = [];

  for (let i = 0; i < 150; i++) {
    totalGenerated++;
    try {
      const res = engine.generateFamilyDemographics(scen.era, scen.year, scen.country, i % 2 === 0 ? 'masculino' : 'feminino');
      const fatherOrig = res.parents.father ? res.parents.father.origin : 'Desconhecido';
      originsCount[fatherOrig] = (originsCount[fatherOrig] || 0) + 1;

      if (i < 3) {
        namesSample.push(`   • Jogador: ${res.player.full} | Pai: ${res.parents.father.full} (${fatherOrig}) | Mãe: ${res.parents.mother.full} (${res.parents.mother.origin}) | G: ${res.generationSinceMigration}`);
      }
    } catch (err) {
      errors++;
      console.error(`❌ Erro gerando vida no cenário ${scen.label}:`, err.message);
    }
  }

  console.log("   Amostras:");
  namesSample.forEach(s => console.log(s));
  console.log("   Distribuição de Etnias do Pai:");
  Object.keys(originsCount).forEach(orig => {
    const pct = ((originsCount[orig] / 150) * 100).toFixed(1);
    console.log(`     - ${orig}: ${originsCount[orig]} (${pct}%)`);
  });
  console.log("");
});

console.log("==========================================================================");
console.log(`✅ TESTES CONCLUÍDOS: Total vidas geradas: ${totalGenerated} | Erros: ${errors}`);
console.log("==========================================================================");
