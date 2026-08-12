export type NewsFormat = 'rumor' | 'town_crier' | 'letter' | 'port_report' | 'royal_announcement' | 'newspaper' | 'radio' | 'television' | 'digital'

export interface NewsItem {
  id: string
  headlineKey: string
  bodyKey: string
  eraIds: string[]
  format: NewsFormat
  year?: number
}

export function getNewsFormat(eraId: string): NewsFormat {
  const formats: Record<string, NewsFormat> = {
    stone_age: 'rumor',
    ancient_age: 'royal_announcement',
    middle_ages: 'town_crier',
    exploration_age: 'port_report',
    modern_age: 'newspaper',
    contemporary_age: 'digital',
    ww2: 'radio',
  }
  return formats[eraId] ?? 'newspaper'
}

export function isNewsUnlocked(ageYears: number): boolean {
  return ageYears >= 6
}
