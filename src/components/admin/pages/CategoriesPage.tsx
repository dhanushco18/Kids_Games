import React, { useState } from 'react';
import { useGameData } from '../../../context/GameDataContext';
import { audio } from '../../../services/audioService';
import { Tag, Plus } from 'lucide-react';

export const CategoriesPage: React.FC = () => {
  const { categories, gameObjects } = useGameData();

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-bubble text-xl text-white flex items-center gap-2">
          <Tag size={22} className="text-[#FFD700]" />
          <span>Educational Categories</span>
        </h3>
        <p className="text-xs text-purple-300">
          Groupings of objects by learning concept (Fruits, Shapes, Nature, etc.)
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {categories.map((cat) => {
          const matchingObjs = gameObjects.filter(
            (o) => o.category.toLowerCase() === cat.name.toLowerCase()
          );

          return (
            <div
              key={cat.id}
              className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between"
            >
              <div>
                <div className="text-4xl mb-2">{cat.icon}</div>
                <h4 className="font-bubble text-xl text-white">{cat.name}</h4>
                <div className="text-xs text-purple-300 mt-1">
                  {matchingObjs.length} active object{matchingObjs.length === 1 ? '' : 's'}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-2">
                {matchingObjs.map((o) => (
                  <span key={o.id} className="text-2xl" title={o.name}>
                    {o.emoji}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
