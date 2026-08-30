import React, { useState } from 'react';
import { useGameData } from '../../../context/GameDataContext';
import { audio } from '../../../services/audioService';
import { BalloonSvg } from '../../common/BalloonSvg';
import { Layers, Plus, Check, Trash2 } from 'lucide-react';

export const ObjectsPage: React.FC = () => {
  const { gameObjects, updateGameObject } = useGameData();
  const [selectedObjId, setSelectedObjId] = useState<string>(gameObjects[0]?.id || 'balloon');

  // Variant addition form state
  const [newVarName, setNewVarName] = useState('');
  const [newVarHex, setNewVarHex] = useState('#9B59FF');
  const [newVarEmoji, setNewVarEmoji] = useState('🎈');

  const activeObj = gameObjects.find((o) => o.id === selectedObjId) || gameObjects[0];

  const handleToggleVariant = (variantId: string) => {
    if (!activeObj) return;
    audio.playClick();
    const updatedVariants = activeObj.colorVariants.map((v) =>
      v.id === variantId ? { ...v, active: !v.active } : v
    );
    updateGameObject({ ...activeObj, colorVariants: updatedVariants });
  };

  const handleSetTarget = (variantId: string) => {
    if (!activeObj) return;
    audio.playClick();
    const updatedVariants = activeObj.colorVariants.map((v) => ({
      ...v,
      isTarget: v.id === variantId,
    }));
    updateGameObject({ ...activeObj, colorVariants: updatedVariants });
  };

  const handleAddVariant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVarName.trim() || !activeObj) return;
    audio.playCelebrate();

    const id = `${activeObj.id}_${newVarName.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`;
    const newVariant = {
      id,
      name: newVarName.trim(),
      hex: newVarHex,
      emoji: newVarEmoji,
      active: true,
      isTarget: false,
    };

    updateGameObject({
      ...activeObj,
      colorVariants: [...activeObj.colorVariants, newVariant],
    });

    setNewVarName('');
  };

  return (
    <div className="space-y-6">
      {/* Object Selector Tabs */}
      <div className="flex gap-3 overflow-x-auto pb-1">
        {gameObjects.map((obj) => (
          <button
            key={obj.id}
            onClick={() => {
              audio.playClick();
              setSelectedObjId(obj.id);
            }}
            className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl border-2 font-bubble text-base transition-all ${
              selectedObjId === obj.id
                ? 'bg-gradient-to-r from-[#6C3DFF] to-[#9B59FF] border-[#FFD700] text-white shadow-lg'
                : 'bg-white/5 border-white/10 text-purple-200 hover:bg-white/10'
            }`}
          >
            <span className="text-2xl">{obj.emoji}</span>
            <span>{obj.name}</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-black/30 font-sans font-bold">
              {obj.colorVariants.length}
            </span>
          </button>
        ))}
      </div>

      {activeObj && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Variants Grid */}
          <div className="lg:col-span-2 p-5 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bubble text-lg text-white">
                {activeObj.name} Color Variants & Active States
              </h3>
              <span className="text-xs text-purple-300">Toggle or assign as target</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {activeObj.colorVariants.map((variant) => (
                <div
                  key={variant.id}
                  className={`p-4 rounded-2xl border-2 flex items-center justify-between transition-all ${
                    variant.active
                      ? 'bg-black/40 border-purple-400/50'
                      : 'bg-black/20 border-white/10 opacity-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center p-1 border border-white/10">
                      {activeObj.id === 'balloon' ? (
                        <BalloonSvg color={variant.hex} isTarget={variant.isTarget} size={38} />
                      ) : (
                        <span className="text-3xl">{variant.emoji}</span>
                      )}
                    </div>
                    <div>
                      <div className="font-bubble text-white flex items-center gap-1.5">
                        {variant.name}
                        {variant.isTarget && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-yellow-400 text-yellow-950 font-bold uppercase">
                            Target
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-purple-300 flex items-center gap-1 mt-0.5">
                        <span
                          className="w-3 h-3 rounded-full inline-block border border-white/30"
                          style={{ backgroundColor: variant.hex }}
                        />
                        <span>{variant.hex}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleSetTarget(variant.id)}
                      className={`p-2 rounded-xl text-xs font-bold transition-colors ${
                        variant.isTarget
                          ? 'bg-yellow-400 text-yellow-950'
                          : 'bg-white/10 text-purple-200 hover:bg-white/20'
                      }`}
                      title="Set as Target"
                    >
                      Target
                    </button>

                    <button
                      onClick={() => handleToggleVariant(variant.id)}
                      className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors ${
                        variant.active ? 'bg-green-500 justify-end' : 'bg-gray-600 justify-start'
                      }`}
                      title="Toggle Active"
                    >
                      <div className="w-4 h-4 rounded-full bg-white shadow" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Add New Variant Form */}
          <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
            <h3 className="font-bubble text-lg text-white mb-4 flex items-center gap-2">
              <Plus size={20} className="text-[#FFD700]" />
              <span>Add New Variant</span>
            </h3>

            <form onSubmit={handleAddVariant} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-purple-200 mb-1">Color Name</label>
                <input
                  type="text"
                  value={newVarName}
                  onChange={(e) => setNewVarName(e.target.value)}
                  placeholder="e.g. Lavender"
                  required
                  className="w-full px-3 py-2.5 bg-black/40 border border-white/20 rounded-xl text-white text-sm focus:outline-none focus:border-[#FFD700]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-purple-200 mb-1">Hex Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={newVarHex}
                    onChange={(e) => setNewVarHex(e.target.value)}
                    className="w-10 h-10 rounded-xl bg-transparent border-0 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={newVarHex}
                    onChange={(e) => setNewVarHex(e.target.value)}
                    className="flex-1 px-3 py-2 bg-black/40 border border-white/20 rounded-xl text-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-purple-200 mb-1">Emoji Icon</label>
                <input
                  type="text"
                  value={newVarEmoji}
                  onChange={(e) => setNewVarEmoji(e.target.value)}
                  className="w-full px-3 py-2 bg-black/40 border border-white/20 rounded-xl text-white text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-bubble-green font-bubble text-white rounded-xl text-base shadow-md transition-transform"
              >
                Add Variant to {activeObj.name}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
