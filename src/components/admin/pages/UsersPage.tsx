import React, { useState } from 'react';
import { useGameData } from '../../../context/GameDataContext';
import { audio } from '../../../services/audioService';
import { Users, Plus, Trash2, Star, Award } from 'lucide-react';

const AVATARS = ['🦁', '🐬', '🐸', '🦋', '🐶', '🐱', '🐼', '🦊', '🦄', '🦖'];

export const UsersPage: React.FC = () => {
  const { students, addStudent, deleteStudent, sessions } = useGameData();

  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState(5);
  const [avatar, setAvatar] = useState('🦁');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    audio.playCelebrate();
    addStudent({
      name: name.trim(),
      age: Number(age),
      avatar,
    });
    setName('');
    setIsAdding(false);
  };

  const handleDelete = (id: string) => {
    if (students.length <= 1) {
      alert('You must have at least 1 student profile.');
      return;
    }
    audio.playWrong();
    deleteStudent(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bubble text-xl text-white flex items-center gap-2">
            <Users size={22} className="text-[#FFD700]" />
            <span>Students & Players Roster</span>
          </h3>
          <p className="text-xs text-purple-300">Manage kid profiles, avatars, and review records</p>
        </div>

        <button
          onClick={() => {
            audio.playClick();
            setIsAdding(!isAdding);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-bubble-green font-bubble text-white rounded-xl shadow-md transition-transform"
        >
          <Plus size={18} />
          <span>{isAdding ? 'Cancel' : 'Add New Student'}</span>
        </button>
      </div>

      {/* Add New Student Form */}
      {isAdding && (
        <form
          onSubmit={handleCreate}
          className="p-5 rounded-2xl bg-gradient-to-br from-[#2D1654] to-[#1F0E3D] border-2 border-[#FFD700] space-y-4 shadow-xl"
        >
          <h4 className="font-bubble text-lg text-[#FFD700]">Register New Student Profile</h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1">Student Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Maya"
                required
                className="w-full px-3 py-2 bg-black/40 border border-white/20 rounded-xl text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1">Age ({age} yrs)</label>
              <input
                type="range"
                min="2"
                max="9"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full accent-[#FFD700]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-purple-200 mb-1">Select Avatar</label>
            <div className="flex flex-wrap gap-2 p-2 bg-black/30 rounded-xl">
              {AVATARS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => {
                    audio.playClick();
                    setAvatar(emoji);
                  }}
                  className={`text-2xl p-2 rounded-xl transition-all ${
                    avatar === emoji
                      ? 'bg-yellow-400/30 border-2 border-yellow-400 scale-110'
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
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-bubble-green font-bubble text-white rounded-xl shadow"
            >
              Save Profile
            </button>
          </div>
        </form>
      )}

      {/* Student Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {students.map((student) => {
          const studentSessions = sessions.filter((s) => s.studentId === student.id);
          const totalMatches = studentSessions.reduce((sum, s) => sum + (s.correctTaps || 0), 0);

          return (
            <div
              key={student.id}
              className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="text-4xl p-2 rounded-2xl bg-white/10">{student.avatar}</div>
                  <div>
                    <h4 className="font-bubble text-xl text-white">{student.name}</h4>
                    <div className="text-xs text-purple-300">{student.age} years old</div>
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(student.id)}
                  className="p-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 transition-colors"
                  title="Delete Student"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 p-2.5 bg-black/30 rounded-xl border border-white/10 my-2 text-xs">
                <div>
                  <span className="text-purple-300 text-[10px] uppercase font-bold block">
                    Total Score
                  </span>
                  <span className="font-bubble text-base text-[#FFD700]">
                    {student.totalScore} pts
                  </span>
                </div>
                <div>
                  <span className="text-purple-300 text-[10px] uppercase font-bold block">
                    Matches Made
                  </span>
                  <span className="font-bubble text-base text-green-400">{totalMatches}</span>
                </div>
              </div>

              <div className="text-[11px] text-purple-300 text-right mt-1">
                {studentSessions.length} total sessions recorded
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
