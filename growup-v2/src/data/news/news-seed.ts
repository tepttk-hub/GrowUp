import type { NewsItem } from '../../domain/news/NewsDefinition'

export const NEWS_SEED: NewsItem[] = [
  // Stone Age
  { id: 'news_stone_mammoth', headlineKey: 'news.stone.mammoth.headline', bodyKey: 'news.stone.mammoth.body',
    eraIds: ['stone_age'], format: 'rumor' },
  { id: 'news_stone_fire', headlineKey: 'news.stone.fire.headline', bodyKey: 'news.stone.fire.body',
    eraIds: ['stone_age'], format: 'rumor' },
  { id: 'news_stone_rival_tribe', headlineKey: 'news.stone.tribe.headline', bodyKey: 'news.stone.tribe.body',
    eraIds: ['stone_age'], format: 'rumor' },
  // Ancient Age
  { id: 'news_ancient_war', headlineKey: 'news.ancient.war.headline', bodyKey: 'news.ancient.war.body',
    eraIds: ['ancient_age'], format: 'royal_announcement' },
  { id: 'news_ancient_games', headlineKey: 'news.ancient.games.headline', bodyKey: 'news.ancient.games.body',
    eraIds: ['ancient_age'], format: 'royal_announcement' },
  { id: 'news_ancient_philosopher', headlineKey: 'news.ancient.philosopher.headline', bodyKey: 'news.ancient.philosopher.body',
    eraIds: ['ancient_age'], format: 'royal_announcement' },
  // Middle Ages
  { id: 'news_medieval_plague', headlineKey: 'news.medieval.plague.headline', bodyKey: 'news.medieval.plague.body',
    eraIds: ['middle_ages'], format: 'town_crier' },
  { id: 'news_medieval_tournament', headlineKey: 'news.medieval.tournament.headline', bodyKey: 'news.medieval.tournament.body',
    eraIds: ['middle_ages'], format: 'town_crier' },
  { id: 'news_medieval_dragon', headlineKey: 'news.medieval.dragon.headline', bodyKey: 'news.medieval.dragon.body',
    eraIds: ['middle_ages'], format: 'town_crier' },
  // Exploration Age
  { id: 'news_explore_new_land', headlineKey: 'news.explore.newland.headline', bodyKey: 'news.explore.newland.body',
    eraIds: ['exploration_age'], format: 'port_report' },
  { id: 'news_explore_pirate', headlineKey: 'news.explore.pirate.headline', bodyKey: 'news.explore.pirate.body',
    eraIds: ['exploration_age'], format: 'port_report' },
  { id: 'news_explore_spice', headlineKey: 'news.explore.spice.headline', bodyKey: 'news.explore.spice.body',
    eraIds: ['exploration_age'], format: 'port_report' },
  // Modern Age
  { id: 'news_modern_strike', headlineKey: 'news.modern.strike.headline', bodyKey: 'news.modern.strike.body',
    eraIds: ['modern_age'], format: 'newspaper' },
  { id: 'news_modern_invention', headlineKey: 'news.modern.invention.headline', bodyKey: 'news.modern.invention.body',
    eraIds: ['modern_age'], format: 'newspaper' },
  { id: 'news_modern_election', headlineKey: 'news.modern.election.headline', bodyKey: 'news.modern.election.body',
    eraIds: ['modern_age'], format: 'newspaper' },
  // WW2
  { id: 'news_ww2_battle', headlineKey: 'news.ww2.battle.headline', bodyKey: 'news.ww2.battle.body',
    eraIds: ['contemporary_age'], format: 'radio', year: 1942 },
  { id: 'news_ww2_rations', headlineKey: 'news.ww2.rations.headline', bodyKey: 'news.ww2.rations.body',
    eraIds: ['contemporary_age'], format: 'radio', year: 1941 },
  { id: 'news_ww2_victory', headlineKey: 'news.ww2.victory.headline', bodyKey: 'news.ww2.victory.body',
    eraIds: ['contemporary_age'], format: 'radio', year: 1945 },
  // Contemporary
  { id: 'news_modern_social', headlineKey: 'news.contemporary.social.headline', bodyKey: 'news.contemporary.social.body',
    eraIds: ['contemporary_age'], format: 'digital' },
  { id: 'news_modern_tech', headlineKey: 'news.contemporary.tech.headline', bodyKey: 'news.contemporary.tech.body',
    eraIds: ['contemporary_age'], format: 'digital' },
  { id: 'news_modern_sports', headlineKey: 'news.contemporary.sports.headline', bodyKey: 'news.contemporary.sports.body',
    eraIds: ['contemporary_age'], format: 'digital' },
]
