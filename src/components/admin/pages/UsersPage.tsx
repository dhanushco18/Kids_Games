import React, { useState } from 'react';
import { useGameData } from '../../../context/GameDataContext';
import { audio } from '../../../services/audioService';
import { Student } from '../../../types/game';
import { BalloonSvg } from '../../common/BalloonSvg';
import { Users, Plus, Trash2, Edit3, Save, X, Zap, Palette, Star, Check } from 'lucide-react';

const AVATARS = ['🦁', '🐬', '🐸', '🦋', '🐶', '🐱', '🐼', '🦊', '🦄', '🦖'];

export const UsersPage: React.FC = () => {
  const { students, addStudent, updateStudent, deleteStudent, sessions, gameObjects } =
    useGameData();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [age, setAge] = useState(5);
  const [avatar, setAvatar] = useState('🦁');
  const [speedMode, setSpeedMode] = useState<'default' | 'custom'>('default');
  const [customSpeed, setCustomSpeed] = useState(3);
  const [colorMode, setColorMode] = useState<'default' | 'custom'>('default');
  const [customColorMap, setCustomColorMap] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState('');

  const resetForm = () => {
    setName('');
    setAge(5);
    setAvatar('🦁');
    setSpeedMode('default');
    setCustomSpeed(3);
    setColorMode('default');
    setCustomColorMap({});
    setNotes('');
    setEditingStudentId(null);
    setIsFormOpen(false);
  };

  const handleStartAdd = () => {
    audio.playClick();
    resetForm();
    // Default initial custom colors based on available game objects
    const initialMap: Record<string, string> = {};
    gameObjects.forEach((obj) => {
      if (obj.colorVariants[0]) {
        const target = obj.colorVariants.find((v) => v.isTarget) || obj.colorVariants[0];
        initialMap[obj.id] = target.id;
      }
    });
    setCustomColorMap(initialMap);
    setIsFormOpen(true);
  };

  const handleStartEdit = (student: Student) => {
    audio.playClick();
    setEditingStudentId(student.id);
    setName(student.name);
    setAge(student.age);
    setAvatar(student.avatar);
    setSpeedMode(student.speedMode || 'default');
    setCustomSpeed(student.customSpeed || 3);
    setColorMode(student.colorMode || 'default');

    // Populate custom color map or fallback
    const initialMap: Record<string, string> = student.customColorMap ? { ...student.customColorMap } : {};
    gameObjects.forEach((obj) => {
      if (!initialMap[obj.id] && obj.colorVariants[0]) {
        const target = obj.colorVariants.find((v) => v.isTarget) || obj.colorVariants[0];
        initialMap[obj.id] = target.id;
      }
    });
    setCustomColorMap(initialMap);
    setNotes(student.notes || '');
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    audio.playCelebrate();

    const studentData = {
      name: name.trim(),
      age: Number(age),
      avatar,
      speedMode,
      customSpeed: speedMode === 'custom' ? Number(customSpeed) : undefined,
      colorMode,
      customColorMap: colorMode === 'custom' ? customColorMap : undefined,
      notes: notes.trim() || undefined,
    };

    if (editingStudentId) {
      const existing = students.find((s) => s.id === editingStudentId);
      if (existing) {
        updateStudent({
          ...existing,
          ...studentData,
        });
      }
    } else {
      addStudent(studentData);
    }

    resetForm();
  };

  const handleDelete = (id: string) => {
    if (students.length <= 1) {
      alert('You must have at least 1 student profile.');
      return;
    }
    audio.playWrong();
    deleteStudent(id);
    if (editingStudentId === id) {
      resetForm();
    }
  };

  const handleColorVariantChange = (objectId: string, variantId: string) => {
    setCustomColorMap((prev) => ({
      ...prev,
      [objectId]: variantId,
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bubble text-xl text-white flex items-center gap-2">
            <Users size={22} className="text-[#FFD700]" />
            <span>Students & Players Roster</span>
          </h3>
          <p className="text-xs text-purple-300">
            Configure custom speed and specific color combinations for special students
          </p>
        </div>

        <button
          onClick={isFormOpen ? resetForm : handleStartAdd}
          className={`flex items-center gap-2 px-4 py-2.5 font-bubble text-white rounded-xl shadow-md transition-transform ${
            isFormOpen ? 'bg-white/10 hover:bg-white/20' : 'bg-bubble-green'
          }`}
        >
          {isFormOpen ? <X size={18} /> : <Plus size={18} />}
          <span>{isFormOpen ? 'Cancel' : 'Add New Student'}</span>
        </button>
      </div>

      {/* Add / Edit Student Form */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="p-6 rounded-3xl bg-gradient-to-br from-[#2D1654] via-[#200E3D] to-[#15072A] border-3 border-[#FFD700] space-y-6 shadow-2xl animate-fade-in"
        >
          <div className="flex items-center justify-between border-b border-white/15 pb-3">
            <h4 className="font-bubble text-xl text-[#FFD700] flex items-center gap-2">
              {editingStudentId ? <Edit3 size={20} /> : <Plus size={20} />}
              <span>{editingStudentId ? 'Edit Student Profile' : 'Register New Student Profile'}</span>
            </h4>
            <span className="text-xs text-purple-300">
              Personalized speed & color accommodations
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Student Name */}
            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1.5">Student Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Maya"
                required
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/20 rounded-xl text-white text-sm focus:outline-none focus:border-[#FFD700]"
              />
            </div>

            {/* Age Slider */}
            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1.5">
                Age: <strong className="text-[#FFD700] text-sm">{age} years old</strong>
              </label>
              <input
                type="range"
                min="2"
                max="12"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full accent-[#FFD700] mt-2"
              />
            </div>

            {/* Notes / Special accommodation tags */}
            <div>
              <label className="block text-xs font-bold text-purple-200 mb-1.5">
                Teacher Notes / Needs (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Needs gentle speed & calming purple"
                className="w-full px-3.5 py-2.5 bg-black/40 border border-white/20 rounded-xl text-white text-sm focus:outline-none focus:border-[#FFD700]"
              />
            </div>
          </div>

          {/* Avatar Picker */}
          <div>
            <label className="block text-xs font-bold text-purple-200 mb-1.5">Choose Avatar</label>
            <div className="flex flex-wrap gap-2 p-2.5 bg-black/30 rounded-2xl border border-white/10">
              {AVATARS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => {
                    audio.playClick();
                    setAvatar(emoji);
                  }}
                  className={`text-2xl p-2.5 rounded-xl transition-all ${
                    avatar === emoji
                      ? 'bg-yellow-400/30 border-2 border-yellow-400 scale-110 shadow-md'
                      : 'hover:bg-white/10'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* GAME SPEED CONFIGURATION (Custom vs Default) */}
          <div className="p-4 rounded-2xl bg-black/30 border border-white/15 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap size={18} className="text-yellow-400" />
                <span className="font-bubble text-base text-white">Game Speed Setting</span>
              </div>

              {/* Speed Mode Selector */}
              <div className="flex items-center gap-1 p-1 bg-black/40 rounded-xl border border-white/15">
                <button
                  type="button"
                  onClick={() => setSpeedMode('default')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    speedMode === 'default'
                      ? 'bg-bubble-blue text-white shadow'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  Default (Level Speed)
                </button>
                <button
                  type="button"
                  onClick={() => setSpeedMode('custom')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    speedMode === 'custom'
                      ? 'bg-[#FFD700] text-yellow-950 shadow'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  Custom Speed
                </button>
              </div>
            </div>

            {speedMode === 'custom' && (
              <div className="p-3 bg-white/5 rounded-xl border border-yellow-400/30 animate-fade-in">
                <div className="flex items-center justify-between text-xs font-bold text-purple-200 mb-2">
                  <span>Custom Speed Level: <strong className="text-[#FFD700] text-sm">{customSpeed} / 10</strong></span>
                  <span className="text-yellow-300">
                    {customSpeed <= 2
                      ? 'Extra Gentle (Recommended for special focus & beginners)'
                      : customSpeed <= 5
                      ? 'Moderate Pace'
                      : 'Fast Challenge'}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={customSpeed}
                  onChange={(e) => setCustomSpeed(Number(e.target.value))}
                  className="w-full accent-[#FFD700]"
                />
              </div>
            )}
          </div>

          {/* SPECIFIC COLOR COMBINATION (Custom vs Default) */}
          <div className="p-4 rounded-2xl bg-black/30 border border-white/15 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Palette size={18} className="text-pink-400" />
                <span className="font-bubble text-base text-white">Target Color Combination</span>
              </div>

              {/* Color Mode Selector */}
              <div className="flex items-center gap-1 p-1 bg-black/40 rounded-xl border border-white/15">
                <button
                  type="button"
                  onClick={() => setColorMode('default')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    colorMode === 'default'
                      ? 'bg-bubble-blue text-white shadow'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  Default (Admin Colors)
                </button>
                <button
                  type="button"
                  onClick={() => setColorMode('custom')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    colorMode === 'custom'
                      ? 'bg-[#FFD700] text-yellow-950 shadow'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  Custom for this Student
                </button>
              </div>
            </div>

            {colorMode === 'custom' && (
              <div className="space-y-3 p-3 bg-white/5 rounded-xl border border-pink-400/30 animate-fade-in">
                <p className="text-xs text-purple-200">
                  Select the specific color combination tailored for this student:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {gameObjects.map((obj) => {
                    const selectedVariantId =
                      customColorMap[obj.id] ||
                      obj.colorVariants.find((v) => v.isTarget)?.id ||
                      obj.colorVariants[0]?.id;
                    const selectedVariant = obj.colorVariants.find((v) => v.id === selectedVariantId);

                    return (
                      <div
                        key={obj.id}
                        className="p-3 bg-black/40 rounded-xl border border-white/15 flex flex-col justify-between gap-2"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{obj.emoji}</span>
                          <span className="font-bubble text-white text-sm">{obj.name} Target</span>
                        </div>

                        <div>
                          <label className="block text-[10px] uppercase font-bold text-purple-300 mb-1">
                            Chosen Color Variant:
                          </label>
                          <select
                            value={selectedVariantId}
                            onChange={(e) => handleColorVariantChange(obj.id, e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-black/60 border border-white/20 rounded-lg text-white text-xs"
                          >
                            {obj.colorVariants.map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.name} ({v.hex})
                              </option>
                            ))}
                          </select>
                        </div>

                        {selectedVariant && (
                          <div className="flex items-center gap-2 pt-1 border-t border-white/10">
                            <span
                              className="w-4 h-4 rounded-full border border-white/40 shadow"
                              style={{ backgroundColor: selectedVariant.hex }}
                            />
                            <span className="text-xs font-bold text-yellow-300">
                              {selectedVariant.name} {obj.name}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={resetForm}
              className="px-5 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 bg-bubble-green font-bubble text-white text-base rounded-xl shadow-lg transition-transform"
            >
              <Save size={18} />
              <span>{editingStudentId ? 'Update Student Profile' : 'Save Student Profile'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Student Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {students.map((student) => {
          const studentSessions = sessions.filter((s) => s.studentId === student.id);
          const totalMatches = studentSessions.reduce((sum, s) => sum + (s.correctTaps || 0), 0);

          return (
            <div
              key={student.id}
              className="p-5 rounded-3xl bg-white/5 border-2 border-white/10 hover:border-purple-400/50 flex flex-col justify-between transition-all duration-200 shadow-xl group"
            >
              <div>
                {/* Card Header (Avatar + Name + Edit/Delete Buttons) */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="text-4xl p-2.5 rounded-2xl bg-white/10 border border-white/15">
                      {student.avatar}
                    </div>
                    <div>
                      <h4 className="font-bubble text-xl text-white flex items-center gap-1.5">
                        <span>{student.name}</span>
                      </h4>
                      <div className="text-xs text-purple-300 font-bold">
                        {student.age} years old
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons: Edit and Delete */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleStartEdit(student)}
                      className="p-2 rounded-xl bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white border border-purple-400/30 transition-all shadow-sm"
                      title="Edit Student Profile"
                      aria-label={`Edit ${student.name}`}
                    >
                      <Edit3 size={16} />
                    </button>

                    <button
                      onClick={() => handleDelete(student.id)}
                      className="p-2 rounded-xl bg-red-500/20 hover:bg-red-500/40 text-red-300 hover:text-red-100 border border-red-400/20 transition-all shadow-sm"
                      title="Delete Student"
                      aria-label={`Delete ${student.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Accommodations Badges (Speed & Color Set) */}
                <div className="space-y-1.5 my-3">
                  {/* Speed Badge */}
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-black/30 border border-white/10 text-xs">
                    <Zap size={14} className="text-yellow-400 shrink-0" />
                    <span className="text-purple-300">Speed:</span>
                    <strong className="text-white">
                      {student.speedMode === 'custom'
                        ? `Custom Speed (${student.customSpeed}/10)`
                        : 'Default Level Speed'}
                    </strong>
                  </div>

                  {/* Color Combination Badge */}
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-black/30 border border-white/10 text-xs">
                    <Palette size={14} className="text-pink-400 shrink-0" />
                    <span className="text-purple-300">Colors:</span>
                    {student.colorMode === 'custom' && student.customColorMap ? (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-yellow-300 font-bold">Custom Combo:</span>
                        {Object.entries(student.customColorMap).map(([objId, varId]) => {
                          const obj = gameObjects.find((o) => o.id === objId);
                          const variant = obj?.colorVariants.find((v) => v.id === varId);
                          if (!variant) return null;
                          return (
                            <span
                              key={objId}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/10 text-[10px] text-white"
                              title={`${variant.name} ${obj?.name}`}
                            >
                              <span
                                className="w-2.5 h-2.5 rounded-full inline-block"
                                style={{ backgroundColor: variant.hex }}
                              />
                              <span>{variant.name}</span>
                            </span>
                          );
                        })}
                      </div>
                    ) : (
                      <strong className="text-white">Default Admin Colors</strong>
                    )}
                  </div>

                  {/* Teacher notes */}
                  {student.notes && (
                    <p className="text-[11px] text-purple-200/90 italic px-1">
                      "{student.notes}"
                    </p>
                  )}
                </div>
              </div>

              {/* Performance Stats */}
              <div>
                <div className="grid grid-cols-2 gap-2 p-2.5 bg-black/40 rounded-xl border border-white/10 text-xs">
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
                      Matches
                    </span>
                    <span className="font-bubble text-base text-green-400">{totalMatches}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-purple-300 mt-2">
                  <span>{studentSessions.length} sessions played</span>
                  <button
                    onClick={() => handleStartEdit(student)}
                    className="text-xs font-bold text-[#FFD700] hover:underline flex items-center gap-1"
                  >
                    <Edit3 size={12} />
                    <span>Edit Profile</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
