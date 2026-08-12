/**
 * DevDiagnosticsView.js
 * Development diagnostics modal for inspecting event repository and engine statistics.
 */

import { EventRepository } from "../events/EventRepository.js";
import { EventEligibility } from "../events/EventEligibility.js";
import { InGameModal } from "./InGameModal.js";

export class DevDiagnosticsView {
  static getDiagnosticsReport(gameState) {
    const allEvents = EventRepository.getAllEvents();
    const age = gameState ? (gameState.exactAge ? gameState.exactAge.years : 0) : 0;
    const eraId = gameState ? gameState.eraId : "none";
    const modeId = gameState ? gameState.modeId : "none";

    let eligible = 0;
    let rejectedAge = 0;
    let rejectedEra = 0;
    let rejectedMode = 0;
    let rejectedReqs = 0;

    allEvents.forEach(evt => {
      if (age < evt.minimumAge || age > evt.maximumAge) {
        rejectedAge++;
      } else if (evt.eraIds && evt.eraIds.length > 0 && !evt.eraIds.includes(eraId)) {
        rejectedEra++;
      } else if (evt.modeIds && evt.modeIds.length > 0 && !evt.modeIds.includes(modeId)) {
        rejectedMode++;
      } else if (evt.requirements && evt.requirements.jobs && evt.requirements.jobs.length > 0 && (!gameState.job || !evt.requirements.jobs.includes(gameState.job.jobId))) {
        rejectedReqs++;
      } else {
        eligible++;
      }
    });

    return {
      totalLoaded: allEvents.length,
      eligible,
      rejectedAge,
      rejectedEra,
      rejectedMode,
      rejectedReqs,
      pendingEvent: gameState ? (gameState.pendingEvent ? gameState.pendingEvent.title : "Nenhum") : "Nenhum",
      nextEventRoll: "5% de chance por dia de simulação"
    };
  }

  static showModal(gameState) {
    const report = this.getDiagnosticsReport(gameState);

    const message = `
      <div style="text-align: left; font-size: 0.88rem; line-height: 1.6;">
        <div>📊 <b>Total de Eventos Carregados:</b> ${report.totalLoaded}</div>
        <div>✅ <b>Elegíveis para o Personagem Atual:</b> ${report.eligible}</div>
        <div>⏳ <b>Rejeitados por Idade (${gameState?.exactAge?.years || 0} anos):</b> ${report.rejectedAge}</div>
        <div>🏛️ <b>Rejeitados por Era (${gameState?.eraId || 'N/A'}):</b> ${report.rejectedEra}</div>
        <div>🎮 <b>Rejeitados por Modo (${gameState?.modeId || 'N/A'}):</b> ${report.rejectedMode}</div>
        <div>🔒 <b>Rejeitados por Requisitos:</b> ${report.rejectedReqs}</div>
        <div>📌 <b>Evento Pendente Atual:</b> ${report.pendingEvent}</div>
        <div>🎲 <b>Probabilidade de Sorteio:</b> ${report.nextEventRoll}</div>
      </div>
    `;

    InGameModal.show({
      title: "🛠️ Diagnóstico do Motor de Eventos",
      message,
      choices: [
        { text: "Fechar", primary: true, callback: () => {} }
      ]
    });
  }
}
