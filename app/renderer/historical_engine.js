/**
 * GROWUP — Historical Coherence, Centralized Time & Anachronism Engine (v5.0)
 * Single source of truth for Date/Era management, NPC characterId assignment,
 * structured timeline event logging & deduplication, and historical feature availability.
 */

// 1. GERENCIADOR CENTRAL DE DATA E TEMPO (GameDate)
class GameDate {
    constructor(year = -10000, month = 1, day = 1, era = 'StoneAge') {
        this.year = year;
        this.month = month;
        this.day = day;
        this.era = era;
    }

    static getDaysInMonth(month, year) {
        if (month === 2) {
            const isLeap = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
            return isLeap ? 29 : 28;
        }
        if ([4, 6, 9, 11].includes(month)) return 30;
        return 31;
    }

    static formatExactAge(birthDate, currentDate) {
        let years = currentDate.year - birthDate.year;
        let months = currentDate.month - birthDate.month;
        let days = currentDate.day - birthDate.day;

        if (days < 0) {
            months--;
            const prevMonth = currentDate.month === 1 ? 12 : currentDate.month - 1;
            const prevYear = currentDate.month === 1 ? currentDate.year - 1 : currentDate.year;
            days += GameDate.getDaysInMonth(prevMonth, prevYear);
        }

        if (months < 0) {
            years--;
            months += 12;
        }

        return { years: Math.max(0, years), months: Math.max(0, months), days: Math.max(0, days) };
    }

    static formatDateString(year, month = 1, day = 1) {
        const monthNames = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
        const mStr = monthNames[month - 1] || "Jan";
        if (year < 0) {
            return `${day}º de ${mStr} de ${Math.abs(year)} a.C.`;
        }
        return `${day} de ${mStr} de ${year}`;
    }
}

// 2. VALIDADOR CENTRAL DE ANACTONISMOS E RECURSOS HISTÓRICOS (HistoricalValidator)
class HistoricalValidator {
    static featureRules = {
        // Educação
        formal_school:      { minYear: 1800, minSocialClass: 'media' },
        university:         { minYear: 1088, minSocialClass: 'media' }, // Univ. de Bolonha (1088)
        private_tutor:      { minYear: -3000, minSocialClass: 'rica' },

        // Tecnologia e Transporte
        car:                { minYear: 1886 },
        airplane:           { minYear: 1903 },
        radio:              { minYear: 1895 },
        television:         { minYear: 1927 },
        computer:           { minYear: 1943 },
        internet:           { minYear: 1991 },
        smartphone:         { minYear: 2007 },
        social_media:       { minYear: 2004 },
        credit_card:        { minYear: 1950 },

        // Empregos Modernos
        digital_influencer: { minYear: 2010 },
        ai_developer:       { minYear: 2015 },
        delivery_rider:     { minYear: 2010 },
        software_engineer:  { minYear: 1970 },
        corporate_manager:  { minYear: 1880 }
    };

    static isAvailable(featureKey, year, socialClass = 'media', country = 'Brasil') {
        const rule = HistoricalValidator.featureRules[featureKey];
        if (!rule) return true; // Se não houver regra registrada, é permitido

        if (rule.minYear !== undefined && year < rule.minYear) {
            return false;
        }

        if (rule.minSocialClass !== undefined) {
            const classRank = { 'pobre': 1, 'media': 2, 'rica': 3 };
            const reqRank = classRank[rule.minSocialClass] || 1;
            const currentRank = classRank[socialClass] || 2;
            if (currentRank < reqRank) return false;
        }

        return true;
    }

    static getEducationSystemType(year, country = 'Brasil', socialClass = 'media') {
        if (year < 1200) return 'NO_FORMAL_SCHOOL';
        if (year < 1850) {
            if (socialClass === 'rica') return 'PRIVATE_TUTOR_OR_ACADEMY';
            return 'APPRENTICESHIP_OR_RELIGIOUS';
        }
        return 'FORMAL_SCHOOL';
    }

    static getEducationDescription(year, country = 'Brasil', socialClass = 'media') {
        const type = HistoricalValidator.getEducationSystemType(year, country, socialClass);
        if (type === 'NO_FORMAL_SCHOOL') {
            return {
                title: "👨‍👩‍👧 Educação Familiar & Tradição Oral",
                description: "Nesta era, não existem escolas formais. A educação e os valores são transmitidos pelos pais e pelos anciãos da comunidade.",
                icon: "🏕️"
            };
        }
        if (type === 'APPRENTICESHIP_OR_RELIGIOUS') {
            if (socialClass === 'pobre') {
                return {
                    title: "🔨 Aprendizado em Guilda ou Ofício Familiar",
                    description: "Escolas públicas não estão disponíveis para sua classe social. Você aprende na prática o ofício artesanal ou agrícola da família.",
                    icon: "🛠️"
                };
            }
            return {
                title: "⛪ Educação Religiosa / Mosteiro Local",
                description: "O ensino da leitura, escrita e sabedoria clássica é conduzido sob a tutela de instituições religiosas e mosteiros locais.",
                icon: "📜"
            };
        }
        if (type === 'PRIVATE_TUTOR_OR_ACADEMY') {
            return {
                title: "👨‍🏫 Preceptor / Tutor Particular da Elite",
                description: "Instrução privada de elite cobrindo filosofia, idiomas, diplomacia e estratégia proporcionada por tutores particulares contratados.",
                icon: "🍷"
            };
        }
        return {
            title: "🏫 Sistema Escolar Formal",
            description: "Ensino básico primário e secundário em instituições de ensino regular.",
            icon: "📚"
        };
    }
}

// 3. ESTRUTURA E GERENCIADOR DE LINHA DO TEMPO DEDUPLICADA (TimelineSystem)
class TimelineSystem {
    constructor() {
        this.events = [];
        this.seenEventIds = new Set();
    }

    static generateEventId(characterId, type, year, month, day, title) {
        return `${characterId}_${type}_${year}_${month}_${day}_${title.replace(/\s+/g, '_')}`;
    }

    addEvent(eventObj) {
        if (!eventObj || !eventObj.title) return false;

        const dateStr = eventObj.dateString || GameDate.formatDateString(eventObj.year || 2026, eventObj.month || 1, eventObj.day || 1);
        const eventId = eventObj.id || TimelineSystem.generateEventId(
            eventObj.characterId || 'CHAR_0',
            eventObj.type || 'general',
            eventObj.year || 2026,
            eventObj.month || 1,
            eventObj.day || 1,
            eventObj.title
        );

        if (this.seenEventIds.has(eventId)) {
            return false; // Bloqueia duplicação de eventos idênticos
        }

        this.seenEventIds.add(eventId);

        const formattedEvent = {
            id: eventId,
            year: eventObj.year,
            month: eventObj.month || 1,
            day: eventObj.day || 1,
            dateString: dateStr,
            type: eventObj.type || 'general',
            title: eventObj.title,
            description: eventObj.description || '',
            location: eventObj.location || 'Mundo',
            importance: eventObj.importance || 'normal',
            displayLog: `[${dateStr}] ${eventObj.title}`
        };

        this.events.unshift(formattedEvent);
        if (this.events.length > 200) this.events.pop();

        return formattedEvent;
    }

    getEvents() {
        return this.events;
    }

    getFormattedLogs() {
        return this.events.map(e => e.displayLog);
    }
}

// -----------------------------------------------------------------------------
// SISTEMA DE VALIDAÇÃO DE CONSISTÊNCIA DE JOGO (GameConsistencyValidator)
// -----------------------------------------------------------------------------
class GameConsistencyValidator {
    /**
     * Valida o estado completo do personagem principal em tempo de execução
     */
    static validateCharacter(state) {
        const issues = [];
        if (!state) return { valid: false, issues: ['Estado nulo'] };

        if (typeof state.ageYears !== 'number' || isNaN(state.ageYears) || state.ageYears < 0) {
            issues.push(`Idade inválida (${state.ageYears})`);
        }

        if (typeof state.year !== 'number' || isNaN(state.year)) {
            issues.push(`Ano inválido (${state.year})`);
        }

        if (typeof state.birthYear === 'number' && !isNaN(state.birthYear)) {
            const expectedAge = state.year - state.birthYear;
            if (Math.abs(expectedAge - state.ageYears) > 1) {
                issues.push(`Desincronização de ano de nascimento: birthYear=${state.birthYear}, year=${state.year}, ageYears=${state.ageYears}`);
            }
        }

        if (!state.characterId) {
            issues.push('Personagem sem characterId único');
        }

        return { valid: issues.length === 0, issues };
    }

    /**
     * Valida a integridade da família e datas de nascimento dos antepassados
     */
    static validateFamily(state) {
        const issues = [];
        if (!state || !state.parents) return { valid: true, issues: [] };

        const p = state.parents;
        if (p.father && p.father.birthYear) {
            if (p.father.birthYear >= state.birthYear) {
                issues.push(`Pai nasceu depois ou no mesmo ano que o filho (Pai: ${p.father.birthYear}, Filho: ${state.birthYear})`);
            }
        }

        if (p.mother && p.mother.birthYear) {
            if (p.mother.birthYear >= state.birthYear) {
                issues.push(`Mãe nasceu depois ou no mesmo ano que o filho (Mãe: ${p.mother.birthYear}, Filho: ${state.birthYear})`);
            }
        }

        if (state.grandparents) {
            const gp = state.grandparents;
            if (gp.paternal && gp.paternal.grandfather && gp.paternal.grandfather.birthYear && p.father && p.father.birthYear) {
                if (gp.paternal.grandfather.birthYear >= p.father.birthYear) {
                    issues.push(`Avô paterno nasceu depois do pai`);
                }
            }
        }

        return { valid: issues.length === 0, issues };
    }

    /**
     * Valida a linha do tempo para evitar eventos com data nula ou no futuro
     */
    static validateTimeline(timelineSys, currentYear) {
        const issues = [];
        if (!timelineSys) return { valid: true, issues: [] };

        const events = timelineSys.getEvents();
        events.forEach(evt => {
            if (!evt.dateString && !evt.year) {
                issues.push(`Evento sem data na timeline: ${evt.title}`);
            }
            if (evt.year > currentYear) {
                issues.push(`Evento no futuro na timeline (${evt.year} > ${currentYear}): ${evt.title}`);
            }
        });

        return { valid: issues.length === 0, issues };
    }
}

// Exportações Globais
if (typeof window !== 'undefined') {
    window.GameDate = GameDate;
    window.HistoricalValidator = HistoricalValidator;
    window.TimelineSystem = TimelineSystem;
    window.GameConsistencyValidator = GameConsistencyValidator;
}

if (typeof module !== 'undefined') {
    module.exports = { GameDate, HistoricalValidator, TimelineSystem, GameConsistencyValidator };
}
