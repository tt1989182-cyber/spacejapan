import React, { useEffect } from 'react';
import { useGameStore } from './store/useGameStore';
import { soundManager } from './utils/soundManager';
import { StarfieldBackground } from './ui/components/StarfieldBackground';
import { GameCanvas } from './ui/components/GameCanvas';
import { MainMenu } from './ui/screens/MainMenu';
import { SectorSelect } from './ui/screens/SectorSelect';
import { Hangar } from './ui/screens/Hangar';
import { Shop } from './ui/screens/Shop';
import { Vocabulary } from './ui/screens/Vocabulary';
import { Settings } from './ui/screens/Settings';
import { ResultScreen } from './ui/screens/ResultScreen';

export function App(): React.ReactElement {
  const currentScreen = useGameStore((s) => s.currentScreen);

  useEffect(() => {
    if (currentScreen !== 'PLAYING') {
      soundManager.startBgm('menu');
    }
  }, [currentScreen]);

  return (
    <div className="relative w-screen h-screen bg-space-950 text-white overflow-hidden">
      {currentScreen !== 'PLAYING' && <StarfieldBackground />}

      {currentScreen === 'MAIN_MENU' && <MainMenu />}
      {currentScreen === 'SECTOR_SELECT' && <SectorSelect />}
      {currentScreen === 'PLAYING' && <GameCanvas />}
      {currentScreen === 'HANGAR' && <Hangar />}
      {currentScreen === 'SHOP' && <Shop />}
      {currentScreen === 'VOCABULARY' && <Vocabulary />}
      {currentScreen === 'SETTINGS' && <Settings />}
      {(currentScreen === 'GAME_OVER' || currentScreen === 'VICTORY') && <ResultScreen />}
    </div>
  );
}

export default App;
