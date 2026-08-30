import React, { useState } from 'react';
import { useGameData } from '../../context/GameDataContext';
import { audio } from '../../services/audioService';
import { Volume2, VolumeX, Music, Shield, Play, HelpCircle, Layers, Maximize, User, Settings, Lock } from 'lucide-react';
import { ProfileModal } from './ProfileModal';
import { HowToPlayModal } from './HowToPlayModal';
import { AdminPinModal } from '../admin/AdminPinModal';
import { BalloonSvg } from '../common/BalloonSvg';

export const MainMenu: React.FC = () => {
  const {
    setCurrentScreen,
    adminSettings,
    updateAdminSettings,
    starCurrency,
    activeStudent,
    setIsAdminLoggedIn,
    selectedLevelId,
    setIsSettingsOpen,
    isChildLocked,
    setIsChildLocked,
  } = useGameData();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isHowToOpen, setIsHowToOpen] = useState(false);
  const [isAdminPinOpen, setIsAdminPinOpen] = useState(false);

  const toggleSound = () => {
    const next = !adminSettings.soundEnabled;
    updateAdminSettings({ soundEnabled: next });
    if (next) audio.playClick();
  };

  const toggleMusic = () => {
    const next = !adminSettings.musicEnabled;
    updateAdminSettings({ musicEnabled: next });
    if (next) audio.playClick();
  };

  const toggleFullscreen = () => {
    audio.playClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleStartPlay = () => {
    audio.playClick();
    setCurrentScreen('game');
  };

  const handleOpenLevels = () => {
    audio.playClick();
    setCurrentScreen('levels');
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden flex flex-col items-center justify-between bg-space-fun p-4 select-none">
      {/* Dynamic Background Floating Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Animated stars in background */}
        <div className="absolute top-10 left-[15%] text-2xl animate-pulse-glow text-yellow-300">✨</div>
        <div className="absolute top-28 right-[20%] text-3xl animate-pulse-glow text-yellow-300 delay-300">⭐</div>
        <div className="absolute bottom-24 left-[10%] text-xl animate-pulse-glow text-yellow-200 delay-700">🌟</div>
        <div className="absolute top-1/2 right-[12%] text-2xl animate-pulse-glow text-yellow-300 delay-500">✨</div>

        {/* Decorative Floating Balloons */}
        <div className="absolute -bottom-6 left-[8%] animate-float-slow opacity-80">
          <BalloonSvg color="#FF4444" size={70} />
        </div>
        <div className="absolute top-12 left-[3%] animate-float-slow opacity-75 delay-500">
          <BalloonSvg color="#9B59FF" size={60} />
        </div>
        <div className="absolute bottom-16 right-[6%] animate-float-slow opacity-80 delay-700">
          <BalloonSvg color="#FFD700" size={75} />
        </div>
        <div className="absolute top-20 right-[4%] animate-float-slow opacity-70 delay-1000">
          <BalloonSvg color="#4CAF50" size={55} />
        </div>
      </div>

      {/* TOP BAR HUD */}
      <header className="relative z-10 w-full max-w-5xl flex items-center justify-between pt-2">
        {/* Star currency display */}
        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl glass-panel border border-[#FFD700]/40 shadow-lg">
          <span className="text-2xl animate-bounce-gentle">⭐</span>
          <div className="flex flex-col">
            <span className="text-xs text-yellow-200 font-bold uppercase tracking-wider">Stars</span>
            <span className="font-bubble text-xl text-[#FFD700] leading-none">{starCurrency}</span>
          </div>
        </div>

        {/* Top Control Buttons */}
        <div className="flex items-center gap-2.5">
          {/* Settings Button */}
          <button
            onClick={() => {
              if (isChildLocked) {
                audio.playWrong();
                return;
              }
              audio.playClick();
              setIsSettingsOpen(true);
            }}
            disabled={isChildLocked}
            className={`flex flex-col items-center justify-center w-12 h-12 rounded-2xl transition-all ${
              isChildLocked
                ? 'bg-black/30 border-white/10 text-white/30 cursor-not-allowed opacity-60'
                : 'bg-gradient-to-b from-[#4DAFFF] to-[#1E78FF] text-white shadow-md active:scale-95'
            }`}
            title="Settings & Volumes"
            aria-label="Settings"
          >
            <Settings size={20} />
            <span className="text-[9px] font-bold mt-0.5">Settings</span>
          </button>

          {/* Quick Kid Lock Button */}
          <button
            onClick={() => {
              if (isChildLocked) return;
              audio.playStar();
              setIsChildLocked(true);
            }}
            className={`flex flex-col items-center justify-center w-12 h-12 rounded-2xl transition-all ${
              isChildLocked
                ? 'bg-amber-500 border-2 border-amber-300 text-amber-950 scale-105 shadow-lg'
                : 'bg-white/10 hover:bg-white/20 text-white active:scale-95'
            }`}
            title={isChildLocked ? 'Screen is Locked' : 'Lock Screen (Kid Lock)'}
            aria-label="Kid Lock"
          >
            <Lock size={18} className={isChildLocked ? 'animate-pulse' : ''} />
            <span className="text-[9px] font-bold mt-0.5">Lock</span>
          </button>

          {/* Kid Profile Switcher */}
          <button
            onClick={() => {
              if (isChildLocked) {
                audio.playWrong();
                return;
              }
              audio.playClick();
              setIsProfileOpen(true);
            }}
            disabled={isChildLocked}
            className={`flex items-center gap-2 px-3 h-12 rounded-2xl shadow-md transition-all ${
              isChildLocked
                ? 'bg-black/30 border-white/10 text-white/30 cursor-not-allowed opacity-60'
                : 'bg-gradient-to-b from-[#FF6B8B] to-[#FF3366] text-white hover:brightness-110 active:scale-95'
            }`}
            title="Change Kid Profile"
            aria-label="Profile"
          >
            <span className="text-2xl">{activeStudent?.avatar || '🦁'}</span>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-[10px] text-pink-200 font-bold leading-tight">Player</span>
              <span className="font-bubble text-sm text-white leading-tight">
                {activeStudent?.name || 'Kid'}
              </span>
            </div>
          </button>

          {/* Fullscreen Button */}
          <button
            onClick={toggleFullscreen}
            className="hidden sm:flex flex-col items-center justify-center w-12 h-12 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-all"
            title="Toggle Fullscreen"
            aria-label="Fullscreen"
          >
            <Maximize size={18} />
            <span className="text-[9px] font-bold mt-0.5">Full</span>
          </button>
        </div>
      </header>

      {/* CENTER LOGO & MAIN BUTTONS */}
      <main className="relative z-10 flex flex-col items-center my-auto w-full max-w-md px-4">
        {/* LOGO */}
        <div className="text-center mb-6 transform hover:scale-105 transition-transform">
          <div className="inline-block relative">
            <h1 className="font-bubble text-5xl sm:text-6xl tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-[#FF69B4] via-[#FFD700] to-[#00E5FF] filter drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)] leading-tight">
              MATCH <span className="text-white text-4xl">&</span> SORT
            </h1>
            <div className="font-bubble text-3xl sm:text-4xl text-[#FFD700] tracking-wider drop-shadow-md -mt-2">
              FUN GAME
            </div>
          </div>
          <div className="flex items-center justify-center gap-2 mt-2 text-sm text-purple-200 font-bold tracking-widest uppercase">
            <span className="px-2.5 py-0.5 rounded-full bg-white/10">Learn</span>
            <span>•</span>
            <span className="px-2.5 py-0.5 rounded-full bg-white/10">Match</span>
            <span>•</span>
            <span className="px-2.5 py-0.5 rounded-full bg-white/10">Score</span>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="w-full space-y-3.5">
          {/* PLAY GAME BUTTON */}
          <button
            onClick={handleStartPlay}
            className="w-full py-4 px-6 rounded-3xl bg-bubble-green font-bubble text-2xl sm:text-3xl text-white flex items-center justify-between gap-4 transition-all group"
            aria-label="Play Game"
          >
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
              🎈
            </div>
            <div className="flex flex-col items-center">
              <span className="leading-none tracking-wide drop-shadow-sm">PLAY GAME</span>
              <span className="text-xs font-kids font-bold text-green-100 tracking-normal opacity-90 mt-0.5">
                Level {selectedLevelId} • Start Matching
              </span>
            </div>
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white">
              <Play size={22} fill="white" />
            </div>
          </button>

          {/* HOW TO PLAY BUTTON */}
          <button
            onClick={() => {
              audio.playClick();
              setIsHowToOpen(true);
            }}
            className="w-full py-3.5 px-6 rounded-3xl bg-bubble-yellow font-bubble text-xl sm:text-2xl text-white flex items-center justify-between gap-4 transition-all group"
            aria-label="How to Play"
          >
            <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
              ⭐
            </div>
            <div className="flex flex-col items-center">
              <span className="leading-none drop-shadow-sm text-yellow-950">HOW TO PLAY</span>
              <span className="text-xs font-kids font-bold text-yellow-900/80">
                Learn the Easy Rules
              </span>
            </div>
            <div className="w-9 h-9 rounded-full bg-yellow-900/20 flex items-center justify-center text-yellow-950">
              <HelpCircle size={20} />
            </div>
          </button>

          {/* CHOOSE LEVELS BUTTON */}
          <button
            onClick={handleOpenLevels}
            className="w-full py-3.5 px-6 rounded-3xl bg-bubble-blue font-bubble text-xl sm:text-2xl text-white flex items-center justify-between gap-4 transition-all group"
            aria-label="Choose Level"
          >
            <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
              🍎
            </div>
            <div className="flex flex-col items-center">
              <span className="leading-none drop-shadow-sm">LEVELS</span>
              <span className="text-xs font-kids font-bold text-blue-100 opacity-90">
                Choose Difficulty & Objects
              </span>
            </div>
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white">
              <Layers size={20} />
            </div>
          </button>
        </div>

        {/* TEACHER / PARENT ADMIN LOGIN */}
        <button
          onClick={() => {
            audio.playClick();
            setIsAdminPinOpen(true);
          }}
          className="mt-6 flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-purple-200 hover:text-white transition-all text-xs font-bold uppercase tracking-wider"
          aria-label="Admin Login for Teachers and Parents"
        >
          <Shield size={16} className="text-[#FFD700]" />
          <span>Admin Portal (Teachers & Parents)</span>
        </button>
      </main>

      {/* MASCOTS & BOTTOM INFO */}
      <footer className="relative z-10 w-full max-w-4xl flex items-center justify-between pb-2 pointer-events-none">
        {/* Squirrel Mascot */}
        <div className="flex items-center gap-2 animate-bounce-gentle pointer-events-auto">
          <span className="text-4xl filter drop-shadow-lg">🐿️</span>
          <div className="hidden md:block bg-white/15 px-3 py-1.5 rounded-2xl border border-white/20 text-xs font-bold text-purple-100">
            "Ready to catch apples?"
          </div>
        </div>

        {/* Bunny Mascot */}
        <div className="flex items-center gap-2 animate-bounce-gentle pointer-events-auto delay-300">
          <div className="hidden md:block bg-white/15 px-3 py-1.5 rounded-2xl border border-white/20 text-xs font-bold text-purple-100">
            "Look for the purple balloon!"
          </div>
          <span className="text-4xl filter drop-shadow-lg">🐰</span>
        </div>
      </footer>

      {/* MODALS */}
      <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
      <HowToPlayModal
        isOpen={isHowToOpen}
        onClose={() => setIsHowToOpen(false)}
        onStartPlay={() => {
          setIsHowToOpen(false);
          handleStartPlay();
        }}
      />
      <AdminPinModal
        isOpen={isAdminPinOpen}
        onClose={() => setIsAdminPinOpen(false)}
        onSuccess={() => {
          setIsAdminPinOpen(false);
          setIsAdminLoggedIn(true);
          setCurrentScreen('admin');
        }}
      />
    </div>
  );
};
