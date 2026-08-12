export interface SteamUser {
  steamId: string
  personaName: string
}

export interface SteamAchievement {
  id: string
  unlocked: boolean
  unlockTime?: number
}

export interface SteamService {
  isAvailable(): boolean
  getCurrentUser(): Promise<SteamUser | null>
  unlockAchievement(achievementId: string): Promise<boolean>
  getAchievements(): Promise<SteamAchievement[]>
}
