/**
 * test/full_fix_and_redesign_suite.js
 * Comprehensive QA & Test Suite for the 9-Phase GROWUP Redesign & Clock Fixes.
 */

import assert from "assert";

// Node localStorage polyfill
if (typeof localStorage === "undefined" || localStorage === null) {
  global.localStorage = {
    _data: {},
    getItem(key) { return this._data[key] || null; },
    setItem(key, val) { this._data[key] = String(val); },
    removeItem(key) { delete this._data[key]; },
    clear() { this._data = {}; }
  };
}

// Imports
import { ExactAgeCalculator } from "../app/renderer/src/core/ExactAgeCalculator.js";
import { GameState } from "../app/renderer/src/core/GameState.js";
import { NewLifeService } from "../app/renderer/src/core/NewLifeService.js";
import { TimeSimulation } from "../app/renderer/src/core/TimeSimulation.js";
import { SaveManager } from "../app/renderer/src/persistence/SaveManager.js";
import { ERA_DEFINITIONS, EraManager } from "../app/renderer/src/historical/EraDefinitions.js";
import { LocalizationSystem } from "../app/renderer/src/i18n/LocalizationSystem.js";
import { FamilyResponseProvider } from "../app/renderer/src/messaging/FamilyResponseProvider.js";

console.log("==========================================================");
console.log("  INICIANDO SUÍTE COMPLETA: FIX & REDESIGN (PHASES 1 - 9)");
console.log("==========================================================");

let passedCount = 0;
function test(name, fn) {
  try {
    fn();
    console.log(`  ✓ PASCOU: ${name}`);
    passedCount++;
  } catch (err) {
    console.error(`  ✗ FALHOU: ${name}`);
    console.error(err);
    process.exit(1);
  }
}

// --- PHASE 1 TESTS ---
test("Phase 1.1: Jan 1, 1850 + 1 year = Jan 1, 1851", () => {
  const state = new GameState({
    birthDate: { year: 1830, month: 1, day: 1 },
    currentDate: { year: 1850, month: 1, day: 1 }
  });

  TimeSimulation.advanceYears(state, 1, { triggerEvents: false });
  assert.strictEqual(state.currentDate.year, 1851);
  assert.strictEqual(state.currentDate.month, 1);
  assert.strictEqual(state.currentDate.day, 1);
});

test("Phase 1.2: Character age changes after reaching birthday", () => {
  const state = new GameState({
    birthDate: { year: 1850, month: 6, day: 15 },
    currentDate: { year: 1860, month: 6, day: 14 }
  });

  assert.strictEqual(state.exactAge.years, 9);
  
  TimeSimulation.advanceDays(state, 1); // June 15, 1860 (Birthday)
  assert.strictEqual(state.exactAge.years, 10);
});

test("Phase 1.3: Advancing 1 day changes day and month bounds", () => {
  const state = new GameState({
    birthDate: { year: 1850, month: 1, day: 1 },
    currentDate: { year: 1850, month: 1, day: 31 }
  });

  TimeSimulation.advanceDays(state, 1);
  assert.strictEqual(state.currentDate.month, 2);
  assert.strictEqual(state.currentDate.day, 1);
});

test("Phase 1.4: February 29 in leap year handled correctly", () => {
  const leapState = new GameState({
    birthDate: { year: 1848, month: 1, day: 1 },
    currentDate: { year: 1848, month: 2, day: 28 } // 1848 is leap year
  });

  TimeSimulation.advanceDays(leapState, 1);
  assert.strictEqual(leapState.currentDate.month, 2);
  assert.strictEqual(leapState.currentDate.day, 29);

  TimeSimulation.advanceDays(leapState, 1);
  assert.strictEqual(leapState.currentDate.month, 3);
  assert.strictEqual(leapState.currentDate.day, 1);
});

test("Phase 1.5: Timeline entries preserve immutable occurredAt dates", () => {
  const state = new GameState({
    birthDate: { year: 1850, month: 1, day: 1 },
    currentDate: { year: 1860, month: 1, day: 1 }
  });

  state.timeline.push({
    id: "tl_test",
    lifeId: state.lifeId,
    occurredAt: { year: 1860, month: 1, day: 1 },
    type: "test",
    title: "Teste",
    description: "Desc"
  });

  TimeSimulation.advanceYears(state, 5); // Now in 1865

  assert.strictEqual(state.timeline[0].occurredAt.year, 1860);
  assert.notStrictEqual(state.timeline[0].occurredAt.year, state.currentDate.year);
  assert.notStrictEqual(state.timeline[0].occurredAt.year, 2026, "Nunca deve usar o ano real 2026.");
});

test("Phase 1.6: Save and load preserve exact simulation date", () => {
  const state = new GameState({
    birthDate: { year: 1850, month: 4, day: 10 },
    currentDate: { year: 1877, month: 9, day: 23 }
  });

  SaveManager.saveGame(state);
  const loaded = SaveManager.loadGame();

  assert.ok(loaded);
  assert.strictEqual(loaded.gameState.currentDate.year, 1877);
  assert.strictEqual(loaded.gameState.currentDate.month, 9);
  assert.strictEqual(loaded.gameState.currentDate.day, 23);
});

test("Phase 1.7: Starting a new life clears previous timeline completely", () => {
  const life1 = NewLifeService.startNewLife({ modeId: "normal" });
  life1.timeline.push({ id: "t1", occurredAt: { year: 1900, month: 1, day: 1 }, title: "Antigo" });

  const life2 = NewLifeService.startNewLife({ modeId: "normal" });
  assert.strictEqual(life2.timeline.length, 1);
  assert.strictEqual(life2.timeline[0].title, "Nascimento");
});

// --- PHASE 3 & 4 TESTS ---
test("Phase 3 & 4: Era catalog without WWI, custom life financial ranges hidden", () => {
  const allEras = EraManager.getAllEras();
  const hasWWI = allEras.some(e => e.id === "WorldWar1" || e.id === "ww1");
  assert.strictEqual(hasWWI, false, "WWI não deve ser uma era selecionável.");

  // Starting money ranges (poor, middleClass, wealthy)
  const poorLife = NewLifeService.startNewLife({ startingMoney: 500 });
  assert.ok(poorLife.money >= 0 && poorLife.money <= 9999);
});

// --- PHASE 8 TESTS ---
test("Phase 8: Family messaging prototype rule-based contextual response", async () => {
  const relative = {
    id: "father_1",
    firstName: "Carlos",
    relation: "Pai",
    affinity: 90,
    isAlive: true
  };

  const res = await FamilyResponseProvider.generateResponse(relative, "Oi pai! Como você está?", { eraId: "contemporary_age" });
  assert.ok(res.text.includes("Carlos:"), "Resposta deve incluir o nome do parente.");
  assert.ok(res.affinityChange > 0, "Saudação carinhosa aumenta afinidade.");
});

// --- PHASE 9 TESTS ---
test("Phase 9: Localization system supports pt-BR, en, es", () => {
  LocalizationSystem.setLanguage("pt-BR");
  assert.strictEqual(LocalizationSystem.t("hud.year"), "Ano");

  LocalizationSystem.setLanguage("en");
  assert.strictEqual(LocalizationSystem.t("hud.year"), "Year");

  LocalizationSystem.setLanguage("es");
  assert.strictEqual(LocalizationSystem.t("hud.year"), "Año");

  // Restore pt-BR default
  LocalizationSystem.setLanguage("pt-BR");
});

console.log("==========================================================");
console.log(`  TODOS OS ${passedCount} TESTES DA SUÍTE PASSARAM COM SUCESSO!`);
console.log("==========================================================");
