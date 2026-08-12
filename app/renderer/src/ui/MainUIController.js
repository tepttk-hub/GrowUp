/**
 * MainUIController.js
 * Controls the modern 3-column game layout matching the reference mock design.
 */

import { FlagAssets } from "./FlagAssets.js";
import { DevDiagnosticsView } from "./DevDiagnosticsView.js";

export class MainUIController {
  static updateHeader(gameState) {
    if (!gameState) return;

    // Logo & Brand
    const headerName = document.getElementById("layoutHeaderName");
    if (headerName) {
      headerName.innerHTML = `<b>${gameState.character?.name || "Alex Morgan"}</b> 📝`;
    }

    const headerDetails = document.getElementById("layoutHeaderDetails");
    if (headerDetails) {
      const ageStr = `Age: ${gameState.exactAge?.years || 0} years`;
      const genderStr = (gameState.character?.gender || "Male") === "masculino" ? "Male" : "Female";
      const relStr = gameState.relationshipStatus || "Single";
      const countryStr = gameState.country || "United States";
      const flagSVG = FlagAssets.getFlagHTML(gameState.countryId || "usa");

      headerDetails.innerHTML = `${ageStr} • ${genderStr} • ${relStr} • ${countryStr} ${flagSVG}`;
    }

    // Money / Bank Balance
    const moneyDisplay = document.getElementById("layoutBankBalance");
    if (moneyDisplay) {
      const formatted = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(gameState.money || 0);
      moneyDisplay.textContent = formatted;
    }
  }

  static renderStatusPanel(gameState) {
    if (!gameState || !gameState.character || !gameState.character.attributes) return;

    const attrs = gameState.character.attributes;

    const setBar = (valId, fillId, val) => {
      const valEl = document.getElementById(valId);
      const fillEl = document.getElementById(fillId);
      const capped = Math.max(0, Math.min(100, Math.round(val)));
      if (valEl) valEl.textContent = `${capped}%`;
      if (fillEl) fillEl.style.width = `${capped}%`;
    };

    setBar("statusValHappiness", "statusFillHappiness", attrs.happiness ?? 92);
    setBar("statusValHealth", "statusFillHealth", attrs.health ?? 88);
    setBar("statusValSmarts", "statusFillSmarts", attrs.intelligence ?? 84);
    setBar("statusValLooks", "statusFillLooks", attrs.appearance ?? 91);
    setBar("statusValFame", "statusFillFame", attrs.reputation ?? 48);
  }

  static renderFinancesPanel(gameState) {
    if (!gameState) return;

    const formattedMoney = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(gameState.money || 0);
    const formattedIncome = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(gameState.annualIncome || 96000);
    const formattedExpenses = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(gameState.annualExpenses || 42500);
    const netWorth = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format((gameState.money || 0) + 437000);

    const balEl = document.getElementById("finValBalance");
    const incEl = document.getElementById("finValIncome");
    const expEl = document.getElementById("finValExpenses");
    const netEl = document.getElementById("finValNetWorth");

    if (balEl) balEl.textContent = formattedMoney;
    if (incEl) incEl.textContent = `${formattedIncome} / year`;
    if (expEl) expEl.textContent = `${formattedExpenses} / year`;
    if (netEl) netEl.textContent = netWorth;
  }

  static renderRelationshipsPanel(gameState) {
    const container = document.getElementById("layoutRelationshipsList");
    if (!container) return;

    container.innerHTML = "";

    const relatives = gameState?.relatives || [
      { name: "Emma Morgan", relation: "Mother", affinity: 82 },
      { name: "Daniel Morgan", relation: "Father", affinity: 71 },
      { name: "Sophie Carter", relation: "Girlfriend", affinity: 94 },
      { name: "James Wilson", relation: "Friend", affinity: 63 }
    ];

    relatives.forEach(rel => {
      const row = document.createElement("div");
      row.style.marginBottom = "10px";
      row.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.85rem; margin-bottom:4px;">
          <div>
            <b>${rel.name}</b> <span style="font-size:0.75rem; color:#64748b;">${rel.relation}</span>
          </div>
          <span style="font-weight:700; font-size:0.8rem; color:#334155;">${rel.affinity}</span>
        </div>
        <div class="status-bar-track">
          <div class="status-bar-fill" style="width:${rel.affinity}%; background:${rel.affinity > 70 ? '#22c55e' : '#f59e0b'};"></div>
        </div>
      `;
      container.appendChild(row);
    });
  }

  static renderTimelineStream(gameState, onChoiceSelected) {
    const container = document.getElementById("layoutTimelineStream");
    if (!container) return;

    container.innerHTML = "";

    // Stream Character Card Header
    const charHeader = document.createElement("div");
    charHeader.className = "stream-character-header";
    charHeader.innerHTML = `
      <div class="stream-avatar-circle">
        <img src="assets/avatar_default.png" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' viewBox=\\'0 0 100 100\\'><circle cx=\\'50\\' cy=\\'35\\' r=\\'25\\' fill=\\'%23005bb5\\'/><circle cx=\\'50\\' cy=\\'100\\' r=\\'45\\' fill=\\'%23005bb5\\'/></svg>'" style="width:100%; height:100%; object-fit:cover;">
      </div>
      <div>
        <div class="stream-char-name">${gameState.character?.name || "Alex Morgan"}</div>
        <div class="stream-char-sub">Age: ${gameState.exactAge?.years || 0} years</div>
        <div class="stream-char-sub" style="font-weight:600; color:#005bb5;">🏢 ${gameState.job?.title || gameState.job || "Software Developer at ByteCore Solutions"}</div>
      </div>
    `;
    container.appendChild(charHeader);

    // Active Pending Event Card (if any)
    if (gameState.pendingEvent) {
      const evt = gameState.pendingEvent;
      const card = document.createElement("div");
      card.className = "timeline-event-card";
      card.style.borderLeft = "4px solid #005bb5";
      card.style.background = "#f8fafc";

      let choicesHTML = "";
      (evt.choices || []).forEach((c, idx) => {
        const isAccept = idx === 0;
        const btnClass = isAccept ? "btn-card-accept" : "btn-card-decline";
        const icon = isAccept ? "✔" : "✕";
        choicesHTML += `<button class="${btnClass}" data-choice-id="${c.id}">${icon} ${c.text}</button>`;
      });

      card.innerHTML = `
        <div class="timeline-event-header">
          <span class="timeline-event-age">Age: ${gameState.exactAge?.years || 0} years</span>
          <span class="timeline-event-time">Today</span>
        </div>
        <h4 style="margin-bottom:6px; color:#0f172a;">⭐ ${evt.title}</h4>
        <div class="timeline-event-desc">${evt.description || ""}</div>
        <div class="timeline-event-actions">${choicesHTML}</div>
      `;

      card.querySelectorAll("button").forEach(btn => {
        btn.addEventListener("click", () => {
          const choiceId = btn.getAttribute("data-choice-id");
          if (onChoiceSelected) onChoiceSelected(choiceId);
        });
      });

      container.appendChild(card);
    }

    // Historical Timeline Logs
    const timelineLogs = gameState.timeline || [];
    [...timelineLogs].reverse().forEach(log => {
      const card = document.createElement("div");
      card.className = "timeline-event-card";
      const yearStr = log.occurredAt ? `${log.occurredAt.year}` : (log.year ? `${log.year}` : "");

      card.innerHTML = `
        <div class="timeline-event-header">
          <span class="timeline-event-age">${log.ageAtOccurrence ? `Age: ${log.ageAtOccurrence} years` : `Year ${yearStr}`}</span>
          <span class="timeline-event-time">${log.occurredAt ? `${log.occurredAt.day}/${log.occurredAt.month}/${log.occurredAt.year}` : 'Recorded'}</span>
        </div>
        <div class="timeline-event-desc"><b>${log.title || 'Acontecimento'}</b>: ${log.description || log.result || ''}</div>
      `;
      container.appendChild(card);
    });
  }

  static renderAll(gameState, onChoiceSelected) {
    this.updateHeader(gameState);
    this.renderStatusPanel(gameState);
    this.renderFinancesPanel(gameState);
    this.renderRelationshipsPanel(gameState);
    this.renderTimelineStream(gameState, onChoiceSelected);
  }
}

if (typeof window !== 'undefined') {
  window.MainUIController = MainUIController;
}
