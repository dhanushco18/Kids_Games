import React, { useEffect } from 'react';
import { GameObject, ColorVariant, Student } from '../../types/game';
import { audio } from '../../services/audioService';
import { BalloonSvg } from '../common/BalloonSvg';
import { Sparkles, Target, CheckCircle2, Palette } from 'lucide-react';

interface ChooseTargetModalProps {
  isOpen: boolean;
  levelNumber: number;
  gameObjects: GameObject[];
  onSelectTarget: (objectId: string, variantId: string) => void;
  isLevelUp?: boolean;
  activeStudent?: Student | null;
}

/**
 * Retrieves the Admin-Selected Color Variant for a game object.
 * Strictly adheres to the admin configured target variant (isTarget: true),
 * never generating or falling back to random colors.
 */
export const getAdminSelectedVariant = (obj: GameObject): ColorVariant => {
  const target = obj.colorVariants.find((v) => v.isTarget && v.active);
  if (target) return target;

  const anyTarget = obj.colorVariants.find((v) => v.isTarget);
  if (anyTarget) return anyTarget;

  const firstActive = obj.colorVariants.find((v) => v.active);
  if (firstActive) return firstActive;

  return obj.colorVariants[0];
};

/**
 * Retrieves the target color variant for the current student,
 * respecting student custom color combination if configured by the teacher.
 */
export const getTargetVariantForStudent = (
  obj: GameObject,
  student?: Student | null
): { variant: ColorVariant; isCustom: boolean } => {
  if (student?.colorMode === 'custom' && student.customColorMap?.[obj.id]) {
    const customVarId = student.customColorMap[obj.id];
    const customVar = obj.colorVariants.find((v) => v.id === customVarId);
    if (customVar) {
      return { variant: customVar, isCustom: true };
    }
  }

  const globalVar = getAdminSelectedVariant(obj);
  return { variant: globalVar, isCustom: false };
};

export const ChooseTargetModal: React.FC<ChooseTargetModalProps> = ({
  isOpen,
  levelNumber,
  gameObjects,
  onSelectTarget,
  isLevelUp = false,
  activeStudent,
}) => {
  // Only present enabled game objects
  const availableObjects = gameObjects.filter((o) => o.enabled);

  useEffect(() => {
    if (isOpen) {
      audio.playHint();
      // Speak the prompt aloud for the student
      const question = isLevelUp
        ? `Level up! What do you need to catch in Level ${levelNumber}?`
        : 'What do you need to catch?';
      audio.speak(question);
    }
  }, [isOpen, levelNumber, isLevelUp]);

  if (!isOpen) return null;

  const handleChoice = (obj: GameObject) => {
    const { variant } = getTargetVariantForStudent(obj, activeStudent);
    audio.playCorrect();
    audio.speak(`Catch the ${variant.name} ${obj.name}!`);
    onSelectTarget(obj.id, variant.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in select-none">
      {/* Dynamic Background Glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-purple-600/30 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-yellow-500/25 rounded-full blur-3xl animate-pulse-glow delay-500" />
      </div>

      <div className="relative w-full max-w-2xl p-6 sm:p-8 bg-gradient-to-b from-[#2B1055] via-[#1E0B38] to-[#140628] border-4 border-[#FFD700] rounded-3xl shadow-[0_0_50px_rgba(255,215,0,0.35)] text-center text-white">
        {/* Top Header Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFD700]/20 border border-[#FFD700]/60 text-[#FFD700] font-bubble text-sm sm:text-base mb-3 shadow-sm animate-bounce-gentle">
          <Sparkles size={18} className="animate-spin-slow" />
          <span>{isLevelUp ? `🌟 LEVEL UP! LEVEL ${levelNumber} 🌟` : `LEVEL ${levelNumber}`}</span>
        </div>

        {/* Main Question Title */}
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bubble text-transparent bg-clip-text bg-gradient-to-r from-[#FFD700] via-[#FFA500] to-[#00E5FF] filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)] leading-tight mb-2">
          What do you need to catch?
        </h2>

        {/* Mascot Prompt */}
        <div className="flex items-center justify-center gap-2 mb-6 text-purple-200 text-sm sm:text-base font-bold">
          <span className="text-2xl">🐿️</span>
          <span>Tap your choice below to start the game!</span>
        </div>

        {/* Choices Grid (Apple, Balloon, Star, etc.) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 my-4">
          {availableObjects.map((obj) => {
            const { variant, isCustom } = getTargetVariantForStudent(obj, activeStudent);
            const isBalloon = obj.id === 'balloon';

            return (
              <button
                key={obj.id}
                onClick={() => handleChoice(obj)}
                className="group relative flex flex-col items-center justify-between p-5 rounded-3xl bg-white/10 hover:bg-white/20 border-3 border-white/20 hover:border-[#FFD700] hover:scale-105 active:scale-95 transition-all duration-300 shadow-xl hover:shadow-[0_0_25px_rgba(255,215,0,0.5)] cursor-pointer"
                aria-label={`Catch ${variant.name} ${obj.name}`}
              >
                {/* Color Pill: Custom Student Color vs Admin Color */}
                <div
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold text-white mb-2 ${
                    isCustom
                      ? 'bg-pink-900/60 border-pink-400/60 text-pink-100 shadow-sm'
                      : 'bg-black/40 border-white/20'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full inline-block border border-white/50 shadow-inner"
                    style={{ backgroundColor: variant.hex }}
                  />
                  <span>
                    {variant.name} {isCustom ? '(Student Custom)' : '(Admin Color)'}
                  </span>
                </div>

                {/* Object Graphic with Selected Color */}
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-black/30 flex items-center justify-center p-2 border border-white/15 my-2 group-hover:scale-110 transition-transform shadow-inner">
                  {isBalloon ? (
                    <BalloonSvg color={variant.hex} isTarget={true} size={64} />
                  ) : (
                    <div className="flex flex-col items-center justify-center">
                      <span
                        className="text-5xl sm:text-6xl filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]"
                        style={{
                          filter: `drop-shadow(0 0 10px ${variant.hex}99)`,
                        }}
                      >
                        {variant.emoji || obj.emoji}
                      </span>
                    </div>
                  )}
                </div>

                {/* Name & Call-To-Action */}
                <div className="mt-2 text-center">
                  <div className="font-bubble text-xl sm:text-2xl text-white group-hover:text-[#FFD700] transition-colors leading-tight">
                    {variant.name} {obj.name}
                  </div>
                  <div className="mt-2 flex items-center justify-center gap-1.5 px-4 py-2 rounded-2xl bg-bubble-green font-bubble text-sm sm:text-base text-white shadow-md group-hover:brightness-110">
                    <Target size={16} />
                    <span>Catch This!</span>
                  </div>
                </div>

                {/* Top Corner Check Indicator on Hover */}
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity text-[#FFD700]">
                  <CheckCircle2 size={22} fill="#FFD700" className="text-[#1E0B38]" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Helper Footer Note */}
        <p className="text-xs text-purple-300/80 mt-4">
          ✨ Colors match the teacher & parent settings configured in the Admin portal.
        </p>
      </div>
    </div>
  );
};
