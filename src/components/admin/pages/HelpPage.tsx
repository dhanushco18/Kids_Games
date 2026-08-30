import React from 'react';
import { HelpCircle, Heart, Sparkles, BookOpen } from 'lucide-react';

export const HelpPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
        <h3 className="font-bubble text-lg text-white mb-2 flex items-center gap-2">
          <BookOpen size={20} className="text-[#FFD700]" />
          <span>Educator & Parent Guide</span>
        </h3>
        <p className="text-xs text-purple-300 mb-6">
          Pedagogical foundations and accessibility design choices in the Match & Sort Game.
        </p>

        <div className="space-y-4 text-xs text-purple-200 leading-relaxed">
          <div className="p-4 rounded-2xl bg-black/30 border border-white/10">
            <h4 className="font-bubble text-sm text-[#FFD700] mb-1 flex items-center gap-1.5">
              <Sparkles size={16} />
              <span>Target Recognition & Fine Motor Skills</span>
            </h4>
            <p>
              By observing the stationary TARGET in the left HUD and scanning the dynamic play area
              for matching shapes or colors, children develop visual tracking, selective attention,
              and tap precision without cognitive overload.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/30 border border-white/10">
            <h4 className="font-bubble text-sm text-green-400 mb-1 flex items-center gap-1.5">
              <Heart size={16} />
              <span>Positive Reinforcement & Inclusive Feedback</span>
            </h4>
            <p>
              Incorrect selections trigger gentle, reassuring audio tones rather than harsh buzzers.
              Visual hints highlight target objects with a golden shimmer to build confidence for
              children with intellectual or developmental differences.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/30 border border-white/10">
            <h4 className="font-bubble text-sm text-blue-400 mb-1 flex items-center gap-1.5">
              <HelpCircle size={16} />
              <span>Customizing Difficulty</span>
            </h4>
            <p>
              Teachers can use the <strong>Speed Control</strong> and <strong>Levels</strong> pages
              to tailor the floating velocity and object density according to each student's
              individual developmental pace.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
