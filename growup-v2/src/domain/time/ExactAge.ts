import type { SimulationDate } from './SimulationDate'
import { getDaysInMonth } from './SimulationDate'

export interface ExactAge {
  readonly years: number
  readonly months: number
  readonly days: number
}

/**
 * Calculates the exact age between two dates.
 * Never uses currentYear - birthYear alone.
 */
export function calculateExactAge(
  birthDate: SimulationDate,
  currentDate: SimulationDate,
): ExactAge {
  let years = currentDate.year - birthDate.year
  // Historical calendars have no year zero: 1 BCE -> 1 CE is one year.
  if (birthDate.year < 0 && currentDate.year > 0) years--
  let months = currentDate.month - birthDate.month
  let days = currentDate.day - birthDate.day

  if (days < 0) {
    months--
    const prevMonth = currentDate.month === 1 ? 12 : currentDate.month - 1
    const prevYear = currentDate.month === 1
      ? (currentDate.year === 1 ? -1 : currentDate.year - 1)
      : currentDate.year
    days += getDaysInMonth(prevYear, prevMonth)
  }

  if (months < 0) {
    years--
    months += 12
  }

  return {
    years: Math.max(0, years),
    months: Math.max(0, months),
    days: Math.max(0, days),
  }
}

export function formatExactAge(age: ExactAge, language: string = 'pt'): string {
  if (language.startsWith('en')) {
    return `Age: ${age.years} years, ${age.months} months and ${age.days} days`
  }
  if (language.startsWith('es')) {
    return `Edad: ${age.years} años, ${age.months} meses y ${age.days} días`
  }
  return `Idade: ${age.years} anos, ${age.months} meses e ${age.days} dias`
}
