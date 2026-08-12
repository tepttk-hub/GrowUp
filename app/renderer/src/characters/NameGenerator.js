/**
 * NameGenerator.js
 * Seeded, culture, era, and country-based name generator for GROWUP.
 * Prevents name repetition within immediate families and enforces regional surname conventions.
 */

export class NameGenerator {
  // Diverse seed pools by culture/era
  static FIRST_NAMES = {
    male: {
      stone_age: ["Ugg", "Karr", "Trog", "Grok", "Brak", "Oakh", "Varn", "Krom"],
      ancient_age: ["Marcus", "Lucius", "Titus", "Aurelius", "Ramses", "Pericles", "Cassius", "Leonidas"],
      middle_ages: ["Godfroi", "Balian", "Aldous", "Cedric", "Eadric", "Thierri", "Guillaume", "Aethelred"],
      exploration_age: ["Diogo", "Gaspar", "Estêvão", "Afonso", "Rodrigo", "Baltazar", "Gonçalo", "Fernão"],
      modern_age: ["Wilhelm", "Heinrich", "Thomas", "Charles", "Otto", "Edward", "Joaquim", "Guillermo"],
      contemporary_age: ["Gabriel", "Lucas", "Mateus", "Enzo", "Rafael", "Kenji", "Liam", "Noah", "Julien"]
    },
    female: {
      stone_age: ["Ayla", "Nala", "Kaya", "Vera", "Lura", "Tora", "Mina", "Sura"],
      ancient_age: ["Julia", "Livia", "Cornelia", "Cleopatra", "Athena", "Hypatia", "Valeria", "Octavia"],
      middle_ages: ["Isolde", "Genevieve", "Eleanor", "Aveline", "Matilda", "Beatrix", "Adelaide", "Rowena"],
      exploration_age: ["Inês", "Catarina", "Leonor", "Beatriz", "Isabel", "Joana", "Guiomar", "Branca"],
      modern_age: ["Clara", "Ada", "Charlotte", "Frieda", "Amelia", "Victoria", "Francisca", "Florence"],
      contemporary_age: ["Sofia", "Isabella", "Alice", "Camila", "Maya", "Yuki", "Chloe", "Emma", "Olivia"]
    }
  };

  static SURNAMES = {
    stone_age: ["do Rio", "da Caverna", "da Rocha", "da Peste", "do Urso", "da Floresta"],
    ancient_age: ["Flavius", "Claudius", "Julius", "Ptolemaios", "Cornelius", "Valerius"],
    middle_ages: ["de Valois", "Montague", "Blackwood", "Lancaster", "de Bourbon", "Ironwood"],
    exploration_age: ["Albuquerque", "Magalhães", "Caminha", "Saldanha", "Cabral", "Coelho"],
    modern_age: ["Schmidt", "Miller", "Smith", "Dupont", "Schneider", "Wagner"],
    contemporary_age: ["Silva", "Santos", "Oliveira", "Souza", "Pereira", "Costa", "Rodrigues", "Almeida", "Tanaka", "Martin"]
  };

  /**
   * Deterministic simple hash PRNG from seed string.
   */
  static pseudoRandom(seedStr) {
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = (hash << 5) - hash + seedStr.charCodeAt(i);
      hash |= 0;
    }
    const x = Math.sin(hash++) * 10000;
    return x - Math.floor(x);
  }

  /**
   * Generate a unique first name given parameters and existing family names.
   */
  static generateFirstName(gender, eraId = "contemporary_age", existingNames = [], seed = null) {
    const pool = (this.FIRST_NAMES[gender] && this.FIRST_NAMES[gender][eraId]) || 
                 this.FIRST_NAMES[gender].contemporary_age;

    const available = pool.filter(n => !existingNames.includes(n));
    const targetPool = available.length > 0 ? available : pool;

    let index;
    if (seed !== null) {
      const rand = this.pseudoRandom(`${seed}_fname_${existingNames.length}`);
      index = Math.floor(rand * targetPool.length);
    } else {
      index = Math.floor(Math.random() * targetPool.length);
    }

    return targetPool[index];
  }

  /**
   * Generate a surname.
   */
  static generateSurname(eraId = "contemporary_age", seed = null) {
    const pool = this.SURNAMES[eraId] || this.SURNAMES.contemporary_age;
    let index;
    if (seed !== null) {
      const rand = this.pseudoRandom(`${seed}_sname`);
      index = Math.floor(rand * pool.length);
    } else {
      index = Math.floor(Math.random() * pool.length);
    }
    return pool[index];
  }
}
