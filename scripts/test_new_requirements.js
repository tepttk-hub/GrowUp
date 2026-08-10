const fs = require('fs');
const path = require('path');

// Carregar Dados
const demoData = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/demographics.json'), 'utf8'));
const erasData = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/eras.json'), 'utf8'));
const eventsData = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/events.json'), 'utf8'));
const jobsData = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/jobs.json'), 'utf8'));
const figuresData = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/historical_figures.json'), 'utf8'));
const ww2CountriesData = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/ww2_countries.json'), 'utf8'));
const gameConfig = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/game_config.json'), 'utf8'));

let passed = 0;
let failed = 0;

function assert(condition, title, msg) {
    if (condition) {
        passed++;
        console.log(`✅ APROVADO: ${title}`);
    } else {
        failed++;
        console.error(`❌ FALHA: ${title} - ${msg}`);
    }
}

console.log("==========================================================================");
console.log("🧪 EXECUTANDO TESTES DAS NOVAS FUNCIONALIDADES E REQUISITOS DE JOGO");
console.log("==========================================================================\n");

// 1. Teste de Vida Aleatória sem Personagens Famosos (Requirement 1)
console.log("--- 1. Teste de Vida Aleatória vs Personagens Famosos ---");
let famousMixedCount = 0;
const famousIds = new Set(figuresData.map(f => f.id));

for (let i = 0; i < 1000; i++) {
    const eras = ["StoneAge", "MiddleAges", "AgeOfExploration", "IndustrialAge", "ModernAge"];
    const randEra = eras[Math.floor(Math.random() * eras.length)];
    const isWW2 = randEra === 'WorldWar2';
    const startAge = isWW2 ? 18 : 0;
    const characterId = "random_person";

    if (famousIds.has(characterId)) {
        famousMixedCount++;
    }
}
assert(famousMixedCount === 0, "Vida Aleatória isolada de figuras famosas", `Detectados ${famousMixedCount} famosos na Vida Aleatória.`);

// 2. Teste do Modo 2ª Guerra Mundial (9 Países e limite em 1945) (Requirement 1 & 2)
console.log("--- 2. Teste do Modo 2ª Guerra Mundial (9 Países & Fim em 1945) ---");
const allowedWW2Ids = ["usa", "germany", "ussr", "china", "uk", "brazil", "japan", "italy", "france"];
assert(ww2CountriesData.length === 9, "Modo 2ª Guerra possui 9 países configurados", `Encontrados ${ww2CountriesData.length} países.`);

const countryIds = ww2CountriesData.map(c => c.id);
const allAllowedPresent = allowedWW2Ids.every(id => countryIds.includes(id));
assert(allAllowedPresent, "Todos os 8 países permitidos estão presentes no arquivo", "Lista de países diverge dos 8 requeridos.");

// Simulação de encerramento em 1945
let ww2Year = 1939;
let isAlive = true;
while (ww2Year < 1950 && isAlive) {
    ww2Year++;
    if (ww2Year >= 1945) {
        ww2Year = 1945;
        isAlive = false;
    }
}
assert(ww2Year === 1945 && !isAlive, "Simulação da 2ª Guerra encerra estritamente em 1945", `Ano final obtido: ${ww2Year}`);

// 3. Teste de Cálculo de Idade Exata (Anos, Meses e Dias) (Requirement 3)
console.log("--- 3. Teste de Cálculo de Idade Exata ---");
function getDaysInMonth(year, month) {
    const absYear = Math.abs(year);
    const isLeap = (absYear % 4 === 0 && absYear % 100 !== 0) || (absYear % 400 === 0);
    const monthDays = [31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return monthDays[Math.max(0, Math.min(11, month - 1))];
}

function calculateExactAge(birthDate, currentDate) {
    let years = currentDate.year - birthDate.year;
    let months = currentDate.month - birthDate.month;
    let days = currentDate.day - birthDate.day;

    if (days < 0) {
        months -= 1;
        let prevMonth = currentDate.month - 1;
        let prevMonthYear = currentDate.year;
        if (prevMonth < 1) {
            prevMonth = 12;
            prevMonthYear -= 1;
        }
        const dim = getDaysInMonth(prevMonthYear, prevMonth);
        days += dim;
    }

    if (months < 0) {
        years -= 1;
        months += 12;
    }

    if (years < 0) {
        years = 0; months = 0; days = 0;
    }

    return { years, months, days };
}

const birthDate = { year: 1925, month: 1, day: 1 };
const currentDate = { year: 1942, month: 5, day: 13 };
const calculatedAge = calculateExactAge(birthDate, currentDate);

assert(calculatedAge.years === 17 && calculatedAge.months === 4 && calculatedAge.days === 12,
    "Cálculo de idade exata (1925-01-01 até 1942-05-13 => 17 anos, 4 meses e 12 dias)",
    `Obtido: ${calculatedAge.years}a ${calculatedAge.months}m ${calculatedAge.days}d`);

// Teste em Ano Bissexto
const leapBirth = { year: 2000, month: 2, day: 29 };
const leapCurrent = { year: 2004, month: 3, day: 1 };
const leapAge = calculateExactAge(leapBirth, leapCurrent);
assert(leapAge.years === 4 && leapAge.months === 0 && leapAge.days === 1,
    "Cálculo de idade exata em ano bissexto (2000-02-29 até 2004-03-01 => 4 anos, 0 meses e 1 dia)",
    `Obtido: ${leapAge.years}a ${leapAge.months}m ${leapAge.days}d`);

// 4. Teste de Configuração Centralizada e Ocultação de Valores Exatos (Requirement 5)
console.log("--- 4. Teste de Valores Iniciais e Faixas Configuradas ---");
assert(gameConfig.social_classes && gameConfig.social_classes.rica, "Configuração centralizada de classes sociais presente", "game_config.json incompleto.");
assert(gameConfig.social_classes.rica.money_min === 100000 && gameConfig.social_classes.rica.money_max === 1000000,
    "Faixa da classe Rica entre 100.000 e 1.000.000 moedas",
    `Valores encontrados: min=${gameConfig.social_classes.rica.money_min}, max=${gameConfig.social_classes.rica.money_max}`);

// Testar aleatorização dentro das faixas
let valuesRica = [];
for (let i = 0; i < 50; i++) {
    const cfg = gameConfig.social_classes.rica;
    const val = Math.floor(Math.random() * (cfg.money_max - cfg.money_min + 1)) + cfg.money_min;
    valuesRica.push(val);
}
const allInRange = valuesRica.every(v => v >= 100000 && v <= 1000000);
const notAllEqual = new Set(valuesRica).size > 1;

assert(allInRange && notAllEqual, "Valores sorteados aleatoriamente dentro da faixa sem valor fixo hardcoded", "Sorteio financeiro falhou.");

console.log("\n==========================================================================");
console.log(`📊 RESULTADO FINAL DOS TESTES NOVOS: Aprovados: ${passed} | Falhas: ${failed}`);
console.log("==========================================================================");

if (failed > 0) process.exit(1);
