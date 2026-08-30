import React from 'react';
import { useGameData } from '../../context/GameDataContext';
import { audio } from '../../services/audioService';
import { ArrowLeft, Play, Star, Zap, Clock, Settings, Lock } from 'lucide-react';
import { BalloonSvg } from '../common/BalloonSvg';

export const LevelSelect: React.FC = () => {
  const {
    levels,
    gameObjects,
    setSelectedLevelId,
    setCurrentScreen,
    isChildLocked,
    setIsChildLocked,
    setIsSettingsOpen,
  } = useGameData();

  const handleSelectLevel = (levelId: number) => {
    audio.playClick();
    setSelectedLevelId(levelId);
    setCurrentScreen('game');
  };

  const handleBack = () => {
    if (isChildLocked) {
      audio.playWrong();
      return;
    }
    audio.playClick();
    setCurrentScreen('menu');
  };

  return (
    <div className="relative w-screen h-screen overflow-y-auto bg-space-fun p-4 sm:p-6 text-white flex flex-col items-center select-none">
      {/* Header */}
      <div className="w-full max-w-5xl flex items-center justify-between mb-6">
        <button
          onClick={handleBack}
          disabled={isChildLocked}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border font-bubble text-base text-white transition-all ${
            isChildLocked
              ? 'bg-black/30 border-white/10 opacity-60 cursor-not-allowed'
              : 'bg-white/10 hover:bg-white/20 border-white/20 active:scale-95'
          }`}
        >
          <ArrowLeft size={20} />
          <span>Back to Menu</span>
        </button>

        <h1 className="font-bubble text-3xl sm:text-4xl text-[#FFD700] drop-shadow-md text-center">
          🌟 Choose Your Level 🌟
        </h1>

        {/* Right Controls: Settings & Kid Lock */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (isChildLocked) {
                audio.playWrong();
                return;
              }
              audio.playClick();
              setIsSettingsOpen(true);
            }}
            disabled={isChildLocked}
            className={`w-11 h-11 rounded-2xl border flex items-center justify-center transition-all ${
              isChildLocked
                ? 'bg-black/30 border-white/10 opacity-60 cursor-not-allowed'
                : 'bg-white/10 hover:bg-white/20 border-white/20 active:scale-95'
            }`}
            title="Settings"
          >
            <Settings size={18} />
          </button>

          <button
            onClick={() => {
              if (isChildLocked) return;
              audio.playStar();
              setIsChildLocked(true);
            }}
            className={`w-11 h-11 rounded-2xl border flex items-center justify-center transition-all ${
              isChildLocked
                ? 'bg-amber-500 border-amber-300 text-amber-950 scale-105'
                : 'bg-white/10 hover:bg-white/20 border-white/20 active:scale-95'
            }`}
            title={isChildLocked ? 'Screen is Locked' : 'Lock Screen (Kid Lock)'}
          >
            <Lock size={18} className={isChildLocked ? 'animate-pulse' : ''} />
          </button>
        </div>
      </div>

      {/* Level Cards Grid */}
      <div className="w-full max-w-5xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        {levels.map((level) => {
          const targetObj = gameObjects.find((o) => o.id === level.targetObjectId);
          const targetVariant = targetObj?.colorVariants.find(
            (v) => v.id === level.targetVariantId
          );

          return (
            <div
              key={level.id}
              className="relative flex flex-col justify-between p-5 rounded-3xl bg-[#251246] border-3 border-purple-500/40 hover:border-[#FFD700] hover:shadow-xl hover:shadow-purple-500/30 transition-all duration-300 group"
            >
              {/* Top Badge & Level Order */}
              <div className="flex items-center justify-between mb-3">
                <span className="font-bubble text-xl text-[#FFD700]">LEVEL {level.order}</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3].map((starIdx) => (
                    <Star
                      key={starIdx}
                      size={18}
                      className={
                        level.stars >= starIdx
                          ? 'text-[#FFD700] fill-[#FFD700]'
                          : 'text-white/20'
                      }
                    />
                  ))}
                </div>
              </div>

              {/* Level Target & Title */}
              <div className="flex items-center gap-4 my-2">
                <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center p-1.5 border border-white/15 shrink-0 group-hover:scale-105 transition-transform">
                  {level.targetObjectId === 'balloon' ? (
                    <BalloonSvg color={targetVariant?.hex || '#FF4444'} size={48} />
                  ) : (
                    <span className="text-4xl">{targetVariant?.emoji || targetObj?.emoji || '🍎'}</span>
                  )}
                </div>

                <div>
                  <h3 className="font-bubble text-xl text-white leading-tight">{level.name}</h3>
                  <span className="text-xs text-purple-300 font-bold">
                    Target: {targetVariant?.name || ''} {targetObj?.name || 'Item'}
                  </span>
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-purple-200/80 my-3 leading-relaxed min-h-[32px]">
                {level.description}
              </p>

              {/* Metadata Badges */}
              <div className="flex flex-wrap gap-2 text-[11px] font-bold text-purple-200 mb-4">
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/5 border border-white/10">
                  <Zap size={13} className="text-yellow-400" />
                  <span>Speed: {level.speedLevel}/10</span>
                </div>
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/5 border border-white/10">
                  <Clock size={13} className="text-blue-400" />
                  <span>{level.timeLimitSec}s</span>
                </div>
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/5 border border-white/10">
                  <span>Mode: {level.combinationMode}</span>
                </div>
              </div>

              {/* Play Level Button */}
              <button
                onClick={() => handleSelectLevel(level.id)}
                className="w-full py-3 bg-bubble-green font-bubble text-lg text-white rounded-2xl flex items-center justify-center gap-2 transition-transform shadow-md"
              >
                <Play size={18} fill="white" />
                <span>Play Level {level.order}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
