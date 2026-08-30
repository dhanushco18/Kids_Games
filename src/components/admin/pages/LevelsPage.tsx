import React, { useState } from 'react';
import { useGameData } from '../../../context/GameDataContext';
import { audio } from '../../../services/audioService';
import { Level } from '../../../types/game';
import { BalloonSvg } from '../../common/BalloonSvg';
import { Plus, Trash2, Edit3, Save, Star } from 'lucide-react';

export const LevelsPage: React.FC = () => {
  const { levels, addLevel, updateLevel, deleteLevel, gameObjects } = useGameData();

  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingLevelId, setEditingLevelId] = useState<number | null>(null);

  // New level form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [targetObjectId, setTargetObjectId] = useState('apple');
  const [targetVariantId, setTargetVariantId] = useState('apple_red');
  const [speedLevel, setSpeedLevel] = useState(4);
  const [timeLimitSec, setTimeLimitSec] = useState(60);
  const [onScreenCount, setOnScreenCount] = useState(6);

  const selectedTargetObj = gameObjects.find((o) => o.id === targetObjectId);

  const handleCreateLevel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    audio.playCelebrate();

    addLevel({
      name: name.trim(),
      description: description.trim() || `Catch the target ${name}`,
      order: levels.length + 1,
      timeLimitSec,
      timerEnabled: true,
      lives: 3,
      pointsCorrect: 10,
      pointsWrong: 5,
      speedLevel,
      randomSpeed: false,
      variableSpeed: false,
      combinationMode: 'single',
      activeObjectIds: [targetObjectId],
      targetObjectId,
      targetVariantId,
      onScreenCount,
      stars: 0,
    });

    setName('');
    setDescription('');
    setIsAddingNew(false);
  };

  const handleDelete = (id: number) => {
    if (levels.length <= 1) {
      alert('You must keep at least 1 level in the game.');
      return;
    }
    audio.playWrong();
    deleteLevel(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bubble text-xl text-white">Levels Management</h3>
          <p className="text-xs text-purple-300">Create, customize, and configure game stages</p>
        </div>

        <button
          onClick={() => {
            audio.playClick();
            setIsAddingNew(!isAddingNew);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-bubble-green font-bubble text-white rounded-xl shadow-md transition-transform"
        >
          <Plus size={18} />
          <span>{isAddingNew ? 'Close Form' : 'Add New Level'}</span>
        </button>
      </div>

      {/* Add New Level Form */}
      {isAddingNew && (
        <form
          onSubmit={handleCreateLevel}
          className="p-5 rounded-2xl bg-gradient-to-br from-[#2D1654] to-[#1F0E3D] border-2 border-[#FFD700] space-y-4 shadow-xl"
        >
          <h4 className="font-bubble text-lg text-[#FFD700]">Create New Level</h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1">Level Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sunny Balloons"
                required
                className="w-full px-3 py-2 bg-black/40 border border-white/20 rounded-xl text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1">Target Object</label>
              <select
                value={targetObjectId}
                onChange={(e) => {
                  setTargetObjectId(e.target.value);
                  const obj = gameObjects.find((o) => o.id === e.target.value);
                  if (obj && obj.colorVariants[0]) {
                    setTargetVariantId(obj.colorVariants[0].id);
                  }
                }}
                className="w-full px-3 py-2 bg-black/40 border border-white/20 rounded-xl text-white text-sm"
              >
                {gameObjects.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.emoji} {o.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1">
                Target Variant / Color
              </label>
              <select
                value={targetVariantId}
                onChange={(e) => setTargetVariantId(e.target.value)}
                className="w-full px-3 py-2 bg-black/40 border border-white/20 rounded-xl text-white text-sm"
              >
                {selectedTargetObj?.colorVariants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.hex})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1">
                Float Speed: {speedLevel} / 10
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={speedLevel}
                onChange={(e) => setSpeedLevel(Number(e.target.value))}
                className="w-full accent-[#FFD700]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1">
                Time Limit: {timeLimitSec} seconds
              </label>
              <input
                type="range"
                min="20"
                max="120"
                step="5"
                value={timeLimitSec}
                onChange={(e) => setTimeLimitSec(Number(e.target.value))}
                className="w-full accent-[#FFD700]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1">
                Max On-Screen Objects: {onScreenCount}
              </label>
              <input
                type="range"
                min="3"
                max="12"
                value={onScreenCount}
                onChange={(e) => setOnScreenCount(Number(e.target.value))}
                className="w-full accent-[#FFD700]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-purple-200 mb-1">Description / Instructions</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Find and catch all the green apples!"
              className="w-full px-3 py-2 bg-black/40 border border-white/20 rounded-xl text-white text-sm"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsAddingNew(false)}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-bubble-green font-bubble text-white rounded-xl shadow"
            >
              Save Level
            </button>
          </div>
        </form>
      )}

      {/* Levels Table */}
      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
        <div className="space-y-3">
          {levels.map((lvl) => {
            const target = gameObjects.find((o) => o.id === lvl.targetObjectId);
            const variant = target?.colorVariants.find((v) => v.id === lvl.targetVariantId);

            return (
              <div
                key={lvl.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-black/30 border border-white/10 gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center p-1 border border-white/15 shrink-0">
                    {lvl.targetObjectId === 'balloon' ? (
                      <BalloonSvg color={variant?.hex || '#FF4444'} size={38} />
                    ) : (
                      <span className="text-3xl">{variant?.emoji || target?.emoji || '🍎'}</span>
                    )}
                  </div>

                  <div>
                    <div className="font-bubble text-base text-white flex items-center gap-2">
                      <span>Level {lvl.order}: {lvl.name}</span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            size={14}
                            className={
                              lvl.stars >= s ? 'text-[#FFD700] fill-[#FFD700]' : 'text-white/20'
                            }
                          />
                        ))}
                      </div>
                    </div>
                    <div className="text-xs text-purple-300 mt-0.5">
                      Target: <strong className="text-white">{variant?.name || ''} {target?.name}</strong> • Speed: {lvl.speedLevel}/10 • Duration: {lvl.timeLimitSec}s
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDelete(lvl.id)}
                    className="p-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 transition-colors"
                    title="Delete Level"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
