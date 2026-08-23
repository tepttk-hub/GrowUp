import type { GameState } from '../../domain/GameState'
import { NEWS_SEED } from '../../data/news/news-seed'
import { translateOrFallback } from '../../localization/TranslationFallback'

export interface PresentedNewsItem { id: string; format: string; year?: number; headline: string; body: string }

/** Builds a period-appropriate feed from history plus the simulated world. */
export function getWorldNews(state: GameState, translate: (key: string) => string): PresentedNewsItem[] {
  const eraId = state.eraId ?? 'contemporary_age'
  const year = state.simulation.currentDate.year
  const historical = NEWS_SEED
    .filter(item => item.eraIds.includes(eraId))
    .filter(item => state.modeId === 'ww2' ? item.year !== undefined && item.year <= year : item.year === undefined)
    .slice(-3)
    .map(item => ({ id: item.id, format: item.format, year: item.year, headline: translateOrFallback(item.headlineKey, translate), body: translateOrFallback(item.bodyKey, translate) }))
  const format = eraId === 'stone_age' ? 'rumor' : eraId === 'ancient_age' || eraId === 'middle_ages' ? 'town_crier' : eraId === 'exploration_age' ? 'port_report' : eraId === 'modern_age' ? 'newspaper' : 'digital'
  const economy = state.world.economy
  const dynamic: PresentedNewsItem[] = []
  if (!['stone_age', 'ancient_age'].includes(eraId)) {
    dynamic.push({ id: `economy-${year}`, format, year, headline: economy.growthRate < 0 ? 'Economia local perde força' : economy.growthRate > 3 ? 'Atividade econômica ganha ritmo' : 'Economia atravessa período de estabilidade', body: `O custo de vida está em ${Math.round(economy.costOfLivingIndex)} pontos e o desemprego em ${economy.unemploymentRate.toFixed(1)}%. Famílias e empresas já sentem os efeitos.` })
  }
  const companyStory = [...state.world.companies].sort((a, b) => Math.abs(b.growth) - Math.abs(a.growth))[0]
  if (companyStory) dynamic.push({ id: `company-${companyStory.id}-${year}`, format, year, headline: companyStory.active ? `${companyStory.name} movimenta o mercado` : `${companyStory.name} encerra as atividades`, body: companyStory.active ? `A empresa vive uma variação de ${Math.round(companyStory.growth)}% e emprega ${companyStory.employeeCount} pessoa(s).` : 'Dívidas, custos e demanda insuficiente levaram ao fechamento do negócio.' })
  if (state.legal.criminalRecord) dynamic.push({ id: `public-record-${year}`, format, year, headline: 'Caso judicial repercute na comunidade', body: 'Uma condenação recente reacendeu o debate sobre segurança, reparação e oportunidades depois do cumprimento da pena.' })
  return [...dynamic, ...historical].slice(0, 5)
}
