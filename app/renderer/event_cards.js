// GROWUP - Event Cards System (event_cards.js)
// Renderizador definitivo de eventos em formato de Cards Narrativos Visuais.

class EventCardSystem {
    constructor(containerId, onChoiceSelected) {
        this.container = document.getElementById(containerId);
        this.onChoiceSelected = onChoiceSelected;
    }

    renderCard(eventData) {
        if (!this.container || !eventData) return;

        this.container.innerHTML = `
            <div class="event-card-container">
                <div class="card-header-badge">
                    <div class="card-icon">${eventData.icon || '📜'}</div>
                    <div>
                        <div class="card-category">${eventData.category || 'Acontecimento Histórico'}</div>
                        <h2 class="card-title">${eventData.title}</h2>
                    </div>
                </div>

                <p class="card-description">${eventData.description}</p>

                <div class="card-options-list">
                    ${(eventData.options || []).map((opt, idx) => `
                        <button class="card-option-btn" data-opt-idx="${idx}">
                            <span>${opt.text}</span>
                            <span style="font-size: 0.8rem; color: var(--accent-gold); font-weight:700;">Tomar Decisão ➔</span>
                        </button>
                    `).join('')}
                </div>
            </div>
        `;

        let isHandled = false;

        // Atribuir handlers de clique únicos com trava de segurança
        this.container.querySelectorAll('.card-option-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (isHandled) return;
                isHandled = true;

                // Desabilitar todos os botões no card para impedir cliques em cascata
                this.container.querySelectorAll('.card-option-btn').forEach(b => {
                    b.disabled = true;
                    b.style.opacity = '0.5';
                    b.style.pointerEvents = 'none';
                });

                const optIndex = parseInt(e.currentTarget.dataset.optIdx, 10);
                const selectedOption = eventData.options[optIndex];

                if (this.onChoiceSelected) {
                    this.onChoiceSelected(selectedOption, eventData);
                }

                // Renderizar imediatamente o estado neutro
                this.renderBlankCard();
            });
        });
    }

    renderBlankCard(msg = "Avance o tempo para continuar sua vida...") {
        if (!this.container) return;
        this.container.innerHTML = `
            <div class="event-card-container" style="text-align: center; padding: 36px 20px;">
                <div class="card-icon" style="margin: 0 auto 12px; width: 60px;">⏳</div>
                <h3 style="color: var(--text-title); font-size: 1.05rem; font-family:'Cinzel', serif;">${msg}</h3>
                <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 6px;">
                    Clique em +1 Dia, +1 Semana, +1 Mês ou Auto-Avançar para vivenciar novos acontecimentos.
                </p>
            </div>
        `;
    }
}

window.EventCardSystem = EventCardSystem;
