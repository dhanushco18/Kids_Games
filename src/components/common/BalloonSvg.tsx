import React from 'react';

interface BalloonSvgProps {
  color: string;
  isTarget?: boolean;
  size?: number;
  className?: string;
}

export const BalloonSvg: React.FC<BalloonSvgProps> = ({
  color,
  isTarget = false,
  size = 76,
  className = '',
}) => {
  const stroke = isTarget ? '#FFE169' : 'rgba(0,0,0,0.15)';
  const strokeW = isTarget ? 3 : 1.5;

  return (
    <div
      style={{ width: size, height: size * 1.25 }}
      className={`relative inline-block transition-transform ${className}`}
    >
      <svg
        viewBox="0 0 72 90"
        className="w-full h-full drop-shadow-md overflow-visible"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id={`shine-${color.replace('#', '')}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
            <stop offset="60%" stopColor={color} stopOpacity="1" />
            <stop offset="100%" stopColor={color} stopOpacity="0.8" />
          </radialGradient>
          {isTarget && (
            <filter id="gold-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#FFD700" floodOpacity="0.8" />
            </filter>
          )}
        </defs>

        {/* Balloon Body */}
        <ellipse
          cx="36"
          cy="36"
          rx="28"
          ry="34"
          fill={`url(#shine-${color.replace('#', '')})`}
          stroke={stroke}
          strokeWidth={strokeW}
          filter={isTarget ? 'url(#gold-glow)' : undefined}
        />

        {/* Gloss highlight */}
        <ellipse cx="26" cy="22" rx="7" ry="11" fill="rgba(255, 255, 255, 0.45)" transform="rotate(-15 26 22)" />
        <ellipse cx="44" cy="46" rx="2" ry="4" fill="rgba(255, 255, 255, 0.25)" />

        {/* Knot */}
        <path
          d="M36 70 Q39 76 36 80 Q33 76 36 70Z"
          fill={color}
          stroke="rgba(0,0,0,0.2)"
          strokeWidth="1"
        />

        {/* String */}
        <path
          d="M36 80 Q40 85 35 88 Q32 92 36 96"
          fill="none"
          stroke="#718096"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
