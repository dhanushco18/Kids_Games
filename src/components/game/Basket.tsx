import React from 'react';
import { GameObject, ColorVariant } from '../../types/game';
import { BalloonSvg } from '../common/BalloonSvg';

interface BasketProps {
  targetObj?: GameObject;
  targetVariant?: ColorVariant;
  isBounced: boolean;
}

export const Basket: React.FC<BasketProps> = ({
  targetObj,
  targetVariant,
  isBounced,
}) => {
  const isBalloon = targetObj?.id === 'balloon';

  return (
    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center select-none">
      {/* Basket Container */}
      <div
        className={`relative flex items-center justify-center transition-transform duration-300 ${
          isBounced ? 'scale-125 -translate-y-4' : 'scale-100'
        }`}
      >
        {/* Basket Outer Glow */}
        <div className="absolute -inset-4 bg-[#FFD700]/30 rounded-full blur-xl animate-pulse-glow" />

        {/* Woven Basket SVG Graphic */}
        <div className="relative w-28 h-20 sm:w-36 sm:h-24 drop-shadow-2xl">
          <svg viewBox="0 0 140 90" className="w-full h-full">
            {/* Basket Rim */}
            <ellipse cx="70" cy="20" rx="55" ry="12" fill="#D97706" stroke="#78350F" strokeWidth="4" />
            <ellipse cx="70" cy="20" rx="46" ry="8" fill="#451A03" />

            {/* Basket Body */}
            <path
              d="M15 20 Q25 80 70 85 Q115 80 125 20 Z"
              fill="#B45309"
              stroke="#78350F"
              strokeWidth="4"
            />

            {/* Woven Cross-hatches */}
            <path
              d="M30 22 Q40 60 55 83 M50 22 Q60 60 70 85 M70 22 Q75 60 85 83 M90 22 Q95 60 100 80 M110 22 Q105 55 115 70"
              stroke="#FDE68A"
              strokeWidth="2.5"
              fill="none"
              opacity="0.6"
            />
            <path
              d="M20 40 Q70 50 120 40 M25 60 Q70 70 115 60"
              stroke="#FDE68A"
              strokeWidth="2.5"
              fill="none"
              opacity="0.6"
            />
          </svg>

          {/* Floating Target Icon inside the Basket */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 flex items-center justify-center opacity-85">
            {isBalloon ? (
              <BalloonSvg color={targetVariant?.hex || '#FF4444'} size={34} />
            ) : (
              <span className="text-2xl filter drop-shadow">
                {targetVariant?.emoji || targetObj?.emoji || '🍎'}
              </span>
            )}
          </div>
        </div>
      </div>
      <span className="text-[11px] font-bubble text-yellow-200 mt-1 tracking-wider uppercase drop-shadow">
        Drop Basket
      </span>
    </div>
  );
};
