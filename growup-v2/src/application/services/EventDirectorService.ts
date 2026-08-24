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
