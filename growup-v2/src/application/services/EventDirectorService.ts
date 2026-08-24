import type { GameState } from "../../domain/GameState";
import type { EventDefinition } from "../../domain/events/EventDefinition";
import { memoriesWithTags } from "./LifeMemoryService";

const PERSONALITY_CATEGORY: Record<
  string,
  keyof GameState["character"]["personality"]
> = {
  escola: "discipline",
  universidade: "ambition",
  carreira: "ambition",
  trabalho: "discipline",
  amizade: "empathy",
  relacionamentos: "empathy",
  familia: "empathy",
  viagem: "openness",
  misterio: "openness",
  cultura: "creativity",
  crime: "impulsivity",
  sobrevivencia: "courage",
};

/** Deterministic narrative scoring: continuity wins over raw catalog volume. */
export function getNarrativeWeight(
  event: EventDefinition,
  state: GameState,
): number {
  let multiplier = 1;
  const requirements = event.requirements;
  const connectionCount =
    (requirements.requiredEventIds?.length ?? 0) +
    (requirements.requiredFlags?.length ?? 0) +
    (requirements.npcIds?.length ?? 0) +
    (requirements.requiredMemoryTags?.length ?? 0);
  if (connectionCount > 0) multiplier += Math.min(1.5, connectionCount * 0.35);

  const memoryTags = [
    event.category,
    ...(requirements.requiredMemoryTags ?? []),
  ];
  const relatedMemories = memoriesWithTags(state, memoryTags);
  if (relatedMemories.length > 0) {
    const strongest = Math.max(
      ...relatedMemories.map((memory) => memory.strength ?? 50),
    );
    multiplier += 0.2 + strongest / 200;
  }

  const trait = PERSONALITY_CATEGORY[event.category];
  if (trait) multiplier += (state.character.personality[trait] - 50) / 250;

  const recentCategories = state.timeline
    .slice(-3)
    .map((entry) => entry.metadata?.eventCategory ?? entry.category);
  const repeats = recentCategories.filter(
    (category) => category === event.category,
  ).length;
  multiplier *= Math.max(0.35, 1 - repeats * 0.25);

  if (event.importance === "alta") multiplier *= 1.15;
  if (event.importance === "critica") multiplier *= 1.35;
  return Math.max(0.1, event.weight * multiplier);
}

export function getEventTriggerProbability(
  state: GameState,
  advanceDays: number,
): number {
  if (state.pendingEvent || state.status !== "active") return 0;
  if (state.seenEventIds.length === 0) return 1;

  const age = state.simulation.exactAge.years;
  const spanFactor = Math.min(0.3, Math.max(1, advanceDays) / 365);
  let probability = 0.07 + spanFactor;
  if (age < 4) probability *= 0.45;
  else if (age < 13) probability *= 0.75;

  const lastEvent = [...state.timeline]
    .reverse()
    .find((entry) => entry.metadata?.eventId);
  if (lastEvent) {
    const elapsedMonths =
      (state.simulation.currentDate.year - lastEvent.occurredAt.year) * 12 +
      state.simulation.currentDate.month -
      lastEvent.occurredAt.month;
    if (elapsedMonths <= 0) probability *= 0.25;
    else if (elapsedMonths >= 12) probability *= 1.35;
  }

  if (state.modeId === "ww2") probability *= 1.35;
  return Math.max(0.02, Math.min(0.72, probability));
}

export function shouldTriggerNarrativeEvent(
  state: GameState,
  advanceDays: number,
  randomSource: () => number = Math.random,
): boolean {
  return randomSource() < getEventTriggerProbability(state, advanceDays);
}
