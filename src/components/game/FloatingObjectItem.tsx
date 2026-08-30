import React from 'react';
import { ActiveGameObject } from '../../types/game';
import { BalloonSvg } from '../common/BalloonSvg';

interface FloatingObjectItemProps {
  obj: ActiveGameObject;
  onTap: (id: string) => void;
}

export const FloatingObjectItem: React.FC<FloatingObjectItemProps> = ({ obj, onTap }) => {
  const isBalloon = obj.type === 'balloon';

  const handleClick = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onTap(obj.id);
  };

  return (
    <div
      onClick={handleClick}
      onTouchStart={handleClick}
      style={{
        transform: `translate3d(${obj.x}px, ${obj.y}px, 0) ${
          obj.enteringBasket ? 'scale(0.4)' : obj.isPopping ? 'scale(1.3)' : 'scale(1)'
        }`,
        transition: obj.enteringBasket
          ? 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.4s'
          : 'transform 0.05s linear',
        opacity: obj.enteringBasket ? 0.6 : 1,
      }}
      className={`absolute top-0 left-0 cursor-pointer select-none active:scale-95 transition-transform z-10 touch-manipulation ${
        obj.isHinted ? 'animate-bounce filter drop-shadow-[0_0_20px_#FFD700]' : ''
      }`}
      role="button"
      tabIndex={0}
      aria-label={`${obj.name} - tap to catch`}
    >
      {/* Hint Halo Ring */}
      {obj.isHinted && (
        <div className="absolute -inset-3 rounded-full border-4 border-[#FFD700] animate-ping pointer-events-none" />
      )}

      {isBalloon ? (
        <BalloonSvg color={obj.color} isTarget={obj.isTarget} size={74} />
      ) : (
        <div className="text-5xl sm:text-6xl filter drop-shadow-lg transform hover:scale-110 active:scale-90 transition-transform">
          {obj.emoji}
        </div>
      )}
    </div>
  );
};
