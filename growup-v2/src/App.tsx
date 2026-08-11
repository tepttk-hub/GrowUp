import { useState } from 'react'
import { MainMenuScreen } from './ui/screens/MainMenuScreen'
import { GameScreen } from './ui/screens/GameScreen'
import './App.css'

type Screen = 'menu' | 'game' | 'load' | 'settings'

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('menu')

  const navigate = (screen: string) => {
    setCurrentScreen(screen as Screen)
  }

  switch (currentScreen) {
    case 'game':
      return <GameScreen onNavigate={navigate} />
    default:
      return <MainMenuScreen onNavigate={navigate} />
  }
}

export default App
