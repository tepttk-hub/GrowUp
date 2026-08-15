import { useTranslation } from "react-i18next";
import { changeLanguage } from "../../../localization/i18n";
import { STEAM_LANGUAGES } from "../../../localization/SteamLanguages";
import styles from "./SettingsScreen.module.css";

interface Props {
  onNavigate: (screen: string) => void;
}

export function SettingsScreen({ onNavigate }: Props) {
  const { i18n } = useTranslation();
  const activeCode = i18n.language;
  return (
    <main className={styles.screen}>
      <header>
        <button onClick={() => onNavigate("menu")}>← Voltar</button>
        <div>
          <small>CONFIGURAÇÕES</small>
          <h1>Idioma do jogo</h1>
          <p>
            Escolha o idioma usado pela interface. A preferência fica salva
            neste computador e poderá ser integrada à seleção da Steam.
          </p>
        </div>
      </header>
      <section className={styles.notice}>
        <span>🌐</span>
        <div>
          <strong>Idiomas da plataforma Steam</strong>
          <p>
            Português, inglês e espanhol já possuem tradução completa. Os demais
            idiomas usam inglês temporariamente nas telas ainda não traduzidas;
            eles estão visíveis para preparar a localização oficial sem
            apresentar texto técnico ou quebrado.
          </p>
        </div>
      </section>
      <section className={styles.languages}>
        {STEAM_LANGUAGES.map((language) => (
          <button
            key={language.code}
            className={
              activeCode === language.code ||
              (language.code === "pt-BR" && activeCode === "pt")
                ? styles.active
                : ""
            }
            onClick={() => changeLanguage(language.code)}
          >
            <span>{language.flag}</span>
            <div>
              <strong>{language.nativeName}</strong>
              <small>
                {language.translationStatus === "complete"
                  ? "Tradução disponível"
                  : "Inglês temporário"}
              </small>
            </div>
            <b>{activeCode === language.code ? "✓" : ""}</b>
          </button>
        ))}
      </section>
    </main>
  );
}
