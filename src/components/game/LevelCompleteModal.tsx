import React, { useEffect } from 'react';
import { audio } from '../../services/audioService';
import { triggerConfetti } from '../common/ConfettiEffect';
import { Star, ArrowRight, Home, RotateCcw } from 'lucide-react';

interface LevelCompleteModalProps {
  isOpen: boolean;
  score: number;
  levelNumber: number;
  starsEarned: number;
  onNextLevel: () => void;
  onRestart: () => void;
  onHome: () => void;
  hasNextLevel: boolean;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({
  isOpen,
  score,
  levelNumber,
  starsEarned,
  onNextLevel,
  onRestart,
  onHome,
  hasNextLevel,
}) => {
  useEffect(() => {
    if (isOpen) {
      audio.playCelebrate();
      triggerConfetti();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in select-none">
      <div className="relative w-full max-w-md p-6 bg-[#200B3B] border-4 border-[#FFD700] rounded-3xl shadow-2xl text-center text-white">
        {/* Celebration icon */}
        <div className="text-5xl mb-2 animate-bounce-gentle">🎉</div>

        <h2 className="text-3xl sm:text-4xl font-bubble text-[#FFD700] drop-shadow-md">
          Level {levelNumber} Complete!
        </h2>
        <p className="text-sm text-purple-200 mt-1 mb-4">
          Amazing job! You matched all the targets! 🌟
        </p>

        {/* Stars Display */}
        <div className="flex justify-center items-center gap-3 my-4">
          {[1, 2, 3].map((starIdx) => (
            <div
              key={starIdx}
              className={`transition-all duration-500 transform ${
                starsEarned >= starIdx
                  ? 'scale-125 text-[#FFD700] animate-bounce-gentle'
                  : 'scale-90 text-white/20'
              }`}
              style={{ animationDelay: `${starIdx * 200}ms` }}
            >
              <Star
                size={44}
                fill={starsEarned >= starIdx ? '#FFD700' : 'none'}
                stroke={starsEarned >= starIdx ? '#FFD700' : 'currentColor'}
              />
            </div>
          ))}
        </div>

        {/* Score Badge */}
        <div className="p-3 bg-white/10 rounded-2xl border border-white/15 max-w-xs mx-auto mb-6">
          <span className="text-xs text-purple-200 font-bold uppercase tracking-wider">
            Total Points Scored
          </span>
          <div className="font-bubble text-3xl text-[#FFD700] leading-none mt-1">
            +{score} pts
          </div>
        </div>

        {/* Navigation Action Buttons */}
        <div className="space-y-3">
          {hasNextLevel ? (
            <button
              onClick={() => {
                audio.playClick();
                onNextLevel();
              }}
              className="w-full py-4 px-6 rounded-2xl bg-bubble-green font-bubble text-2xl text-white flex items-center justify-center gap-3 transition-transform shadow-lg"
            >
              <span>Next Level</span>
              <ArrowRight size={24} />
            </button>
          ) : (
            <div className="text-center font-bubble text-lg text-yellow-300 mb-2">
              🏆 You completed all levels! Super Star!
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => {
                audio.playClick();
                onRestart();
              }}
              className="flex-1 py-3 px-4 rounded-2xl bg-bubble-yellow font-bubble text-lg text-yellow-950 flex items-center justify-center gap-2 transition-transform shadow-md"
            >
              <RotateCcw size={18} />
              <span>Replay</span>
            </button>

            <button
              onClick={() => {
                audio.playClick();
                onHome();
              }}
              className="flex-1 py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/20 font-bubble text-lg text-white flex items-center justify-center gap-2 transition-colors border border-white/20"
            >
              <Home size={18} />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
