import type { GameState } from '../../domain/GameState'

interface CurrencyProfile {
  code?: string
  locale: string
  label: string
  icon: string
}

const COUNTRY_CURRENCIES: Record<string, CurrencyProfile> = {
  brazil: { code: 'BRL', locale: 'pt-BR', label: 'real', icon: 'R$' },
  usa: { code: 'USD', locale: 'en-US', label: 'dólar', icon: '$' },
  uk: { code: 'GBP', locale: 'en-GB', label: 'libra', icon: '£' },
  england: { code: 'GBP', locale: 'en-GB', label: 'libra', icon: '£' },
  portugal: { code: 'EUR', locale: 'pt-PT', label: 'euro', icon: '€' },
  france: { code: 'EUR', locale: 'fr-FR', label: 'euro', icon: '€' },
  germany: { code: 'EUR', locale: 'de-DE', label: 'euro', icon: '€' },
  italy: { code: 'EUR', locale: 'it-IT', label: 'euro', icon: '€' },
  spain: { code: 'EUR', locale: 'es-ES', label: 'euro', icon: '€' },
  japan: { code: 'JPY', locale: 'ja-JP', label: 'iene', icon: '¥' },
  china: { code: 'CNY', locale: 'zh-CN', label: 'yuan', icon: '¥' },
  russia: { code: 'RUB', locale: 'ru-RU', label: 'rublo', icon: '₽' },
  ussr: { code: 'RUB', locale: 'ru-RU', label: 'rublo', icon: '₽' },
  canada: { code: 'CAD', locale: 'en-CA', label: 'dólar canadense', icon: 'CA$' },
  australia: { code: 'AUD', locale: 'en-AU', label: 'dólar australiano', icon: 'A$' },
  netherlands: { code: 'EUR', locale: 'nl-NL', label: 'euro', icon: '€' },
  mexico: { code: 'MXN', locale: 'es-MX', label: 'peso mexicano', icon: 'MX$' },
  argentina: { code: 'ARS', locale: 'es-AR', label: 'peso argentino', icon: 'AR$' },
  india: { code: 'INR', locale: 'en-IN', label: 'rupia', icon: '₹' },
  south_africa: { code: 'ZAR', locale: 'en-ZA', label: 'rand', icon: 'R' },
  south_korea: { code: 'KRW', locale: 'ko-KR', label: 'won', icon: '₩' },
  sweden: { code: 'SEK', locale: 'sv-SE', label: 'coroa sueca', icon: 'kr' },
  norway: { code: 'NOK', locale: 'nb-NO', label: 'coroa norueguesa', icon: 'kr' },
  poland: { code: 'PLN', locale: 'pl-PL', label: 'złoty', icon: 'zł' },
  turkey: { code: 'TRY', locale: 'tr-TR', label: 'lira turca', icon: '₺' },
}

type EconomyContext = Pick<GameState, 'eraId' | 'character' | 'migration'> & Partial<Pick<GameState, 'modeId' | 'simulation'>>

export function getCurrencyProfile(state: EconomyContext): CurrencyProfile {
  if (state.eraId === 'stone_age') {
    return { locale: 'pt-BR', label: 'recursos de troca', icon: '◈' }
  }
  const residence = state.migration?.currentCountryId || state.character.countryId
  if (state.modeId === 'ww2' || (state.eraId === 'contemporary_age' && (state.simulation?.currentDate.year ?? 2026) <= 1945)) {
    const wartime: Record<string, CurrencyProfile> = {
      brazil: { locale: 'pt-BR', label: 'mil-réis/cruzeiros', icon: '₢' }, germany: { locale: 'de-DE', label: 'reichsmarks', icon: 'ℛℳ' },
      italy: { locale: 'it-IT', label: 'liras', icon: '₤' }, france: { locale: 'fr-FR', label: 'francos', icon: '₣' },
      ussr: { locale: 'ru-RU', label: 'rublos', icon: '₽' }, russia: { locale: 'ru-RU', label: 'rublos', icon: '₽' },
      china: { locale: 'zh-CN', label: 'yuans', icon: '¥' }, japan: { locale: 'ja-JP', label: 'ienes', icon: '¥' },
      usa: COUNTRY_CURRENCIES.usa!, uk: COUNTRY_CURRENCIES.uk!,
    }
    return wartime[residence] ?? { locale: 'en-US', label: 'moeda de guerra', icon: '¤' }
  }
  if (state.eraId === 'ancient_age') return { locale: 'pt-BR', label: 'moedas e metais', icon: '◉' }
  if (state.eraId === 'middle_ages') return { locale: 'pt-BR', label: 'prata e moedas locais', icon: '✦' }
  if (state.eraId === 'exploration_age') return { locale: 'pt-BR', label: 'moedas da época', icon: '⚜' }
  if (state.eraId === 'modern_age') return { locale: 'pt-BR', label: 'moeda nacional da época', icon: '¤' }
  return COUNTRY_CURRENCIES[residence] ?? { code: 'USD', locale: 'en-US', label: 'moeda local', icon: '$' }
}

export function formatMoney(state: EconomyContext, value: number, compact = false): string {
  const profile = getCurrencyProfile(state)
  const rounded = Math.round(value)
  if (!profile.code) {
    return `${profile.icon} ${new Intl.NumberFormat(profile.locale, { notation: compact ? 'compact' : 'standard', maximumFractionDigits: 0 }).format(rounded)} ${profile.label}`
  }
  return new Intl.NumberFormat(profile.locale, {
    style: 'currency',
    currency: profile.code,
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : 0,
  }).format(rounded)
}
