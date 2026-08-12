import type { SteamService, SteamUser, SteamAchievement } from './SteamService'

export class DisabledSteamService implements SteamService {
  isAvailable(): boolean {
    return false
  }

  async getCurrentUser(): Promise<SteamUser | null> {
    return null
  }

  async unlockAchievement(_achievementId: string): Promise<boolean> {
    return false
  }

  async getAchievements(): Promise<SteamAchievement[]> {
    return []
  }
}
