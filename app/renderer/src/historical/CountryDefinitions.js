/**
 * CountryDefinitions.js
 * Centralized country definitions and validation for GROWUP.
 */

export const WW2_COUNTRIES = [
  { id: "japan", name: "Japão", flag: "🇯🇵", side: "Eixo" },
  { id: "germany", name: "Alemanha", flag: "🇩🇪", side: "Eixo" },
  { id: "italy", name: "Itália", flag: "🇮🇹", side: "Eixo / Partisans" },
  { id: "brazil", name: "Brasil", flag: "🇧🇷", side: "Aliados" },
  { id: "uk", name: "Reino Unido", flag: "🇬🇧", side: "Aliados" },
  { id: "usa", name: "Estados Unidos", flag: "🇺🇸", side: "Aliados" },
  { id: "china", name: "China", flag: "🇨🇳", side: "Aliados" },
  { id: "ussr", name: "União Soviética / Rússia", flag: "🇷🇺", side: "Aliados" },
  { id: "france", name: "França", flag: "🇫🇷", side: "Aliados / Resistência" }
];

export class CountryDefinitions {
  static getWW2Countries() {
    return WW2_COUNTRIES;
  }

  static isValidWW2Country(countryId) {
    return WW2_COUNTRIES.some(c => c.id === countryId);
  }

  static getCountry(countryId) {
    return WW2_COUNTRIES.find(c => c.id === countryId) || { id: countryId, name: countryId, flag: "🌐" };
  }
}
