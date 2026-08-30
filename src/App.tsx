import React from 'react';
import { useGameData } from './context/GameDataContext';
import { MainMenu } from './components/menu/MainMenu';
import { LevelSelect } from './components/levels/LevelSelect';
import { GamePlayScreen } from './components/game/GamePlayScreen';
import { AdminLayout } from './components/admin/AdminLayout';
import { SettingsModal } from './components/common/SettingsModal';
import { ChildLockOverlay } from './components/common/ChildLockOverlay';

export const App: React.FC = () => {
  const { currentScreen, adminSettings, isSettingsOpen, setIsSettingsOpen } = useGameData();

  return (
    <div
      className={`w-screen h-screen overflow-hidden relative ${
        adminSettings.highContrast ? 'contrast-125 brightness-105' : ''
      }`}
    >
      {currentScreen === 'menu' && <MainMenu />}
      {currentScreen === 'levels' && <LevelSelect />}
      {currentScreen === 'game' && <GamePlayScreen />}
      {currentScreen === 'admin' && <AdminLayout />}

      {/* Universal Settings Modal */}
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />

      {/* Universal Child Lock Screen Overlay */}
      <ChildLockOverlay />
    </div>
  );
};
