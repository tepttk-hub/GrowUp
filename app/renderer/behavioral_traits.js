// GROWUP - Behavioral Traits System (behavioral_traits.js)
// Gerenciador de traços comportamentais internos do personagem.

class BehavioralTraitManager {
    constructor(initialTraits = {}) {
        // 19 Atributos comportamentais internos (escala 0 a 100, inicial padrão 50)
        this.traits = {
            coragem: 50,
            agressividade: 50,
            empatia: 50,
            honestidade: 50,
            inteligenciaSocial: 50,
            impulsividade: 50,
            disciplina: 50,
            ambicao: 50,
            egoismo: 50,
            generosidade: 50,
            lealdade: 50,
            sociabilidade: 50,
            cautela: 50,
            curiosidade: 50,
            competitividade: 50,
            paciencia: 50,
            responsabilidade: 50,
            confianca: 50,
            risco: 50,
            ...initialTraits
        };
    }

    get(traitName) {
        return this.traits[traitName] !== undefined ? this.traits[traitName] : 50;
    }

    set(traitName, value) {
        this.traits[traitName] = Math.min(100, Math.max(0, Math.round(value)));
    }

    applyDeltas(deltas = {}) {
        if (!deltas) return;
        for (const [trait, delta] of Object.entries(deltas)) {
            if (this.traits[trait] !== undefined && typeof delta === 'number') {
                this.set(trait, this.traits[trait] + delta);
            }
        }
    }

    // Retorna o perfil arquetípico do personagem
    getArchetype() {
        const t = this.traits;
        if (t.empatia >= 70 && t.coragem >= 65) return "Protetor Empático";
        if (t.ambicao >= 70 && t.competitividade >= 65) return "Estrategista Ambicioso";
        if (t.agressividade >= 65 && t.impulsividade >= 65) return "Impulsivo Conflituoso";
        if (t.empatia >= 70 && t.generosidade >= 65) return "Filantropo Altruísta";
        if (t.cautela >= 70 && t.paciencia >= 65) return "Observador Prudente";
        if (t.sociabilidade >= 70 && t.inteligenciaSocial >= 65) return "Líder Carismático";
        if (t.honestidade >= 70 && t.lealdade >= 70) return "Guardião Honrado";
        if (t.curiosidade >= 70 && t.disciplina >= 65) return "Inquisidor Erudito";
        return "Equilibrado Versátil";
    }

    // Avalia se o personagem atende a pré-requisitos de personalidade para escolhas especiais
    evaluateRequirements(requirements = {}) {
        for (const [trait, minVal] of Object.entries(requirements)) {
            if (this.get(trait) < minVal) {
                return false;
            }
        }
        return true;
    }

    exportState() {
        return { ...this.traits };
    }

    importState(state) {
        if (state) {
            this.traits = { ...this.traits, ...state };
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { BehavioralTraitManager };
} else {
    window.BehavioralTraitManager = BehavioralTraitManager;
}
