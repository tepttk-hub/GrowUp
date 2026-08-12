/**
 * TimeSimulation.js
 * Chronological single-day simulation pipeline for GROWUP.
 * Every multi-day advance (Week, Month, Year) simulates step-by-step through AdvanceDay.
 */

import { ExactAgeCalculator } from "./ExactAgeCalculator.js";
import { PendingEventState } from "../events/PendingEventState.js";
import { EventRepository } from "../events/EventRepository.js";
import { EventEligibility } from "../events/EventEligibility.js";
import { HabitSystem } from "../education/HabitSystem.js";
import { SalaryProcessor } from "../careers/SalaryProcessor.js";
import { SaveManager } from "../persistence/SaveManager.js";
import { WorldWarTwoMode } from "../historical/WorldWarTwoMode.js";

export class TimeSimulation {
  /**
   * Advance a single day through the simulation pipeline.
   * @param {GameState} gameState
   * @returns {{ advanced: boolean, eventTriggered: boolean, died: boolean, reason?: string }}
   */
  static advanceDay(gameState, options = {}) {
    if (!gameState || !gameState.isAlive) {
      return { advanced: false, eventTriggered: false, died: true, reason: "Personagem falecido." };
    }

    // Rule 7: If a pending event exists, block time advancement!
    if (PendingEventState.hasPendingEvent(gameState)) {
      return { advanced: false, eventTriggered: true, died: false, reason: "Evento pendente requer decisão do jogador." };
    }

    // WWII Cap Check
    if (gameState.modeId === "ww2" && WorldWarTwoMode.shouldCapSimulation(gameState.currentDate)) {
      gameState.modeFlags.ww2Completed = true;
      return { advanced: false, eventTriggered: false, died: false, reason: "Segunda Guerra Mundial concluída em 1945." };
    }

    // 1. Date advancement
    let { year, month, day } = gameState.currentDate;
    const maxDays = ExactAgeCalculator.getDaysInMonth(year, month);
    
    day += 1;
    if (day > maxDays) {
      day = 1;
      month += 1;
      if (month > 12) {
        month = 1;
        year += 1;
      }
    }
    gameState.currentDate = { year, month, day };

    // 2. Exact age update
    gameState.updateAge();

    // 3. Birthday check
    const isBirthday = (month === gameState.birthDate.month && day === gameState.birthDate.day);
    if (isBirthday && gameState.exactAge.years > 0) {
      gameState.timeline.push({
        id: `tl_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        lifeId: gameState.lifeId,
        occurredAt: { ...gameState.currentDate },
        type: "birthday",
        title: "Aniversário",
        description: `Você completou ${gameState.exactAge.years} anos.`
      });
    }

    // 4. Pending-event check (safety double-check)
    if (PendingEventState.hasPendingEvent(gameState)) {
      return { advanced: true, eventTriggered: true, died: false };
    }

    // 5. School / training update tick
    // 6. Activities & Habits tick
    HabitSystem.tickDailyHabits(gameState);
    
    // Daily energy recovery
    gameState.character.attributes.energy = Math.min(100, gameState.character.attributes.energy + 10);

    // 7 & 8. Scheduled work shift & salary
    if (gameState.job) {
      SalaryProcessor.processDailySalary(gameState);
    }

    // 9. Expenses (daily living cost)
    const dailyCost = 1;
    gameState.money = Math.max(0, gameState.money - dailyCost);

    // 10. Relationships update
    // 11. Health checks
    if (gameState.character.attributes.health <= 0) {
      gameState.isAlive = false;
      gameState.causeOfDeath = "Problemas de Saúde";
      SaveManager.saveGame(gameState);
      return { advanced: true, eventTriggered: false, died: true, reason: gameState.causeOfDeath };
    }

    // 12. Event eligibility check (roll for event probability)
    if (options.triggerEvents !== false) {
      const eventRoll = Math.random();
      if (eventRoll < 0.05) {
        const eligibleEvents = EventEligibility.getEligibleEvents(EventRepository.getAllEvents(), gameState);
        if (eligibleEvents.length > 0) {
          const selectedEvent = eligibleEvents[Math.floor(Math.random() * eligibleEvents.length)];
          PendingEventState.setPendingEvent(gameState, selectedEvent);
          SaveManager.saveGame(gameState);
          return { advanced: true, eventTriggered: true, died: false };
        }
      }
    }

    // 13. WWII Mode completion check
    if (gameState.modeId === "ww2" && WorldWarTwoMode.checkCompletion(gameState.currentDate)) {
      gameState.modeFlags.ww2Completed = true;
    }

    // 15. Autosave
    SaveManager.saveGame(gameState);

    return { advanced: true, eventTriggered: false, died: false };
  }

  /**
   * Advance N days. Stops on exact day an event triggers.
   */
  static advanceDays(gameState, count = 1, options = {}) {
    for (let i = 0; i < count; i++) {
      const res = this.advanceDay(gameState, options);
      if (!res.advanced || res.eventTriggered || res.died) {
        return res;
      }
    }
    return { advanced: true, eventTriggered: false, died: false };
  }

  /**
   * Advance N weeks. Stops on exact day an event triggers.
   */
  static advanceWeeks(gameState, count = 1, options = {}) {
    return this.advanceDays(gameState, count * 7, options);
  }

  /**
   * Advance N months. Stops on exact day an event triggers.
   */
  static advanceMonths(gameState, count = 1, options = {}) {
    let totalDays = 0;
    let currYear = gameState.currentDate.year;
    let currMonth = gameState.currentDate.month;
    for (let m = 0; m < count; m++) {
      totalDays += ExactAgeCalculator.getDaysInMonth(currYear, currMonth);
      currMonth++;
      if (currMonth > 12) {
        currMonth = 1;
        currYear++;
      }
    }
    return this.advanceDays(gameState, totalDays, options);
  }

  /**
   * Advance N years. Stops on exact day an event triggers.
   */
  static advanceYears(gameState, count = 1, options = {}) {
    return this.advanceDays(gameState, count * 365, options);
  }

  /** Alias methods for backwards compatibility */
  static advanceWeek(gameState) { return this.advanceWeeks(gameState, 1); }
  static advanceMonth(gameState) { return this.advanceMonths(gameState, 1); }
  static advanceYear(gameState) { return this.advanceYears(gameState, 1); }
}
