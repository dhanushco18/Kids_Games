import React from 'react';
import { audio } from '../../services/audioService';
import { Play, RotateCcw, Home } from 'lucide-react';

interface PauseModalProps {
  isOpen: boolean;
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  isOpen,
  onResume,
  onRestart,
  onHome,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in select-none">
      <div className="relative w-full max-w-sm p-6 bg-[#241242] border-4 border-[#9B59FF] rounded-3xl shadow-2xl text-center text-white">
        <div className="w-16 h-16 mx-auto mb-2 rounded-2xl bg-gradient-to-tr from-[#6C3DFF] to-[#00E5FF] flex items-center justify-center shadow-lg text-3xl">
          ⏸️
        </div>

        <h2 className="text-3xl font-bubble text-[#FFD700] mb-1">Game Paused</h2>
        <p className="text-xs text-purple-200 mb-6">Take a little break or resume whenever you want! 🌟</p>

        <div className="space-y-3">
          <button
            onClick={() => {
              audio.playClick();
              onResume();
            }}
            className="w-full py-3.5 px-6 rounded-2xl bg-bubble-green font-bubble text-xl text-white flex items-center justify-center gap-2 transition-transform shadow-lg"
          >
            <Play size={20} fill="white" />
            <span>Resume Game</span>
          </button>

          <button
            onClick={() => {
              audio.playClick();
              onRestart();
            }}
            className="w-full py-3 px-6 rounded-2xl bg-bubble-yellow font-bubble text-lg text-yellow-950 flex items-center justify-center gap-2 transition-transform shadow-md"
          >
            <RotateCcw size={18} />
            <span>Restart Level</span>
          </button>

          <button
            onClick={() => {
              audio.playClick();
              onHome();
            }}
            className="w-full py-3 px-6 rounded-2xl bg-white/10 hover:bg-white/20 font-bubble text-lg text-white flex items-center justify-center gap-2 transition-colors"
          >
            <Home size={18} />
            <span>Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
