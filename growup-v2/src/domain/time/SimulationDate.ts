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
  const locale = lang === 'pt' ? 'pt-BR' : lang
  const isEn = locale.startsWith('en')
  const isEastAsian = /^(zh|ja|ko)/.test(locale)
  const languageCode = locale.split('-')[0] ?? 'en'
  const portugueseMonths = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
  const monthName = languageCode === 'pt'
    ? (portugueseMonths[date.month - 1] ?? 'Jan')
    : new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' })
      .format(new Date(Date.UTC(2000, Math.max(0, date.month - 1), 1)))
  const absYear = Math.abs(date.year)
  const formattedYear = new Intl.NumberFormat(locale).format(absYear)
  const eraLabels: Record<string, string> = {
    en: 'BCE', pt: 'a.C.', es: 'a. C.', de: 'v. Chr.', fr: 'av. J.-C.',
    it: 'a.C.', ru: 'до н. э.', zh: '公元前', ja: '紀元前', ko: '기원전',
  }
  const suffix = eraLabels[languageCode] ?? 'BCE'

  if (date.year < 0) {
    if (isEastAsian) return `${suffix}${formattedYear}年 ${monthName} ${date.day}`
    if (languageCode === 'pt') return `${date.day} de ${monthName} de ${formattedYear} ${suffix}`
    return isEn
      ? `${monthName} ${date.day}, ${formattedYear} ${suffix}`
      : `${date.day} ${monthName} ${formattedYear} ${suffix}`
  }

  if (isEastAsian) return `${formattedYear}年 ${monthName} ${date.day}`
  if (languageCode === 'pt') return `${date.day} de ${monthName} de ${formattedYear}`
  return isEn
    ? `${monthName} ${date.day}, ${formattedYear}`
    : `${date.day} ${monthName} ${formattedYear}`
}

export function formatYear(year: number, lang: string = 'pt'): string {
  const locale = lang === 'pt' ? 'pt-BR' : lang
  const languageCode = locale.split('-')[0] ?? 'en'
  const formattedYear = new Intl.NumberFormat(locale).format(Math.abs(year))
  if (year >= 0) return formattedYear

  const eraLabels: Record<string, string> = {
    en: 'BCE', pt: 'a.C.', es: 'a. C.', de: 'v. Chr.', fr: 'av. J.-C.',
    it: 'a.C.', ru: 'до н. э.', zh: '公元前', ja: '紀元前', ko: '기원전',
  }
  const era = eraLabels[languageCode] ?? 'BCE'
  return /^(zh|ja|ko)$/.test(languageCode)
    ? `${era}${formattedYear}年`
    : `${formattedYear} ${era}`
}
