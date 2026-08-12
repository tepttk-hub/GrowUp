/**
 * GameState.js
 * Authoritative state class for active life in GROWUP.
 * Every UI component reads from this central state instance.
 */

import { ExactAgeCalculator } from "./ExactAgeCalculator.js";

export class GameState {
  constructor(initialData = {}) {
    this.lifeId = initialData.lifeId || `life_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    this.characterId = initialData.characterId || `char_${Math.random().toString(36).substring(2, 9)}`;
    
    this.character = {
      firstName: initialData.character?.firstName || "Arthur",
      lastName: initialData.character?.lastName || "Silva",
      gender: initialData.character?.gender || "male",
      culture: initialData.character?.culture || "latam",
      isFamous: initialData.character?.isFamous ?? false,
      portrait: initialData.character?.portrait || null,
      attributes: {
        health: initialData.character?.attributes?.health ?? 100,
        energy: initialData.character?.attributes?.energy ?? 100,
        happiness: initialData.character?.attributes?.happiness ?? 75,
        intelligence: initialData.character?.attributes?.intelligence ?? 50,
        looks: initialData.character?.attributes?.looks ?? 50,
        karma: initialData.character?.attributes?.karma ?? 50
      },
      skills: initialData.character?.skills || {},
      habits: initialData.character?.habits || {}
    };

    this.modeId = initialData.modeId || "normal";
    this.eraId = initialData.eraId || "contemporary_age";
    this.countryId = initialData.countryId || "brazil";

    this.birthDate = initialData.birthDate || { year: 2000, month: 1, day: 1 };
    this.currentDate = initialData.currentDate || { ...this.birthDate };
    
    this.exactAge = ExactAgeCalculator.calculate(this.birthDate, this.currentDate);

    this.money = initialData.money ?? 100;
    
    this.education = initialData.education || {
      currentSchool: null,
      highestDegree: "Nenhum",
      enrolled: false,
      grades: 0,
      completedCourses: []
    };

    this.job = initialData.job || null;
    this.workSchedule = initialData.workSchedule || {
      workDays: [1, 2, 3, 4, 5], // Mon-Fri
      hoursPerDay: 8
    };

    this.family = initialData.family || {
      parents: [],
      siblings: [],
      children: [],
      ancestors: []
    };

    this.relationships = initialData.relationships || [];
    this.timeline = initialData.timeline || [];
    this.transactions = initialData.transactions || [];
    this.seenEvents = initialData.seenEvents || [];
    this.pendingEvent = initialData.pendingEvent || null;
    this.modeFlags = initialData.modeFlags || {};

    this.isAlive = initialData.isAlive ?? true;
    this.causeOfDeath = initialData.causeOfDeath || null;
  }

  /**
   * Recalculate age based on current dates.
   */
  updateAge() {
    this.exactAge = ExactAgeCalculator.calculate(this.birthDate, this.currentDate);
    return this.exactAge;
  }

  /**
   * Serializes active state into a plain JS object.
   */
  toJSON() {
    return {
      lifeId: this.lifeId,
      characterId: this.characterId,
      character: JSON.parse(JSON.stringify(this.character)),
      modeId: this.modeId,
      eraId: this.eraId,
      countryId: this.countryId,
      birthDate: { ...this.birthDate },
      currentDate: { ...this.currentDate },
      exactAge: { ...this.exactAge },
      money: this.money,
      education: JSON.parse(JSON.stringify(this.education)),
      job: this.job ? JSON.parse(JSON.stringify(this.job)) : null,
      workSchedule: JSON.parse(JSON.stringify(this.workSchedule)),
      family: JSON.parse(JSON.stringify(this.family)),
      relationships: JSON.parse(JSON.stringify(this.relationships)),
      timeline: JSON.parse(JSON.stringify(this.timeline)),
      transactions: JSON.parse(JSON.stringify(this.transactions)),
      seenEvents: [...this.seenEvents],
      pendingEvent: this.pendingEvent ? JSON.parse(JSON.stringify(this.pendingEvent)) : null,
      modeFlags: JSON.parse(JSON.stringify(this.modeFlags)),
      isAlive: this.isAlive,
      causeOfDeath: this.causeOfDeath
    };
  }

  /**
   * Creates a GameState instance from a JSON object.
   */
  static fromJSON(json) {
    return new GameState(json);
  }
}
