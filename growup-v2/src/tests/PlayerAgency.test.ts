import { afterEach, describe, expect, it, vi } from "vitest";
import { getLifeGuidance } from "../application/services/LifeGuidanceService";
import { startNewLife } from "../application/services/NewLifeService";
import type { EventDefinition } from "../domain/events/EventDefinition";
import { useGameStore } from "../state/gameStore";

const LOW_IMPORTANCE_EVENT: EventDefinition = {
  id: "agency_small_choice",
  titleKey: "Uma escolha cotidiana",
  descriptionKey: "Algo pequeno pede uma decisão.",
  category: "infancia",
  importance: "baixa",
  frequency: "comum",
  modeIds: [],
  eraIds: [],
  countryIds: [],
  minimumAge: 0,
  maximumAge: 120,
  tone: "humorous",
  weight: 100,
  repeatable: false,
  requirements: {},
  choices: [
    {
      id: "explore",
      textKey: "Explorar",
      consequences: { happiness: 2, talents: { curiosity: 3 } },
    },
    {
      id: "wait",
      textKey: "Esperar",
      consequences: { confidence: -1 },
    },
  ],
};

afterEach(() => {
  vi.restoreAllMocks();
  useGameStore.setState({
    state: null,
    events: [],
    lastError: null,
    diagnostics: null,
  });
});

describe("player agency update", () => {
  it("pauses even a low-importance event for the player instead of auto-picking", () => {
    const life = startNewLife({ modeId: "normal", birthYear: 2026 });
    useGameStore.setState({ state: life, events: [LOW_IMPORTANCE_EVENT] });
    vi.spyOn(Math, "random").mockReturnValue(0);

    useGameStore.getState().advanceTimeAction(365);

    const paused = useGameStore.getState().state!;
    expect(paused.pendingEvent?.eventId).toBe("agency_small_choice");
    expect(paused.remainingAdvanceDays).toBeGreaterThan(0);
    expect(paused.seenEventIds).not.toContain("agency_small_choice");

    useGameStore.getState().resolveChoice("explore");
    const resumed = useGameStore.getState().state!;
    expect(resumed.pendingEvent).toBeUndefined();
    expect(resumed.seenEventIds).toContain("agency_small_choice");
    expect(resumed.simulation.currentDate.year).toBe(2027);
  });

  it("changes life goals as the character grows", () => {
    const life = startNewLife({ modeId: "normal" });
    const childhood = getLifeGuidance({
      ...life,
      simulation: {
        ...life.simulation,
        exactAge: { years: 8, months: 0, days: 0 },
      },
    });
    const adulthood = getLifeGuidance({
      ...life,
      simulation: {
        ...life.simulation,
        exactAge: { years: 24, months: 0, days: 0 },
      },
    });

    expect(childhood.chapter).toBe("INFÂNCIA");
    expect(
      childhood.goals.some((goal) => goal.destination === "education"),
    ).toBe(true);
    expect(adulthood.chapter).toBe("VIDA ADULTA");
    expect(adulthood.goals.some((goal) => goal.destination === "career")).toBe(
      true,
    );
  });
});
