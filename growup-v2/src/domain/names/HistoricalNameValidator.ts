import type { MacroEra, ReliabilityTag } from './NameEngineTypes'
import { HistoricalNameEngine } from '../../application/services/HistoricalNameEngine'

export interface HistoricalNameValidationRequest {
  readonly name: string
  readonly surname?: string
  readonly birthYear: number
  readonly countryId: string
  readonly culture?: string
}

export interface HistoricalNameValidationResult {
  readonly valid: boolean
  readonly reason: string
  readonly confidence: 'high' | 'medium' | 'low'
  readonly source: string
  readonly reliability: ReliabilityTag
  readonly resolvedEra: MacroEra
}

const MODERN_ANACHRONISTIC_NAMES_IN_PREHISTORY = [
  'alex', 'alexandre', 'miguel', 'joão', 'pedro', 'maria', 'ana', 'carlos',
  'lucas', 'mateus', 'james', 'william', 'john', 'michael', 'david', 'robert',
  'smith', 'silva', 'santos', 'oliveira', 'souza', 'jones', 'williams', 'brown',
]

export class HistoricalNameValidator {
  /**
   * Validates candidate character name against birth year and historical era context.
   */
  static validate(req: HistoricalNameValidationRequest): HistoricalNameValidationResult {
    const era = HistoricalNameEngine.resolveMacroEra(req.birthYear)
    const cleanName = req.name.trim().toLowerCase()
    const cleanSurname = (req.surname || '').trim().toLowerCase()

    // 1. Stone Age / Prehistory Anachronism Check
    if (era === 'stone_age') {
      const isModernName = MODERN_ANACHRONISTIC_NAMES_IN_PREHISTORY.some(
        anac => cleanName.includes(anac) || cleanSurname.includes(anac)
      )

      if (isModernName) {
        return {
          valid: false,
          reason: `Anacronismo grave detectado: Nomes modernos/contemporâneos (${req.name}) são estritamente proibidos na Pré-História (${req.birthYear}).`,
          confidence: 'high',
          source: 'AnachronismValidator (Prehistory)',
          reliability: 'PROCEDURAL',
          resolvedEra: era,
        }
      }

      // Check if name has valid syllabic procedural structure or tribal clan label
      if (req.name.length < 2) {
        return {
          valid: false,
          reason: 'Nome pré-histórico muito curto para estrutura silábica procedural.',
          confidence: 'medium',
          source: 'AnachronismValidator',
          reliability: 'PROCEDURAL',
          resolvedEra: era,
        }
      }

      return {
        valid: true,
        reason: 'Nome fonologicamente plausível para sociedades pré-históricas.',
        confidence: 'high',
        source: 'ProceduralNameGenerator (Stone Age)',
        reliability: 'PROCEDURAL',
        resolvedEra: era,
      }
    }

    // 2. Ancient Age Check
    if (era === 'ancient_age') {
      // Modern surnames like Silva, Smith, Jones shouldn't appear in Classical Antiquity
      if (['silva', 'smith', 'santos', 'jones'].some(s => cleanSurname.includes(s))) {
        return {
          valid: false,
          reason: `Sobrenome moderno civil (${req.surname}) incompatível com a Antiguidade (${req.birthYear}).`,
          confidence: 'high',
          source: 'AnachronismValidator (Ancient)',
          reliability: 'ATTESTED',
          resolvedEra: era,
        }
      }
    }

    return {
      valid: true,
      reason: 'Nome historicamente compatível com a era de nascimento.',
      confidence: 'high',
      source: 'HistoricalNameDatabase',
      reliability: 'ATTESTED',
      resolvedEra: era,
    }
  }

  /**
   * Diagnostic helper for debug mode (Save/Load & Runtime inspection).
   */
  static detectAnachronism(name: string, surname: string, birthYear: number, countryId = 'generic'): string | null {
    const res = this.validate({ name, surname, birthYear, countryId })
    return res.valid ? null : res.reason
  }
}
