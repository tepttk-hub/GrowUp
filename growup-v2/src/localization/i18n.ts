import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { pt } from "./pt";
import { en } from "./en";
import { es } from "./es";

i18n.use(initReactI18next).init({
  resources: {
    pt: { translation: pt },
    "pt-BR": { translation: pt },
    en: { translation: en },
    es: { translation: es },
    "es-419": { translation: es },
  },
  lng:
    typeof localStorage !== "undefined"
      ? (localStorage.getItem("growalife_language") ?? "pt-BR")
      : "pt-BR",
  fallbackLng: "en",
  supportedLngs: [
    "pt",
    "pt-BR",
    "en",
    "es",
    "es-419",
    "ar",
    "bg",
    "zh-CN",
    "zh-TW",
    "cs",
    "da",
    "nl",
    "fi",
    "fr",
    "de",
    "el",
    "hu",
    "id",
    "it",
    "ja",
    "ko",
    "ms",
    "no",
    "pl",
    "ro",
    "ru",
    "sv",
    "th",
    "tr",
    "uk",
    "vi",
  ],
  nonExplicitSupportedLngs: true,
  interpolation: { escapeValue: false },
});

export default i18n;
export function changeLanguage(lang: string) {
  if (typeof localStorage !== "undefined")
    localStorage.setItem("growalife_language", lang);
  return i18n.changeLanguage(lang);
}
