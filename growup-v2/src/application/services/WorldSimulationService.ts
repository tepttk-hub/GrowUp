import type { GameState } from '../../domain/GameState'
import { technologiesForYear } from '../../domain/world/WorldState'

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

/** Updates close NPCs monthly, known NPCs yearly and background NPCs only on multi-year boundaries. */
export function simulatePersistentWorld(state: GameState, days: number, random: () => number = Math.random): GameState {
  const year = state.simulation.currentDate.year
  const yearsElapsed = Math.max(days / 365, 1 / 12)
  const npcs = state.npcs.map(npc => {
    const due = npc.simulationTier === 'close' || (npc.simulationTier === 'known' && npc.lastSimulatedYear !== year) || (npc.simulationTier === 'background' && year % 5 === 0 && npc.lastSimulatedYear !== year)
    if (!due || npc.status !== 'alive') return npc
    const ambition = npc.personality.conscientiousness / 100
    const careerChance = (.08 + ambition * .18) * yearsElapsed
    const jobId = !npc.jobId && random() < careerChance ? 'employed_generic' : npc.jobId
    const financialDelta = (random() - .45 + ambition * .12) * 8 * yearsElapsed
    return { ...npc, jobId, financialSituation: clamp((npc.financialSituation ?? 50) + financialDelta, 0, 100), lastSimulatedYear: year }
  })

  const economyNoise = (random() - .5) * 1.5
  const economy = {
    ...state.world.economy,
    inflationIndex: Math.max(10, state.world.economy.inflationIndex * (1 + (2.5 + economyNoise) / 100 * yearsElapsed)),
    costOfLivingIndex: Math.max(10, state.world.economy.costOfLivingIndex * (1 + (2.2 + economyNoise) / 100 * yearsElapsed)),
    wageIndex: Math.max(10, state.world.economy.wageIndex * (1 + (1.8 + economyNoise) / 100 * yearsElapsed)),
    unemploymentRate: clamp(state.world.economy.unemploymentRate + economyNoise * yearsElapsed, 2, 30),
    growthRate: clamp(state.world.economy.growthRate + economyNoise / 2, -10, 12),
  }
  return { ...state, npcs, world: { ...state.world, economy, availableTechnologies: technologiesForYear(year), lastSimulatedYear: year } }
}
