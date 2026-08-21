import { describe, expect, it } from "vitest";
import { startNewLife } from "../application/services/NewLifeService";
import { changeCharacterAppearance } from "../application/services/AppearanceService";

function lifeAtAge(age: number) {
  const state = startNewLife({
    modeId: "normal",
    eraId: "contemporary_age",
    birthYear: 2000,
    appearance: { skinTone: 2, eyeColor: "green", hairStyle: "short", hairColor: "brown" },
  });
  return {
    ...state,
    simulation: { ...state.simulation, exactAge: { years: age, months: 0, days: 0 }, dayOfSimulation: age * 365 },
    finances: { ...state.finances, balance: 1_000 },
  };
}

describe("Appearance progression", () => {
  it("keeps the salon unavailable during the first years", () => {
    const result = changeCharacterAppearance(lifeAtAge(3), { hairStyle: "curly", hairColor: "black" });
    expect(result.success).toBe(false);
  });

  it("changes hair inside the life while preserving birth traits", () => {
    const state = lifeAtAge(18);
    const result = changeCharacterAppearance(state, { hairStyle: "curly", hairColor: "red" });
    expect(result.success).toBe(true);
    expect(result.state.character.appearance.hairStyle).toBe("curly");
    expect(result.state.character.appearance.skinTone).toBe(2);
    expect(result.state.character.appearance.eyeColor).toBe("green");
    expect(result.state.timeline.at(-1)?.category).toBe("appearance");
  });

  it("does not allow fantasy dye for a child", () => {
    const result = changeCharacterAppearance(lifeAtAge(10), { hairStyle: "short", hairColor: "blue" });
    expect(result.success).toBe(false);
  });
});
