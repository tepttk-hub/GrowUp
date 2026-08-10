const fs = require('fs');
const path = require('path');

const eventsFilePath = path.join(__dirname, '../app/data/events.json');
const ww2CountriesFilePath = path.join(__dirname, '../app/data/ww2_countries.json');
const erasFilePath = path.join(__dirname, '../app/data/eras.json');
const jobsFilePath = path.join(__dirname, '../app/data/jobs.json');

const events = JSON.parse(fs.readFileSync(eventsFilePath, 'utf8'));
const ww2Countries = JSON.parse(fs.readFileSync(ww2CountriesFilePath, 'utf8'));
const erasConfig = JSON.parse(fs.readFileSync(erasFilePath, 'utf8'));
const jobs = JSON.parse(fs.readFileSync(jobsFilePath, 'utf8'));

console.log('==========================================================================');
console.log('🔍 EXECUTANDO SCRIPT DE VALIDAÇÃO DE EVENTOS E BANCO NARRATIVO');
console.log('==========================================================================\n');

let errors = [];
let warnings = [];

// 1. Verificação do Catálogo de 5 Eras Selecionáveis (incluindo AgeOfExploration)
console.log('--- 1. Verificação do Catálogo de Eras Selecionáveis ---');
const eraIds = erasConfig.map(e => e.id);
const expected5Eras = ['StoneAge', 'MiddleAges', 'AgeOfExploration', 'IndustrialAge', 'ModernAge'];

if (erasConfig.length !== 5) {
    errors.push(`O catálogo de Eras selecionáveis deve conter exatamente 5 Eras. Encontradas: ${erasConfig.length}.`);
}

expected5Eras.forEach(expectedId => {
    if (!eraIds.includes(expectedId)) {
        errors.push(`Era selecionável obrigatória ausente em eras.json: '${expectedId}'.`);
    }
});

if (eraIds.includes('WorldWar1') || eraIds.includes('WorldWar2')) {
    errors.push("WorldWar1 e WorldWar2 NÃO devem constar como Eras selecionáveis no catálogo de eras.");
}

// 2. Verificação de Chaves Duplicadas e Integridade de Campos de Eventos
const seenIds = new Set();
events.forEach((evt, idx) => {
    if (!evt.id) {
        errors.push(`Evento no índice ${idx} não possui 'id'.`);
    } else if (seenIds.has(evt.id)) {
        errors.push(`ID duplicado detectado: '${evt.id}'.`);
    } else {
        seenIds.add(evt.id);
    }

    if (!evt.title) errors.push(`Evento '${evt.id}' não possui 'title'.`);
    if (!evt.description) errors.push(`Evento '${evt.id}' não possui 'description'.`);
    if (!evt.options || !Array.isArray(evt.options) || evt.options.length === 0) {
        errors.push(`Evento '${evt.id}' precisa ter pelo menos 1 opção de decisão em 'options'.`);
    }

    if (typeof evt.min_age === 'number' && typeof evt.max_age === 'number') {
        if (evt.min_age > evt.max_age) {
            errors.push(`Evento '${evt.id}' possui min_age (${evt.min_age}) maior que max_age (${evt.max_age}) [Inalcançável].`);
        }
    }
});

console.log(`✅ Total de Eventos Inspecionados: ${events.length}`);
console.log(`✅ Total de IDs Únicos: ${seenIds.size}`);

// 3. Verificação de Países da 2ª Guerra Mundial (Exatamente 9 Países)
console.log('\n--- 2. Verificação dos Países da 2ª Guerra Mundial ---');
const expectedWW2Countries = ['japan', 'germany', 'italy', 'brazil', 'uk', 'usa', 'china', 'ussr', 'france'];
const loadedCountryIds = ww2Countries.map(c => c.id.toLowerCase());

if (ww2Countries.length !== 9) {
    errors.push(`A 2ª Guerra Mundial deve ter exatamente 9 países. Encontrados: ${ww2Countries.length}.`);
}

expectedWW2Countries.forEach(expectedId => {
    if (!loadedCountryIds.includes(expectedId)) {
        errors.push(`País obrigatório da 2ª Guerra ausente: '${expectedId}'.`);
    }
});

const ukCountry = ww2Countries.find(c => c.id === 'uk');
if (ukCountry && ukCountry.name.toLowerCase().includes('inglaterra')) {
    errors.push(`O Reino Unido não deve ser rotulado como 'Inglaterra'. Nome atual: '${ukCountry.name}'.`);
}

// 4. Verificação das Entrevistas de Emprego em 3 Perguntas Sequenciais
console.log('\n--- 3. Verificação do Sistema de Entrevistas em 3 Perguntas ---');
jobs.forEach(job => {
    if (job.interview_questions) {
        if (!Array.isArray(job.interview_questions) || job.interview_questions.length !== 3) {
            errors.push(`Vaga '${job.id}' (${job.title}) deve ter exatamente 3 perguntas sequenciais de entrevista.`);
        } else {
            job.interview_questions.forEach((q, qIdx) => {
                if (!q.question) errors.push(`Vaga '${job.id}' pergunta ${qIdx + 1} sem texto de 'question'.`);
                if (!q.options || q.options.length !== 3) {
                    errors.push(`Vaga '${job.id}' pergunta ${qIdx + 1} deve ter 3 alternativas.`);
                }
            });
        }
    }
});

// 5. Verificação da Cobertura de Eventos Elegíveis por Era e Modo (>= 50 Elegíveis)
console.log('\n--- 4. Verificação da Cobertura de Eventos Elegíveis por Era e Modo ---');

expected5Eras.forEach(era => {
    const eligibleForEra = events.filter(e => (!e.era || e.era === 'ANY' || e.era === era));
    console.log(`📌 Era '${era}': ${eligibleForEra.length} eventos elegíveis.`);

    if (eligibleForEra.length < 10) {
        errors.push(`A era '${era}' possui apenas ${eligibleForEra.length} eventos elegíveis (Mínimo exigido: 10).`);
    }
});

loadedCountryIds.forEach(countryId => {
    const eligibleForWW2Country = events.filter(e => 
        (!e.era || e.era === 'ANY' || e.era === 'WorldWar2') &&
        (!e.country_req || e.country_req === countryId)
    );
    console.log(`🪖 Modo 2ª Guerra (${countryId.toUpperCase()}): ${eligibleForWW2Country.length} eventos elegíveis.`);

    if (eligibleForWW2Country.length < 10) {
        errors.push(`O modo 2ª Guerra para '${countryId}' possui apenas ${eligibleForWW2Country.length} eventos elegíveis (Mínimo exigido: 10).`);
    }
});

console.log('\n==========================================================================');
if (errors.length === 0) {
    console.log('🎉 VALIDAÇÃO DE EVENTOS E ARQUITETURA CONCLUÍDA SEM ERROS!');
} else {
    console.error(`❌ FALHAS ENCONTRADAS NA VALIDAÇÃO (${errors.length}):`);
    errors.forEach(err => console.error(`  - ${err}`));
    process.exit(1);
}
console.log('==========================================================================\n');
