export type AgeFinanceTier = 'infant' | 'child' | 'youth' | 'teen' | 'adult'

export type SocialClassId = 'poor' | 'middle' | 'wealthy' | 'nobility'

export interface StartingBalanceRange {
  readonly minimum: number
  readonly maximum: number
}

/**
 * Single source of truth for starting resources. UI copy may describe these
 * tiers without revealing the exact roll used for a particular life.
 */
export const STARTING_BALANCE_RANGES: Record<SocialClassId, StartingBalanceRange> = {
  poor: { minimum: 0, maximum: 9_999 },
  middle: { minimum: 12_000, maximum: 90_000 },
  wealthy: { minimum: 100_000, maximum: 1_000_000 },
  nobility: { minimum: 500_000, maximum: 3_000_000 },
}

/** Single configurable floor used by every system that can change money. */
export const MINIMUM_ADULT_BALANCE = -500

export function applyBalanceDelta(current: number, delta: number, ageYears: number): number {
  const floor = ageYears < 18 ? 0 : MINIMUM_ADULT_BALANCE
  return Math.max(floor, current + delta)
}

export function rollStartingBalance(
  socialClass: SocialClassId,
  random: () => number = Math.random,
): number {
  const range = STARTING_BALANCE_RANGES[socialClass]
  const normalizedRoll = Math.max(0, Math.min(0.999999999999, random()))
  return range.minimum + Math.floor(normalizedRoll * (range.maximum - range.minimum + 1))
}

export interface FinanceTierRules {
  tier: AgeFinanceTier
  canEarnSalary: boolean
  canTakeLoans: boolean
  canHaveDebt: boolean
  canHaveCredit: boolean
  maxSpendableBalance: number | null // null = unlimited
  incomeSource: 'none' | 'allowance' | 'employment' | 'full'
}

export function getFinanceTier(ageYears: number): FinanceTierRules {
  if (ageYears <= 5) return {
    tier: 'infant', canEarnSalary: false, canTakeLoans: false,
    canHaveDebt: false, canHaveCredit: false, maxSpendableBalance: 0, incomeSource: 'none',
  }
  if (ageYears <= 12) return {
    tier: 'child', canEarnSalary: false, canTakeLoans: false,
    canHaveDebt: false, canHaveCredit: false, maxSpendableBalance: 50, incomeSource: 'allowance',
  }
  if (ageYears <= 15) return {
    tier: 'youth', canEarnSalary: false, canTakeLoans: false,
    canHaveDebt: false, canHaveCredit: false, maxSpendableBalance: 200, incomeSource: 'allowance',
  }
  if (ageYears <= 17) return {
    tier: 'teen', canEarnSalary: true, canTakeLoans: false,
    canHaveDebt: false, canHaveCredit: false, maxSpendableBalance: null, incomeSource: 'employment',
  }
  return {
    tier: 'adult', canEarnSalary: true, canTakeLoans: true,
    canHaveDebt: true, canHaveCredit: true, maxSpendableBalance: null, incomeSource: 'full',
  }
}

export function isEmploymentUnlocked(ageYears: number): boolean {
  return ageYears >= 16
}

export function calculateMonthlyTax(salary: number, eraId: string): number {
  // Modern eras: 20% tax; historical: 10% tribute/tithe
  const modernEras = ['contemporary_age', 'modern_age']
  const rate = modernEras.includes(eraId) ? 0.20 : 0.10
  return Math.floor(salary * rate)
}
