import React from 'react';
import { audio } from '../../services/audioService';
import { RotateCcw, Home, Sparkles } from 'lucide-react';

interface GameOverModalProps {
  isOpen: boolean;
  score: number;
  onRestart: () => void;
  onHome: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  score,
  onRestart,
  onHome,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in select-none">
      <div className="relative w-full max-w-sm p-6 bg-[#200B3B] border-4 border-[#FF69B4] rounded-3xl shadow-2xl text-center text-white">
        <div className="text-5xl mb-2 animate-bounce-gentle">🌈</div>

        <h2 className="text-3xl font-bubble text-[#FFD700] mb-1">Great Effort! 🌟</h2>
        <p className="text-sm text-purple-200 mb-4 leading-relaxed">
          You scored <strong className="text-[#FFD700]">{score}</strong> points!<br />
          Keep trying — you are doing wonderful! 💪
        </p>

        <div className="space-y-3">
          <button
            onClick={() => {
              audio.playClick();
              onRestart();
            }}
            className="w-full py-3.5 px-6 rounded-2xl bg-bubble-green font-bubble text-xl text-white flex items-center justify-center gap-2 transition-transform shadow-lg"
          >
            <RotateCcw size={20} />
            <span>Try Again</span>
          </button>

          <button
            onClick={() => {
              audio.playClick();
              onHome();
            }}
            className="w-full py-3 px-6 rounded-2xl bg-white/10 hover:bg-white/20 font-bubble text-lg text-white flex items-center justify-center gap-2 transition-colors border border-white/20"
          >
            <Home size={18} />
            <span>Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
