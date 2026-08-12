/**
 * RuleBasedFamilyEngine.js
 * Offline deterministic rule-based dialogue engine for relatives.
 */

export class RuleBasedFamilyEngine {
  static generateResponse(relative, message, context = {}) {
    const eraId = context.eraId || "contemporary_age";
    const relation = relative.relation || "Parente";
    const name = relative.firstName || "Parente";
    const lower = message.toLowerCase();

    let text = "";
    let affinityChange = 0;

    // Greetings
    if (lower.includes("oi") || lower.includes("olá") || lower.includes("hello") || lower.includes("hola")) {
      if (eraId === "stone_age") {
        text = `${name}: Saudações da caverna! É bom ver você bem na tribo.`;
      } else if (eraId === "middle_ages") {
        text = `${name}: Que a paz do feudo esteja com você, meu ${relation.toLowerCase()}.`;
      } else if (eraId === "exploration_age") {
        text = `${name}: Olá! As notícias das caravelas trazem bons ventos hoje.`;
      } else {
        text = `${name}: Olá! Fico muito feliz em receber sua mensagem!`;
      }
      affinityChange = 3;
    } 
    // Asking for money/help
    else if (lower.includes("dinheiro") || lower.includes("ajuda") || lower.includes("money") || lower.includes("help")) {
      if (relative.affinity > 70) {
        text = `${name}: Sempre estarei aqui para ajudar você. Conte comigo!`;
        affinityChange = 5;
      } else {
        text = `${name}: As coisas estão difíceis para todos nós no momento.`;
        affinityChange = -2;
      }
    } 
    // Advice / Study / Career
    else if (lower.includes("estudo") || lower.includes("trabalho") || lower.includes("conselho") || lower.includes("work")) {
      text = `${name}: Continue se dedicando e buscando conhecimento. O futuro recompensa quem se esforça!`;
      affinityChange = 4;
    } 
    // Default fallback response
    else {
      text = `${name}: Recebi sua mensagem com carinho! É sempre muito bom conversar com você.`;
      affinityChange = 2;
    }

    return { text, affinityChange };
  }
}
