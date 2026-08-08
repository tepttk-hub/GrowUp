// GROWUP - Branched Dialogue Manager (dialogue.js)
// Gerenciador de diálogos ramificados com NPCs (Chefe, Cônjuge, Amigos, Pais, Filhos).

class DialogueManager {
    constructor(modalId, onDialogueEnded) {
        this.modal = document.getElementById(modalId);
        this.onDialogueEnded = onDialogueEnded;
        this.currentTree = null;
        this.currentNode = null;
    }

    startDialogue(dialogueTree) {
        this.currentTree = dialogueTree;
        this.currentNode = dialogueTree.rootNode;
        this.renderCurrentNode();
        if (this.modal) this.modal.classList.add('active');
    }

    renderCurrentNode() {
        if (!this.currentNode) return;

        const npcNameEl = document.getElementById('dialogueNpcName');
        const npcTitleEl = document.getElementById('dialogueNpcTitle');
        const textEl = document.getElementById('dialogueText');
        const choicesContainer = document.getElementById('dialogueChoices');

        if (npcNameEl) npcNameEl.innerText = this.currentTree.npcName || "Interlocutor";
        if (npcTitleEl) npcTitleEl.innerText = this.currentTree.npcRole || "NPC da Era";
        if (textEl) textEl.innerText = this.currentNode.text;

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
        if (choice.effects) {
            if (this.onDialogueEnded) {
                this.onDialogueEnded(choice.effects, choice.log);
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

window.DialogueManager = DialogueManager;
