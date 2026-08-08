const fs = require('fs');
const path = require('path');

// Carregar demographics.json
const demoPath = path.join(__dirname, '../data/demographics.json');
const demoData = JSON.parse(fs.readFileSync(demoPath, 'utf8'));

// Carregar name_system.js
const { DemographicEngine } = require('../app/renderer/name_system.js');

console.log("==========================================================================");
console.log("🏛️ TESTANDO SISTEMA DE DINASTIA E TRANSITION DE HERANÇA INTERGERACIONAL");
console.log("==========================================================================\n");

const demoEngine = new DemographicEngine(demoData);

// Simular estado da 1ª Geração
const gen1Family = demoEngine.generateFamilyDemographics("ModernAge", 2020, "Brasil", "masculino");

const state = {
  playerName: gen1Family.player.first,
  playerSurname: gen1Family.player.surname,
  gender: "masculino",
  ageYears: 65,
  year: 2020,
  currentEra: "ModernAge",
  birthRegion: gen1Family.region,
  heritage: gen1Family.heritage,
  parents: gen1Family.parents,
  money: 1200,
  attributes: { health: 10, intelligence: 85, happiness: 90, appearance: 60, reputation: 80 },
  childrenData: [],
  familyTreeHistory: [],
  generationCount: 1
};

console.log(`👤 GERAÇÃO 1: ${state.playerName} ${state.playerSurname} | Patrimônio: $${state.money} | Origem: ${state.birthRegion}`);

// Gerar 2 filhos para a 1ª Geração
for (let i = 0; i < 2; i++) {
  const childGender = i === 0 ? 'feminino' : 'masculino';
  const usedNames = new Set([state.playerName, state.parents.father.name, state.parents.mother.name]);
  state.childrenData.forEach(c => usedNames.add(c.name));

  const childFirst = demoEngine.selectFirstName(state.parents.father.origin, childGender, state.year, usedNames, true);
  state.childrenData.push({
    name: childFirst,
    surname: state.playerSurname,
    full: `${childFirst} ${state.playerSurname}`,
    gender: childGender,
    birthYear: 1995 + (i * 3),
    age: 2020 - (1995 + (i * 3)),
    heritage: [...state.heritage],
    birthRegion: state.birthRegion,
    attributes: { health: 95, intelligence: 70, happiness: 85, reputation: 40 }
  });
}

console.log("👶 Filhos Gerados:");
state.childrenData.forEach(c => {
  console.log(`   - ${c.full} (${c.age} Anos) | Saúde: ${c.attributes.health}% | Int: ${c.attributes.intelligence}%`);
});

// Simular Morte da Geração 1 e Transição para a Geração 2 (Encarnar Filho #0)
const chosenIndex = 0;
const child = state.childrenData[chosenIndex];

// Salvar pai no histórico
state.familyTreeHistory.push({
  name: state.playerName,
  surname: state.playerSurname,
  full: `${state.playerName} ${state.playerSurname}`,
  ageAtDeath: state.ageYears,
  era: state.currentEra,
  job: "Empresário",
  reputation: state.attributes.reputation,
  money: state.money,
  generation: state.generationCount
});

// Aplicar herança (75%)
const inheritedMoney = Math.floor(state.money * 0.75);
state.generationCount += 1;

state.playerName = child.name;
state.playerSurname = child.surname;
state.gender = child.gender;
state.ageYears = child.age;
state.money = inheritedMoney;
state.attributes = { ...child.attributes, reputation: child.attributes.reputation + 20 };
state.childrenData = state.childrenData.filter((_, idx) => idx !== chosenIndex);

console.log("\n==========================================================================");
console.log(`✨ TRANSIÇÃO DE DINASTIA BEM SUCEDIDA (GERAÇÃO ${state.generationCount})!`);
console.log(`👑 Novo Personagem Principal: ${state.playerName} ${state.playerSurname} (${state.ageYears} Anos)`);
console.log(`💰 Herança Recebida: $${state.money} moedas (75% da fortuna do pai)`);
console.log(`📜 Antepassado Salvo na Árvore: ${state.familyTreeHistory[0].full} (Viveu ${state.familyTreeHistory[0].ageAtDeath} Anos)`);
console.log("==========================================================================");
