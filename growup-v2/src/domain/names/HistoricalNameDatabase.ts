import type { MacroEra, NameSystemType, ReliabilityTag } from './NameEngineTypes'

export interface HistoricalCultureEntry {
  era: MacroEra
  culture: string
  namingSystem: NameSystemType
  reliability: ReliabilityTag
  maleNames: string[]
  femaleNames: string[]
  surnames: string[]
  provenance: string
}

export const HISTORICAL_NAME_DATABASE: HistoricalCultureEntry[] = [
  // ANCIENT AGE - ROME (Praenomen + Nomen + Cognomen)
  {
    era: 'ancient_age',
    culture: 'rome',
    namingSystem: 'praenomen_nomen_cognomen',
    reliability: 'ATTESTED',
    maleNames: ['Marcus', 'Gaius', 'Lucius', 'Publius', 'Titus', 'Quintus', 'Tiberius', 'Aulus'],
    femaleNames: ['Julia', 'Cornelia', 'Livia', 'Aemilia', 'Claudia', 'Valeria', 'Tullia', 'Octavia'],
    surnames: ['Julius Caesar', 'Cornelius Scipio', 'Tullius Cicero', 'Claudius Nero', 'Valerius Corvus'],
    provenance: 'Fastes Consulares e Inscrições Epigráficas Romanas Clássicas',
  },

  // ANCIENT AGE - GREECE
  {
    era: 'ancient_age',
    culture: 'greece',
    namingSystem: 'patronymic',
    reliability: 'ATTESTED',
    maleNames: ['Alexander', 'Pericles', 'Leonidas', 'Socrates', 'Demosthenes', 'Themistocles', 'Nikolaos'],
    femaleNames: ['Athena', 'Helena', 'Aspasia', 'Penelope', 'Kassandra', 'Artemisia', 'Irene'],
    surnames: ['de Atenas', 'de Esparta', 'de Tebas', 'de Corinto', 'Filho de Felipe'],
    provenance: 'História de Heródoto e Registros Helênicos Clássicos',
  },

  // ANCIENT AGE - EGYPT
  {
    era: 'ancient_age',
    culture: 'egypt',
    namingSystem: 'given_surname',
    reliability: 'ATTESTED',
    maleNames: ['Ramses', 'Thutmose', 'Amenhotep', 'Pepi', 'Khafra', 'Horus'],
    femaleNames: ['Nefertiti', 'Hatshepsut', 'Cleopatra', 'Nefertari', 'Meritaten'],
    surnames: ['da Casa de Amon', 'do Nilo', 'da Casa Real', 'de Tebas'],
    provenance: 'Inscrições Hieróglifas e Papiros do Antigo Egito',
  },

  // MIDDLE AGES - EUROPE
  {
    era: 'middle_ages',
    culture: 'medieval_europe',
    namingSystem: 'patronymic',
    reliability: 'ATTESTED',
    maleNames: ['Godfrey', 'William', 'Richard', 'Geoffrey', 'Robert', 'Bernard', 'Baldwin', 'Otto'],
    femaleNames: ['Eleanor', 'Matilda', 'Adelaide', 'Isabella', 'Blanche', 'Joan', 'Emma'],
    surnames: ['FitzRobert', 'de Boulogne', 'Ferreiro', 'Padeiro', 'dos Campos', 'de Valois'],
    provenance: 'Cartulários Medievais e Registros Feudais',
  },

  // EXPLORATION AGE - PORTUGAL & BRAZIL
  {
    era: 'exploration_age',
    culture: 'portugal_colonial',
    namingSystem: 'given_surname',
    reliability: 'ATTESTED',
    maleNames: ['Afonso', 'Fernão', 'Gaspar', 'Diogo', 'Gonçalo', 'Pedro', 'Vasco', 'Estêvão'],
    femaleNames: ['Branca', 'Catarina', 'Leonor', 'Filipa', 'Inês', 'Guiomar', 'Violante'],
    surnames: ['Alvares', 'Cabral', 'Caminha', 'Dias', 'Gama', 'Nobrega', 'Sá', 'Sousa'],
    provenance: 'Cartas de Doação da Coroa Portuguesa e Registros Coloniais (1400-1750)',
  },

  // MODERN AGE - 1750-1899
  {
    era: 'modern_age',
    culture: 'modern_global',
    namingSystem: 'given_surname',
    reliability: 'ATTESTED',
    maleNames: ['Joaquim', 'Francisco', 'Manuel', 'Antônio', 'José', 'Bernardo', 'Eduardo', 'Victor'],
    femaleNames: ['Maria', 'Ana', 'Francisca', 'Teresa', 'Antônia', 'Isabel', 'Mariana', 'Carlota'],
    surnames: ['Silva', 'Santos', 'Oliveira', 'Pereira', 'Ferreira', 'Rodrigues', 'Almeida', 'Costa'],
    provenance: 'Registros Civis e Paroquiais do Século XIX (1750-1899)',
  },

  // CONTEMPORARY AGE - 1900+
  {
    era: 'contemporary_age',
    culture: 'contemporary_global',
    namingSystem: 'given_surname',
    reliability: 'ATTESTED',
    maleNames: ['Gabriel', 'Lucas', 'Matheus', 'Enzo', 'Arthur', 'Bernardo', 'Heitor', 'Pedro'],
    femaleNames: ['Sophia', 'Alice', 'Julia', 'Isabella', 'Manuela', 'Laura', 'Luiza', 'Beatriz'],
    surnames: ['Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Alves', 'Pereira'],
    provenance: 'Censo e Registros de Nascimentos Contemporâneos (1900+)',
  },
]
