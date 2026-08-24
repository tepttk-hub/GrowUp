import { v4 as uuidv4 } from "uuid";
import type { GameState } from "../../domain/GameState";
import type {
  LifeMemory,
  MemoryEmotion,
  MemoryImportance,
} from "../../domain/memories/LifeMemory";
import { compareDates } from "../../domain/time/SimulationDate";

export interface MemoryInput {
  category: string;
  description: string;
  consequence?: string;
  emotion?: MemoryEmotion;
  importance?: MemoryImportance;
  peopleIds?: string[];
  tags?: string[];
  strength?: number;
  permanent?: boolean;
  sourceEventId?: string;
  metadata?: Record<string, string | number | boolean>;
}

export function createLifeMemory(
  state: GameState,
  input: MemoryInput,
): LifeMemory {
  return {
    id: uuidv4(),
    occurredAt: { ...state.simulation.currentDate },
    ageYears: state.simulation.exactAge.years,
    peopleIds: [...new Set(input.peopleIds ?? [])],
    locationId: state.migration?.currentCityId ?? state.character.birthCityId,
    category: input.category,
    importance: input.importance ?? "media",
    description: input.description,
    consequence: input.consequence,
    emotion: input.emotion ?? "neutra",
    permanent: input.permanent ?? input.importance === "critica",
    sourceEventId: input.sourceEventId,
    tags: [...new Set([input.category, ...(input.tags ?? [])])],
    strength: Math.max(0, Math.min(100, input.strength ?? 50)),
    metadata: input.metadata ?? {},
  };
}

export function activeMemories(state: GameState): LifeMemory[] {
  return state.narrative.memories.filter(
    (memory) =>
      !memory.expiresAt ||
      compareDates(memory.expiresAt, state.simulation.currentDate) > 0,
  );
}

export function hasMemoryTag(state: GameState, tag: string): boolean {
  return activeMemories(state).some((memory) => memory.tags?.includes(tag));
}

export function memoriesWithTags(
  state: GameState,
  tags: readonly string[],
): LifeMemory[] {
  if (tags.length === 0) return [];
  return activeMemories(state).filter((memory) =>
    tags.some((tag) => memory.tags?.includes(tag)),
  );
}
