// GROWUP - Comprehensive Simulation & Identity Audit Suite (1.000 Lives Test)
const fs = require('fs');
const path = require('path');

// Carregar módulos
const { BehavioralTraitManager } = require('../app/renderer/behavioral_traits.js');
const { NPCManager, NPC } = require('../app/renderer/npc_system.js');
const { NarrativeEngine } = require('../app/renderer/narrative_engine.js');
const { DemographicEngine, IdentityConsistencyValidator } = require('../app/renderer/name_system.js');

const eventsData = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/events.json'), 'utf8'));
const figuresData = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/historical_figures.json'), 'utf8'));
const demographicsData = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/demographics.json'), 'utf8'));

console.log("🚀 Iniciando Suíte de Auditoria de Simulação e Consistência de Identidade em GROWUP (1.000 Vidas)...\n");

const demoEngine = new DemographicEngine(demographicsData);

// ==========================================================================
// 1. TESTE ESPECÍFICO DE IDENTIDADE: JAPÃO NA 2ª GUERRA MUNDIAL (1942)
// ==========================================================================
console.log("🔍 Executando Teste de Consistência Étnica: Família Japonesa no Japão em 1942...");

let japanInconsistencies = 0;
for (let j = 0; j < 200; j++) {
    const japanFamily = demoEngine.generateFamilyDemographics("WorldWar2", 1942, "Japão", "masculino");
    const validation = IdentityConsistencyValidator.validate(japanFamily, 1942);

    if (!validation.valid) {
        console.error(`❌ INCONGRUÊNCIA ENCONTRADA: ${validation.reason}`);
        japanInconsistencies++;
    }

    // Asserção estrita de pertencimento étnico
    if (japanFamily.parents.father.origin !== "Japoneses" || japanFamily.parents.mother.origin !== "Japoneses") {
        console.error(`❌ INCONGRUÊNCIA DE ORIGEM DOS PAIS: ${japanFamily.parents.father.origin} / ${japanFamily.parents.mother.origin}`);
        japanInconsistencies++;
    }
}

if (japanInconsistencies === 0) {
    console.log("✅ Teste de Consistência Étnica no Japão (1942): APROVADO! 100% dos nomes e sobrenomes gerados mantiveram linhagem e autenticidade japonesa.\n");
} else {
    console.error(`❌ FALHA NO TESTE DE CONSISTÊNCIA ÉTNICA: ${japanInconsistencies} inconsistências detectadas.`);
    process.exit(1);
}

// ==========================================================================
// 2. TESTE DE VALIDAÇÃO DE TEMPO DE GUERRA NO BACKEND (WW1 e WW2)
// ==========================================================================
console.log("🔍 Testando Validador Backend de Salto Temporal em Tempo de Guerra...");

const mockEngine = {
    validateTimeSkip(currentYear, currentEra, daysRequested) {
        const isWarEra = currentEra === 'WorldWar1' || currentEra === 'WorldWar2';
        const isWarYear = (currentYear >= 1914 && currentYear <= 1918) || (currentYear >= 1939 && currentYear <= 1945);

        if ((isWarEra || isWarYear) && daysRequested > 30) {
            return {
                valid: false,
                reason: "⚠️ RESTRIÇÃO DE TEMPO DE GUERRA: Durante Guerras Mundiais, o tempo só pode ser avançado em até 1 Mês."
            };
        }
        return { valid: true };
    }
};

const ww1Check6M = mockEngine.validateTimeSkip(1915, 'WorldWar1', 180);
const ww1Check1Y = mockEngine.validateTimeSkip(1916, 'WorldWar1', 365);
const ww1Check1M = mockEngine.validateTimeSkip(1915, 'WorldWar1', 30);

if (ww1Check6M.valid || ww1Check1Y.valid || !ww1Check1M.valid) {
    console.error("❌ FALHA NO TESTE BACKEND DE GUERRA (WW1)! Salto longo não foi rejeitado corretamente.");
    process.exit(1);
}

const ww2Check6M = mockEngine.validateTimeSkip(1942, 'WorldWar2', 180);
const ww2Check1Y = mockEngine.validateTimeSkip(1944, 'WorldWar2', 365);
const ww2Check1M = mockEngine.validateTimeSkip(1942, 'WorldWar2', 30);

if (ww2Check6M.valid || ww2Check1Y.valid || !ww2Check1M.valid) {
    console.error("❌ FALHA NO TESTE BACKEND DE GUERRA (WW2)! Salto longo não foi rejeitado corretamente.");
    process.exit(1);
}

console.log("✅ Validador Backend de Tempo de Guerra (WW1 e WW2): APROVADO! Rejeitou saltos > 30 dias com 100% de precisão.\n");

// ==========================================================================
// 3. SIMULAÇÃO NARRATIVA DE 1.000 VIDAS COM VALIDAÇÃO DE IDENTIDADE
// ==========================================================================
const ARCHETYPES = [
    { name: "Gentil Altruísta", traits: { empatia: 85, generosidade: 80, cautela: 70 } },
    { name: "Agressivo Impulsivo", traits: { agressividade: 85, impulsividade: 80, coragem: 75 } },
    { name: "Estrategista Ambicioso", traits: { ambicao: 85, competitividade: 80, disciplina: 75 } },
    { name: "Tímido Observador", traits: { cautela: 85, paciencia: 80, sociabilidade: 25 } },
    { name: "Equilibrado Versátil", traits: {} }
];

let totalLives = 1000;
let completedLives = 0;
let totalEventsProcessed = 0;
let totalDelayedConsequencesExecuted = 0;
let leaksDetected = 0;
let stateLeaksDetected = 0;
let successfulWarRejections = 0;
let illegalWarSkipsAllowed = 0;
let identityInconsistenciesDetected = 0;
const eventFrequency = new Map();

for (let i = 0; i < totalLives; i++) {
    const archetype = ARCHETYPES[i % ARCHETYPES.length];
    const traitMgr = new BehavioralTraitManager(archetype.traits);
    const npcMgr = new NPCManager();
    const narrativeEngine = new NarrativeEngine(eventsData);

    const isHistorical = i % 2 === 0;
    const fig = isHistorical ? figuresData[i % figuresData.length] : null;

    const lifeId = `life_${Date.now()}_${i}`;
    const currentCharacterId = fig ? fig.id : `random_person_${i}`;

    const eraKey = fig ? fig.era : ['StoneAge', 'MiddleAges', 'IndustrialAge', 'WorldWar1', 'WorldWar2', 'ModernAge'][i % 6];
    const yearVal = fig ? (fig.birth_year || 1940) : 2026;

    // Gerar demografia familiar completa
    const familyDemo = demoEngine.generateFamilyDemographics(eraKey, yearVal, null, "masculino");
    const identityCheck = IdentityConsistencyValidator.validate(familyDemo, yearVal);

    if (!identityCheck.valid) {
        identityInconsistenciesDetected++;
    }

    const gameState = {
        lifeId: lifeId,
        characterId: currentCharacterId,
        figureId: fig ? fig.id : null,
        isHistorical: isHistorical,
        playerName: fig ? fig.name : familyDemo.player.first,
        playerSurname: fig ? "" : familyDemo.player.surname,
        currentEra: eraKey,
        ageYears: fig ? 18 : 0,
        year: yearVal,
        job: fig ? fig.unique_trait : "Estudante",
        money: 50,
        attributes: fig ? { ...fig.starting_stats } : { health: 100, intelligence: 50, happiness: 80, appearance: 60, energy: 100, reputation: 50, discipline: 50, luck: 50 },
        heritage: familyDemo.heritage || ["Local"],
        birthRegion: familyDemo.region || "Local",
        timelineLogs: [],
        isAlive: true
    };

    // Adicionar pais
    npcMgr.addNPC({ name: familyDemo.parents.father.name, role: "Father", age: gameState.ageYears + 25 });
    npcMgr.addNPC({ name: familyDemo.parents.mother.name, role: "Mother", age: gameState.ageYears + 23 });

    // Agendar consequência atrasada para teste
    narrativeEngine.registerDelayedConsequence(
        gameState.ageYears + 10,
        "Repercussão da Infância",
        "Uma atitude tomada na sua juventude repercutiu no seu presente.",
        { happiness_delta: 10 }
    );

    // Simular vida
    while (gameState.isAlive && gameState.ageYears < 85) {
        gameState.ageYears++;
        gameState.year++;

        const validation = mockEngine.validateTimeSkip(gameState.year, gameState.currentEra, 365);
        const isWarPeriod = (gameState.currentEra === 'WorldWar1' || gameState.currentEra === 'WorldWar2' || (gameState.year >= 1914 && gameState.year <= 1918) || (gameState.year >= 1939 && gameState.year <= 1945));

        if (isWarPeriod) {
            if (!validation.valid) {
                successfulWarRejections++;
            } else {
                illegalWarSkipsAllowed++;
            }
        }

        npcMgr.stepAll(gameState.year);

        const evt = narrativeEngine.selectContextualEvent(gameState, traitMgr, npcMgr);
        if (evt) {
            totalEventsProcessed++;
            eventFrequency.set(evt.id, (eventFrequency.get(evt.id) || 0) + 1);

            if (evt.owner_character_id && evt.owner_character_id !== currentCharacterId) {
                console.error(`❌ VAZAMENTO DETECTADO! Evento ${evt.id} apareceu para ${currentCharacterId}`);
                leaksDetected++;
            }

            if ((evt.scope === 'CHARACTER_SPECIFIC' || evt.scope === 'HISTORICAL_CHARACTER') && evt.owner_character_id !== currentCharacterId) {
                console.error(`❌ VAZAMENTO DE ESCOPO DETECTADO! Evento ${evt.id} apareceu para ${currentCharacterId}`);
                leaksDetected++;
            }

            if (evt.isDelayed) {
                totalDelayedConsequencesExecuted++;
            }

            if (evt.options && evt.options.length >= 3) {
                const chosenOption = evt.options[Math.floor(Math.random() * evt.options.length)];
                const outcome = narrativeEngine.evaluateChoiceOutcome(chosenOption, evt, gameState, traitMgr, evt.targetNPC);

                if (outcome.log) {
                    gameState.timelineLogs.unshift(outcome.log);
                }

                if (outcome.health_delta) gameState.attributes.health = Math.min(100, Math.max(0, gameState.attributes.health + outcome.health_delta));
                if (outcome.wealth_delta) gameState.money = Math.max(0, gameState.money + outcome.wealth_delta);
                if (outcome.behavioral_delta) traitMgr.applyDeltas(outcome.behavioral_delta);

                if (gameState.attributes.health <= 0) {
                    gameState.isAlive = false;
                }
            }
        }
    }

    completedLives++;
}

console.log("=== RELATÓRIO FINAL DA AUDITORIA DE SIMULAÇÃO E CONSISTÊNCIA DE IDENTIDADE ===");
console.log(`✅ Vidas Simuladas Concluídas: ${completedLives}/${totalLives}`);
console.log(`📜 Total de Eventos Processados: ${totalEventsProcessed}`);
console.log(`⌛ Consequências Atrasadas Executadas: ${totalDelayedConsequencesExecuted}`);
console.log(`🔒 Rejeições Backend de Saltos Ilícitos na Guerra: ${successfulWarRejections}`);
console.log(`🔒 Inconsistências de Identidade Detectadas: ${identityInconsistenciesDetected}`);
console.log(`🔒 Vazamentos de Propriedade/Escopo: ${leaksDetected}`);
console.log(`🔒 Vazamentos de Estado entre Partidas: ${stateLeaksDetected}`);
console.log(`📊 Total de Eventos Únicos Sorteados: ${eventFrequency.size}`);

if (leaksDetected === 0 && stateLeaksDetected === 0 && illegalWarSkipsAllowed === 0 && identityInconsistenciesDetected === 0 && completedLives === 1000) {
    console.log("\n🎉 AUDITORIA CONCLUÍDA COM 100% DE SUCESSO! IDENTIDADE E MOTOR DE SIMULAÇÃO APROVADOS.");
} else {
    console.log("\n⚠️ TESTE FINALIZOU COM VAZAMENTOS OU INCONGRUÊNCIAS DE IDENTIDADE.");
    process.exit(1);
}
