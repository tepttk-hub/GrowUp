/**
 * GROWUP — In-Game Reusable Modal System (v4.5)
 * Completely eliminates browser alert() and native OS notifications.
 */
class GameModalSystem {
    constructor() {
        this.overlay = null;
        this.modalBox = null;
        this.titleEl = null;
        this.iconEl = null;
        this.descEl = null;
        this.detailsEl = null;
        this.optionsContainer = null;
        this.confirmBtn = null;
        this.activeCallback = null;
        this.isOpen = false;

        this.initUI();
    }

    initUI() {
        // Create modal overlay dynamically if not present in DOM
        let overlay = document.getElementById('customGameModalOverlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'customGameModalOverlay';
            overlay.className = 'modal-overlay custom-game-modal';
            overlay.style.display = 'none';
            overlay.innerHTML = `
                <div class="modal-box custom-modal-card" tabindex="0" role="dialog" aria-modal="true">
                    <div class="custom-modal-header">
                        <span id="customModalIcon" class="custom-modal-icon">🔔</span>
                        <h3 id="customModalTitle" class="modal-title">Notificação de Jogo</h3>
                    </div>
                    <div id="customModalDesc" class="custom-modal-desc"></div>
                    <div id="customModalDetails" class="custom-modal-details" style="display:none;"></div>
                    <div id="customModalOptions" class="custom-modal-options" style="display:flex; flex-direction:column; gap:8px; margin-top:16px;"></div>
                    <div class="custom-modal-footer" style="margin-top:16px; text-align:right;">
                        <button id="customModalConfirmBtn" class="btn-menu-primary" style="width:100%;">Entendido</button>
                    </div>
                </div>
            `;
            document.body.appendChild(overlay);
        }

        this.overlay = overlay;
        this.modalBox = overlay.querySelector('.modal-box');
        this.titleEl = overlay.querySelector('#customModalTitle');
        this.iconEl = overlay.querySelector('#customModalIcon');
        this.descEl = overlay.querySelector('#customModalDesc');
        this.detailsEl = overlay.querySelector('#customModalDetails');
        this.optionsContainer = overlay.querySelector('#customModalOptions');
        this.confirmBtn = overlay.querySelector('#customModalConfirmBtn');

        this.confirmBtn.addEventListener('click', () => this.close());

        // Keyboard navigation (Enter / Escape / Space)
        window.addEventListener('keydown', (e) => {
            if (!this.isOpen) return;
            if (e.key === 'Escape' || e.key === 'Enter') {
                e.preventDefault();
                this.close();
            }
        });
    }

    /**
     * Display a custom in-game modal dialog
     * @param {Object} config - { title, description, icon, details, options, confirmText, callback }
     */
    show(config = {}) {
        const {
            title = 'Notificação de Jogo',
            description = '',
            icon = '🔔',
            details = null,
            options = null,
            confirmText = 'Entendido',
            callback = null
        } = config;

        this.titleEl.innerText = title;
        this.iconEl.innerText = icon;
        this.descEl.innerText = description;
        this.activeCallback = callback;

        if (details) {
            this.detailsEl.innerText = details;
            this.detailsEl.style.display = 'block';
        } else {
            this.detailsEl.style.display = 'none';
        }

        this.optionsContainer.innerHTML = '';
        if (options && Array.isArray(options) && options.length > 0) {
            this.confirmBtn.style.display = 'none';
            options.forEach(opt => {
                const btn = document.createElement('button');
                btn.className = opt.className || 'btn-menu-secondary';
                btn.innerText = opt.text;
                btn.addEventListener('click', () => {
                    this.close();
                    if (opt.action) opt.action();
                });
                this.optionsContainer.appendChild(btn);
            });
        } else {
            this.confirmBtn.style.display = 'block';
            this.confirmBtn.innerText = confirmText;
        }

        this.overlay.style.display = 'flex';
        this.isOpen = true;
        this.modalBox.focus();
    }

    close() {
        if (!this.isOpen) return;
        this.overlay.style.display = 'none';
        this.isOpen = false;
        if (this.activeCallback) {
            const cb = this.activeCallback;
            this.activeCallback = null;
            cb();
        }
    }
}

// Instantiate global singleton
window.gameModal = new GameModalSystem();
