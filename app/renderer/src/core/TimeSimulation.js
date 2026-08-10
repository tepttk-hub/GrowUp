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
  static advanceDay(gameState) {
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
        year,
        age: gameState.exactAge.years,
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
    // 5% chance per day to trigger an eligible event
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

    // 13. WWII Mode completion check
    if (gameState.modeId === "ww2" && WorldWarTwoMode.checkCompletion(gameState.currentDate)) {
      gameState.modeFlags.ww2Completed = true;
    }

    // 15. Autosave
    SaveManager.saveGame(gameState);

    return { advanced: true, eventTriggered: false, died: false };
  }

  /**
   * Advance a week (7 days). Stops on exact day an event triggers.
   */
  static advanceWeek(gameState) {
    for (let i = 0; i < 7; i++) {
      const res = this.advanceDay(gameState);
      if (!res.advanced || res.eventTriggered || res.died) {
        return res;
      }
    }
    return { advanced: true, eventTriggered: false, died: false };
  }

  /**
   * Advance a month (30 days). Stops on exact day an event triggers.
   */
  static advanceMonth(gameState) {
    for (let i = 0; i < 30; i++) {
      const res = this.advanceDay(gameState);
      if (!res.advanced || res.eventTriggered || res.died) {
        return res;
      }
    }
    return { advanced: true, eventTriggered: false, died: false };
  }

  /**
   * Advance a year (365 days). Stops on exact day an event triggers.
   */
  static advanceYear(gameState) {
    for (let i = 0; i < 365; i++) {
      const res = this.advanceDay(gameState);
      if (!res.advanced || res.eventTriggered || res.died) {
        return res;
      }
    }
    return { advanced: true, eventTriggered: false, died: false };
  }
}
