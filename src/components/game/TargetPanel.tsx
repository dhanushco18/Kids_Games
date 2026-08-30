import React from 'react';
import { GameObject, ColorVariant } from '../../types/game';
import { BalloonSvg } from '../common/BalloonSvg';
import { Star, Heart } from 'lucide-react';

interface TargetPanelProps {
  targetObj?: GameObject;
  targetVariant?: ColorVariant;
  score: number;
  lives: number;
  correctTaps: number;
  catchesNeeded: number;
}

export const TargetPanel: React.FC<TargetPanelProps> = ({
  targetObj,
  targetVariant,
  score,
  lives,
  correctTaps,
  catchesNeeded,
}) => {
  const isBalloon = targetObj?.id === 'balloon';

  return (
    <aside className="relative z-20 flex flex-col gap-2.5 w-28 sm:w-36 shrink-0 select-none">
      {/* TARGET CARD */}
      <div className="p-3 rounded-2xl bg-[#1E0B38]/90 border-3 border-[#FFD700] shadow-xl text-center flex flex-col items-center">
        <span className="text-[10px] sm:text-xs font-bubble tracking-widest text-[#FFD700] uppercase mb-1">
          TARGET
        </span>
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/10 flex items-center justify-center p-1 border border-white/20 my-1 shadow-inner animate-pulse-glow">
          {isBalloon ? (
            <BalloonSvg color={targetVariant?.hex || '#FF4444'} isTarget size={52} />
          ) : (
            <span className="text-4xl sm:text-5xl filter drop-shadow">
              {targetVariant?.emoji || targetObj?.emoji || '🍎'}
            </span>
          )}
        </div>
        <span className="font-bubble text-xs sm:text-sm text-white mt-1 leading-tight">
          {targetVariant?.name || ''} {targetObj?.name || 'Item'}
        </span>
      </div>

      {/* SCORE CARD */}
      <div className="p-2.5 rounded-2xl bg-[#1E0B38]/90 border-2 border-purple-400/40 shadow-lg text-center flex flex-col items-center">
        <div className="flex items-center gap-1 text-[10px] text-purple-200 font-bold uppercase">
          <Star size={12} className="text-[#FFD700]" fill="#FFD700" />
          <span>SCORE</span>
        </div>
        <span className="font-bubble text-2xl sm:text-3xl text-[#FFD700] leading-none mt-1">
          {score}
        </span>
      </div>

      {/* LIVES CARD */}
      <div className="p-2.5 rounded-2xl bg-[#1E0B38]/90 border-2 border-pink-400/40 shadow-lg text-center flex flex-col items-center">
        <span className="text-[10px] text-pink-200 font-bold uppercase mb-1">LIVES</span>
        <div className="flex items-center justify-center gap-1">
          {[1, 2, 3].map((heartIdx) => (
            <Heart
              key={heartIdx}
              size={18}
              className={`transition-all duration-300 ${
                lives >= heartIdx
                  ? 'text-red-500 fill-red-500 scale-110'
                  : 'text-white/20 stroke-white/40'
              }`}
            />
          ))}
        </div>
      </div>

      {/* LEVEL PROGRESS */}
      <div className="p-2 rounded-2xl bg-black/30 border border-white/10 text-center">
        <span className="text-[9px] text-purple-200 font-bold">
          Goal: {correctTaps}/{catchesNeeded}
        </span>
        <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden mt-1">
          <div
            className="h-full bg-gradient-to-r from-[#48E59B] to-[#00B865] transition-all duration-300"
            style={{ width: `${Math.min(100, (correctTaps / catchesNeeded) * 100)}%` }}
          />
        </div>
      </div>
    </aside>
  );
};
