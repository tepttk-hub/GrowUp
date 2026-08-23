import { describe, it, expect } from 'vitest'
import { pt } from '../localization/pt'
import { en } from '../localization/en'
import { es } from '../localization/es'
import { STEAM_LANGUAGES } from '../localization/SteamLanguages'
import { de, fr, it as itLocale, ja, ko, ru, zhCN } from '../localization/extendedLocales'
import { translateOrFallback } from '../localization/TranslationFallback'

describe('Localization', () => {
  it('pt has all required base keys', () => {
    expect(pt['menu.new_life']).toBeTruthy()
    expect(pt['menu.continue']).toBeTruthy()
    expect(pt['newlife.title']).toBeTruthy()
    expect(pt['game.stats']).toBeTruthy()
    expect(pt['tab.timeline']).toBeTruthy()
  })

  it('en has all required base keys', () => {
    expect(en['menu.new_life']).toBeTruthy()
    expect(en['menu.continue']).toBeTruthy()
    expect(en['newlife.title']).toBeTruthy()
    expect(en['game.stats']).toBeTruthy()
    expect(en['tab.timeline']).toBeTruthy()
  })

  it('es has all required base keys', () => {
    expect(es['menu.new_life']).toBeTruthy()
    expect(es['menu.continue']).toBeTruthy()
    expect(es['newlife.title']).toBeTruthy()
    expect(es['game.stats']).toBeTruthy()
    expect(es['tab.timeline']).toBeTruthy()
  })

  it('pt translations are in Portuguese (not English)', () => {
    expect(pt['menu.new_life']).toBe('NOVA VIDA')
    expect(pt['menu.continue']).toBe('CONTINUAR')
  })

  it('en translations are in English', () => {
    expect(en['menu.new_life']).toBe('NEW LIFE')
    expect(en['menu.continue']).toBe('CONTINUE')
  })

  it('es translations are in Spanish', () => {
    expect(es['menu.new_life']).toBe('NUEVA VIDA')
    expect(es['menu.continue']).toBe('CONTINUAR')
  })

  it('all 3 languages have era keys', () => {
    const eras = ['era.stone_age', 'era.ancient_age', 'era.middle_ages', 'era.exploration_age', 'era.modern_age', 'era.contemporary_age']
    for (const era of eras) {
      expect(pt[era]).toBeTruthy()
      expect(en[era]).toBeTruthy()
      expect(es[era]).toBeTruthy()
    }
  })

  it('all 3 languages have country keys', () => {
    const countries = ['country.brazil', 'country.usa', 'country.japan', 'country.germany']
    for (const c of countries) {
      expect(pt[c]).toBeTruthy()
      expect(en[c]).toBeTruthy()
      expect(es[c]).toBeTruthy()
    }
  })

  it('fallback chain: missing es key should have en equivalent', () => {
    // If es misses a key, en should have it
    const key = 'menu.new_life'
    expect(en[key]).toBeTruthy()
    // es has it too in our impl
    expect(es[key]).toBeTruthy()
  })

  it('lists the ten selected launch languages with flags and no duplicate codes', () => {
    expect(STEAM_LANGUAGES).toHaveLength(10)
    expect(new Set(STEAM_LANGUAGES.map(language => language.code)).size).toBe(STEAM_LANGUAGES.length)
    expect(STEAM_LANGUAGES.every(language => language.flag && language.nativeName && language.steamCode)).toBe(true)
  })

  it('ships localized core navigation for all seven expanded languages', () => {
    for (const locale of [zhCN, de, fr, itLocale, ja, ko, ru]) {
      expect(locale['menu.new_life']).toBeTruthy()
      expect(locale['newlife.start']).toBeTruthy()
      expect(locale['settings.language.changed']).toContain('{{language}}')
      expect(locale['tab.career']).toBeTruthy()
      expect(locale['menu.new_life']).not.toBe(en['menu.new_life'])
    }
  })

  it('covers every English interface key in all ten launch locales', () => {
    for (const locale of [pt, en, es, zhCN, de, fr, itLocale, ja, ko, ru]) {
      const missing = Object.keys(en).filter(key => !locale[key] || locale[key] === key)
      expect(missing).toEqual([])
    }
  })

  it('never exposes a technical translation key to the player', () => {
    const missing = (key: string) => key
    expect(translateOrFallback('friend.action.study_together', missing)).toBe('Estudaram juntos')
    expect(translateOrFallback('timeline.unknown_system.some_value', missing)).not.toContain('.')
  })
})
