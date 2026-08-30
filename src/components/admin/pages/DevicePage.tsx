import React from 'react';
import { useGameData } from '../../../context/GameDataContext';
import { audio } from '../../../services/audioService';
import { Smartphone, Monitor, Eye, Maximize } from 'lucide-react';

export const DevicePage: React.FC = () => {
  const { adminSettings, updateAdminSettings } = useGameData();

  const handleFullscreen = () => {
    audio.playClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleHighContrast = () => {
    audio.playClick();
    updateAdminSettings({ highContrast: !adminSettings.highContrast });
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
        <h3 className="font-bubble text-lg text-white mb-2 flex items-center gap-2">
          <Monitor size={20} className="text-blue-400" />
          <span>Display & Sensory Adaptations</span>
        </h3>
        <p className="text-xs text-purple-300 mb-6">
          Optimize interface sizing and visual contrast for tablets, interactive smartboards, and children with visual sensitivities.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center justify-between p-4 rounded-2xl bg-black/30 border border-white/10">
            <div className="flex items-center gap-3">
              <Eye size={22} className="text-yellow-400" />
              <div>
                <div className="font-bubble text-white">High Contrast Mode</div>
                <div className="text-xs text-purple-300">Stronger borders & outlines</div>
              </div>
            </div>
            <button
              onClick={handleHighContrast}
              className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors ${
                adminSettings.highContrast ? 'bg-green-500 justify-end' : 'bg-gray-600 justify-start'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-white shadow" />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-black/30 border border-white/10">
            <div className="flex items-center gap-3">
              <Maximize size={22} className="text-green-400" />
              <div>
                <div className="font-bubble text-white">Full Screen Immersion</div>
                <div className="text-xs text-purple-300">Prevents accidental browser tab closes</div>
              </div>
            </div>
            <button
              onClick={handleFullscreen}
              className="px-3.5 py-1.5 bg-bubble-blue font-bubble text-xs text-white rounded-xl shadow"
            >
              Toggle
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
