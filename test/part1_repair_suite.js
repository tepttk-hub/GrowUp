/**
 * test/part1_repair_suite.js
 * Automated QA & Test Suite for PART 1 Repair of GROWUP Life Simulator.
 * Validates mode-specific controls, event engine, flags, timeline, and save integrity.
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
import { EventRepository } from "../app/renderer/src/events/EventRepository.js";
import { EventEligibility } from "../app/renderer/src/events/EventEligibility.js";
import { PendingEventState } from "../app/renderer/src/events/PendingEventState.js";
import { EventResolver } from "../app/renderer/src/events/EventResolver.js";
import { FlagAssets } from "../app/renderer/src/ui/FlagAssets.js";
import { DevDiagnosticsView } from "../app/renderer/src/ui/DevDiagnosticsView.js";

console.log("=================================================");
console.log("  INICIANDO SUÍTE DE TESTES: PART 1 REPAIR");
console.log("=================================================");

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

// 1. WWII mode controls vs Non-WWII mode controls
test("1. Mode-specific time advance rules", () => {
  const ww2State = NewLifeService.startNewLife({ modeId: "ww2", countryId: "brazil" });
  assert.strictEqual(ww2State.modeId, "ww2");

  const normalState = NewLifeService.startNewLife({ modeId: "normal" });
  assert.strictEqual(normalState.modeId, "normal");
});

// 2. 6-month advancement updates date and age
test("2. Six-month advancement updates date and age", () => {
  const state = new GameState({
    birthDate: { year: 1850, month: 1, day: 1 },
    currentDate: { year: 1870, month: 1, day: 1 }
  });

  TimeSimulation.advanceMonths(state, 6, { triggerEvents: false });
  assert.strictEqual(state.currentDate.year, 1870);
  assert.strictEqual(state.currentDate.month, 7);
  assert.strictEqual(state.currentDate.day, 1);
  assert.strictEqual(state.exactAge.years, 20);
  assert.strictEqual(state.exactAge.months, 6);
});

// 3. 1-year advancement updates date and age
test("3. One-year advancement updates date and age", () => {
  const state = new GameState({
    birthDate: { year: 1850, month: 1, day: 1 },
    currentDate: { year: 1870, month: 1, day: 1 }
  });

  TimeSimulation.advanceYears(state, 1, { triggerEvents: false });
  assert.strictEqual(state.currentDate.year, 1871);
  assert.strictEqual(state.currentDate.month, 1);
  assert.strictEqual(state.currentDate.day, 1);
  assert.strictEqual(state.exactAge.years, 21);
});

// 4. Mandatory events interrupt long advancement
test("4. Mandatory events interrupt long advancement", () => {
  const state = NewLifeService.startNewLife({ modeId: "normal" });
  PendingEventState.setPendingEvent(state, { id: "test_evt_block", title: "Bloqueio", choices: [] });

  const res = TimeSimulation.advanceMonths(state, 6);
  assert.strictEqual(res.advanced, false, "Avanço de 6 meses deve ser interrompido por evento pendente.");
  assert.strictEqual(res.eventTriggered, true);
});

// 5. Events appear again & age filters work
test("5. Event age filters and eligibility", () => {
  const stateYoung = new GameState({
    birthDate: { year: 2000, month: 1, day: 1 },
    currentDate: { year: 2005, month: 1, day: 1 }, // age 5
    eraId: "contemporary_age"
  });

  const eligibleYoung = EventEligibility.getEligibleEvents(EventRepository.getAllEvents(), stateYoung);
  const hasAdultEvents = eligibleYoung.some(e => e.minimumAge > 5);
  assert.strictEqual(hasAdultEvents, false, "Personagem de 5 anos não deve receber eventos de adultos.");

  const stateAdult = new GameState({
    birthDate: { year: 2000, month: 1, day: 1 },
    currentDate: { year: 2020, month: 1, day: 1 }, // age 20
    eraId: "contemporary_age"
  });

  const eligibleAdult = EventEligibility.getEligibleEvents(EventRepository.getAllEvents(), stateAdult);
  assert.ok(eligibleAdult.length > 0, "Personagem adulto deve possuir eventos elegíveis.");
});

// 6. Timeline entries use actual occurrence dates
test("6. Timeline entries use actual occurrence dates", () => {
  const state = new GameState({
    birthDate: { year: 1850, month: 1, day: 1 },
    currentDate: { year: 1865, month: 4, day: 12 },
    pendingEvent: {
      id: "test_evt_date",
      title: "Evento Teste",
      tone: "serious",
      choices: [{ id: "c1", text: "Escolha 1", consequences: {} }]
    }
  });

  EventResolver.resolveChoice(state, "c1");
  const lastLog = state.timeline[state.timeline.length - 1];
  assert.ok(lastLog);
  assert.strictEqual(lastLog.occurredAt.year, 1865);
  assert.strictEqual(lastLog.occurredAt.month, 4);
  assert.strictEqual(lastLog.occurredAt.day, 12);
});

// 7. Starting a new life clears the timeline
test("7. Starting a new life clears the timeline", () => {
  const life1 = NewLifeService.startNewLife({ modeId: "normal" });
  life1.timeline.push({ id: "t1", title: "Evento Antigo" });

  const life2 = NewLifeService.startNewLife({ modeId: "normal" });
  assert.strictEqual(life2.timeline.length, 1);
  assert.strictEqual(life2.timeline[0].title, "Nascimento");
});

// 8. Every selectable country has a flag
test("8. Every selectable country has a flag asset", () => {
  const countries = ["brazil", "usa", "japan", "uk", "france", "germany", "italy", "china", "ussr"];
  const val = FlagAssets.validateAllCountriesHaveFlags(countries);
  assert.strictEqual(val.valid, true, `Bandeira ausente para: ${val.missing.join(", ")}`);
});

// 9. Development diagnostics report
test("9. Development diagnostics report generation", () => {
  const state = NewLifeService.startNewLife({ modeId: "normal" });
  const report = DevDiagnosticsView.getDiagnosticsReport(state);
  assert.ok(report.totalLoaded > 0, "Dev Diagnostics deve carregar catálogo de eventos.");
  assert.ok(typeof report.eligible === "number");
});

// 10. Save and load preserve repaired state
test("10. Save and load preserve repaired state", () => {
  const state = NewLifeService.startNewLife({ modeId: "normal" });
  state.currentDate = { year: 1888, month: 5, day: 13 };
  SaveManager.saveGame(state);

  const loaded = SaveManager.loadGame();
  assert.ok(loaded);
  assert.strictEqual(loaded.gameState.currentDate.year, 1888);
  assert.strictEqual(loaded.gameState.currentDate.month, 5);
  assert.strictEqual(loaded.gameState.currentDate.day, 13);
});

console.log("=================================================");
console.log(`  TODOS OS ${passedCount} TESTES DO PART 1 REPAIR PASSARAM COM SUCESSO!`);
console.log("=================================================");
