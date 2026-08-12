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
      if (year === 0) year = 1
    }
  }

  while (day < 1) {
    month--
    if (month < 1) {
      month = 12
      year--
      if (year === 0) year = -1
    }
    day += getDaysInMonth(year, month)
  }

  return { year, month, day }
}

export function addMonths(date: SimulationDate, months: number): SimulationDate {
  let { year, month, day } = date
  month += months

  while (month > 12) { 
    month -= 12; 
    year++; 
    if (year === 0) year = 1; 
  }
  while (month < 1) { 
    month += 12; 
    year--; 
    if (year === 0) year = -1; 
  }

  const maxDay = getDaysInMonth(year, month)
  if (day > maxDay) day = maxDay

  return { year, month, day }
}

export function addYears(date: SimulationDate, years: number): SimulationDate {
  let newYear = date.year + years
  if (date.year < 0 && newYear >= 0) {
    newYear++
  } else if (date.year > 0 && newYear <= 0) {
    newYear--
  }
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

export function formatDate(date: SimulationDate, lang: string = 'pt'): string {
  const isEn = lang.startsWith('en')
  const monthsPt = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
  const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  
  const monthName = isEn ? (monthsEn[date.month - 1] ?? 'Jan') : (monthsPt[date.month - 1] ?? 'Jan')
  const absYear = Math.abs(date.year)
  const formattedYear = absYear.toLocaleString(isEn ? 'en-US' : 'pt-BR')

  if (date.year < 0) {
    const suffix = isEn ? 'BCE' : 'a.C.'
    return isEn 
      ? `${monthName} ${date.day}, ${formattedYear} ${suffix}`
      : `${date.day} de ${monthName} de ${formattedYear} ${suffix}`
  }
  
  return isEn
    ? `${monthName} ${date.day}, ${formattedYear}`
    : `${date.day} de ${monthName} de ${formattedYear}`
}
