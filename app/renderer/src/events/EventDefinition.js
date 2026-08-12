/**
 * EventDefinition.js
 * Data structure and validation for events in GROWUP.
 */

export class EventDefinition {
  constructor(data = {}) {
    this.id = data.id || `event_${Math.random().toString(36).substring(2, 8)}`;
    this.title = data.title || "Evento Sem Título";
    this.description = data.description || "";
    this.eraIds = data.eraIds || [];
    this.modeIds = data.modeIds || [];
    this.minimumAge = data.minimumAge ?? 0;
    this.maximumAge = data.maximumAge ?? 100;
    this.tone = data.tone || "serious"; // serious, humorous, absurd, historical
    this.weight = data.weight ?? 10;
    this.repeatable = data.repeatable ?? false;
    this.deathRisk = data.deathRisk || "none";
    this.requirements = data.requirements || {
      roles: [],
      skills: {},
      jobs: [],
      relationships: []
    };
    this.choices = data.choices || [
      {
        id: "choice_continue",
        text: "Continuar",
        consequences: {
          happiness: 5
        }
      }
    ];
  }
}
