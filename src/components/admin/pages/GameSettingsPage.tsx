import React from 'react';
import { useGameData } from '../../../context/GameDataContext';
import { audio } from '../../../services/audioService';
import { Sliders, Clock, Heart, Award, HelpCircle, Save } from 'lucide-react';

export const GameSettingsPage: React.FC = () => {
  const { adminSettings, updateAdminSettings, levels, updateLevel } = useGameData();

  const handleToggleTimer = () => {
    audio.playClick();
    updateAdminSettings({ showTimer: !adminSettings.showTimer });
  };

  const handleHintsChange = (val: number) => {
    audio.playClick();
    updateAdminSettings({ hintCount: val });
  };

  const handleLevelParam = (levelId: number, field: string, value: number | boolean) => {
    const lvl = levels.find((l) => l.id === levelId);
    if (lvl) {
      updateLevel({ ...lvl, [field]: value });
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
        <h3 className="font-bubble text-lg text-white mb-1 flex items-center gap-2">
          <Sliders size={20} className="text-[#FFD700]" />
          <span>Global Gameplay Mechanics</span>
        </h3>
        <p className="text-xs text-purple-300 mb-6">
          Adjust general rules and accessibility helpers for all levels.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Show Timer Toggle */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-black/30 border border-white/10">
            <div className="flex items-center gap-3">
              <Clock size={24} className="text-blue-400" />
              <div>
                <div className="font-bubble text-white">Show Countdown Timer</div>
                <div className="text-xs text-purple-300">Display timer on game HUD</div>
              </div>
            </div>
            <button
              onClick={handleToggleTimer}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                adminSettings.showTimer ? 'bg-green-500 justify-end' : 'bg-gray-600 justify-start'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-white shadow" />
            </button>
          </div>

          {/* Hint Allowance */}
          <div className="p-4 rounded-2xl bg-black/30 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <HelpCircle size={20} className="text-yellow-400" />
                <span className="font-bubble text-white">Free Hints per Level</span>
              </div>
              <span className="font-bubble text-lg text-[#FFD700]">{adminSettings.hintCount} hints</span>
            </div>
            <input
              type="range"
              min="1"
              max="6"
              value={adminSettings.hintCount}
              onChange={(e) => handleHintsChange(Number(e.target.value))}
              className="w-full accent-[#FFD700]"
            />
          </div>
        </div>
      </div>

      {/* Per Level Parameters Table */}
      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
        <h3 className="font-bubble text-lg text-white mb-4 flex items-center gap-2">
          <Award size={20} className="text-green-400" />
          <span>Level Points & Time Limit Rules</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-purple-300 font-bold uppercase">
                <th className="pb-3">Level Name</th>
                <th className="pb-3">Duration (sec)</th>
                <th className="pb-3">Points / Match</th>
                <th className="pb-3">Deduction / Wrong</th>
                <th className="pb-3">Lives Mode</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {levels.map((lvl) => (
                <tr key={lvl.id} className="text-white hover:bg-white/5">
                  <td className="py-3 font-bold font-bubble text-sm text-[#FFD700]">{lvl.name}</td>
                  <td className="py-3">
                    <input
                      type="number"
                      value={lvl.timeLimitSec}
                      onChange={(e) => handleLevelParam(lvl.id, 'timeLimitSec', Number(e.target.value))}
                      className="w-16 px-2 py-1 bg-black/40 border border-white/20 rounded-lg text-white font-bold"
                    />
                  </td>
                  <td className="py-3">
                    <input
                      type="number"
                      value={lvl.pointsCorrect}
                      onChange={(e) => handleLevelParam(lvl.id, 'pointsCorrect', Number(e.target.value))}
                      className="w-16 px-2 py-1 bg-black/40 border border-white/20 rounded-lg text-green-300 font-bold"
                    />
                  </td>
                  <td className="py-3">
                    <input
                      type="number"
                      value={lvl.pointsWrong}
                      onChange={(e) => handleLevelParam(lvl.id, 'pointsWrong', Number(e.target.value))}
                      className="w-16 px-2 py-1 bg-black/40 border border-white/20 rounded-lg text-red-300 font-bold"
                    />
                  </td>
                  <td className="py-3">
                    <select
                      value={lvl.lives}
                      onChange={(e) => handleLevelParam(lvl.id, 'lives', Number(e.target.value))}
                      className="px-2 py-1 bg-black/40 border border-white/20 rounded-lg text-white"
                    >
                      <option value={1}>1 Heart</option>
                      <option value={2}>2 Hearts</option>
                      <option value={3}>3 Hearts</option>
                      <option value={5}>5 Hearts</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
