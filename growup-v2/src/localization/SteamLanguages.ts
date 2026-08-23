export interface SteamLanguage {
  code: string;
  steamCode: string;
  nativeName: string;
  flag: string;
  translationStatus: "complete" | "core" | "fallback";
}

/** Languages currently listed by Steamworks as platform-supported. */
const ALL_STEAM_LANGUAGES: SteamLanguage[] = [
  {
    code: "ar",
    steamCode: "arabic",
    nativeName: "العربية",
    flag: "🇸🇦",
    translationStatus: "fallback",
  },
  {
    code: "bg",
    steamCode: "bulgarian",
    nativeName: "Български",
    flag: "🇧🇬",
    translationStatus: "fallback",
  },
  {
    code: "zh-CN",
    steamCode: "schinese",
    nativeName: "简体中文",
    flag: "🇨🇳",
    translationStatus: "fallback",
  },
  {
    code: "zh-TW",
    steamCode: "tchinese",
    nativeName: "繁體中文",
    flag: "🇹🇼",
    translationStatus: "fallback",
  },
  {
    code: "cs",
    steamCode: "czech",
    nativeName: "Čeština",
    flag: "🇨🇿",
    translationStatus: "fallback",
  },
  {
    code: "da",
    steamCode: "danish",
    nativeName: "Dansk",
    flag: "🇩🇰",
    translationStatus: "fallback",
  },
  {
    code: "nl",
    steamCode: "dutch",
    nativeName: "Nederlands",
    flag: "🇳🇱",
    translationStatus: "fallback",
  },
  {
    code: "en",
    steamCode: "english",
    nativeName: "English",
    flag: "🇬🇧",
    translationStatus: "complete",
  },
  {
    code: "fi",
    steamCode: "finnish",
    nativeName: "Suomi",
    flag: "🇫🇮",
    translationStatus: "fallback",
  },
  {
    code: "fr",
    steamCode: "french",
    nativeName: "Français",
    flag: "🇫🇷",
    translationStatus: "fallback",
  },
  {
    code: "de",
    steamCode: "german",
    nativeName: "Deutsch",
    flag: "🇩🇪",
    translationStatus: "fallback",
  },
  {
    code: "el",
    steamCode: "greek",
    nativeName: "Ελληνικά",
    flag: "🇬🇷",
    translationStatus: "fallback",
  },
  {
    code: "hu",
    steamCode: "hungarian",
    nativeName: "Magyar",
    flag: "🇭🇺",
    translationStatus: "fallback",
  },
  {
    code: "id",
    steamCode: "indonesian",
    nativeName: "Bahasa Indonesia",
    flag: "🇮🇩",
    translationStatus: "fallback",
  },
  {
    code: "it",
    steamCode: "italian",
    nativeName: "Italiano",
    flag: "🇮🇹",
    translationStatus: "fallback",
  },
  {
    code: "ja",
    steamCode: "japanese",
    nativeName: "日本語",
    flag: "🇯🇵",
    translationStatus: "fallback",
  },
  {
    code: "ko",
    steamCode: "koreana",
    nativeName: "한국어",
    flag: "🇰🇷",
    translationStatus: "fallback",
  },
  {
    code: "ms",
    steamCode: "malay",
    nativeName: "Bahasa Melayu",
    flag: "🇲🇾",
    translationStatus: "fallback",
  },
  {
    code: "no",
    steamCode: "norwegian",
    nativeName: "Norsk",
    flag: "🇳🇴",
    translationStatus: "fallback",
  },
  {
    code: "pl",
    steamCode: "polish",
    nativeName: "Polski",
    flag: "🇵🇱",
    translationStatus: "fallback",
  },
  {
    code: "pt",
    steamCode: "portuguese",
    nativeName: "Português",
    flag: "🇵🇹",
    translationStatus: "complete",
  },
  {
    code: "pt-BR",
    steamCode: "brazilian",
    nativeName: "Português — Brasil",
    flag: "🇧🇷",
    translationStatus: "complete",
  },
  {
    code: "ro",
    steamCode: "romanian",
    nativeName: "Română",
    flag: "🇷🇴",
    translationStatus: "fallback",
  },
  {
    code: "ru",
    steamCode: "russian",
    nativeName: "Русский",
    flag: "🇷🇺",
    translationStatus: "fallback",
  },
  {
    code: "es",
    steamCode: "spanish",
    nativeName: "Español — España",
    flag: "🇪🇸",
    translationStatus: "complete",
  },
  {
    code: "es-419",
    steamCode: "latam",
    nativeName: "Español — Latinoamérica",
    flag: "🌎",
    translationStatus: "complete",
  },
  {
    code: "sv",
    steamCode: "swedish",
    nativeName: "Svenska",
    flag: "🇸🇪",
    translationStatus: "fallback",
  },
  {
    code: "th",
    steamCode: "thai",
    nativeName: "ไทย",
    flag: "🇹🇭",
    translationStatus: "fallback",
  },
  {
    code: "tr",
    steamCode: "turkish",
    nativeName: "Türkçe",
    flag: "🇹🇷",
    translationStatus: "fallback",
  },
  {
    code: "uk",
    steamCode: "ukrainian",
    nativeName: "Українська",
    flag: "🇺🇦",
    translationStatus: "fallback",
  },
  {
    code: "vi",
    steamCode: "vietnamese",
    nativeName: "Tiếng Việt",
    flag: "🇻🇳",
    translationStatus: "fallback",
  },
];

/** Ten launch languages shown in-game. Every entry has an explicit regional flag. */
const LAUNCH_LANGUAGE_CODES = ["pt-BR", "en", "es", "zh-CN", "de", "fr", "it", "ja", "ko", "ru"] as const;

export const STEAM_LANGUAGES = LAUNCH_LANGUAGE_CODES.map(
  (code) => ({
    ...ALL_STEAM_LANGUAGES.find((language) => language.code === code)!,
    translationStatus: (["pt-BR", "en", "es"] as string[]).includes(code) ? 'complete' as const : 'core' as const,
  }),
);
