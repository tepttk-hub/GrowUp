/**
 * GameModeManager.js
 * Manages game mode filters, configurations, and state rules.
 */

export const GAME_MODES = {
  normal: {
    id: "normal",
    name: "Vida Normal",
    description: "Crie e viva uma vida comum em qualquer era escolhida.",
    allowFamous: false,
    allowRandom: true
  },
  random: {
    id: "random",
    name: "Vida Aleatória",
    description: "Gera personagens e contextos totalmente fictícios.",
    allowFamous: false,
    allowRandom: true
  },
  famous: {
    id: "famous",
    name: "Vida Famosa",
    description: "Encarne apenas figuras históricas e célebres reais.",
    allowFamous: true,
    allowRandom: false
  },
  ww2: {
    id: "ww2",
    name: "Segunda Guerra Mundial",
    description: "Simulação histórica focada no conflito global entre 1939 e 1945.",
    allowFamous: false,
    allowRandom: true,
    fixedStartYear: 1939,
    fixedEndYear: 1945
  }
};

export class GameModeManager {
  static getMode(modeId) {
    return GAME_MODES[modeId] || GAME_MODES.normal;
  }

  static isFamousOnly(modeId) {
    return modeId === "famous";
  }

  static isRandomOnly(modeId) {
    return modeId === "random";
  }

  static isWW2(modeId) {
    return modeId === "ww2";
  }
}
