import type { SteamService, SteamUser, SteamAchievement } from './SteamService'

export class MockSteamService implements SteamService {
  private achievements: Map<string, SteamAchievement> = new Map([
    ['first_birthday', { id: 'first_birthday', unlocked: false }],
    ['school_graduation', { id: 'school_graduation', unlocked: false }],
    ['first_job', { id: 'first_job', unlocked: false }],
    ['millionaire', { id: 'millionaire', unlocked: false }],
    ['signature_name_threepeat', { id: 'signature_name_threepeat', unlocked: false }],
    ['every_event_in_the_multiverse', { id: 'every_event_in_the_multiverse', unlocked: false }],
  ])

  isAvailable(): boolean {
    return true
  }

  async getCurrentUser(): Promise<SteamUser | null> {
    return {
      steamId: '76561197960287930',
      personaName: 'MockPlayer',
    }
  }

  async unlockAchievement(achievementId: string): Promise<boolean> {
    const ach = this.achievements.get(achievementId)
    if (!ach) {
      console.log(`[MockSteam] Unknown achievement: ${achievementId}`)
      return false
    }
    ach.unlocked = true
    ach.unlockTime = Date.now()
    console.log(`[MockSteam] Unlocked achievement: ${achievementId}`)
    return true
  }

  async getAchievements(): Promise<SteamAchievement[]> {
    return Array.from(this.achievements.values())
  }
}
