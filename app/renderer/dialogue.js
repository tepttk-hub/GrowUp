// GROWUP - Dynamic Branched Dialogue Manager (dialogue.js)
// Gerenciador de diálogos ramificados dinâmicos e contextuais com NPCs.

class DialogueManager {
    constructor(modalId, onDialogueEnded) {
        this.modal = document.getElementById(modalId);
        this.onDialogueEnded = onDialogueEnded;
        this.currentTree = null;
        this.currentNode = null;
        this.targetNPC = null;
    }

    startDialogue(dialogueTree, targetNPC = null, gameState = null) {
        this.currentTree = dialogueTree;
        this.targetNPC = targetNPC;
        this.currentNode = dialogueTree.rootNode;
        this.gameState = gameState;
        this.renderCurrentNode();
        if (this.modal) this.modal.classList.add('active');
    }

    renderCurrentNode() {
        if (!this.currentNode) return;

        const npcNameEl = document.getElementById('dialogueNpcName');
        const npcTitleEl = document.getElementById('dialogueNpcTitle');
        const textEl = document.getElementById('dialogueText');
        const choicesContainer = document.getElementById('dialogueChoices');

        const npcName = this.targetNPC ? this.targetNPC.fullName : (this.currentTree.npcName || "Interlocutor");
        const npcRole = this.targetNPC ? `${this.targetNPC.role} (${this.targetNPC.getAttitude()})` : (this.currentTree.npcRole || "NPC da Era");

        if (npcNameEl) npcNameEl.innerText = npcName;
        if (npcTitleEl) npcTitleEl.innerText = npcRole;
        
        let nodeText = this.currentNode.text || "";
        if (this.targetNPC) {
            nodeText = nodeText.replace(/{NPC}/g, this.targetNPC.name);
        }
        if (this.gameState) {
            nodeText = nodeText.replace(/{PLAYER}/g, this.gameState.playerName || "Você");
        }
        if (textEl) textEl.innerText = nodeText;

        if (choicesContainer) {
            choicesContainer.innerHTML = '';
            (this.currentNode.choices || []).forEach(choice => {
                const btn = document.createElement('button');
                btn.className = 'card-option-btn';
                btn.style.marginBottom = '8px';
                btn.innerHTML = `<span>${choice.text}</span> <span style="color:var(--accent-gold);">Responder ➔</span>`;
                
                btn.addEventListener('click', () => {
                    this.onChoicePicked(choice);
                });
                choicesContainer.appendChild(btn);
            });
        }
    }

    onChoicePicked(choice) {
        // Atualizar relacionamento do NPC se a escolha definir deltas
        if (this.targetNPC && choice.relationship_delta) {
            this.targetNPC.modifyRelationship(choice.relationship_delta);
        }

        if (choice.effects) {
            if (this.onDialogueEnded) {
                this.onDialogueEnded(choice.effects, choice.log, choice.behavioral_delta, choice.relationship_delta);
            }
        }

        if (choice.nextNode) {
            this.currentNode = choice.nextNode;
            this.renderCurrentNode();
        } else {
            this.closeDialogue();
        }
    }

    closeDialogue() {
        if (this.modal) this.modal.classList.remove('active');
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DialogueManager };
} else {
    window.DialogueManager = DialogueManager;
}
