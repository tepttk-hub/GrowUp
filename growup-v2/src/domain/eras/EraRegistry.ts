import { ERA_DEFINITIONS, type EraDefinition } from "./EraDefinition";
import { RELEASE_CONFIGURATION } from "../../config/ReleaseConfiguration";

export type EraReleaseState = "launch" | "preserved" | "special";

export interface EraPack {
  definition: EraDefinition;
  releaseState: EraReleaseState;
  capabilities: {
    education: boolean;
    currency: boolean;
    citizenship: boolean;
    digitalTechnology: boolean;
  };
}

const capabilitiesByEra: Record<string, EraPack["capabilities"]> = {
  stone_age: {
    education: false,
    currency: false,
    citizenship: false,
    digitalTechnology: false,
  },
  ancient_age: {
    education: true,
    currency: true,
    citizenship: false,
    digitalTechnology: false,
  },
  middle_ages: {
    education: true,
    currency: true,
    citizenship: false,
    digitalTechnology: false,
  },
  exploration_age: {
    education: true,
    currency: true,
    citizenship: false,
    digitalTechnology: false,
  },
  modern_age: {
    education: true,
    currency: true,
    citizenship: true,
    digitalTechnology: false,
  },
  contemporary_age: {
    education: true,
    currency: true,
    citizenship: true,
    digitalTechnology: true,
  },
};

export const ERA_PACKS: readonly EraPack[] = ERA_DEFINITIONS.map(
  (definition) => ({
    definition,
    releaseState:
      definition.id === RELEASE_CONFIGURATION.launchEraId
        ? "launch"
        : "preserved",
    capabilities:
      capabilitiesByEra[definition.id] ?? capabilitiesByEra.contemporary_age!,
  }),
);

export function getEraPack(eraId: string): EraPack {
  return (
    ERA_PACKS.find((pack) => pack.definition.id === eraId) ??
    ERA_PACKS.find((pack) => pack.releaseState === "launch")!
  );
}

export function getLaunchEra(): EraDefinition {
  return getEraPack(RELEASE_CONFIGURATION.launchEraId).definition;
}

export function getPublicEraPacks(): readonly EraPack[] {
  return RELEASE_CONFIGURATION.legacyEraSelectionEnabled
    ? ERA_PACKS
    : ERA_PACKS.filter((pack) => pack.releaseState === "launch");
}
