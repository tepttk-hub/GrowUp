import { v4 as uuidv4 } from 'uuid'
import type { GameState, CharacterState } from '../../domain/GameState'
import {
  CURRENT_SCHEMA_VERSION,
} from '../../domain/GameState'
import type { SimulationDate } from '../../domain/time/SimulationDate'
import { calculateExactAge } from '../../domain/time/ExactAge'
import type { GameModeId } from '../../domain/modes/ModeDefinition'
import { MODE_DEFINITIONS } from '../../domain/modes/ModeDefinition'

export interface NewLifeConfig {
  modeId: GameModeId
  eraId?: string
  characterName?: string
  characterSurname?: string
  gender?: 'male' | 'female'
  countryId?: string
  socialClass?: CharacterState['socialClass']
  familyType?: CharacterState['familyType']
  birthYear?: number
}

export function startNewLife(config: NewLifeConfig): GameState {
  const mode = MODE_DEFINITIONS[config.modeId]
  if (!mode) throw new Error(`Unknown mode: ${config.modeId}`)

  const lifeId = uuidv4()
  const modeId = config.modeId
  const eraId = mode.fixedEraId ?? config.eraId

  const birthYear = mode.fixedStartYear ?? config.birthYear ?? 1990
  const birthDate: SimulationDate = { year: birthYear, month: 1, day: 1 }
  const startDate: SimulationDate = { year: birthYear, month: 1, day: 1 }

  const charName = config.characterName?.trim() || 'Alex'
  const charSurname = config.characterSurname?.trim() || ''

  const character: CharacterState = {
    name: charName,
    surname: charSurname,
    gender: config.gender ?? 'male',
    birthDate,
    countryId: config.countryId ?? mode.availableCountryIds?.[0] ?? 'brazil',
    socialClass: config.socialClass ?? 'middle',
    familyType: config.familyType ?? 'small',
    attributes: {
      health: 100,
      happiness: 80,
      intelligence: 50,
      looks: 60,
      fame: 0,
    },
  }

  const exactAge = calculateExactAge(birthDate, startDate)

  const fullName = charSurname ? `${charName} ${charSurname}` : charName

  const birthEntry = {
    id: uuidv4(),
    lifeId,
    occurredAt: { ...startDate },
    category: 'birth',
    titleKey: 'timeline.birth.title',
    descriptionKey: 'timeline.birth.description',
    metadata: {
      name: fullName,
      country: character.countryId,
    },
  }

  const state: GameState = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    lifeId,
    modeId,
    eraId,
    character,
    family: { members: [] },
    simulation: {
      currentDate: { ...startDate },
      exactAge,
      dayOfSimulation: 0,
    },
    education: {
      isEnrolled: false,
      level: 'none',
      progress: 0,
    },
    activities: { activeActivityIds: [] },
    habits: { habits: {} },
    skills: { skills: {} },
    career: {
      jobId: null,
      jobTitle: null,
      salary: 0,
      performance: 0,
      cooldownDays: 0,
    },
    finances: {
      balance: getSocialClassStartingBalance(character.socialClass),
      annualIncome: 0,
      annualExpenses: 0,
      transactions: [],
    },
    relationships: {
      romanticPartnerId: null,
      friends: [],
    },
    news: { recentHeadlines: [] },
    timeline: [birthEntry],
    seenEventIds: [],
    pendingEvent: undefined,
    achievements: [],
    status: 'active',
  }

  return state
}

function getSocialClassStartingBalance(socialClass: CharacterState['socialClass']): number {
  switch (socialClass) {
    case 'poor': return 100
    case 'middle': return 5000
    case 'wealthy': return 50000
    case 'nobility': return 200000
  }
}
