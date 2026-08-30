import React from 'react';
import { audio } from '../../services/audioService';
import { X, Target, Hand, ShoppingBag, Lightbulb, Play } from 'lucide-react';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartPlay: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({
  isOpen,
  onClose,
  onStartPlay,
}) => {
  if (!isOpen) return null;

  const steps = [
    {
      num: 1,
      icon: <Target className="w-8 h-8 text-red-400" />,
      title: 'Look at the TARGET',
      desc: 'Check the left panel to see what object and color you need to find!',
      badgeBg: 'bg-red-500/20 border-red-400/40',
    },
    {
      num: 2,
      icon: <Hand className="w-8 h-8 text-yellow-400" />,
      title: 'Tap the Matching Object',
      desc: 'Objects float up from the bottom. Tap the ones that match your target!',
      badgeBg: 'bg-yellow-500/20 border-yellow-400/40',
    },
    {
      num: 3,
      icon: <ShoppingBag className="w-8 h-8 text-green-400" />,
      title: 'Send it to the Basket',
      desc: 'Correct taps fly into the basket, earn points and celebratory stars!',
      badgeBg: 'bg-green-500/20 border-green-400/40',
    },
    {
      num: 4,
      icon: <Lightbulb className="w-8 h-8 text-purple-400" />,
      title: 'Use Free Hints',
      desc: 'Stuck or need a clue? Tap the lightbulb to highlight target objects on screen!',
      badgeBg: 'bg-purple-500/20 border-purple-400/40',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-xl p-6 bg-[#241242] border-4 border-[#FFD700] rounded-3xl shadow-2xl text-white">
        {/* Close Button */}
        <button
          onClick={() => {
            audio.playClick();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-white"
          aria-label="Close How to Play"
        >
          <X size={24} />
        </button>

        <div className="text-center mb-6">
          <h2 className="text-3xl font-bubble text-[#FFD700] drop-shadow-md">
            ⭐ How to Play ⭐
          </h2>
          <p className="text-sm text-purple-200 mt-1">
            Easy, friendly matching game for fun and learning!
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          {steps.map((step) => (
            <div
              key={step.num}
              className={`flex gap-3 p-3.5 rounded-2xl border ${step.badgeBg} bg-white/5`}
            >
              <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/10 shrink-0">
                <span className="font-bubble text-xs text-[#FFD700] mb-1">STEP {step.num}</span>
                {step.icon}
              </div>
              <div>
                <h3 className="font-bubble text-base text-white">{step.title}</h3>
                <p className="text-xs text-purple-200 mt-0.5 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              audio.playClick();
              onClose();
            }}
            className="py-3 px-6 bg-white/10 hover:bg-white/20 font-bubble text-lg text-white rounded-2xl transition-colors"
          >
            Close
          </button>
          <button
            onClick={() => {
              audio.playClick();
              onStartPlay();
            }}
            className="flex-1 py-3 px-6 bg-bubble-green font-bubble text-xl text-white rounded-2xl flex items-center justify-center gap-2 transition-transform shadow-lg"
          >
            <Play size={22} fill="white" /> Got It! Play Game
          </button>
        </div>
      </div>
    </div>
  );
};
