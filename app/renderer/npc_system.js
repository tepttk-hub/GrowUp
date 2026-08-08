// GROWUP - Procedural NPC & Deep Relationship System (npc_system.js)
// Gerenciador avançado de NPCs, personalidades, relacionamentos profundos e objetivos autônomos.

class NPC {
    constructor(data = {}) {
        this.id = data.id || `npc_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
        this.name = data.name || "Pessoa";
        this.surname = data.surname || "";
        this.role = data.role || "Amigo"; // Father, Mother, Sibling, Friend, Rival, Colleague, Spouse, Child, Boss
        this.gender = data.gender || (Math.random() > 0.5 ? 'masculino' : 'feminino');
        this.age = data.age || 20;
        this.origin = data.origin || "Local";
        this.profession = data.profession || "Estudante";

        // 8 dimensões de relacionamento (0 a 100)
        this.relationship = {
            amizade: data.amizade !== undefined ? data.amizade : 50,
            confianca: data.confianca !== undefined ? data.confianca : 50,
            respeito: data.respeito !== undefined ? data.respeito : 50,
            atracao: data.atracao !== undefined ? data.atracao : (this.role === 'Spouse' ? 80 : 0),
            ressentimento: data.ressentimento !== undefined ? data.ressentimento : 0,
            lealdade: data.lealdade !== undefined ? data.lealdade : 50,
            proximidade: data.proximidade !== undefined ? data.proximidade : 60,
            rivalidade: data.rivalidade !== undefined ? data.rivalidade : 0
        };

        // Personalidade do NPC
        const personalities = ["Confiante", "Competitivo", "Tímido", "Agressivo", "Temperamental", "Leal", "Empático", "Ambicioso", "Cauteloso"];
        this.personality = data.personality || personalities[Math.floor(Math.random() * personalities.length)];

        // Objetivos autônomos do NPC
        const goals = ["Passar nos estudos", "Enriquecer", "Subir na carreira", "Ser popular", "Formar família", "Viajar o mundo"];
        this.goal = data.goal || goals[Math.floor(Math.random() * goals.length)];
        this.goalProgress = data.goalProgress || Math.floor(Math.random() * 40);

        // Memória de interações marcantes
        this.memories = data.memories || [];
    }

    get fullName() {
        return this.surname ? `${this.name} ${this.surname}` : this.name;
    }

    modifyRelationship(deltas = {}) {
        for (const [key, val] of Object.entries(deltas)) {
            if (this.relationship[key] !== undefined && typeof val === 'number') {
                this.relationship[key] = Math.min(100, Math.max(0, Math.round(this.relationship[key] + val)));
            }
        }
    }

    addMemory(description, age, era) {
        this.memories.unshift({
            text: description,
            age: age,
            era: era,
            timestamp: Date.now()
        });
        if (this.memories.length > 10) this.memories.pop();
    }

    // Calcula a postura dominante do NPC em relação ao jogador
    getAttitude() {
        const r = this.relationship;
        if (r.ressentimento >= 70 || r.rivalidade >= 70) return "Inimigo Declaração";
        if (r.ressentimento >= 40) return "Rancoroso";
        if (r.amizade >= 75 && r.confianca >= 70) return "Melhor Amigo / Leal";
        if (r.amizade >= 60) return "Amistoso";
        if (r.respeito >= 70) return "Respeitoso";
        if (r.rivalidade >= 40) return "Rival Competitivo";
        return "Neutro";
    }

    // Atualização de vida autônoma do NPC no avanço de tempo
    stepAutonomousLife(currentYear) {
        this.age++;
        this.goalProgress += Math.floor(Math.random() * 15);
        if (this.goalProgress >= 100) {
            this.goalProgress = 0;
            return `${this.fullName} alcançou seu objetivo de '${this.goal}'!`;
        }
        return null;
    }
}

class NPCManager {
    constructor() {
        this.npcs = new Map();
    }

    addNPC(npcData) {
        const npc = new NPC(npcData);
        this.npcs.set(npc.id, npc);
        return npc;
    }

    getNPC(id) {
        return this.npcs.get(id);
    }

    getNPCsByRole(role) {
        return Array.from(this.npcs.values()).filter(n => n.role === role);
    }

    getAllNPCs() {
        return Array.from(this.npcs.values());
    }

    findRandomNPC(filterFn = null) {
        const list = Array.from(this.npcs.values()).filter(n => filterFn ? filterFn(n) : true);
        if (list.length === 0) return null;
        return list[Math.floor(Math.random() * list.length)];
    }

    // Atualiza a vida de todos os NPCs conhecidos
    stepAll(currentYear) {
        const events = [];
        this.npcs.forEach(npc => {
            const result = npc.stepAutonomousLife(currentYear);
            if (result && Math.random() < 0.20) {
                events.push(result);
            }
        });
        return events;
    }

    exportState() {
        return Array.from(this.npcs.values()).map(n => ({
            id: n.id,
            name: n.name,
            surname: n.surname,
            role: n.role,
            gender: n.gender,
            age: n.age,
            origin: n.origin,
            profession: n.profession,
            relationship: { ...n.relationship },
            personality: n.personality,
            goal: n.goal,
            goalProgress: n.goalProgress,
            memories: [...n.memories]
        }));
    }

    importState(stateArray) {
        this.npcs.clear();
        if (Array.isArray(stateArray)) {
            stateArray.forEach(data => this.addNPC(data));
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { NPC, NPCManager };
} else {
    window.NPC = NPC;
    window.NPCManager = NPCManager;
}
