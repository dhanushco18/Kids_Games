import React from 'react';
import { useGameData } from './context/GameDataContext';
import { MainMenu } from './components/menu/MainMenu';
import { LevelSelect } from './components/levels/LevelSelect';
import { GamePlayScreen } from './components/game/GamePlayScreen';
import { AdminLayout } from './components/admin/AdminLayout';

export const App: React.FC = () => {
  const { currentScreen, adminSettings } = useGameData();

  return (
    <div
      className={`w-screen h-screen overflow-hidden ${
        adminSettings.highContrast ? 'contrast-125 brightness-105' : ''
      }`}
    >
      {currentScreen === 'menu' && <MainMenu />}
      {currentScreen === 'levels' && <LevelSelect />}
      {currentScreen === 'game' && <GamePlayScreen />}
      {currentScreen === 'admin' && <AdminLayout />}
    </div>
  );
};
