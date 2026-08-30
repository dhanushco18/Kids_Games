import React, { useState, useRef, useEffect } from 'react';
import { useGameData } from '../../context/GameDataContext';
import { audio } from '../../services/audioService';
import { Lock, Unlock, ShieldAlert, Sparkles, X } from 'lucide-react';

export const ChildLockOverlay: React.FC = () => {
  const { isChildLocked, setIsChildLocked } = useGameData();
  const [isUnlockModalOpen, setIsUnlockModalOpen] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0); // 0 to 100
  const holdIntervalRef = useRef<number | null>(null);

  // Math challenge alternative for quick parent unlock
  const [numA] = useState(() => Math.floor(Math.random() * 5) + 1);
  const [numB] = useState(() => Math.floor(Math.random() * 4) + 1);
  const correctSum = numA + numB;

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    };
  }, []);

  if (!isChildLocked) return null;

  const startHold = () => {
    audio.playClick();
    if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);

    let progress = 0;
    holdIntervalRef.current = window.setInterval(() => {
      progress += 5;
      setHoldProgress(progress);
      if (progress >= 100) {
        clearInterval(holdIntervalRef.current!);
        holdIntervalRef.current = null;
        performUnlock();
      }
    }, 75); // ~1.5 seconds total hold time
  };

  const cancelHold = () => {
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    setHoldProgress(0);
  };

  const performUnlock = () => {
    audio.playStar();
    setIsChildLocked(false);
    setIsUnlockModalOpen(false);
    setHoldProgress(0);
  };

  const handleMathAnswer = (val: number) => {
    if (val === correctSum) {
      performUnlock();
    } else {
      audio.playWrong();
    }
  };

  return (
    <>
      {/* Floating Child-Lock Indicator Button (Always visible on-screen when locked) */}
      <div className="fixed top-3 right-3 z-50 animate-bounce-gentle">
        <button
          onClick={() => {
            audio.playClick();
            setIsUnlockModalOpen(true);
          }}
          className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-amber-500/90 hover:bg-amber-500 text-amber-950 font-bubble text-xs sm:text-sm shadow-xl border-2 border-amber-300 backdrop-blur-md active:scale-95 transition-all"
          title="Screen is Locked. Tap to Unlock"
          aria-label="Unlock Screen"
        >
          <Lock size={16} className="animate-pulse" />
          <span className="font-bold">LOCKED</span>
        </button>
      </div>

      {/* Unlock Challenge Modal */}
      {isUnlockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in select-none">
          <div className="relative w-full max-w-sm p-6 bg-gradient-to-b from-[#28114B] to-[#16072C] border-4 border-amber-400 rounded-3xl shadow-2xl text-center text-white">
            {/* Close Modal */}
            <button
              onClick={() => {
                audio.playClick();
                setIsUnlockModalOpen(false);
                cancelHold();
              }}
              className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
            >
              <X size={20} />
            </button>

            {/* Header */}
            <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-300 text-3xl">
              🔒
            </div>

            <h3 className="font-bubble text-2xl text-amber-300 mb-1">Parent & Teacher Unlock</h3>
            <p className="text-xs text-purple-200 mb-6">
              Controls are locked to prevent kids from accidentally exiting or tapping settings.
            </p>

            {/* Option 1: Press & Hold Unlock Button */}
            <div className="space-y-2 mb-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300 block">
                Option 1: Hold to Unlock
              </span>
              <button
                onMouseDown={startHold}
                onMouseUp={cancelHold}
                onMouseLeave={cancelHold}
                onTouchStart={startHold}
                onTouchEnd={cancelHold}
                className="relative overflow-hidden w-full py-4 px-6 rounded-2xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-amber-950 font-bubble text-lg flex items-center justify-center gap-2 shadow-lg transition-transform"
              >
                {/* Hold Progress Bar */}
                <div
                  className="absolute inset-0 bg-amber-300 transition-all pointer-events-none"
                  style={{ width: `${holdProgress}%` }}
                />
                <div className="relative z-10 flex items-center gap-2">
                  <Unlock size={20} />
                  <span>{holdProgress > 0 ? `Holding... ${holdProgress}%` : 'Press & Hold to Unlock'}</span>
                </div>
              </button>
            </div>

            <div className="flex items-center gap-2 my-4">
              <div className="flex-1 h-[1px] bg-white/15" />
              <span className="text-[10px] text-purple-300 uppercase font-bold">or</span>
              <div className="flex-1 h-[1px] bg-white/15" />
            </div>

            {/* Option 2: Quick Math Tap */}
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300 block mb-2">
                Option 2: What is {numA} + {numB}?
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[correctSum - 1, correctSum, correctSum + 2].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => handleMathAnswer(opt)}
                    className="py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 font-bubble text-lg text-white transition-colors"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
