import { describe, it, expect } from 'vitest'
import { ERA_DEFINITIONS } from '../domain/eras/EraDefinition'
import { formatDate, formatYear } from '../domain/time/SimulationDate'
import { calculateExactAge } from '../domain/time/ExactAge'

describe('Historical Years', () => {
  it('has birth year range for prehistory', () => {
    const era = ERA_DEFINITIONS.find(e => e.id === 'stone_age')!
    expect(era.birthYearRange.minimumBirthYear).toBe(-10000)
    expect(era.birthYearRange.maximumBirthYear).toBe(-3500)
  })

  it('formats BCE dates correctly in English', () => {
    expect(formatDate({ year: -5000, month: 1, day: 1 }, 'en')).toBe('Jan 1, 5,000 BCE')
  })

  it('formats BCE dates correctly in Portuguese', () => {
    expect(formatDate({ year: -5000, month: 1, day: 1 }, 'pt')).toBe('1 de Jan de 5.000 a.C.')
  })

  it('formats standalone historical years in the active language', () => {
    expect(formatYear(-5000, 'de')).toBe('5.000 v. Chr.')
    expect(formatYear(-5000, 'ja')).toBe('紀元前5,000年')
    expect(formatYear(1945, 'pt')).toBe('1.945')
  })

  it('calculates exact age across BCE/CE without inventing year zero', () => {
    expect(calculateExactAge(
      { year: -1, month: 1, day: 1 },
      { year: 1, month: 1, day: 1 },
    )).toEqual({ years: 1, months: 0, days: 0 })
  })
})
