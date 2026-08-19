import { describe, it, expect } from "vitest";
import {
  addDays,
  addMonths,
  addYears,
  compareDates,
  getDaysInMonth,
  isLeapYear,
  formatDate,
} from "../domain/time/SimulationDate";
import { calculateExactAge, formatExactAge } from "../domain/time/ExactAge";

describe("SimulationDate", () => {
  it("correctly identifies leap years", () => {
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2004)).toBe(true);
    expect(isLeapYear(2001)).toBe(false);
  });

  it("returns correct days in month", () => {
    expect(getDaysInMonth(2024, 2)).toBe(29); // leap year Feb
    expect(getDaysInMonth(2023, 2)).toBe(28);
    expect(getDaysInMonth(2023, 1)).toBe(31);
    expect(getDaysInMonth(2023, 4)).toBe(30);
  });

  it("adds days correctly across month boundaries", () => {
    const result = addDays({ year: 1850, month: 12, day: 28 }, 10);
    expect(result.year).toBe(1851);
    expect(result.month).toBe(1);
    expect(result.day).toBe(7);
  });

  it("adds months correctly", () => {
    const result = addMonths({ year: 1850, month: 1, day: 1 }, 6);
    expect(result.year).toBe(1850);
    expect(result.month).toBe(7);
    expect(result.day).toBe(1);
  });

  it("adds months across year boundary", () => {
    const result = addMonths({ year: 1850, month: 10, day: 1 }, 6);
    expect(result.year).toBe(1851);
    expect(result.month).toBe(4);
  });

  it("adds years correctly", () => {
    const result = addYears({ year: 1850, month: 1, day: 1 }, 1);
    expect(result.year).toBe(1851);
    expect(result.month).toBe(1);
    expect(result.day).toBe(1);
  });

  it("handles Feb 29 when adding years from leap year", () => {
    const result = addYears({ year: 2000, month: 2, day: 29 }, 1);
    expect(result.year).toBe(2001);
    expect(result.day).toBe(28); // clamps to Feb 28
  });

  it("compares dates correctly", () => {
    expect(
      compareDates(
        { year: 1850, month: 1, day: 1 },
        { year: 1851, month: 1, day: 1 },
      ),
    ).toBeLessThan(0);
    expect(
      compareDates(
        { year: 1851, month: 1, day: 1 },
        { year: 1850, month: 1, day: 1 },
      ),
    ).toBeGreaterThan(0);
    expect(
      compareDates(
        { year: 1850, month: 1, day: 1 },
        { year: 1850, month: 1, day: 1 },
      ),
    ).toBe(0);
  });

  it("formats historical dates with BCE notation", () => {
    const result = formatDate({ year: -500, month: 3, day: 15 });
    expect(result).toContain("a.C.");
  });
});

describe("ExactAge", () => {
  it("calculates exact age with years, months, and days", () => {
    const birth = { year: 1850, month: 1, day: 1 };
    const current = { year: 1870, month: 4, day: 13 };
    const age = calculateExactAge(birth, current);
    expect(age.years).toBe(20);
    expect(age.months).toBe(3);
    expect(age.days).toBe(12);
  });

  it("handles birthday on same day", () => {
    const birth = { year: 1850, month: 6, day: 15 };
    const current = { year: 1870, month: 6, day: 15 };
    const age = calculateExactAge(birth, current);
    expect(age.years).toBe(20);
    expect(age.months).toBe(0);
    expect(age.days).toBe(0);
  });

  it("handles just born", () => {
    const birth = { year: 1990, month: 1, day: 1 };
    const age = calculateExactAge(birth, birth);
    expect(age.years).toBe(0);
    expect(age.months).toBe(0);
    expect(age.days).toBe(0);
  });

  it("formats age display string", () => {
    const age = { years: 20, months: 4, days: 12 };
    const result = formatExactAge(age);
    expect(result).toContain("20 anos");
    expect(result).toContain("4 meses");
    expect(result).toContain("12 dias");
  });

  it("uses singular labels for an exact age of one", () => {
    expect(formatExactAge({ years: 1, months: 1, days: 1 })).toBe(
      "Idade: 1 ano, 1 mês e 1 dia",
    );
  });
});
