import React, { useState } from 'react';
import { useGameData } from '../../../context/GameDataContext';
import { audio } from '../../../services/audioService';
import { Settings, Lock, Volume2, Music, RotateCcw, Download, Upload, Check } from 'lucide-react';

export const AppSettingsPage: React.FC = () => {
  const {
    adminSettings,
    updateAdminSettings,
    resetAllData,
    exportDataJSON,
    importDataJSON,
  } = useGameData();

  const [pinInput, setPinInput] = useState(adminSettings.adminPin || '1234');
  const [pinSaved, setPinSaved] = useState(false);
  const [jsonText, setJsonText] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.length !== 4) {
      alert('PIN must be exactly 4 digits');
      return;
    }
    audio.playCelebrate();
    updateAdminSettings({ adminPin: pinInput });
    setPinSaved(true);
    setTimeout(() => setPinSaved(false), 2000);
  };

  const handleReset = () => {
    if (
      confirm(
        'Are you sure you want to reset all game levels, students, objects and settings to original defaults?'
      )
    ) {
      audio.playCelebrate();
      resetAllData();
      alert('Application data successfully reset to factory defaults.');
    }
  };

  const handleExport = () => {
    audio.playClick();
    const data = exportDataJSON();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `match_sort_backup_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    if (!jsonText.trim()) return;
    const ok = importDataJSON(jsonText.trim());
    if (ok) {
      audio.playCelebrate();
      setImportStatus('Data successfully restored!');
      setJsonText('');
    } else {
      audio.playWrong();
      setImportStatus('Invalid JSON data format.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Security PIN Change */}
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
          <h3 className="font-bubble text-lg text-white mb-2 flex items-center gap-2">
            <Lock size={20} className="text-[#FFD700]" />
            <span>Admin PIN Security</span>
          </h3>
          <p className="text-xs text-purple-300 mb-4">
            Change the 4-digit security code for admin access.
          </p>

          <form onSubmit={handleSavePin} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1">
                4-Digit PIN Code
              </label>
              <input
                type="text"
                maxLength={4}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                className="w-32 px-3 py-2 bg-black/40 border border-white/20 rounded-xl text-center font-bubble text-xl text-[#FFD700] tracking-widest"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-bubble-green font-bubble text-white text-sm rounded-xl flex items-center gap-2 shadow"
            >
              {pinSaved ? <Check size={16} /> : null}
              <span>{pinSaved ? 'PIN Saved!' : 'Update PIN'}</span>
            </button>
          </form>
        </div>

        {/* Audio Defaults */}
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
          <h3 className="font-bubble text-lg text-white mb-1 flex items-center gap-2">
            <Volume2 size={20} className="text-blue-400" />
            <span>Audio & Speech Volume Controls</span>
          </h3>
          <p className="text-xs text-purple-300 mb-3">Adjust separate volume levels for sound, music, and voice prompts.</p>

          <div className="space-y-3">
            {/* Music */}
            <div className="p-3 rounded-xl bg-black/30 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Music size={16} className="text-purple-400" />
                  <span className="text-xs font-bold text-white">Music ({adminSettings.musicVolume ?? 50}%)</span>
                </div>
                <button
                  onClick={() => {
                    audio.playClick();
                    updateAdminSettings({ musicEnabled: !adminSettings.musicEnabled });
                  }}
                  className={`w-10 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                    adminSettings.musicEnabled ? 'bg-green-500 justify-end' : 'bg-gray-600 justify-start'
                  }`}
                >
                  <div className="w-4 h-4 rounded-full bg-white shadow" />
                </button>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={adminSettings.musicVolume ?? 50}
                onChange={(e) => updateAdminSettings({ musicVolume: Number(e.target.value) })}
                className="w-full accent-purple-400"
              />
            </div>

            {/* Sound FX */}
            <div className="p-3 rounded-xl bg-black/30 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Volume2 size={16} className="text-blue-400" />
                  <span className="text-xs font-bold text-white">Sound Effects ({adminSettings.soundVolume ?? 80}%)</span>
                </div>
                <button
                  onClick={() => {
                    audio.playClick();
                    updateAdminSettings({ soundEnabled: !adminSettings.soundEnabled });
                  }}
                  className={`w-10 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                    adminSettings.soundEnabled ? 'bg-green-500 justify-end' : 'bg-gray-600 justify-start'
                  }`}
                >
                  <div className="w-4 h-4 rounded-full bg-white shadow" />
                </button>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={adminSettings.soundVolume ?? 80}
                onChange={(e) => updateAdminSettings({ soundVolume: Number(e.target.value) })}
                className="w-full accent-blue-400"
              />
            </div>

            {/* Voice Prompts */}
            <div className="p-3 rounded-xl bg-black/30 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm">🗣️</span>
                  <span className="text-xs font-bold text-white">Voice Prompts ({adminSettings.voiceVolume ?? 90}%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => audio.testVoice()}
                    className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] text-yellow-300 font-bold"
                  >
                    🔊 Test
                  </button>
                  <button
                    onClick={() => {
                      audio.playClick();
                      updateAdminSettings({ voiceEnabled: !adminSettings.voiceEnabled });
                    }}
                    className={`w-10 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                      adminSettings.voiceEnabled !== false ? 'bg-green-500 justify-end' : 'bg-gray-600 justify-start'
                    }`}
                  >
                    <div className="w-4 h-4 rounded-full bg-white shadow" />
                  </button>
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={adminSettings.voiceVolume ?? 90}
                onChange={(e) => updateAdminSettings({ voiceVolume: Number(e.target.value) })}
                className="w-full accent-pink-400"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Backup & Restore JSON */}
      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
        <h3 className="font-bubble text-lg text-white mb-2 flex items-center gap-2">
          <Download size={20} className="text-green-400" />
          <span>Data Backup & Restore</span>
        </h3>
        <p className="text-xs text-purple-300 mb-4">
          Export your custom levels and student progress or restore from a JSON backup file.
        </p>

        <div className="flex flex-wrap gap-3 mb-4">
          <button
            onClick={handleExport}
            className="px-4 py-2.5 bg-bubble-blue font-bubble text-sm text-white rounded-xl flex items-center gap-2 shadow"
          >
            <Download size={16} />
            <span>Download Backup (JSON)</span>
          </button>

          <button
            onClick={handleReset}
            className="px-4 py-2.5 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 font-bold text-xs rounded-xl flex items-center gap-2"
          >
            <RotateCcw size={16} />
            <span>Reset All to Defaults</span>
          </button>
        </div>

        <div>
          <label className="block text-xs font-bold text-purple-200 mb-1">
            Or Paste JSON to Restore:
          </label>
          <textarea
            rows={3}
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            placeholder='Paste JSON data here {"levels": ...}'
            className="w-full p-3 bg-black/40 border border-white/20 rounded-xl text-white text-xs font-mono"
          />
          {jsonText && (
            <button
              onClick={handleImport}
              className="mt-2 px-4 py-2 bg-bubble-green font-bubble text-xs text-white rounded-xl shadow"
            >
              Restore Data
            </button>
          )}
          {importStatus && (
            <p className="text-xs font-bold text-yellow-300 mt-2">{importStatus}</p>
          )}
        </div>
      </div>
    </div>
  );
};
