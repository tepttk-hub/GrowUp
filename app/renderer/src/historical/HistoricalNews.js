/**
 * HistoricalNews.js
 * Era and age-appropriate news content generator.
 * Unlocks at age 6.
 */

export class HistoricalNews {
  static MINIMUM_NEWS_AGE = 6;

  static isNewsUnlocked(gameState) {
    if (!gameState || !gameState.exactAge) return false;
    return gameState.exactAge.years >= this.MINIMUM_NEWS_AGE;
  }

  static getNewsFeed(gameState) {
    if (!this.isNewsUnlocked(gameState)) {
      return {
        unlocked: false,
        message: "Notícias ficam disponíveis aos 6 anos de idade."
      };
    }

    const eraId = gameState.eraId;
    const year = gameState.currentDate.year;

    let headlines = [];

    if (eraId === "stone_age") {
      headlines = [
        `Rumor da Caverna (${year}): Caçadores relatam migração de manadas para o sul.`,
        `Conselho dos Anciãos: Novas ferramentas de pedra foram aprimoradas.`
      ];
    } else if (eraId === "middle_ages") {
      headlines = [
        `Pregador da Vila (${year}): Feira feudal aberta para mercadores locais.`,
        `Decreto Real: Colheitas do outono serão inspecionadas no castelo.`
      ];
    } else if (eraId === "exploration_age") {
      headlines = [
        `Relato do Porto (${year}): Três caravelas atracaram trazidas por ventos favoráveis.`,
        `Aviso Náutico: Novas cartas astronômicas chegaram à guilda.`
      ];
    } else if (eraId === "modern_age") {
      headlines = [
        `Gazeta Impressa (${year}): Expansão das ferrovias conecta novas cidades.`,
        `Noticiário Industrial: Fábricas contratam novos operários para a temporada.`
      ];
    } else {
      headlines = [
        `Feed Digital (${year}): Avanços em inteligência artificial aceleram a automação.`,
        `Mercado Global: Economia internacional registra novos índices de crescimento.`
      ];
    }

    return {
      unlocked: true,
      headlines
    };
  }
}
