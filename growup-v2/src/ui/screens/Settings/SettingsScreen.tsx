import { useState } from "react";
import { useTranslation } from "react-i18next";
import { changeLanguage } from "../../../localization/i18n";
import { STEAM_LANGUAGES } from "../../../localization/SteamLanguages";
import styles from "./SettingsScreen.module.css";

interface Props {
  onNavigate: (screen: string) => void;
}

export function SettingsScreen({ onNavigate }: Props) {
  const { t, i18n } = useTranslation();
  const [confirmation, setConfirmation] = useState('');
  const activeCode = i18n.language;
  const isActive = (code: string) => activeCode.toLowerCase() === code.toLowerCase() || (code === 'pt-BR' && activeCode === 'pt') || (code === 'es-419' && activeCode === 'es-MX');
  const selectLanguage = async (code: string, nativeName: string) => {
    await changeLanguage(code);
    document.documentElement.lang = code;
    const translated = i18n.getFixedT(code);
    setConfirmation(translated('settings.language.changed', { language: nativeName }));
  };
  return (
    <main className={styles.screen}>
      <header>
        <button onClick={() => onNavigate("menu")}>← {t('nav.back')}</button>
        <div>
          <small>{t('settings.title')}</small>
          <h1>{t('settings.language.title')}</h1>
          <p>{t('settings.language.description')}</p>
        </div>
      </header>
      <section className={styles.notice}>
        <span>🌐</span>
        <div>
          <strong>{t('settings.language.steam')}</strong>
          <p>{t('settings.language.notice')}</p>
        </div>
      </section>
      {confirmation && <div className={styles.confirmation} role="status">✓ {confirmation}</div>}
      <section className={styles.languages}>
        {STEAM_LANGUAGES.map((language) => (
          <button
            key={language.code}
            className={
              isActive(language.code)
                ? styles.active
                : ""
            }
            onClick={() => selectLanguage(language.code, language.nativeName)}
          >
            <span>{language.flag}</span>
            <div>
              <strong>{language.nativeName}</strong>
              <small>
                {language.translationStatus === "complete"
                  ? t('settings.language.available')
                  : t('settings.language.fallback')}
              </small>
            </div>
            <b>{isActive(language.code) ? "✓" : ""}</b>
          </button>
        ))}
      </section>
    </main>
  );
}
