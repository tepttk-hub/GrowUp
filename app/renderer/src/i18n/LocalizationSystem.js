/**
 * LocalizationSystem.js
 * Centralized i18n localization manager for GROWUP.
 * Supports pt-BR (default), en, and es.
 */

import { TRANSLATIONS } from "./translations.js";

export class LocalizationSystem {
  static currentLanguage = "pt-BR";

  static setLanguage(lang) {
    if (TRANSLATIONS[lang]) {
      this.currentLanguage = lang;
      localStorage.setItem("growup_language", lang);
      this.updateDOM();
      return true;
    }
    return false;
  }

  static getLanguage() {
    const saved = localStorage.getItem("growup_language");
    if (saved && TRANSLATIONS[saved]) {
      this.currentLanguage = saved;
    }
    return this.currentLanguage;
  }

  static t(key, fallback = "") {
    const lang = this.getLanguage();
    const dict = TRANSLATIONS[lang] || TRANSLATIONS["pt-BR"];
    if (dict && dict[key] !== undefined) {
      return dict[key];
    }
    // Fallback to en, then pt-BR
    const enDict = TRANSLATIONS["en"];
    if (enDict && enDict[key] !== undefined) {
      return enDict[key];
    }
    return fallback || key;
  }

  static updateDOM() {
    if (typeof document === "undefined") return;
    const elements = document.querySelectorAll("[data-i18n]");
    elements.forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (key) {
        el.innerText = this.t(key, el.innerText);
      }
    });
  }
}
