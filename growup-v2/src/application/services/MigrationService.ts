import type { GameState, TimelineEntry } from '../../domain/GameState'
import type { SimulationDate } from '../../domain/time/SimulationDate'
import type {
  CitizenshipRecord,
  CitizenshipType,
  MigrationMotive,
  MigrationRecord,
  MigrationScope,
  MigrationState,
  MigrationType,
  ResidenceStatus,
} from '../../domain/migration/MigrationDefinition'
import { citiesFor, findCity } from '../../domain/world/CityCatalog'
import { applyBalanceDelta } from '../../domain/finances/FinanceRules'
import { ERA_DEFINITIONS } from '../../domain/eras/EraDefinition'
import { MODE_DEFINITIONS, type GameModeId } from '../../domain/modes/ModeDefinition'

export interface MigrateParams {
  targetCountryId: string
  targetCityId?: string
  type: MigrationType
  motive: MigrationMotive
  scope: MigrationScope
  status: ResidenceStatus
  familyMemberIds?: string[]
  historicalContext?: string
}

export interface MigrationResult {
  success: boolean
  newState?: GameState
  error?: string
  logMessage?: string
}

export class MigrationService {
  static estimateRelocationCost(state: GameState, params: Pick<MigrateParams, 'targetCountryId' | 'scope' | 'status'>): number {
    if (state.eraId === 'stone_age' || params.status === 'refugee') return 0
    const destination = citiesFor(params.targetCountryId, state.simulation.currentDate.year)[0]
    const scopeMultiplier = params.scope === 'individual' ? 1 : params.scope === 'family_partial' ? 1.8 : 2.5
    const documentCost = params.status === 'student_visa' ? 350 : params.status === 'work_visa' ? 500 : 700
    return Math.round((documentCost + (destination?.costOfLiving ?? 50) * 8) * scopeMultiplier)
  }

  static getMigrationEligibility(state: GameState, params: Pick<MigrateParams, 'scope' | 'familyMemberIds'>): { allowed: boolean; reason?: string } {
    const age = state.simulation.exactAge.years
    if (age >= 18) return { allowed: true }
    if (params.scope === 'individual') return { allowed: false, reason: 'Menores de 18 anos não podem se mudar sozinhos para outro país.' }
    const guardianIds = new Set(params.familyMemberIds ?? [])
    const hasGuardian = state.npcs.some(npc => guardianIds.has(npc.id) && npc.status === 'alive' && ['parent', 'grandparent'].includes(npc.relation))
    return hasGuardian
      ? { allowed: true }
      : { allowed: false, reason: 'A mudança de um menor precisa incluir pai, mãe ou responsável vivo.' }
  }

  static getNaturalizationEligibility(state: GameState): { allowed: boolean; reason?: string; residenceYears: number } {
    const migration = state.migration || this.createInitialState(state.character.countryId, state.simulation.currentDate)
    const current = state.simulation.currentDate
    const since = migration.residenceSince
    let residenceYears = current.year - since.year
    if (current.month < since.month || (current.month === since.month && current.day < since.day)) residenceYears--
    residenceYears = Math.max(0, residenceYears)
    if (state.simulation.exactAge.years < 18) return { allowed: false, reason: 'A solicitação individual exige 18 anos.', residenceYears }
    if (residenceYears < 5) return { allowed: false, reason: `Residência insuficiente: ${residenceYears}/5 anos completos.`, residenceYears }
    return { allowed: true, residenceYears }
  }

  /**
   * Initializes safe default migration state for a newborn character.
   */
  static createInitialState(
    birthCountryId: string,
    currentDate: SimulationDate,
    heritageCountries: string[] = [],
    birthCityId?: string,
  ): MigrationState {
    const primaryCitizenship: CitizenshipRecord = {
      countryId: birthCountryId,
      type: 'birth_right',
      acquiredAt: { ...currentDate },
      isPrimary: true,
    }

    const citizenships: CitizenshipRecord[] = [primaryCitizenship]

    // Add Jus Sanguinis blood right citizenships from parents' heritage
    for (const heritage of heritageCountries) {
      if (heritage && heritage !== birthCountryId && !citizenships.some(c => c.countryId === heritage)) {
        citizenships.push({
          countryId: heritage,
          type: 'blood_right',
          acquiredAt: { ...currentDate },
          isPrimary: false,
        })
      }
    }

    const nationalities = Array.from(new Set([birthCountryId, ...heritageCountries].filter(Boolean)))

    return {
      birthCountryId,
      birthCityId,
      currentCountryId: birthCountryId,
      currentCityId: birthCityId,
      residenceStatus: 'citizen',
      residenceSince: { ...currentDate },
      citizenships,
      nationalities,
      history: [],
    }
  }

  /**
   * Performs migration to a new country or city.
   */
  static migrate(state: GameState, params: MigrateParams): MigrationResult {
    if (state.status !== 'active') {
      return { success: false, error: 'Character is not alive' }
    }
    if ((state.legal?.incarceratedUntilDay ?? 0) > state.simulation.dayOfSimulation) return { success: false, error: 'Você não pode se mudar enquanto cumpre uma sentença.' }
    if (state.legal?.underInvestigation && params.status !== 'refugee') return { success: false, error: 'Uma investigação em andamento impede a emissão de novos documentos migratórios.' }

    const eligibility = this.getMigrationEligibility(state, params)
    if (!eligibility.allowed) return { success: false, error: eligibility.reason }

    const historicalCountries = MODE_DEFINITIONS[state.modeId as GameModeId]?.availableCountryIds ?? ERA_DEFINITIONS.find(era => era.id === state.eraId)?.availableCountryIds ?? []
    if (state.eraId !== 'stone_age' && !historicalCountries.includes(params.targetCountryId)) return { success: false, error: 'Este país não está disponível no período histórico atual.' }

    const targetCities = state.eraId === 'stone_age' ? [] : citiesFor(params.targetCountryId, state.simulation.currentDate.year)
    if (state.eraId !== 'stone_age' && !targetCities.length) return { success: false, error: 'O destino não está disponível neste período histórico.' }
    if (params.targetCityId) {
      const requestedCity = findCity(params.targetCityId)
      if (!requestedCity || requestedCity.countryId !== params.targetCountryId || !targetCities.some(city => city.id === requestedCity.id)) {
        return { success: false, error: 'A cidade escolhida não pertence ao destino ou não existe neste período.' }
      }
    }

    const isAlreadyCitizen = state.migration?.citizenships.some(citizenship => citizenship.countryId === params.targetCountryId) ?? false
    if (params.status === 'work_visa' && !isAlreadyCitizen && !state.eventFlags.includes(`foreign_job_offer_${params.targetCountryId}`)) {
      return { success: false, error: 'Consiga primeiro uma oferta de trabalho no país de destino pelo telefone.' }
    }
    if (params.status === 'student_visa' && !isAlreadyCitizen && !(state.education.isEnrolled && state.education.level === 'higher')) {
      return { success: false, error: 'O visto de estudante exige matrícula ativa no ensino superior.' }
    }
    if (params.status === 'permanent_resident' && !isAlreadyCitizen) {
      return { success: false, error: 'Residência permanente não é concedida na primeira mudança. Comece com um visto temporário.' }
    }
    if (params.motive === 'marriage' && !isAlreadyCitizen) {
      const partner = state.npcs.find(npc => npc.id === state.relationships.romanticPartnerId && npc.status === 'alive')
      if (!partner || partner.countryId !== params.targetCountryId) return { success: false, error: 'A rota por casamento exige um cônjuge ativo ligado ao país de destino.' }
    }
    if (params.motive === 'family_reunion' && !isAlreadyCitizen && !state.npcs.some(npc => npc.status === 'alive' && ['parent', 'grandparent', 'sibling', 'child'].includes(npc.relation) && npc.countryId === params.targetCountryId)) {
      return { success: false, error: 'A reunião familiar exige um parente próximo vivendo no destino.' }
    }
    if ((params.motive === 'refugee' || params.status === 'refugee') && state.modeId !== 'ww2' && !state.eventFlags.some(flag => flag.includes('war') || flag.includes('persecution') || flag.includes('refugee'))) {
      return { success: false, error: 'Proteção humanitária depende de guerra, perseguição ou outro risco registrado na história.' }
    }

    const relocationCost = this.estimateRelocationCost(state, params)
    if (state.finances.balance < relocationCost) return { success: false, error: `Recursos insuficientes para documentação e instalação. Reserve pelo menos ${relocationCost}.` }

    const prevMigration = state.migration || this.createInitialState(state.character.countryId, state.simulation.currentDate)
    const prevCountry = prevMigration.currentCountryId

    if (prevCountry === params.targetCountryId && prevMigration.currentCityId === params.targetCityId) {
      return { success: false, error: 'Already resident in target location' }
    }

    const currentDate = { ...state.simulation.currentDate }
    const age = state.simulation.exactAge.years
    const targetCityId = params.targetCityId ?? targetCities[0]?.id

    const record: MigrationRecord = {
      id: `mig_${currentDate.year}_${currentDate.month}_${Date.now()}`,
      date: currentDate,
      age,
      fromCountryId: prevCountry,
      fromCityId: prevMigration.currentCityId,
      toCountryId: params.targetCountryId,
      toCityId: targetCityId,
      type: params.type,
      motive: params.motive,
      scope: params.scope,
      status: params.status,
      familyMemberIds: params.familyMemberIds,
      historicalContext: params.historicalContext,
    }

    // Is character already a citizen of target country?
    const isTargetCitizen = prevMigration.citizenships.some(c => c.countryId === params.targetCountryId)
    const finalStatus: ResidenceStatus = isTargetCitizen ? 'citizen' : params.status

    const newMigrationState: MigrationState = {
      ...prevMigration,
      currentCountryId: params.targetCountryId,
      currentCityId: targetCityId,
      residenceStatus: finalStatus,
      residenceSince: currentDate,
      history: [...prevMigration.history, record],
    }

    const timelineEntry: TimelineEntry = {
      id: `tl_mig_${currentDate.year}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      lifeId: state.lifeId,
      occurredAt: currentDate,
      category: 'migration',
      titleKey: `Mudança para ${params.targetCountryId}`,
      descriptionKey: `Você deixou ${prevCountry} e iniciou uma nova etapa em ${params.targetCountryId}, seguindo a rota de ${params.motive}.`,
      metadata: {
        fromCountryId: prevCountry,
        toCountryId: params.targetCountryId,
        motive: params.motive,
        type: params.type,
        scope: params.scope,
      },
    }

    const updatedCharacter = {
      ...state.character,
      countryId: params.targetCountryId,
    }

    // Refresh labor market for the new country
    const updatedWorld = {
      ...state.world,
      jobMarket: {
        vacancies: [],
        lastRefreshYear: currentDate.year - 1, // Force job market refresh
      },
    }

    const newState: GameState = {
      ...state,
      character: updatedCharacter,
      migration: newMigrationState,
      world: updatedWorld,
      timeline: [...state.timeline, timelineEntry],
      finances: relocationCost > 0 ? {
        ...state.finances,
        balance: applyBalanceDelta(state.finances.balance, -relocationCost, age),
        annualExpenses: state.finances.annualExpenses + relocationCost,
        transactions: [...state.finances.transactions, { date: currentDate, description: 'Documentação e instalação no exterior', amount: -relocationCost, type: 'expense' }],
      } : state.finances,
      eventFlags: state.eventFlags.filter(flag => flag !== `foreign_job_offer_${params.targetCountryId}`),
    }

    const logMessage = `Mudança realizada: ${prevCountry} ➔ ${params.targetCountryId} (${params.motive})`

    return {
      success: true,
      newState,
      logMessage,
    }
  }

  /**
   * Grants citizenship to the character (e.g. via naturalization, marriage, or jus sanguinis).
   */
  static grantCitizenship(state: GameState, countryId: string, type: CitizenshipType): GameState {
    const prevMigration = state.migration || this.createInitialState(state.character.countryId, state.simulation.currentDate)
    
    if (prevMigration.citizenships.some(c => c.countryId === countryId)) {
      return state // Already a citizen
    }

    if (type === 'naturalization' && !this.getNaturalizationEligibility(state).allowed) return state

    const currentDate = { ...state.simulation.currentDate }

    const newCitizenship: CitizenshipRecord = {
      countryId,
      type,
      acquiredAt: currentDate,
      isPrimary: false,
    }

    const isCurrentCountry = prevMigration.currentCountryId === countryId

    const newMigrationState: MigrationState = {
      ...prevMigration,
      residenceStatus: isCurrentCountry ? 'citizen' : prevMigration.residenceStatus,
      citizenships: [...prevMigration.citizenships, newCitizenship],
    }

    const timelineEntry: TimelineEntry = {
      id: `tl_cit_${currentDate.year}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      lifeId: state.lifeId,
      occurredAt: currentDate,
      category: 'citizenship',
      titleKey: `Nova cidadania: ${countryId}`,
      descriptionKey: `O processo de ${type} foi concluído e uma nova cidadania passou a fazer parte da sua história.`,
      metadata: {
        countryId,
        type,
      },
    }

    return {
      ...state,
      migration: newMigrationState,
      timeline: [...state.timeline, timelineEntry],
    }
  }
}
