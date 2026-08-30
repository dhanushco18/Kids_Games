import React from 'react';
import { useGameData } from '../../../context/GameDataContext';
import { audio } from '../../../services/audioService';
import { Zap, ShieldCheck, Shuffle, Gauge } from 'lucide-react';
import { BalloonSvg } from '../../common/BalloonSvg';

export const SpeedControlPage: React.FC = () => {
  const { adminSettings, updateAdminSettings, levels, updateLevel } = useGameData();

  const handleSafetyChange = (val: number) => {
    audio.playClick();
    updateAdminSettings({ speedSafetyMax: val });
  };

  const handleLevelSpeed = (levelId: number, speed: number) => {
    const lvl = levels.find((l) => l.id === levelId);
    if (lvl) {
      updateLevel({ ...lvl, speedLevel: speed });
    }
  };

  const handleToggleSpeedFlag = (levelId: number, flag: 'variableSpeed' | 'randomSpeed') => {
    audio.playClick();
    const lvl = levels.find((l) => l.id === levelId);
    if (lvl) {
      updateLevel({ ...lvl, [flag]: !lvl[flag] });
    }
  };

  return (
    <div className="space-y-6">
      {/* Speed Master Safety Card */}
      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
        <h3 className="font-bubble text-lg text-white mb-1 flex items-center gap-2">
          <ShieldCheck size={22} className="text-green-400" />
          <span>Child Accessibility & Speed Safety Limits</span>
        </h3>
        <p className="text-xs text-purple-300 mb-6">
          Set the maximum ceiling speed to prevent objects from moving too quickly for developing motor skills.
        </p>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 max-w-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bubble text-white flex items-center gap-2">
              <Gauge size={18} className="text-yellow-400" />
              Maximum Speed Safety Cap
            </span>
            <span className="font-bubble text-xl text-[#FFD700]">
              {adminSettings.speedSafetyMax} / 10
            </span>
          </div>

          <input
            type="range"
            min="3"
            max="10"
            value={adminSettings.speedSafetyMax}
            onChange={(e) => handleSafetyChange(Number(e.target.value))}
            className="w-full accent-[#FFD700]"
          />

          <div className="flex justify-between text-[10px] text-purple-300 font-bold mt-1">
            <span>Slow (3)</span>
            <span>Moderate (6)</span>
            <span>Fast (10)</span>
          </div>
        </div>
      </div>

      {/* Per Level Speed Configuration */}
      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
        <h3 className="font-bubble text-lg text-white mb-4 flex items-center gap-2">
          <Zap size={20} className="text-yellow-400" />
          <span>Level Speed Sliders & Dynamics</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {levels.map((lvl) => (
            <div
              key={lvl.id}
              className="p-4 rounded-2xl bg-black/30 border border-white/10 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bubble text-base text-[#FFD700]">{lvl.name}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 font-bold">
                    Speed: {lvl.speedLevel}/10
                  </span>
                </div>

                {/* Speed Slider */}
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={lvl.speedLevel}
                  onChange={(e) => handleLevelSpeed(lvl.id, Number(e.target.value))}
                  className="w-full accent-yellow-400 my-2"
                />

                <p className="text-[11px] text-purple-300 mb-3">
                  Approx {30 + (lvl.speedLevel - 1) * 18} px/sec floating speed
                </p>
              </div>

              {/* Toggles */}
              <div className="space-y-2 pt-2 border-t border-white/10 text-xs">
                <button
                  onClick={() => handleToggleSpeedFlag(lvl.id, 'variableSpeed')}
                  className={`w-full flex items-center justify-between p-2 rounded-xl border transition-colors ${
                    lvl.variableSpeed
                      ? 'bg-purple-900/40 border-purple-400 text-purple-200'
                      : 'bg-white/5 border-white/10 text-white/50'
                  }`}
                >
                  <span>Variable Speed Gusts</span>
                  <span className="font-bold">{lvl.variableSpeed ? 'ON' : 'OFF'}</span>
                </button>

                <button
                  onClick={() => handleToggleSpeedFlag(lvl.id, 'randomSpeed')}
                  className={`w-full flex items-center justify-between p-2 rounded-xl border transition-colors ${
                    lvl.randomSpeed
                      ? 'bg-blue-900/40 border-blue-400 text-blue-200'
                      : 'bg-white/5 border-white/10 text-white/50'
                  }`}
                >
                  <span className="flex items-center gap-1">
                    <Shuffle size={14} />
                    <span>Random Item Speeds</span>
                  </span>
                  <span className="font-bold">{lvl.randomSpeed ? 'ON' : 'OFF'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
