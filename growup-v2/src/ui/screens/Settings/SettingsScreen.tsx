import { useState } from "react";
import { useTranslation } from "react-i18next";
import { changeLanguage } from "../../../localization/i18n";
import { STEAM_LANGUAGES } from "../../../localization/SteamLanguages";
import styles from "./SettingsScreen.module.css";
import { applyAccessibilityPreferences, loadAccessibilityPreferences, type TextScale } from '../../../application/services/AccessibilityService'

interface Props {
  onNavigate: (screen: string) => void;
}

export function SettingsScreen({ onNavigate }: Props) {
  const { t, i18n } = useTranslation();
  const [confirmation, setConfirmation] = useState('');
  const [accessibility, setAccessibility] = useState(loadAccessibilityPreferences);
  const activeCode = i18n.language;
  const isActive = (code: string) => activeCode.toLowerCase() === code.toLowerCase() || (code === 'pt-BR' && activeCode === 'pt') || (code === 'es-419' && activeCode === 'es-MX');
  const selectLanguage = async (code: string, nativeName: string) => {
    await changeLanguage(code);
    document.documentElement.lang = code;
    const translated = i18n.getFixedT(code);
    setConfirmation(translated('settings.language.changed', { language: nativeName }));
  };
  const updateAccessibility = (next: typeof accessibility) => {
    setAccessibility(next)
    applyAccessibilityPreferences(next)
  }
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
                  : language.translationStatus === "core"
                    ? t('settings.language.core')
                    : t('settings.language.fallback')}
              </small>
            </div>
            <b>{isActive(language.code) ? "✓" : ""}</b>
          </button>
        ))}
      </section>
      <section className={styles.accessibility} aria-labelledby="accessibility-title">
        <div><small>{t('settings.accessibility.eyebrow')}</small><h2 id="accessibility-title">{t('settings.accessibility.title')}</h2><p>{t('settings.accessibility.description')}</p></div>
        <label><span>{t('settings.accessibility.text')}</span><select value={accessibility.textScale} onChange={event => updateAccessibility({ ...accessibility, textScale: event.target.value as TextScale })}><option value="normal">{t('settings.accessibility.text.normal')}</option><option value="large">{t('settings.accessibility.text.large')}</option><option value="extra-large">{t('settings.accessibility.text.extra')}</option></select></label>
        <label className={styles.toggle}><span><b>{t('settings.accessibility.contrast')}</b><small>{t('settings.accessibility.contrast.desc')}</small></span><input type="checkbox" checked={accessibility.highContrast} onChange={event => updateAccessibility({ ...accessibility, highContrast: event.target.checked })} /></label>
        <label className={styles.toggle}><span><b>{t('settings.accessibility.motion')}</b><small>{t('settings.accessibility.motion.desc')}</small></span><input type="checkbox" checked={accessibility.reduceMotion} onChange={event => updateAccessibility({ ...accessibility, reduceMotion: event.target.checked })} /></label>
      </section>
    </main>
  );
}
