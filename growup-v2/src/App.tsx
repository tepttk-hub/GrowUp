import { useState, Suspense, useEffect } from "react";
import { MainMenuScreen } from "./ui/screens/MainMenu/MainMenuScreen";
import { GameScreen } from "./ui/screens/Game/GameScreen";
import { NewLifeScreen } from "./ui/screens/NewLife/NewLifeScreen";
import "./App.css";
import { SettingsScreen } from "./ui/screens/Settings/SettingsScreen";
import { applyAccessibilityPreferences, loadAccessibilityPreferences } from './application/services/AccessibilityService'
import i18n from './localization/i18n'

type Screen = "menu" | "game" | "newlife" | "load" | "settings";

function AppContent() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("menu");

  const navigate = (screen: string) => setCurrentScreen(screen as Screen);

  switch (currentScreen) {
    case "game":
      return <GameScreen onNavigate={navigate} />;
    case "newlife":
      return <NewLifeScreen onNavigate={navigate} />;
    case "settings":
      return <SettingsScreen onNavigate={navigate} />;
    default:
      return <MainMenuScreen onNavigate={navigate} />;
  }
}

function App() {
  useEffect(() => {
    applyAccessibilityPreferences(loadAccessibilityPreferences())
    document.documentElement.lang = i18n.language
  }, [])
  return (
    <Suspense
      fallback={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "100vh",
            color: "#d4a017",
            fontFamily: "serif",
            fontSize: "24px",
          }}
        >
          GROW A LIFE...
        </div>
      }
    >
      <AppContent />
    </Suspense>
  );
}

export default App;
