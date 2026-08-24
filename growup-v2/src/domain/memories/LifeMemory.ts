import type { SimulationDate } from "../time/SimulationDate";

export type MemoryImportance = "baixa" | "media" | "alta" | "critica";
export type MemoryEmotion =
  | "alegria"
  | "orgulho"
  | "tristeza"
  | "medo"
  | "raiva"
  | "saudade"
  | "arrependimento"
  | "neutra";

export interface LifeMemory {
  id: string;
  occurredAt: SimulationDate;
  ageYears: number;
  peopleIds: string[];
  locationId?: string;
  category: string;
  importance: MemoryImportance;
  description: string;
  consequence?: string;
  emotion: MemoryEmotion;
  permanent: boolean;
  sourceEventId?: string;
  tags?: string[];
  strength?: number;
  expiresAt?: SimulationDate;
  metadata?: Record<string, string | number | boolean>;
}
