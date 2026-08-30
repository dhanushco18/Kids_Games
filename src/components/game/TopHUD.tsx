import React from 'react';
import { useGameData } from '../../context/GameDataContext';
import { audio } from '../../services/audioService';
import { Pause, Home, Zap, Clock, Settings, Lock } from 'lucide-react';

interface TopHUDProps {
  levelNumber: number;
  timeLeft: number;
  timerEnabled: boolean;
  speedLevel: number;
  onPause: () => void;
  onHome: () => void;
}

export const TopHUD: React.FC<TopHUDProps> = ({
  levelNumber,
  timeLeft,
  timerEnabled,
  speedLevel,
  onPause,
  onHome,
}) => {
  const { isChildLocked, setIsChildLocked, setIsSettingsOpen } = useGameData();

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const getTimeColor = () => {
    if (timeLeft <= 10) return 'text-red-400 animate-pulse';
    if (timeLeft <= 20) return 'text-yellow-400';
    return 'text-green-300';
  };

  return (
    <header className="relative z-30 w-full flex items-center justify-between px-3 sm:px-6 py-2.5">
      {/* Left Action Buttons: Pause & Home */}
      <div className="flex items-center gap-2">
        {/* Pause Button */}
        <button
          onClick={() => {
            if (isChildLocked) {
              audio.playWrong();
              return;
            }
            audio.playClick();
            onPause();
          }}
          disabled={isChildLocked}
          className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center shadow-lg transition-all ${
            isChildLocked
              ? 'bg-black/30 border-white/10 text-white/30 cursor-not-allowed opacity-60'
              : 'bg-white/15 hover:bg-white/25 border-white/20 text-white active:scale-95'
          }`}
          aria-label="Pause Game"
          title={isChildLocked ? 'Screen Locked' : 'Pause Game'}
        >
          <Pause size={22} fill={isChildLocked ? 'none' : 'white'} />
        </button>

        {/* Home Button */}
        <button
          onClick={() => {
            if (isChildLocked) {
              audio.playWrong();
              return;
            }
            audio.playClick();
            onHome();
          }}
          disabled={isChildLocked}
          className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center shadow-lg transition-all ${
            isChildLocked
              ? 'bg-black/30 border-white/10 text-white/30 cursor-not-allowed opacity-60'
              : 'bg-white/15 hover:bg-white/25 border-white/20 text-white active:scale-95'
          }`}
          aria-label="Home Menu"
          title={isChildLocked ? 'Screen Locked' : 'Home Menu'}
        >
          <Home size={22} />
        </button>
      </div>

      {/* Status Pill */}
      <div className="flex items-center gap-3 sm:gap-5 px-4 sm:px-6 py-2 rounded-2xl bg-black/40 backdrop-blur-md border-2 border-white/20 shadow-xl">
        {/* Level Indicator */}
        <div className="flex flex-col items-center">
          <span className="text-[10px] text-purple-200 font-bold uppercase tracking-wider">
            Level
          </span>
          <span className="font-bubble text-lg sm:text-xl text-[#FFD700] leading-tight">
            {levelNumber}
          </span>
        </div>

        <div className="w-[1px] h-7 bg-white/20" />

        {/* Timer */}
        {timerEnabled && (
          <>
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-1 text-[10px] text-purple-200 font-bold uppercase tracking-wider">
                <Clock size={11} />
                <span>Time</span>
              </div>
              <span className={`font-bubble text-lg sm:text-xl leading-tight ${getTimeColor()}`}>
                {formatTime(timeLeft)}
              </span>
            </div>

            <div className="w-[1px] h-7 bg-white/20" />
          </>
        )}

        {/* Speed Gauge */}
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1 text-[10px] text-purple-200 font-bold uppercase tracking-wider">
            <Zap size={11} className="text-yellow-400" />
            <span>Speed</span>
          </div>
          <div className="flex items-center gap-1 mt-1">
            <div className="w-16 h-2.5 bg-white/20 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-green-400 via-yellow-400 to-red-500 transition-all duration-300"
                style={{ width: `${(speedLevel / 10) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right Action Buttons: Settings & Kid Lock */}
      <div className="flex items-center gap-2">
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
          className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center shadow-lg transition-all ${
            isChildLocked
              ? 'bg-black/30 border-white/10 text-white/30 cursor-not-allowed opacity-60'
              : 'bg-white/15 hover:bg-white/25 border-white/20 text-white active:scale-95'
          }`}
          aria-label="Settings"
          title={isChildLocked ? 'Screen Locked' : 'Game Settings'}
        >
          <Settings size={20} />
        </button>

        {/* Quick Kid Lock Button */}
        <button
          onClick={() => {
            if (isChildLocked) {
              // Lock overlay takes care of unlocking
              return;
            }
            audio.playStar();
            setIsChildLocked(true);
          }}
          className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center shadow-lg transition-all ${
            isChildLocked
              ? 'bg-amber-500 border-amber-300 text-amber-950 scale-105'
              : 'bg-white/15 hover:bg-white/25 border-white/20 text-white active:scale-95'
          }`}
          aria-label={isChildLocked ? 'Screen is Locked' : 'Lock Screen (Kid Lock)'}
          title={isChildLocked ? 'Screen is Locked' : 'Lock Screen (Kid Lock)'}
        >
          <Lock size={20} className={isChildLocked ? 'animate-pulse' : ''} />
        </button>
      </div>
    </header>
  );
};
