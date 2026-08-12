/**
 * SimulationDate — pure value object representing an in-game calendar date.
 * NEVER use JavaScript's Date() for game state.
 */
export interface SimulationDate {
  readonly year: number
  readonly month: number  // 1-12
  readonly day: number    // 1-28|29|30|31
}

const DAYS_IN_MONTH = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

export function getDaysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28
  return DAYS_IN_MONTH[month] ?? 30
}

export function addDays(date: SimulationDate, days: number): SimulationDate {
  let { year, month, day } = date
  day += days

  while (day > getDaysInMonth(year, month)) {
    day -= getDaysInMonth(year, month)
    month++
    if (month > 12) {
      month = 1
      year++
    }
  }

  while (day < 1) {
    month--
    if (month < 1) {
      month = 12
      year--
    }
    day += getDaysInMonth(year, month)
  }

  return { year, month, day }
}

export function addMonths(date: SimulationDate, months: number): SimulationDate {
  let { year, month, day } = date
  month += months

  while (month > 12) { month -= 12; year++ }
  while (month < 1) { month += 12; year-- }

  const maxDay = getDaysInMonth(year, month)
  if (day > maxDay) day = maxDay

  return { year, month, day }
}

export function addYears(date: SimulationDate, years: number): SimulationDate {
  const newYear = date.year + years
  const maxDay = getDaysInMonth(newYear, date.month)
  return {
    year: newYear,
    month: date.month,
    day: Math.min(date.day, maxDay),
  }
}

export function compareDates(a: SimulationDate, b: SimulationDate): number {
  if (a.year !== b.year) return a.year - b.year
  if (a.month !== b.month) return a.month - b.month
  return a.day - b.day
}

export function isSameDate(a: SimulationDate, b: SimulationDate): boolean {
  return a.year === b.year && a.month === b.month && a.day === b.day
}

export function formatDate(date: SimulationDate): string {
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
                  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
  const monthName = months[date.month - 1] ?? 'Jan'
  if (date.year < 0) {
    return `${date.day} de ${monthName} de ${Math.abs(date.year)} a.C.`
  }
  return `${date.day} de ${monthName} de ${date.year}`
}
