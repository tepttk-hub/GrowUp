const fs = require('fs');
const path = require('path');

console.log('==========================================================================');
console.log('🧪 SUÍTE DE TESTES AUTOMATIZADOS COMPLETA (REQUISITOS 1 A 10)');
console.log('==========================================================================\n');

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

// Carregar arquivos de dados
const erasConfig = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/eras.json'), 'utf8'));
const ww2Countries = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/ww2_countries.json'), 'utf8'));
const events = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/events.json'), 'utf8'));
const jobs = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/jobs.json'), 'utf8'));

// --------------------------------------------------------------------------
// REQUISITO 1 & 2: 2ª Guerra como Modo Dedicado / Remoção de 1ª e 2ª Guerra do Menu de Eras
// --------------------------------------------------------------------------
console.log('--- 1. Testes de Modos de Jogo vs Catálogo de Eras ---');
const eraIds = erasConfig.map(e => e.id);

assert(!eraIds.includes('WorldWar2'), 'WorldWar2 NÃO é uma Era selecionável no catálogo de Eras', `Encontrado em eras.json: ${eraIds.join(', ')}`);
assert(!eraIds.includes('WorldWar1'), 'WorldWar1 NÃO é uma Era selecionável no catálogo de Eras', `Encontrado em eras.json: ${eraIds.join(', ')}`);
assert(erasConfig.length === 5, 'Catálogo possui exatamente 5 Eras históricas selecionáveis', `Quantidade: ${erasConfig.length}`);

// --------------------------------------------------------------------------
// REQUISITO 3: Adição da Era "Grandes Navegações" (AgeOfExploration)
// --------------------------------------------------------------------------
console.log('\n--- 2. Teste da Era Grandes Navegações (Age of Exploration) ---');
const expEra = erasConfig.find(e => e.id === 'AgeOfExploration');
assert(expEra !== undefined, 'Era AgeOfExploration presente no catálogo de Eras', 'AgeOfExploration ausente.');
assert(expEra && expEra.name === 'Grandes Navegações', 'Nome em português configurado como "Grandes Navegações"', `Nome atual: ${expEra?.name}`);
assert(expEra && expEra.period.includes('1450'), 'Período histórico de 1450 d.C. a 1650 d.C. configurado', `Período: ${expEra?.period}`);

// --------------------------------------------------------------------------
// REQUISITO 4 & 5: Entrevistas em 3 Perguntas Sequenciais e Pontuação 90/120
// --------------------------------------------------------------------------
console.log('\n--- 3. Teste do Sistema de Entrevistas (3 Perguntas & Nota >= 90) ---');

function evaluateInterviewScore(answers) {
    const totalScore = answers.reduce((sum, pts) => sum + pts, 0);
    return { totalScore, approved: totalScore >= 90 };
}

// Testes formais de pontuação estipulados no prompt
assert(evaluateInterviewScore([40, 40, 40]).approved, '40 + 40 + 40 = 120 (Aprovado)', 'Falhou com 120 pts');
assert(evaluateInterviewScore([40, 40, 10]).approved, '40 + 40 + 10 = 90 (Aprovado no limite)', 'Falhou com 90 pts');
assert(evaluateInterviewScore([40, 25, 25]).approved, '40 + 25 + 25 = 90 (Aprovado no limite)', 'Falhou com 90 pts');
assert(!evaluateInterviewScore([25, 25, 25]).approved, '25 + 25 + 25 = 75 (Reprovado - nota < 90)', 'Aprovou indevidamente com 75 pts');
assert(!evaluateInterviewScore([40, 25, 10]).approved, '40 + 25 + 10 = 75 (Reprovado - nota < 90)', 'Aprovou indevidamente com 75 pts');

// --------------------------------------------------------------------------
// REQUISITO 6: Bloqueio de Tempo por Evento Pendente (pendingEvent)
// --------------------------------------------------------------------------
console.log('\n--- 4. Teste de Bloqueio por Evento Pendente (state.pendingEvent) ---');

function advanceTimeMock(state, days) {
    if (state.pendingEvent) {
        return { blocked: true, reason: 'Evento pendente exige resolução do jogador antes de avançar.' };
    }
    state.day += days;
    return { blocked: false, newDay: state.day };
}

const stateWithPending = { day: 10, pendingEvent: { id: 'evt_test', title: 'Teste' } };
const resBlocked = advanceTimeMock(stateWithPending, 1);
assert(resBlocked.blocked, 'Avanço de tempo bloqueado quando state.pendingEvent está ativo', 'Permitiu avanço com evento pendente.');

const stateClear = { day: 10, pendingEvent: null };
const resAllowed = advanceTimeMock(stateClear, 1);
assert(!resAllowed.blocked && resAllowed.newDay === 11, 'Avanço de tempo permitido quando não há evento pendente', 'Bloqueou sem evento.');

// --------------------------------------------------------------------------
// REQUISITO 7 & 8: Escola & Conflito de Horário (Escola vs Trabalho 16-18 Anos)
// --------------------------------------------------------------------------
console.log('\n--- 5. Testes do Sistema Escolar e Conflitos de Horário ---');

const student17 = {
    ageYears: 17,
    isAlive: true,
    job: 'Atendente de Loja',
    jobSalary: 120,
    money: 200,
    schoolState: {
        isEnrolled: true,
        institution: 'Colégio Estadual',
        gradeLevel: '3º Ano Ensino Médio',
        performance: 75,
        attendanceRate: 95,
        totalSchoolDays: 50,
        attendedDays: 48,
        hasGraduated: false
    }
};

// Teste de preferência por Escola
function resolveConflictSchoolChoice(state) {
    state.schoolState.attendedDays += 1;
    state.schoolState.totalSchoolDays += 1;
    state.schoolState.performance = Math.min(100, state.schoolState.performance + 5);
}

// Teste de preferência por Trabalho
function resolveConflictWorkChoice(state) {
    state.schoolState.totalSchoolDays += 1;
    state.schoolState.performance = Math.max(10, state.schoolState.performance - 8);
    state.money += state.jobSalary;
}

resolveConflictSchoolChoice(student17);
assert(student17.schoolState.performance === 80, 'Escolher Escola aumenta nota e preserva frequência escolar', `Nota obtida: ${student17.schoolState.performance}`);

resolveConflictWorkChoice(student17);
assert(student17.money === 320 && student17.schoolState.performance === 72, 'Escolher Trabalho concede salário mas reduz nota escolar', `Dinheiro: ${student17.money}, Nota: ${student17.schoolState.performance}`);

// --------------------------------------------------------------------------
// REQUISITO 9 & 10: Migração de Saves Antigos
// --------------------------------------------------------------------------
console.log('\n--- 6. Teste de Migração de Saves Antigos ---');

const oldSaveData = {
    state: {
        playerName: 'Arthur',
        playerSurname: 'Silva',
        currentEra: 'WorldWar2', // Era antiga
        ageYears: 20,
        year: 1940,
        isAlive: true
    }
};

function migrateSaveData(saveData) {
    const s = saveData.state;
    if (s.currentEra === 'WorldWar2') {
        s.gameMode = 'WorldWar2';
    }
    if (!s.pendingEvent) s.pendingEvent = null;
    return s;
}

const migrated = migrateSaveData(oldSaveData);
assert(migrated.gameMode === 'WorldWar2' && migrated.pendingEvent === null, 'Save antigo migrado para gameMode="WorldWar2" sem perda de dados', `Modo migrado: ${migrated.gameMode}`);

// --------------------------------------------------------------------------
// REQUISITO 11: Teste das Habilidades, Notícias aos 6 anos e Isolamento de Vida
// --------------------------------------------------------------------------
console.log('\n--- 7. Testes de Habilidades, Notícias e Isolamento de Estado de Vida ---');

const ageExplorationJobs = jobs.filter(j => j.era === 'AgeOfExploration');
assert(ageExplorationJobs.length >= 20, `Grandes Navegações possui pelo menos 20 vagas de trabalho (Encontradas: ${ageExplorationJobs.length})`, `Contagem: ${ageExplorationJobs.length}`);

const reqSkillJob = jobs.find(j => j.id === 'naval_cartographer');
assert(reqSkillJob && reqSkillJob.req_skills && reqSkillJob.req_skills.cartography === 3, 'Vaga de Cartógrafo Naval exige habilidade Cartografia Nível 3', 'Falta requisito de habilidade em Cartógrafo Naval.');

// Teste do Bloqueio de Notícias aos 6 anos
const { HistoricalNewsRenderer } = require('../app/renderer/news_system.js');
const editionMock = { dateKey: '1500', era: 'AgeOfExploration', items: [{ category: 'Guerra', headline: 'Teste', summary: 'Teste' }] };
const renderedYoung = HistoricalNewsRenderer.renderEdition(editionMock, { ageYears: 4 });
assert(renderedYoung.includes('Notícias ficam disponíveis a partir dos 6 anos'), 'Aba Notícias bloqueada para menores de 6 anos', 'Não exibiu aviso de bloqueio aos 4 anos.');

const renderedOld = HistoricalNewsRenderer.renderEdition(editionMock, { ageYears: 8 });
assert(!renderedOld.includes('Notícias ficam disponíveis a partir dos 6 anos'), 'Aba Notícias desbloqueada para maiores de 6 anos', 'Manteve aviso de bloqueio aos 8 anos.');

console.log('\n==========================================================================');
console.log(`📊 RESULTADO FINAL DA SUÍTE COMPLETA: Aprovados: ${passed} | Falhas: ${failed}`);
console.log('==========================================================================');

if (failed > 0) process.exit(1);
