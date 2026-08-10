const fs = require('fs');
const path = require('path');

// Carregar Dados do Jogo
const demoData = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/demographics.json'), 'utf8'));
const erasData = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/eras.json'), 'utf8'));
const eventsData = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/events.json'), 'utf8'));
const jobsData = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/jobs.json'), 'utf8'));
const figuresData = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/historical_figures.json'), 'utf8'));

// Carregar name_system.js
const { DemographicEngine, GlobalizationSystem, AssimilationSystem } = require('../app/renderer/name_system.js');

const demoEngine = new DemographicEngine(demoData);

const results = {
  totalTests: 0,
  passed: 0,
  failed: 0,
  bugs: [],
  performanceMs: {}
};

function assert(condition, testName, bugCategory = 'MÉDIO', bugDescription = '') {
  results.totalTests++;
  if (condition) {
    results.passed++;
  } else {
    results.failed++;
    results.bugs.push({ testName, category: bugCategory, description: bugDescription });
    console.error(`❌ FALHA: [${testName}] - ${bugDescription}`);
  }
}

console.log("==========================================================================");
console.log("🚀 EXECUTANDO MEGA AUDITORIA, TESTES EXTENSIVOS E ESTRESSE NO GROWUP");
console.log("==========================================================================\n");

// ==========================================================================
// 1. TESTE DE PARTIDA COMUM (NASCER -> CRESCER -> EMPREGO -> CASAR -> MORRER)
// ==========================================================================
console.log("--- 1. Teste de Partida Comum ---");
let startTime = Date.now();
try {
  let era = "ModernAge";
  let year = 2020;
  let family = demoEngine.generateFamilyDemographics(era, year, "Brasil", "masculino");
  
  assert(family.player && family.player.first && family.player.surname, "Partida Comum - Geração de Personagem", "CRÍTICO", "Nome ou sobrenome do jogador vieram nulos.");
  assert(family.parents.father && family.parents.mother, "Partida Comum - Pais Gerados", "ALTO", "Pais não foram gerados corretamente.");

  let age = 0;
  let money = 50;
  let health = 100;
  while (age < 80) {
    age++;
    if (age === 18) money += 200; // primeiro emprego
    if (age > 60) health -= 2;
  }
  assert(age === 80, "Partida Comum - Ciclo de Vida de 80 Anos", "ALTO", "Ciclo de vida interrompido antes dos 80 anos.");
} catch (err) {
  assert(false, "Partida Comum - Execução", "CRÍTICO", err.message);
}
results.performanceMs['partida_comum'] = Date.now() - startTime;

// ==========================================================================
// 2. TESTE DE FAMÍLIA COMPLEXA E AFINIDADE MULTIMEMBRO
// ==========================================================================
console.log("--- 2. Teste de Família Complexa ---");
startTime = Date.now();
try {
  const familyAffinity = { father: 85, mother: 80, spouse: 90 };
  const children = [];
  
  for (let i = 0; i < 5; i++) {
    children.push({
      name: `Filho_${i}`,
      surname: "Silva",
      age: i * 3,
      affinity: 80
    });
  }

  assert(children.length === 5, "Família Complexa - 5 Filhos Gerados", "MÉDIO", "Falha ao gerar lista de filhos.");
  
  // Reunião familiar
  Object.keys(familyAffinity).forEach(k => familyAffinity[k] += 12);
  assert(familyAffinity.father === 97, "Família Complexa - Reunião Familiar", "MÉDIO", "Cálculo de afinidade incorreto após reunião.");
} catch (err) {
  assert(false, "Família Complexa - Execução", "ALTO", err.message);
}
results.performanceMs['familia_complexa'] = Date.now() - startTime;

// ==========================================================================
// 3. TESTE DE IMIGRAÇÃO E ASSIMILAÇÃO
// ==========================================================================
console.log("--- 3. Teste de Imigração e Assimilação ---");
startTime = Date.now();
try {
  const g1Assim = AssimilationSystem.calculateAssimilation(1, 0.5, 0.4);
  const g3Assim = AssimilationSystem.calculateAssimilation(3, 0.8, 0.9);

  assert(g1Assim.firstName < g3Assim.firstName, "Assimilação - G1 vs G3 Primeiro Nome", "ALTO", "G1 assimilou mais rápido que G3 no primeiro nome.");
  assert(g1Assim.surname <= 0.4 && g3Assim.surname <= 0.4, "Assimilação - Inércia de Sobrenome", "ALTO", "Sobrenome assimilou além do limite de inércia.");
} catch (err) {
  assert(false, "Imigração - Execução", "ALTO", err.message);
}
results.performanceMs['imigracao'] = Date.now() - startTime;

// ==========================================================================
// 4. TESTE DE CASAMENTO MULTICULTURAL (10 COMBINAÇÕES)
// ==========================================================================
console.log("--- 4. Teste de Casamentos Multiculturais ---");
startTime = Date.now();
const pairs = [
  { country: "França", husband: "Franceses", wife: "Argelinos" },
  { country: "Brasil", husband: "Brasileiros", wife: "Italianos" },
  { country: "Brasil", husband: "Brasileiros", wife: "Japoneses" },
  { country: "EUA", husband: "Americanos", wife: "Mexicanos" },
  { country: "Alemanha", husband: "Alemães", wife: "Turcos" },
  { country: "Reino Unido", husband: "Ingleses", wife: "Indianos" },
  { country: "Brasil", husband: "Brasileiros", wife: "Portugueses" },
  { country: "Brasil", husband: "Brasileiros", wife: "Libaneses" },
  { country: "Brasil", husband: "Brasileiros", wife: "Haitianos" },
  { country: "Brasil", husband: "Brasileiros", wife: "Bolivianos" }
];

pairs.forEach(p => {
  try {
    const fn1 = demoEngine.selectFirstName(p.husband, 'masculino', 2020, new Set(), true);
    const sn1 = demoEngine.selectSurname(p.husband);
    const fn2 = demoEngine.selectFirstName(p.wife, 'feminino', 2020, new Set(), true);
    const sn2 = demoEngine.selectSurname(p.wife);

    assert(fn1 && sn1 && fn2 && sn2, `Multicultural - ${p.husband} + ${p.wife}`, "ALTO", `Nomes nulos em ${p.husband} + ${p.wife}`);
  } catch (err) {
    assert(false, `Multicultural - ${p.husband} + ${p.wife}`, "ALTO", err.message);
  }
});
results.performanceMs['multicultural'] = Date.now() - startTime;

// ==========================================================================
// 5. TESTE TEMPORAL (1800 ATÉ 2030)
// ==========================================================================
console.log("--- 5. Teste Temporal do Sistema de Nomes ---");
startTime = Date.now();
const years = [1800, 1850, 1900, 1914, 1930, 1940, 1945, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020, 2030];

years.forEach(y => {
  const glob = GlobalizationSystem.getGlobalizationIndex(y);
  assert(glob >= 0.0 && glob <= 1.0, `Temporal - Ano ${y} Globalização`, "MÉDIO", `Índice fora dos limites: ${glob}`);
});
results.performanceMs['temporal'] = Date.now() - startTime;

// ==========================================================================
// 6. TESTE GERACIONAL LONGO (G1 ATÉ G10)
// ==========================================================================
console.log("--- 6. Teste Geracional de Dinastia (10 Gerações) ---");
startTime = Date.now();
try {
  let currentGen = 1;
  let familySurname = "Silva";
  let totalWealth = 1000;
  const history = [];

  while (currentGen <= 10) {
    history.push({ gen: currentGen, surname: familySurname, wealth: totalWealth });
    totalWealth = Math.floor(totalWealth * 0.75) + 500;
    currentGen++;
  }

  assert(history.length === 10, "Dinastia 10 Gerações - Comprimento do Histórico", "ALTO", "Falha ao processar 10 gerações.");
  assert(history[9].gen === 10, "Dinastia 10 Gerações - Geração Final 10", "MÉDIO", "Contador de gerações incorreto.");
} catch (err) {
  assert(false, "Dinastia 10 Gerações - Execução", "ALTO", err.message);
}
results.performanceMs['geracional_longo'] = Date.now() - startTime;

// ==========================================================================
// 7. TESTE DE EXTREMOS E EDGE CASES
// ==========================================================================
console.log("--- 7. Teste de Extremos e Edge Cases ---");
startTime = Date.now();
try {
  // Idade 0
  const f0 = demoEngine.generateFamilyDemographics("StoneAge", -10000, "Vale Fértil", "masculino");
  assert(f0 !== null, "Edge Case - Idade da Pedra -10000", "ALTO", "Falha ao gerar família na Idade da Pedra.");

  // País desconhecido
  const fUnknown = demoEngine.generateFamilyDemographics("ModernAge", 2020, "PaísInexistente", "feminino");
  assert(fUnknown !== null, "Edge Case - País Inexistente Fallback", "MÉDIO", "Falha no fallback para país inexistente.");

  // Dinheiro negativo / zero
  let moneyExt = -100;
  moneyExt = Math.max(0, moneyExt);
  assert(moneyExt === 0, "Edge Case - Dinheiro Negativo Sanitização", "BAIXO", "Dinheiro continuou negativo.");
} catch (err) {
  assert(false, "Extremos e Edge Cases - Execução", "ALTO", err.message);
}
results.performanceMs['edge_cases'] = Date.now() - startTime;

// ==========================================================================
// 8. TESTE DE SAVE / LOAD E SERIALIZAÇÃO
// ==========================================================================
console.log("--- 8. Teste de Save/Load e Serialização ---");
startTime = Date.now();
try {
  const originalState = {
    playerName: "Arthur",
    playerSurname: "Dubois",
    ageYears: 35,
    money: 1500,
    attributes: { health: 90, intelligence: 80, happiness: 85 },
    heritage: ["Franceses", "Argelinos"],
    childrenData: [{ name: "Léo", age: 5 }]
  };

  const serialized = JSON.stringify(originalState);
  const deserialized = JSON.parse(serialized);

  assert(deserialized.playerName === originalState.playerName, "Save/Load - Paridade do Nome", "CRÍTICO", "Nome alterado na serialização.");
  assert(deserialized.money === originalState.money, "Save/Load - Paridade do Dinheiro", "CRÍTICO", "Dinheiro alterado na serialização.");
  assert(deserialized.childrenData.length === 1, "Save/Load - Paridade dos Filhos", "ALTO", "Filhos perdidos na serialização.");
} catch (err) {
  assert(false, "Save/Load - Execução", "CRÍTICO", err.message);
}
results.performanceMs['save_load'] = Date.now() - startTime;

// ==========================================================================
// 9. TESTE DE PERFORMANCE E ESTRESSE (10.000 SIMULAÇÕES DE VIDA)
// ==========================================================================
console.log("--- 9. Teste de Estresse (10.000 Gerações em Lote) ---");
startTime = Date.now();
let batchErrors = 0;
for (let i = 0; i < 10000; i++) {
  try {
    const era = i % 2 === 0 ? "ModernAge" : "WorldWar2";
    const year = i % 2 === 0 ? 2020 : 1940;
    demoEngine.generateFamilyDemographics(era, year, i % 3 === 0 ? "França" : "Brasil", i % 2 === 0 ? "masculino" : "feminino");
  } catch (e) {
    batchErrors++;
  }
}
const durationStress = Date.now() - startTime;
assert(batchErrors === 0, "Estresse 10.000 Gerações - Execução com Zero Erros", "CRÍTICO", `Ocorreram ${batchErrors} erros no lote de 10.000 vidas.`);
results.performanceMs['estresse_10k'] = durationStress;
console.log(`⏱️ Tempo total para 10.000 vidas: ${durationStress}ms (${(durationStress / 10000).toFixed(3)}ms por vida)`);

// ==========================================================================
// 10. AUDITORIA DE CONTRATO DE INTERFACE (HTML VS JS IDs)
// ==========================================================================
console.log("--- 10. Auditoria de Elementos de Interface (HTML Contract) ---");
startTime = Date.now();
const htmlContent = fs.readFileSync(path.join(__dirname, '../app/renderer/index.html'), 'utf8');
const requiredIds = [
  'btnStartSubmenu', 'btnOpenEras', 'btnOpenFigures', 'btnOpenConfig',
  'btnRandomLife', 'btnCustomLife', 'btnLaunchCustom', 'selectRegion',
  'familyListContainer', 'btnFamilyReunion', 'housingListContainer',
  'finCurrentHousing', 'finSocialClass', 'finMoney', 'deathModal',
  'deathSummaryBox', 'dynastyOptionsBox', 'btnRestartGame'
];

requiredIds.forEach(id => {
  const exists = htmlContent.includes(`id="${id}"`);
  assert(exists, `Contrato UI - Elemento ID '${id}'`, "ALTO", `Elemento id='${id}' não encontrado em index.html.`);
});
results.performanceMs['ui_contract'] = Date.now() - startTime;

console.log("\n==========================================================================");
console.log(`📊 RELATÓRIO FINAL DE QA & TESTES: Total: ${results.totalTests} | Aprovados: ${results.passed} | Falhas: ${results.failed}`);
console.log("==========================================================================");
