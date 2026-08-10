// GROWUP - Narrative Engine & Procedural Event Motor (narrative_engine.js)
// Motor narrativo probabilístico, contextual, estocástico e responsivo a traços de personalidade e relacionamentos.

class NarrativeEngine {
    constructor(eventsData = [], options = {}) {
        this.eventsData = eventsData;
        this.seenEvents = new Map(); // id -> timestamp / age
        this.delayedConsequences = []; // list of { triggerAge, title, description, effectFn, executed }
        this.activeChains = [];
    }

    setEventsData(eventsData) {
        this.eventsData = eventsData;
    }

    // Identifica a fase da vida do personagem
    getLifeStage(age) {
        if (age <= 5) return 'infancy';
        if (age <= 12) return 'childhood';
        if (age <= 17) return 'teen';
        if (age <= 25) return 'young_adult';
        if (age <= 40) return 'adult';
        if (age <= 60) return 'mid_age';
        return 'elderly';
    }

    // Registra uma consequência atrasada para ser disparada no futuro (ex: 10 ou 20 anos depois)
    registerDelayedConsequence(triggerAge, title, description, effect) {
        this.delayedConsequences.push({
            triggerAge,
            title,
            description,
            effect,
            executed: false
        });
    }

    // Checa se há consequências atrasadas para a idade atual
    checkDelayedConsequences(currentAge) {
        const pending = this.delayedConsequences.filter(c => !c.executed && currentAge >= c.triggerAge);
        if (pending.length > 0) {
            const consequence = pending[0];
            consequence.executed = true;
            return consequence;
        }
        return null;
    }

    // Valida se o evento pertence legitimamente ao personagem e vida atuais (ZERO vazamentos)
    validateEventScope(evt, context) {
        const currentCharacterId = context.current_character_id || "random_person";

        // 1. Checagem Estrita de Propriedade (owner_character_id)
        if (evt.owner_character_id) {
            if (evt.owner_character_id !== currentCharacterId) {
                return false; // BLOQUEADO: Pertence a outro personagem específico
            }
        }

        // 2. Checagem de Escopo de Personagem Histórico
        if (evt.scope === 'CHARACTER_SPECIFIC' || evt.scope === 'HISTORICAL_CHARACTER') {
            if (!evt.owner_character_id || evt.owner_character_id !== currentCharacterId) {
                return false; // BLOQUEADO: Escopo restrito a personagem não correspondente
            }
        }

        // 3. Checagem Legada de figure_req
        if (evt.figure_req) {
            if (evt.figure_req !== currentCharacterId) {
                return false; // BLOQUEADO: Requisito de figura diferente da atual
            }
        }

        return true;
    }

    // Seleciona um evento altamente contextual para o estado atual da vida
    selectContextualEvent(gameState, traitMgr, npcMgr) {
        const context = {
            life_id: gameState.lifeId || "life_default",
            current_character_id: gameState.figureId || gameState.characterId || "random_person",
            character_type: gameState.isHistorical ? "historical_playable" : "custom",
            current_era: gameState.currentEra,
            current_year: gameState.year,
            current_age: gameState.ageYears,
            job: gameState.job,
            attributes: { ...gameState.attributes }
        };

        const age = context.current_age;
        const stage = this.getLifeStage(age);
        const era = context.current_era;
        const job = context.job;

        // 1. Checar se há consequência atrasada agendada
        const delayed = this.checkDelayedConsequences(age);
        if (delayed) {
            return {
                id: `delayed_${Date.now()}`,
                category: "Consequência de Decisão Passada",
                icon: "⌛",
                title: delayed.title,
                description: delayed.description,
                isDelayed: true,
                options: [
                    {
                        text: "Enfrentar as consequências do passado com maturidade e serenidade",
                        behavioral_delta: { responsabilidade: 7, maturidade: 5 },
                        effect: delayed.effect,
                        log: `Consequência atrasada vivenciada: ${delayed.title}`
                    },
                    {
                        text: "Tentar minimizar o impacto do ocorrido buscando contornar a situação",
                        behavioral_delta: { cautela: 6, flexibilidade: 5 },
                        effect: delayed.effect,
                        log: `Você lidou com uma repercussão de eventos anteriores.`
                    },
                    {
                        text: "Refletir sobre o aprendizado da experiência e buscar conselho de pessoas próximas",
                        behavioral_delta: { empatia: 6, sociabilidade: 6 },
                        effect: delayed.effect,
                        log: `Você buscou suporte para superar um reflexo de decisões do passado.`
                    }
                ]
            };
        }

        // 2. Filtrar eventos elegíveis com Validação de Escopo e Owner
        let eligible = this.eventsData.filter(evt => {
            // Validação estrita de Escopo e Propriedade de Personagem
            if (!this.validateEventScope(evt, context)) {
                return false;
            }

            // Validação de Anacronismo por Ano Histórico
            if (evt.min_year && context.current_year < evt.min_year) return false;
            if (evt.max_year && context.current_year > evt.max_year) return false;

            const ageValid = age >= (evt.min_age || 0) && age <= (evt.max_age || 120);
            const eraValid = !evt.era || evt.era === era;
            const stageValid = !evt.stage || evt.stage === stage;

            if (evt.job_req && evt.job_req !== job) {
                return false;
            }

            if (evt.country_req) {
                const playerCountry = gameState.nationality || gameState.birthRegion || '';
                const matchCountry = (evt.country_req === playerCountry) ||
                    (evt.country_req === 'Alemanha' && (playerCountry === 'Alemanha' || playerCountry === 'Germany')) ||
                    (evt.country_req === 'Itália' && (playerCountry === 'Itália' || playerCountry === 'Italy')) ||
                    (evt.country_req === 'Brasil' && (playerCountry === 'Brasil' || playerCountry === 'Brazil')) ||
                    (evt.country_req === 'EUA' && (playerCountry === 'EUA' || playerCountry === 'Estados Unidos' || playerCountry === 'USA')) ||
                    (evt.country_req === 'Rússia' && (playerCountry === 'Rússia' || playerCountry === 'União Soviética' || playerCountry === 'União Soviética / Rússia' || playerCountry === 'USSR')) ||
                    (evt.country_req === 'China' && (playerCountry === 'China')) ||
                    (evt.country_req === 'Reino Unido' && (playerCountry === 'Reino Unido' || playerCountry === 'UK')) ||
                    (evt.country_req === 'Japão' && (playerCountry === 'Japão' || playerCountry === 'Japan'));
                if (!matchCountry) return false;
            }

            // Validação de Relacionamentos e Papéis exigidos pelo evento
            if (evt.req_children && (!gameState.childrenData || gameState.childrenData.length === 0)) {
                return false;
            }
            if (evt.req_chief && !gameState.isChief && gameState.job !== "Xamã Tribais" && gameState.job !== "Conselheiro do Ancião") {
                return false;
            }
            if (evt.req_apprentice && (!gameState.schoolState || !gameState.schoolState.isEnrolled)) {
                return false;
            }

            // Checar requisitos comportamentais se houver
            if (evt.trait_req && traitMgr) {
                if (!traitMgr.evaluateRequirements(evt.trait_req)) return false;
            }

            return ageValid && eraValid && stageValid;
        });

        if (eligible.length === 0) {
            // Fallback genérico respeitando estritamente o escopo e propriedade do personagem
            eligible = this.eventsData.filter(evt => this.validateEventScope(evt, context) && age >= (evt.min_age || 0) && age <= (evt.max_age || 120));
        }

        if (eligible.length === 0) return null;

        // 3. Sistema de rotação sem repetição prematura
        let unseen = eligible.filter(e => !this.seenEvents.has(e.id));
        if (unseen.length === 0) {
            // Quando todos os eventos elegíveis foram vistos, reseta a memória de vistos para recircular todo o catálogo (ex: os 100 eventos da Idade da Pedra)
            this.seenEvents.clear();
            unseen = eligible;
        }

        const chosenRaw = unseen[Math.floor(Math.random() * unseen.length)];
        this.seenEvents.set(chosenRaw.id, age);

        // Manter limite máximo de memória
        if (this.seenEvents.size > 80) {
            const oldestKey = this.seenEvents.keys().next().value;
            this.seenEvents.delete(oldestKey);
        }

        // 4. Adaptar o evento dinamicamente com NPCs, Variantes e Personalidade
        return this.buildDynamicEvent(chosenRaw, gameState, traitMgr, npcMgr);
    }

    // Constrói o evento dinamicamente injetando nomes de NPCs, personalidades e opções procedurais
    buildDynamicEvent(rawEvt, gameState, traitMgr, npcMgr) {
        const eventCopy = JSON.parse(JSON.stringify(rawEvt));
        
        // Selecionar NPC relevante se aplicável
        let targetNPC = null;
        if (npcMgr) {
            targetNPC = npcMgr.findRandomNPC(n => Math.abs(n.age - gameState.ageYears) <= 15) || npcMgr.findRandomNPC();
        }
        const npcName = targetNPC ? targetNPC.fullName : "um colega";
        const npcAttitude = targetNPC ? targetNPC.getAttitude() : "Neutro";

        // Substituição de variáveis no texto
        if (eventCopy.description) {
            eventCopy.description = eventCopy.description
                .replace(/{NPC}/g, npcName)
                .replace(/{PLAYER}/g, gameState.playerName || "Você")
                .replace(/{ERA}/g, gameState.currentEra || "Era Atual");
        }

        // Selecionar variante se existir
        if (eventCopy.variants && eventCopy.variants.length > 0) {
            const variant = eventCopy.variants[Math.floor(Math.random() * eventCopy.variants.length)];
            eventCopy.description = variant.description.replace(/{NPC}/g, npcName);
            if (variant.title) eventCopy.title = variant.title;
        }

        // Garantir que haja 3 a 4 escolhas ricas
        if (!eventCopy.options || eventCopy.options.length < 3) {
            eventCopy.options = this.ensureMultipleChoices(eventCopy.options || [], traitMgr, targetNPC);
        }

        // Vincular meta dados para cálculo estocástico
        eventCopy.targetNPC = targetNPC;
        return eventCopy;
    }

    // Garante que todo evento tenha entre 3 e 4 escolhas com perspectivas diferentes
    ensureMultipleChoices(options, traitMgr, targetNPC) {
        const result = [...options];

        // Opções de reserva comportamentais se houver menos de 3
        const fallbacks = [
            {
                text: "Tentar resolver a situação de forma diplomática e conciliadora",
                behavioral_delta: { empatia: 5, paciencia: 5 },
                reputation_delta: 5,
                log: "Sua abordagem diplomática acalmou os ânimos."
            },
            {
                text: "Enfrentar o desafio diretamente com firmeza e coragem",
                behavioral_delta: { coragem: 6, risco: 5 },
                reputation_delta: 8,
                log: "Você impôs respeito ao agir com firmeza."
            },
            {
                text: "Observar com cautela antes de tomar qualquer atitude",
                behavioral_delta: { cautela: 6, disciplina: 4 },
                log: "Sua prudência evitou que você se comprometesse em falso."
            },
            {
                text: "Aproveitar a oportunidade em benefício próprio de forma ambiciosa",
                behavioral_delta: { ambicao: 6, egoismo: 4 },
                wealth_delta: 15,
                log: "Você usou a situação para avançar seus próprios interesses."
            }
        ];

        let idx = 0;
        while (result.length < 3 && idx < fallbacks.length) {
            result.push(fallbacks[idx]);
            idx++;
        }
        return result.slice(0, 4);
    }

    // Calcula o resultado estocástico de uma escolha do jogador
    evaluateChoiceOutcome(choice, eventData, gameState, traitMgr, targetNPC) {
        // Se a opção possui resultados probabillísticos definidos
        if (choice.outcomes && choice.outcomes.length > 0) {
            const rolledOutcome = this.rollStochasticOutcome(choice.outcomes, gameState, traitMgr, targetNPC);
            return rolledOutcome;
        }

        // Resultado padrão baseado em deltas diretos
        return {
            log: choice.log || "Sua escolha moldou sua jornada.",
            health_delta: choice.health_delta || 0,
            intelligence_delta: choice.intelligence_delta || 0,
            happiness_delta: choice.happiness_delta || 0,
            appearance_delta: choice.appearance_delta || 0,
            energy_delta: choice.energy_delta || 0,
            reputation_delta: choice.reputation_delta || 0,
            discipline_delta: choice.discipline_delta || 0,
            luck_delta: choice.luck_delta || 0,
            wealth_delta: choice.wealth_delta || 0,
            behavioral_delta: choice.behavioral_delta || {},
            relationship_delta: choice.relationship_delta || {}
        };
    }

    // Sorteio de resultados ponderados por estatísticas, contexto e aleatoriedade controlada
    rollStochasticOutcome(outcomes, gameState, traitMgr, targetNPC) {
        let totalWeight = 0;
        const weighted = outcomes.map(o => {
            let weight = o.weight || 10;

            // Ajustar pesos por traços comportamentais
            if (o.req_trait && traitMgr) {
                const val = traitMgr.get(o.req_trait);
                weight += Math.floor((val - 50) / 5);
            }

            // Ajustar pesos por atributos físicos/mentais
            if (o.req_stat && gameState.attributes) {
                const statVal = gameState.attributes[o.req_stat] || 50;
                weight += Math.floor((statVal - 50) / 5);
            }

            // Ajustar por relacionamento do NPC
            if (targetNPC && o.req_relationship) {
                const relVal = targetNPC.relationship[o.req_relationship] || 50;
                weight += Math.floor((relVal - 50) / 5);
            }

            weight = Math.max(1, weight);
            totalWeight += weight;
            return { outcome: o, weight };
        });

        let roll = Math.random() * totalWeight;
        for (const item of weighted) {
            if (roll <= item.weight) {
                return item.outcome;
            }
            roll -= item.weight;
        }

        return outcomes[0];
    }

    // Gera um micro-evento ambiental atmosférico contextual (elimina cards vazios no jogo)
    generateAmbientMicroEvent(gameState) {
        const era = gameState.currentEra || 'ModernAge';
        const age = gameState.ageYears || 0;
        const country = gameState.birthRegion || gameState.nationality || 'Brasil';
        const job = gameState.job || 'Nenhum';
        const socialClass = gameState.socialClass || 'media';

        const microEventPools = {
            StoneAge: [
                { title: "🌅 Despertar na Tribo", desc: `Nas terras de ${country}, o clã se reúne ao redor da fogueira para compartilhar lendas antigas e celebrar o início de mais uma estação.`, icon: "🔥", log: "Você participou dos rituais comunitários da tribo." },
                { title: "🌾 Frutos e Colheitas", desc: "Forrageadores locais encontraram raízes nutritivas e frutos silvestres abundantes nas cercanias da aldeia.", icon: "🫐", log: "Você ajudou a coletar provisões para o clã." }
            ],
            MiddleAges: [
                { title: "🔔 Sinos da Aldeia", desc: `Nas terras medievais de ${country}, os sinos locais marcam a rotina das colheitas e feiras comunitárias.`, icon: "⛪", log: "Você vivenciou a rotina comunitária do feudo." },
                { title: "📜 Relatos de Viajantes", desc: "Mercadores itinerantes passaram pelo vilarejo contando histórias de reinos distantes e rotas de comércio.", icon: "🐎", log: "Você ouviu relatos de terras distantes com os mercadores." }
            ],
            AgeOfExploration: [
                { title: "⛵ Movimento nas Docas", desc: `Em ${country}, notícias de caravelas aportando com especiarias e mapas de novas terras movimentam a população.`, icon: "🧭", log: "Você acompanhou o movimento dos portos e rotas marítimas." },
                { title: "📜 Cartas e Missivas", desc: "Notícias de expedições além-mar entusiasmam os habitantes locais com promessas de novos horizontes.", icon: "🗺️", log: "Você conversou sobre as rotas de exploração marítima." }
            ],
            IndustrialAge: [
                { title: "🏭 Ritmo da Era Industrial", desc: `Em ${country}, o barulho das máquinas e a expansão das linhas férreas marcam o ritmo do cotidiano nas cidades.`, icon: "🚂", log: "Você vivenciou o dinamismo da Era Industrial." },
                { title: "📰 Jornais Locais", desc: "A imprensa publica notícias sobre novas patentes industriais e debates sociais da época.", icon: "🗞️", log: "Você leu sobre as inovações tecnológicas dos jornais." }
            ],
            ModernAge: [
                { title: "🌐 Dinamismo Contemporâneo", desc: `Em ${country}, os dias seguem intensos com novidades culturais, conexões urbanas e oportunidades de vida.`, icon: "🌆", log: "Você manteve sua rotina ativa na sociedade contemporânea." },
                { title: "☕ Momentos de Convivência", desc: "Um dia agradável para conversar com conhecidos e acompanhar os acontecimentos da comunidade.", icon: "☕", log: "Você aproveitou um momento de convivência com amigos." }
            ],
            WorldWar2: [
                { title: "📻 Boletins de Notícias do Front", desc: `Em ${country}, os habitantes se reúnem ao redor do rádio para ouvir as atualizações do conflito mundial de 1939-1945.`, icon: "📻", log: "Você acompanhou os boletins de notícias da guerra." },
                { title: "🪖 Esforço Comunitário", desc: "A população local se organiza para racionamento e apoio cívico durante o período de guerra.", icon: "🪖", log: "Você contribuiu com os esforços cívicos comunitários." }
            ]
        };

        const pool = microEventPools[era] || microEventPools.ModernAge;
        const selected = pool[Math.floor(Math.random() * pool.length)];

        return {
            id: `micro_${Date.now()}`,
            category: "Acontecimento do Cotidiano",
            icon: selected.icon,
            title: selected.title,
            description: selected.desc,
            isAmbientMicro: true,
            options: [
                {
                    text: "Aproveitar o dia para fortalecer vínculos e rotina pessoal",
                    behavioral_delta: { sociabilidade: 3, estabilidade: 4 },
                    effect: (st) => {
                        st.attributes.happiness = Math.min(100, (st.attributes.happiness || 70) + 3);
                    },
                    log: selected.log
                },
                {
                    text: "Focar em aprendizado e observação dos acontecimentos da época",
                    behavioral_delta: { inteligencia: 3, curiosidade: 4 },
                    effect: (st) => {
                        st.attributes.intelligence = Math.min(100, (st.attributes.intelligence || 60) + 2);
                    },
                    log: "Você dedicou tempo para aprender com as experiências do dia."
                }
            ]
        };
    }
}

// -----------------------------------------------------------------------------
// GERADOR DE EPITÁFIO NARRATIVO E BIOGRAFIA DE VIDA (EpitaphGenerator)
// -----------------------------------------------------------------------------
class EpitaphGenerator {
    /**
     * Gera uma biografia narrativa marcante para o modal de morte ao término da jornada
     */
    static generateEpitaph(state) {
        if (!state) return "Viveu uma jornada única gravada na história da dinastia.";

        const name = `${state.playerName} ${state.playerSurname}`;
        const age = state.ageYears || 0;
        const era = state.currentEra || "ModernAge";
        const region = state.birthRegion || "Brasil";
        const job = state.job && state.job !== "Nenhum" ? state.job : "Cidadão Dedicado";
        const money = state.money || 0;
        const children = state.childrenData ? state.childrenData.length : 0;

        let tone = "";
        if (money > 500000) tone = "acumulou uma fortuna extraordinária e legou grande prestígio para seus descendentes";
        else if (money > 5000) tone = "conquistou estabilidade financeira e deixou um legado honrado";
        else tone = "enfrentou os desafios de sua época com resiliência e força de espírito";

        let familyDesc = children > 0 ? `deixando ${children} herdeiro(s) para dar continuidade à linhagem` : "encerrando seu capítulo individual na história da família";

        return `📜 BIOGRAFIA HISTÓRICA: ${name} viveu ${age} anos marcantes em ${region} durante a era de ${era}. Atuou como ${job}, ${tone}, ${familyDesc}. Suas memórias permanecem gravadas na trajetória da dinastia ${state.playerSurname}.`;
    }
}

if (typeof window !== 'undefined') {
    window.NarrativeEngine = NarrativeEngine;
    window.EpitaphGenerator = EpitaphGenerator;
}

if (typeof module !== 'undefined') {
    module.exports = { NarrativeEngine, EpitaphGenerator };
} else {
    window.NarrativeEngine = NarrativeEngine;
}
