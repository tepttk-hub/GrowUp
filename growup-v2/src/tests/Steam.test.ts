import { describe, it, expect } from 'vitest'
import { MockSteamService } from '../infrastructure/steam/MockSteamService'
import { DisabledSteamService } from '../infrastructure/steam/DisabledSteamService'

describe('Steam Integration Services', () => {
  describe('MockSteamService', () => {
    it('reports available as true', () => {
      const steam = new MockSteamService()
      expect(steam.isAvailable()).toBe(true)
    })

    it('returns mock user', async () => {
      const steam = new MockSteamService()
      const user = await steam.getCurrentUser()
      expect(user).not.toBeNull()
      expect(user?.personaName).toBe('MockPlayer')
    })

    it('unlocks valid achievement', async () => {
      const steam = new MockSteamService()
      const success = await steam.unlockAchievement('first_birthday')
      expect(success).toBe(true)
      const achievements = await steam.getAchievements()
      const ach = achievements.find(a => a.id === 'first_birthday')
      expect(ach?.unlocked).toBe(true)
    })

    it('returns false for unknown achievement', async () => {
      const steam = new MockSteamService()
      const success = await steam.unlockAchievement('non_existent')
      expect(success).toBe(false)
    })
  })

  describe('DisabledSteamService', () => {
    it('reports available as false', () => {
      const steam = new DisabledSteamService()
      expect(steam.isAvailable()).toBe(false)
    })

    it('returns null user without error', async () => {
      const steam = new DisabledSteamService()
      const user = await steam.getCurrentUser()
      expect(user).toBeNull()
    })

    it('gracefully fails achievement unlocks', async () => {
      const steam = new DisabledSteamService()
      const success = await steam.unlockAchievement('first_birthday')
      expect(success).toBe(false)
    })
  })
})
