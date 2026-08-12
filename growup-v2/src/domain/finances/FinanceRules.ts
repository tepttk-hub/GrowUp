export type AgeFinanceTier = 'infant' | 'child' | 'youth' | 'teen' | 'adult'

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
