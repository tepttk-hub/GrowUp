import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { pt } from "./pt";
import { en } from "./en";
import { es } from "./es";
import { de, fr, it, ja, ko, ru, zhCN } from './extendedLocales';

i18n.use(initReactI18next).init({
  resources: {
    pt: { translation: pt },
    "pt-BR": { translation: pt },
    en: { translation: en },
    es: { translation: es },
    "es-419": { translation: es },
    "zh-CN": { translation: zhCN },
    de: { translation: de },
    fr: { translation: fr },
    it: { translation: it },
    ja: { translation: ja },
    ko: { translation: ko },
    ru: { translation: ru },
  },
  lng:
    typeof localStorage !== "undefined"
      ? (localStorage.getItem("growalife_language") ?? "pt-BR")
      : "pt-BR",
  fallbackLng: "en",
  load: "currentOnly",
  supportedLngs: [
    "pt-BR",
    "en",
    "es",
    "zh-CN",
    "fr",
    "de",
    "it",
    "ja",
    "ko",
    "ru",
  ],
  nonExplicitSupportedLngs: false,
  interpolation: { escapeValue: false },
});

export default i18n;
export function changeLanguage(lang: string) {
  if (typeof localStorage !== "undefined")
    localStorage.setItem("growalife_language", lang);
  return i18n.changeLanguage(lang);
}
