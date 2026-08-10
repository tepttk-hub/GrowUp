/**
 * InGameModal.js
 * Universal in-game modal manager replacing native browser alerts/confirm boxes.
 */

export class InGameModal {
  static renderModalContainer() {
    let container = document.getElementById("in-game-modal-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "in-game-modal-container";
      container.style.position = "fixed";
      container.style.top = "0";
      container.style.left = "0";
      container.style.width = "100vw";
      container.style.height = "100vh";
      container.style.backgroundColor = "rgba(0, 0, 0, 0.75)";
      container.style.display = "none";
      container.style.alignItems = "center";
      container.style.justifyContent = "center";
      container.style.zIndex = "99999";
      document.body.appendChild(container);
    }
    return container;
  }

  static show({ title, message, choices = [], onClose = null }) {
    const container = this.renderModalContainer();
    container.innerHTML = `
      <div style="background: #1e293b; border: 2px solid #38b2ac; border-radius: 12px; padding: 24px; max-width: 500px; width: 90%; color: #fff; box-shadow: 0 10px 25px rgba(0,0,0,0.5); text-align: center;">
        <h2 style="margin-top: 0; color: #38b2ac; font-size: 1.5rem;">${title || "Aviso"}</h2>
        <p style="font-size: 1.05rem; line-height: 1.5; color: #cbd5e1; margin: 16px 0 24px 0;">${message || ""}</p>
        <div id="modal-choices-area" style="display: flex; flex-direction: column; gap: 10px;"></div>
      </div>
    `;

    const choicesArea = container.querySelector("#modal-choices-area");

    if (choices.length === 0) {
      choices.push({
        text: "Entendido",
        callback: () => {}
      });
    }

    choices.forEach(choice => {
      const btn = document.createElement("button");
      btn.innerText = choice.text;
      btn.style.padding = "12px 20px";
      btn.style.borderRadius = "6px";
      btn.style.border = "none";
      btn.style.backgroundColor = choice.primary ? "#38b2ac" : "#334155";
      btn.style.color = "#fff";
      btn.style.fontWeight = "bold";
      btn.style.cursor = "pointer";
      btn.style.fontSize = "1rem";
      
      btn.onclick = () => {
        container.style.display = "none";
        if (choice.callback) choice.callback();
        if (onClose) onClose();
      };
      
      choicesArea.appendChild(btn);
    });

    container.style.display = "flex";
  }

  static close() {
    const container = document.getElementById("in-game-modal-container");
    if (container) {
      container.style.display = "none";
    }
  }
}
