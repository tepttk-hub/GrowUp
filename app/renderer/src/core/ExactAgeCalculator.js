/**
 * ExactAgeCalculator.js
 * Calculates exact age in years, months, and days between birth date and current date.
 * Accurately handles leap years and different month lengths.
 */

export class ExactAgeCalculator {
  /**
   * Check if a given year is a leap year.
   * Supports both positive (AD) and negative (BC) years.
   */
  static isLeapYear(year) {
    if (year <= 0) {
      // Historical BC years calculation (astronomical year numbering)
      const absYear = Math.abs(year);
      return absYear % 4 === 0;
    }
    return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  }

  /**
   * Returns days in a given month for a specific year.
   */
  static getDaysInMonth(year, month) {
    const daysInMonths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (month === 2 && this.isLeapYear(year)) {
      return 29;
    }
    return daysInMonths[month - 1] || 31;
  }

  /**
   * Calculate exact age components from birthDate to currentDate.
   * @param {{ year: number, month: number, day: number }} birthDate
   * @param {{ year: number, month: number, day: number }} currentDate
   * @returns {{ years: number, months: number, days: number, formattedString: string }}
   */
  static calculate(birthDate, currentDate) {
    if (!birthDate || !currentDate) {
      return { years: 0, months: 0, days: 0, formattedString: "0 anos, 0 meses e 0 dias" };
    }

    let years = currentDate.year - birthDate.year;
    let months = currentDate.month - birthDate.month;
    let days = currentDate.day - birthDate.day;

    if (days < 0) {
      // Borrow days from previous month
      let prevMonth = currentDate.month - 1;
      let prevYear = currentDate.year;
      if (prevMonth < 1) {
        prevMonth = 12;
        prevYear -= 1;
      }
      const daysInPrevMonth = this.getDaysInMonth(prevYear, prevMonth);
      days += daysInPrevMonth;
      months -= 1;
    }

    if (months < 0) {
      months += 12;
      years -= 1;
    }

    if (years < 0) {
      years = 0;
      months = 0;
      days = 0;
    }

    const yearLabel = years === 1 ? "ano" : "anos";
    const monthLabel = months === 1 ? "mês" : "meses";
    const dayLabel = days === 1 ? "dia" : "dias";

    const formattedString = `${years} ${yearLabel}, ${months} ${monthLabel} e ${days} ${dayLabel}`;

    return {
      years,
      months,
      days,
      formattedString
    };
  }
}
