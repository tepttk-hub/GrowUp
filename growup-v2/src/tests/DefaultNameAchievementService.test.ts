import { describe, expect, it } from "vitest";
import {
  recordSignatureName,
  SIGNATURE_IDENTITIES,
} from "../application/services/DefaultNameAchievementService";
import { startNewLife } from "../application/services/NewLifeService";

class MemoryStorage {
  private value: string | null = null;
  getItem(_key: string) {
    return this.value;
  }
  setItem(_key: string, value: string) {
    this.value = value;
  }
}

describe("signature default names", () => {
  it("uses only the three requested identities when custom name is blank", () => {
    const expected = SIGNATURE_IDENTITIES.map(
      (identity) => `${identity.name} ${identity.surname}`,
    );
    for (const roll of [0, 0.4, 0.99]) {
      const life = startNewLife({
        modeId: "normal",
        eraId: "contemporary_age",
        random: () => roll,
      });
      expect(expected).toContain(
        `${life.character.name} ${life.character.surname}`,
      );
    }
  });

  it("unlocks progress on the third occurrence of the same name", () => {
    const storage = new MemoryStorage();
    expect(recordSignatureName("Miguel Vilela", storage).unlockedNow).toBe(false);
    expect(recordSignatureName("Miguel Vilela", storage).unlockedNow).toBe(false);
    const third = recordSignatureName("Miguel Vilela", storage);
    expect(third.count).toBe(3);
    expect(third.unlockedNow).toBe(true);
    expect(recordSignatureName("Miguel Vilela", storage).unlockedNow).toBe(false);
  });
});
