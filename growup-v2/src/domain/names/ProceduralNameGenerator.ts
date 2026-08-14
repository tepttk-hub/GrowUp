import type { GeneratedNameResult, ReliabilityTag } from './NameEngineTypes'

const CONSONANTS = ['k', 't', 'p', 'm', 'n', 'r', 'g', 'b', 'd', 's', 'th', 'kr', 'gor', 'v', 'z']
const VOWELS = ['a', 'o', 'u', 'i', 'e', 'ah', 'uk', 'or']
const CLAN_SUFFIXES = ['-Kha', '-Uruk', '-Ghar', '-Mor', '-Tar', '-Vor', '-Zar']

function pickRandom<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)]!
}

export class ProceduralNameGenerator {
  /**
   * Generates deterministic phonological syllabic names for Prehistory / Stone Age.
   * Patterns: CV, CVC, CVCV, CV-CV, CVCVC
   */
  static generateStoneAgeName(
    _gender: 'male' | 'female',
    rng: () => number,
    familySurname?: string
  ): GeneratedNameResult {
    const pattern = Math.floor(rng() * 4)

    let givenName = ''
    const c1 = pickRandom(CONSONANTS, rng)
    const v1 = pickRandom(VOWELS, rng)
    const c2 = pickRandom(CONSONANTS, rng)
    const v2 = pickRandom(VOWELS, rng)

    switch (pattern) {
      case 0: // CVCV (e.g. Kora, Tuga, Uko)
        givenName = `${c1}${v1}${c2}${v2}`
        break
      case 1: // CVC (e.g. Grom, Mog, Tor)
        givenName = `${c1}${v1}${c2}`
        break
      case 2: // CV-CV (e.g. Ka-Mor, Tu-Ghar)
        givenName = `${c1}${v1}-${c2}${v2}`
        break
      default: // CVCVC (e.g. Kragor, Malok)
        givenName = `${c1}${v1}${c2}${v2}${pickRandom(CONSONANTS, rng)}`
        break
    }

    // Capitalize first letter
    givenName = givenName.charAt(0).toUpperCase() + givenName.slice(1)

    const clanName = familySurname || `${pickRandom(['Tribo ', 'Clã '], rng)}${givenName.slice(0, 3)}${pickRandom(CLAN_SUFFIXES, rng)}`

    const reliability: ReliabilityTag = rng() > 0.5 ? 'PROCEDURAL' : 'RECONSTRUCTED'

    return {
      name: givenName,
      surname: clanName,
      fullName: `${givenName} (${clanName})`,
      macroEra: 'stone_age',
      reliability,
      namingSystem: 'tribal_syllabic',
      culture: 'prehistoric_tribal',
      provenance: 'Reconstrução Fonológica Procedural Pré-Histórica',
    }
  }
}
