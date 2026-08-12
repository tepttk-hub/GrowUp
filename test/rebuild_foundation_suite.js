/**
 * test/rebuild_foundation_suite.js
 * Automated QA & Test Suite for the rebuilt GROWUP game foundation v2.
 * Covers all 20 required automated tests.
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
import { GameModeManager } from "../app/renderer/src/core/GameModeManager.js";
import { WorldWarTwoMode } from "../app/renderer/src/historical/WorldWarTwoMode.js";
import { CountryDefinitions } from "../app/renderer/src/historical/CountryDefinitions.js";
import { EventDefinition } from "../app/renderer/src/events/EventDefinition.js";
import { EventEligibility } from "../app/renderer/src/events/EventEligibility.js";
import { PendingEventState } from "../app/renderer/src/events/PendingEventState.js";
import { EventResolver } from "../app/renderer/src/events/EventResolver.js";
import { TimeSimulation } from "../app/renderer/src/core/TimeSimulation.js";
import { JobEligibility } from "../app/renderer/src/careers/JobEligibility.js";
import { InterviewSystem } from "../app/renderer/src/careers/InterviewSystem.js";
import { SalaryProcessor } from "../app/renderer/src/careers/SalaryProcessor.js";
import { ActivitySystem } from "../app/renderer/src/education/ActivitySystem.js";
import { NameGenerator } from "../app/renderer/src/characters/NameGenerator.js";
import { SaveManager } from "../app/renderer/src/persistence/SaveManager.js";

console.log("=================================================");
console.log("  INICIANDO SUÍTE DE TESTES: REBUILD FOUNDATION v2");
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

// 1. Starting and resetting lives
test("1. Starting and resetting lives", () => {
  const life1 = NewLifeService.startNewLife({ modeId: "normal" });
  assert.ok(life1.lifeId, "lifeId deve ser definido.");
  
  const life2 = NewLifeService.startNewLife({ modeId: "normal" });
  assert.notStrictEqual(life1.lifeId, life2.lifeId, "Novas vidas devem gerar lifeId único.");
});

// 2. Random Life never selecting famous people
test("2. Random Life never selecting famous people", () => {
  for (let i = 0; i < 10; i++) {
    const life = NewLifeService.startNewLife({ modeId: "random" });
    assert.strictEqual(life.character.isFamous, false, "Random Life não deve selecionar famosos.");
  }
});

// 3. Famous Life using only famous people
test("3. Famous Life using only famous people", () => {
  for (let i = 0; i < 5; i++) {
    const life = NewLifeService.startNewLife({ modeId: "famous" });
    assert.strictEqual(life.character.isFamous, true, "Famous Life deve usar apenas famosos.");
  }
});

// 4. Exact-age calculation
test("4. Exact-age calculation", () => {
  const birth = { year: 2000, month: 1, day: 15 };
  const current = { year: 2017, month: 5, day: 27 };
  const res = ExactAgeCalculator.calculate(birth, current);
  assert.strictEqual(res.years, 17);
  assert.strictEqual(res.months, 4);
  assert.strictEqual(res.days, 12);
  assert.strictEqual(res.formattedString, "17 anos, 4 meses e 12 dias");
});

// 5. Leap years
test("5. Leap years calculation", () => {
  assert.strictEqual(ExactAgeCalculator.isLeapYear(2024), true);
  assert.strictEqual(ExactAgeCalculator.isLeapYear(2023), false);
  assert.strictEqual(ExactAgeCalculator.getDaysInMonth(2024, 2), 29);
  assert.strictEqual(ExactAgeCalculator.getDaysInMonth(2023, 2), 28);
});

// 6 & 7. Event age and era filtering
test("6 & 7. Event age and era filtering", () => {
  const event = new EventDefinition({
    id: "test_event",
    minimumAge: 18,
    maximumAge: 50,
    eraIds: ["modern_age"],
    modeIds: []
  });

  const state1 = new GameState({
    birthDate: { year: 2000, month: 1, day: 1 },
    currentDate: { year: 2010, month: 1, day: 1 }, // age 10
    eraId: "modern_age"
  });

  const state2 = new GameState({
    birthDate: { year: 2000, month: 1, day: 1 },
    currentDate: { year: 2025, month: 1, day: 1 }, // age 25
    eraId: "modern_age"
  });

  const state3 = new GameState({
    birthDate: { year: 2000, month: 1, day: 1 },
    currentDate: { year: 2025, month: 1, day: 1 }, // age 25
    eraId: "stone_age"
  });

  assert.strictEqual(EventEligibility.isEligible(event, state1), false, "Idade 10 fora do intervalo [18,50].");
  assert.strictEqual(EventEligibility.isEligible(event, state2), true, "Elegível.");
  assert.strictEqual(EventEligibility.isEligible(event, state3), false, "Era incorreta.");
});

// 8. Pending events blocking time
test("8. Pending events blocking time advancement", () => {
  const state = NewLifeService.startNewLife({ modeId: "normal" });
  PendingEventState.setPendingEvent(state, { id: "test_evt", title: "Bloqueio", choices: [] });

  const res = TimeSimulation.advanceDay(state);
  assert.strictEqual(res.advanced, false, "TimeSimulation não deve avançar quando há evento pendente.");
  assert.strictEqual(res.eventTriggered, true);
});

// 9. Event consequences executing only once
test("9. Event consequences executing only once", () => {
  const state = NewLifeService.startNewLife({ modeId: "normal" });
  const initialMoney = state.money;
  
  PendingEventState.setPendingEvent(state, {
    id: "test_evt_money",
    title: "Prêmio",
    choices: [
      { id: "c1", text: "Ganhar 100", consequences: { money: 100 } }
    ]
  });

  EventResolver.resolveChoice(state, "c1");
  assert.strictEqual(state.money, initialMoney + 100, "Money deve ter aumentado em 100.");
  assert.strictEqual(state.pendingEvent, null, "Pending event deve ter sido limpo.");

  // Resolving again should fail
  const res2 = EventResolver.resolveChoice(state, "c1");
  assert.strictEqual(res2.success, false, "Resolução duplicada deve falhar.");
  assert.strictEqual(state.money, initialMoney + 100, "Money não deve sofrer alteração dupla.");
});

// 10. Death ending the life
test("10. Death ending the life", () => {
  const state = NewLifeService.startNewLife({ modeId: "normal" });
  state.character.attributes.health = 0;
  
  const res = TimeSimulation.advanceDay(state);
  assert.strictEqual(res.died, true);
  assert.strictEqual(state.isAlive, false);
});

// 11, 12, 13. World War II rules & 9 countries selector
test("11, 12, 13. World War II rules & 9 countries selector", () => {
  const ww2Countries = CountryDefinitions.getWW2Countries();
  assert.strictEqual(ww2Countries.length, 9, "Deve oferecer exatamente 9 países na WWII.");

  const state = NewLifeService.startNewLife({ modeId: "ww2", countryId: "brazil" });
  assert.strictEqual(state.currentDate.year, 1939, "WWII deve iniciar em 1939.");
  assert.strictEqual(WorldWarTwoMode.checkCompletion(state.currentDate), false, "Não deve mostrar conclusão em 1939.");

  state.currentDate.year = 1945;
  assert.strictEqual(WorldWarTwoMode.checkCompletion(state.currentDate), true, "Deve desbloquear conclusão em 1945.");
});

// 14. Employment locked before age 16
test("14. Employment locked before age 16", () => {
  const youngState = new GameState({
    birthDate: { year: 2000, month: 1, day: 1 },
    currentDate: { year: 2010, month: 1, day: 1 } // age 10
  });

  const check = JobEligibility.canApplyForJob({ id: "clerk", minAge: 16 }, youngState);
  assert.strictEqual(check.eligible, false);
  assert.ok(check.reason.includes("16 anos"));
});

// 15. Interview scoring
test("15. Interview scoring (90/120 threshold)", () => {
  const session = InterviewSystem.generateSession({ id: "job1", title: "Desenvolvedor" });
  
  // Choice 1: score 40
  InterviewSystem.submitAnswer(session, 0);
  // Choice 2: score 25
  InterviewSystem.submitAnswer(session, 1);
  // Choice 3: score 25
  const finalRes = InterviewSystem.submitAnswer(session, 1);
  
  assert.strictEqual(finalRes.completed, true);
  assert.strictEqual(finalRes.totalScore, 90, "40 + 25 + 25 = 90.");
  assert.strictEqual(finalRes.approved, true, "90/120 deve ser APROVADO.");

  // Reject case (75 points)
  const session2 = InterviewSystem.generateSession({ id: "job1", title: "Desenvolvedor" });
  InterviewSystem.submitAnswer(session2, 1); // 25
  InterviewSystem.submitAnswer(session2, 1); // 25
  const finalRes2 = InterviewSystem.submitAnswer(session2, 1); // 25
  assert.strictEqual(finalRes2.totalScore, 75);
  assert.strictEqual(finalRes2.approved, false, "75/120 deve ser REPROVADO.");
});

// 16. Daily work income
test("16. Daily work income processing", () => {
  const state = NewLifeService.startNewLife({ modeId: "normal" });
  state.job = { id: "job1", title: "Operário", dailySalary: 100 };
  const initialMoney = state.money;

  SalaryProcessor.processDailySalary(state);
  // 100 gross - 10 tax = 90 net
  assert.strictEqual(state.money, initialMoney + 90);
});

// 17. Activity progression
test("17. Activity progression", () => {
  const state = NewLifeService.startNewLife({ modeId: "normal" });
  state.character.attributes.energy = 100;
  
  const res = ActivitySystem.performActivity(state, "physical_exercise");
  assert.strictEqual(res.success, true);
  assert.strictEqual(state.character.attributes.energy, 70); // 100 - 30
});

// 18. Name diversity
test("18. Name diversity & anti-repetition", () => {
  const existing = ["Arthur", "Gabriel"];
  const newName = NameGenerator.generateFirstName("male", "contemporary_age", existing);
  assert.ok(!existing.includes(newName), "Nome gerado não deve constar nos nomes existentes.");
});

// 19. Save/load round trips
test("19. Save/load round trips", () => {
  const state = NewLifeService.startNewLife({ modeId: "normal" });
  state.money = 777;
  SaveManager.saveGame(state);

  const loaded = SaveManager.loadGame();
  assert.ok(loaded);
  assert.strictEqual(loaded.gameState.money, 777);
});

// 20. Timeline reset between lives
test("20. Timeline reset between lives", () => {
  const life1 = NewLifeService.startNewLife({ modeId: "normal" });
  life1.timeline.push({ year: 2000, title: "Custom Event 1" });

  const life2 = NewLifeService.startNewLife({ modeId: "normal" });
  assert.strictEqual(life2.timeline.length, 1, "Nova vida deve iniciar com linha do tempo zerada/nascimento apenas.");
  assert.strictEqual(life2.timeline[0].title, "Nascimento");
});

console.log("=================================================");
console.log(`  TODOS OS ${passedCount} TESTES PASSARAM COM SUCESSO!`);
console.log("=================================================");
