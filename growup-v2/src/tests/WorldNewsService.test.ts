import { describe, expect, it } from 'vitest'
import { startNewLife } from '../application/services/NewLifeService'
import { getWorldNews } from '../application/services/WorldNewsService'

describe('Living world news', () => {
  it('turns economy and public consequences into readable current news', () => {
    const state = startNewLife({ modeId: 'normal', eraId: 'contemporary_age', birthYear: 1990 })
    const news = getWorldNews({ ...state, legal: { ...state.legal, criminalRecord: true } }, key => key)
    expect(news.some(item => item.id.startsWith('economy-'))).toBe(true)
    expect(news.some(item => item.id.startsWith('public-record-'))).toBe(true)
    expect(news.every(item => !item.headline.includes('.headline'))).toBe(true)
  })
})
