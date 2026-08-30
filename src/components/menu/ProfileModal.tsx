import React, { useState } from 'react';
import { useGameData } from '../../context/GameDataContext';
import { audio } from '../../services/audioService';
import { X, Plus, Star, Award, UserCheck } from 'lucide-react';

const AVATAR_OPTIONS = ['🦁', '🐬', '🐸', '🦋', '🐶', '🐱', '🐼', '🦊', '🦄', '🦖'];

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
  const { students, activeStudent, setActiveStudentId, addStudent } = useGameData();
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState(5);
  const [selectedAvatar, setSelectedAvatar] = useState('🦁');

  if (!isOpen) return null;

  const handleSelect = (id: string) => {
    audio.playClick();
    setActiveStudentId(id);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    audio.playCelebrate();
    addStudent({
      name: newName.trim(),
      age: Number(newAge),
      avatar: selectedAvatar,
      speedMode: 'default',
      colorMode: 'default',
    });
    setNewName('');
    setIsAddingNew(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg p-6 bg-[#241242] border-4 border-[#9B59FF] rounded-3xl shadow-2xl text-white">
        {/* Close Button */}
        <button
          onClick={() => {
            audio.playClick();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-white"
          aria-label="Close Profile Modal"
        >
          <X size={24} />
        </button>

        <div className="text-center mb-6">
          <h2 className="text-3xl font-bubble text-[#FFD700] drop-shadow-md">
            🌟 Choose Your Player 🌟
          </h2>
          <p className="text-sm text-purple-200 mt-1">Pick your profile or create a new one!</p>
        </div>

        {!isAddingNew ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-72 overflow-y-auto p-1 mb-6">
              {students.map((student) => {
                const isActive = activeStudent?.id === student.id;
                return (
                  <button
                    key={student.id}
                    onClick={() => handleSelect(student.id)}
                    className={`flex flex-col items-center p-3 rounded-2xl border-2 transition-all ${
                      isActive
                        ? 'bg-gradient-to-b from-[#6C3DFF] to-[#4A1FB8] border-[#FFD700] scale-105 shadow-lg shadow-purple-500/50'
                        : 'bg-white/5 border-white/10 hover:bg-white/15'
                    }`}
                  >
                    <div className="text-4xl mb-1 filter drop-shadow">{student.avatar}</div>
                    <div className="font-bubble text-lg text-white flex items-center gap-1">
                      {student.name}
                      {isActive && <UserCheck size={16} className="text-[#FFD700]" />}
                    </div>
                    <div className="text-xs text-purple-200">{student.age} yrs old</div>
                    
                    {/* Custom Accommodations Indicator */}
                    {(student.speedMode === 'custom' || student.colorMode === 'custom') && (
                      <div className="flex items-center gap-1 mt-1 text-[10px] px-2 py-0.5 rounded-full bg-yellow-400/20 text-yellow-300 font-bold">
                        {student.speedMode === 'custom' && <span>⚡ Spd {student.customSpeed}</span>}
                        {student.colorMode === 'custom' && <span>🎨 Custom</span>}
                      </div>
                    )}

                    <div className="flex items-center gap-1 text-xs text-[#FFD700] mt-1 font-bold">
                      <Star size={12} fill="#FFD700" />
                      {student.totalScore} pts
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  audio.playClick();
                  setIsAddingNew(true);
                }}
                className="flex-1 py-3 px-4 bg-bubble-green font-bubble text-lg text-white rounded-2xl flex items-center justify-center gap-2 transition-transform"
              >
                <Plus size={20} /> Add New Kid
              </button>
              <button
                onClick={() => {
                  audio.playClick();
                  onClose();
                }}
                className="py-3 px-6 bg-bubble-blue font-bubble text-lg text-white rounded-2xl transition-transform"
              >
                Done
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-purple-200 mb-1">Kid's Name</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Leo"
                required
                className="w-full px-4 py-3 bg-black/40 border-2 border-purple-400/50 rounded-2xl text-white placeholder-purple-300/40 focus:outline-none focus:border-[#FFD700]"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-purple-200 mb-1">Age ({newAge} years old)</label>
              <input
                type="range"
                min="2"
                max="8"
                value={newAge}
                onChange={(e) => setNewAge(Number(e.target.value))}
                className="w-full accent-[#FFD700]"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-purple-200 mb-1">Choose Avatar</label>
              <div className="flex flex-wrap gap-2 justify-center p-2 bg-black/30 rounded-2xl">
                {AVATAR_OPTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      audio.playClick();
                      setSelectedAvatar(emoji);
                    }}
                    className={`text-3xl p-2 rounded-xl transition-all ${
                      selectedAvatar === emoji
                        ? 'bg-[#FFD700]/30 border-2 border-[#FFD700] scale-110'
                        : 'hover:bg-white/10'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="flex-1 py-3 bg-white/10 hover:bg-white/20 font-bubble text-white rounded-2xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-3 bg-bubble-btn font-bubble text-white rounded-2xl text-lg flex items-center justify-center gap-1 transition-transform"
              >
                <Award size={18} /> Save & Play
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
