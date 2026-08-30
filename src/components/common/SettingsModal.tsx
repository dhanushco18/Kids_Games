import React, { useState } from 'react';
import { useGameData } from '../../context/GameDataContext';
import { audio } from '../../services/audioService';
import { BalloonSvg } from './BalloonSvg';
import {
  X,
  Volume2,
  VolumeX,
  Music,
  Mic,
  Users,
  Palette,
  Lock,
  Check,
  Sparkles,
  Zap,
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const {
    adminSettings,
    updateAdminSettings,
    students,
    activeStudent,
    setActiveStudentId,
    gameObjects,
    updateGameObject,
    setIsChildLocked,
  } = useGameData();

  const [activeTab, setActiveTab] = useState<'audio' | 'players' | 'objects'>('audio');

  if (!isOpen) return null;

  // Sound handlers
  const handleSoundToggle = () => {
    const next = !adminSettings.soundEnabled;
    updateAdminSettings({ soundEnabled: next });
    if (next) audio.playClick();
  };

  const handleSoundVolumeChange = (val: number) => {
    updateAdminSettings({ soundVolume: val });
  };

  // Music handlers
  const handleMusicToggle = () => {
    const next = !adminSettings.musicEnabled;
    updateAdminSettings({ musicEnabled: next });
    if (next) audio.playClick();
  };

  const handleMusicVolumeChange = (val: number) => {
    updateAdminSettings({ musicVolume: val });
  };

  // Voice handlers
  const handleVoiceToggle = () => {
    const next = !adminSettings.voiceEnabled;
    updateAdminSettings({ voiceEnabled: next });
    if (next) audio.playClick();
  };

  const handleVoiceVolumeChange = (val: number) => {
    updateAdminSettings({ voiceVolume: val });
  };

  const handleTestVoice = () => {
    audio.testVoice();
  };

  // Kid lock activation
  const handleActivateLock = () => {
    audio.playStar();
    setIsChildLocked(true);
    onClose();
  };

  // Set target color variant for an object
  const handleSetTargetVariant = (objectId: string, variantId: string) => {
    const obj = gameObjects.find((o) => o.id === objectId);
    if (!obj) return;
    audio.playClick();
    const updatedVariants = obj.colorVariants.map((v) => ({
      ...v,
      isTarget: v.id === variantId,
    }));
    updateGameObject({ ...obj, colorVariants: updatedVariants });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in select-none">
      <div className="relative w-full max-w-xl p-6 bg-gradient-to-b from-[#2B1055] via-[#1E0B38] to-[#120525] border-4 border-[#FFD700] rounded-3xl shadow-2xl text-white">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/15 pb-4 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FFD700]/20 flex items-center justify-center text-xl text-[#FFD700]">
              ⚙️
            </div>
            <div>
              <h3 className="font-bubble text-2xl text-[#FFD700] leading-none">Game Settings</h3>
              <p className="text-xs text-purple-200 mt-0.5">Volume, Players, Objects & Kid-Lock</p>
            </div>
          </div>

          <button
            onClick={() => {
              audio.playClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
            aria-label="Close Settings"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 p-1.5 bg-black/40 rounded-2xl border border-white/10 mb-5">
          <button
            onClick={() => {
              audio.playClick();
              setActiveTab('audio');
            }}
            className={`flex-1 py-2 px-3 rounded-xl font-bubble text-sm flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'audio'
                ? 'bg-bubble-blue text-white shadow-md'
                : 'text-purple-300 hover:text-white'
            }`}
          >
            <Volume2 size={16} />
            <span>Volume</span>
          </button>

          <button
            onClick={() => {
              audio.playClick();
              setActiveTab('players');
            }}
            className={`flex-1 py-2 px-3 rounded-xl font-bubble text-sm flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'players'
                ? 'bg-bubble-blue text-white shadow-md'
                : 'text-purple-300 hover:text-white'
            }`}
          >
            <Users size={16} />
            <span>Switch Player</span>
          </button>

          <button
            onClick={() => {
              audio.playClick();
              setActiveTab('objects');
            }}
            className={`flex-1 py-2 px-3 rounded-xl font-bubble text-sm flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'objects'
                ? 'bg-bubble-blue text-white shadow-md'
                : 'text-purple-300 hover:text-white'
            }`}
          >
            <Palette size={16} />
            <span>Target Colors</span>
          </button>
        </div>

        {/* TAB 1: AUDIO & VOLUMES (Separate Controls) */}
        {activeTab === 'audio' && (
          <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
            {/* 1. MUSIC VOLUME */}
            <div className="p-4 rounded-2xl bg-black/30 border border-white/15 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-300">
                    <Music size={18} />
                  </div>
                  <div>
                    <span className="font-bubble text-base text-white block">Background Music</span>
                    <span className="text-[11px] text-purple-300">
                      Gentle lullabies & melodies ({adminSettings.musicVolume ?? 50}%)
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleMusicToggle}
                  className={`px-3 py-1.5 rounded-xl font-bubble text-xs flex items-center gap-1 transition-all ${
                    adminSettings.musicEnabled ? 'bg-purple-600 text-white' : 'bg-white/10 text-white/40'
                  }`}
                >
                  {adminSettings.musicEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              {adminSettings.musicEnabled && (
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={adminSettings.musicVolume ?? 50}
                  onChange={(e) => handleMusicVolumeChange(Number(e.target.value))}
                  className="w-full accent-purple-400 mt-2"
                />
              )}
            </div>

            {/* 2. SOUND EFFECTS VOLUME */}
            <div className="p-4 rounded-2xl bg-black/30 border border-white/15 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-300">
                    <Volume2 size={18} />
                  </div>
                  <div>
                    <span className="font-bubble text-base text-white block">Sound Effects</span>
                    <span className="text-[11px] text-purple-300">
                      Chimes, pops & catch sounds ({adminSettings.soundVolume ?? 80}%)
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleSoundToggle}
                  className={`px-3 py-1.5 rounded-xl font-bubble text-xs flex items-center gap-1 transition-all ${
                    adminSettings.soundEnabled ? 'bg-blue-600 text-white' : 'bg-white/10 text-white/40'
                  }`}
                >
                  {adminSettings.soundEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              {adminSettings.soundEnabled && (
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={adminSettings.soundVolume ?? 80}
                  onChange={(e) => handleSoundVolumeChange(Number(e.target.value))}
                  className="w-full accent-blue-400 mt-2"
                />
              )}
            </div>

            {/* 3. VOICE PROMPTS VOLUME & PREVIEW */}
            <div className="p-4 rounded-2xl bg-black/30 border border-white/15 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-pink-500/20 flex items-center justify-center text-pink-300">
                    <Mic size={18} />
                  </div>
                  <div>
                    <span className="font-bubble text-base text-white block">Friendly Voice Prompts</span>
                    <span className="text-[11px] text-purple-300">
                      Sweet, warm child-friendly voice ({adminSettings.voiceVolume ?? 90}%)
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleTestVoice}
                    className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-yellow-300 transition-colors"
                    title="Test Voice Prompt"
                  >
                    🔊 Test
                  </button>

                  <button
                    onClick={handleVoiceToggle}
                    className={`px-3 py-1.5 rounded-xl font-bubble text-xs flex items-center gap-1 transition-all ${
                      adminSettings.voiceEnabled !== false ? 'bg-pink-600 text-white' : 'bg-white/10 text-white/40'
                    }`}
                  >
                    {adminSettings.voiceEnabled !== false ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              {adminSettings.voiceEnabled !== false && (
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={adminSettings.voiceVolume ?? 90}
                  onChange={(e) => handleVoiceVolumeChange(Number(e.target.value))}
                  className="w-full accent-pink-400 mt-2"
                />
              )}
            </div>
          </div>
        )}

        {/* TAB 2: SWITCH PLAYER */}
        {activeTab === 'players' && (
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            <p className="text-xs text-purple-200 mb-2">
              Select the active player profile:
            </p>
            <div className="grid grid-cols-2 gap-3">
              {students.map((student) => {
                const isActive = activeStudent?.id === student.id;
                return (
                  <button
                    key={student.id}
                    onClick={() => {
                      audio.playClick();
                      setActiveStudentId(student.id);
                    }}
                    className={`p-3 rounded-2xl border-2 flex items-center gap-3 transition-all text-left ${
                      isActive
                        ? 'bg-gradient-to-r from-purple-600 to-indigo-600 border-[#FFD700] shadow-lg scale-102'
                        : 'bg-black/30 border-white/15 hover:bg-white/10'
                    }`}
                  >
                    <span className="text-3xl">{student.avatar}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-bubble text-base text-white flex items-center gap-1 truncate">
                        <span>{student.name}</span>
                        {isActive && <Check size={14} className="text-[#FFD700] shrink-0" />}
                      </div>
                      <div className="text-[11px] text-purple-200">{student.age} yrs old</div>
                      {student.speedMode === 'custom' && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-yellow-400/20 text-yellow-300 font-bold">
                          ⚡ Spd {student.customSpeed}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: OBJECT & TARGET COLOR PREFERENCES */}
        {activeTab === 'objects' && (
          <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
            <p className="text-xs text-purple-200 mb-1">
              Select the default target color for each object:
            </p>

            <div className="space-y-3">
              {gameObjects.map((obj) => {
                const isBalloon = obj.id === 'balloon';
                const currentTarget = obj.colorVariants.find((v) => v.isTarget) || obj.colorVariants[0];

                return (
                  <div
                    key={obj.id}
                    className="p-3.5 rounded-2xl bg-black/30 border border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center p-1 border border-white/10">
                        {isBalloon ? (
                          <BalloonSvg color={currentTarget.hex} size={30} />
                        ) : (
                          <span className="text-2xl">{currentTarget.emoji || obj.emoji}</span>
                        )}
                      </div>
                      <div>
                        <div className="font-bubble text-base text-white">{obj.name}</div>
                        <div className="text-xs text-yellow-300 font-bold flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full inline-block"
                            style={{ backgroundColor: currentTarget.hex }}
                          />
                          <span>Target: {currentTarget.name}</span>
                        </div>
                      </div>
                    </div>

                    {/* Color choices row */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {obj.colorVariants.map((v) => (
                        <button
                          key={v.id}
                          onClick={() => handleSetTargetVariant(obj.id, v.id)}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                            v.id === currentTarget.id
                              ? 'bg-yellow-400 text-yellow-950 font-black scale-105 shadow'
                              : 'bg-white/10 text-white hover:bg-white/20'
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-white/40"
                            style={{ backgroundColor: v.hex }}
                          />
                          <span>{v.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* BOTTOM ACTION BAR (Kid Lock Activation) */}
        <div className="pt-4 mt-4 border-t border-white/15 flex items-center justify-between gap-3">
          <button
            onClick={handleActivateLock}
            className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-amber-950 font-bubble text-sm rounded-2xl shadow-lg transition-transform active:scale-95"
            title="Lock screen so kids cannot accidentally exit or touch settings"
          >
            <Lock size={16} />
            <span>🔒 Lock Screen (Kid Safe Mode)</span>
          </button>

          <button
            onClick={() => {
              audio.playClick();
              onClose();
            }}
            className="px-6 py-2.5 bg-bubble-blue font-bubble text-white text-sm rounded-2xl shadow-md transition-transform"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
