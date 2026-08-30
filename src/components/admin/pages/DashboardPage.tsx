import React from 'react';
import { useGameData } from '../../../context/GameDataContext';
import { audio } from '../../../services/audioService';
import { Play, Users, Target, Trophy, Clock, Gamepad2, CheckCircle2 } from 'lucide-react';
import { BalloonSvg } from '../../common/BalloonSvg';

export const DashboardPage: React.FC = () => {
  const {
    students,
    sessions,
    levels,
    gameObjects,
    toggleGameObject,
    setSelectedLevelId,
    setCurrentScreen,
  } = useGameData();

  const totalStudents = students.length;
  const totalSessions = sessions.length;
  const totalCorrect = sessions.reduce((sum, s) => sum + (s.correctTaps || 0), 0);

  // Top score calculation
  let top = { score: 0, student: 'None', level: 1 };
  sessions.forEach((s) => {
    if (s.score > top.score) {
      const st = students.find((x) => x.id === s.studentId);
      top = { score: s.score, student: st ? st.name : s.studentName, level: s.level };
    }
  });

  const activePlayingCount = sessions.filter((s) => s.status === 'playing').length;

  const currentLevel = levels[0] || {};
  const targetObj = gameObjects.find((o) => o.id === currentLevel.targetObjectId);
  const targetVariant = targetObj?.colorVariants.find(
    (v) => v.id === currentLevel.targetVariantId
  );

  return (
    <div className="space-y-6">
      {/* Top KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* KPI 1 */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-900/60 to-blue-950/80 border border-blue-500/30">
          <div className="flex items-center justify-between text-blue-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Active Play</span>
            <Gamepad2 size={20} />
          </div>
          <div className="text-3xl font-bubble text-white">{activePlayingCount || 1}</div>
          <div className="text-[11px] text-blue-200/70 mt-1">Kids playing now</div>
        </div>

        {/* KPI 2 */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-teal-900/60 to-teal-950/80 border border-teal-500/30">
          <div className="flex items-center justify-between text-teal-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Students</span>
            <Users size={20} />
          </div>
          <div className="text-3xl font-bubble text-white">{totalStudents}</div>
          <div className="text-[11px] text-teal-200/70 mt-1">Registered profiles</div>
        </div>

        {/* KPI 3 */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-green-900/60 to-green-950/80 border border-green-500/30">
          <div className="flex items-center justify-between text-green-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Matches</span>
            <Target size={20} />
          </div>
          <div className="text-3xl font-bubble text-white">{totalCorrect.toLocaleString()}</div>
          <div className="text-[11px] text-green-200/70 mt-1">Correct taps all time</div>
        </div>

        {/* KPI 4 */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-yellow-900/60 to-yellow-950/80 border border-yellow-500/30">
          <div className="flex items-center justify-between text-yellow-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Top Score</span>
            <Trophy size={20} />
          </div>
          <div className="text-3xl font-bubble text-yellow-300">{top.score}</div>
          <div className="text-[11px] text-yellow-200/70 mt-1">
            By {top.student} (Lvl {top.level})
          </div>
        </div>

        {/* KPI 5 */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-pink-900/60 to-pink-950/80 border border-pink-500/30">
          <div className="flex items-center justify-between text-pink-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Sessions</span>
            <Clock size={20} />
          </div>
          <div className="text-3xl font-bubble text-white">{totalSessions}</div>
          <div className="text-[11px] text-pink-200/70 mt-1">Total rounds played</div>
        </div>
      </div>

      {/* Main Grid: Object Toggles & Quick Level Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Panel 1: Objects Quick Toggle */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white/5 border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bubble text-lg text-white">🎮 Active Game Objects</h3>
            <span className="text-xs text-purple-300">Click to toggle in games</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {gameObjects.map((obj) => (
              <div
                key={obj.id}
                onClick={() => {
                  audio.playClick();
                  toggleGameObject(obj.id);
                }}
                className={`flex items-center justify-between p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                  obj.enabled
                    ? 'bg-purple-900/40 border-purple-400 shadow-md'
                    : 'bg-black/30 border-white/10 opacity-60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{obj.emoji}</span>
                  <div>
                    <div className="font-bubble text-base text-white">{obj.name}</div>
                    <div className="text-[11px] text-purple-300">
                      {obj.colorVariants.filter((v) => v.active).length} variants active
                    </div>
                  </div>
                </div>

                <div
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                    obj.enabled ? 'bg-green-500 justify-end' : 'bg-gray-600 justify-start'
                  }`}
                >
                  <div className="w-4 h-4 rounded-full bg-white shadow-sm" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Panel 2: Fast Game Launch Preview */}
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
          <div>
            <h3 className="font-bubble text-lg text-white mb-2">⚡ Quick Play Test</h3>
            <p className="text-xs text-purple-200/80 mb-4">
              Select a level and launch gameplay instantly.
            </p>

            <div className="flex items-center gap-3 p-3 bg-black/40 rounded-2xl border border-white/10 mb-4">
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                {currentLevel.targetObjectId === 'balloon' ? (
                  <BalloonSvg color={targetVariant?.hex || '#FF4444'} size={36} />
                ) : (
                  <span className="text-3xl">{targetVariant?.emoji || targetObj?.emoji || '🍎'}</span>
                )}
              </div>
              <div>
                <div className="font-bubble text-white">{currentLevel.name}</div>
                <div className="text-xs text-purple-300">Target: {targetVariant?.name || ''} {targetObj?.name}</div>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              audio.playClick();
              setSelectedLevelId(currentLevel.id);
              setCurrentScreen('game');
            }}
            className="w-full py-3.5 bg-bubble-green font-bubble text-lg text-white rounded-2xl flex items-center justify-center gap-2 transition-transform shadow-md"
          >
            <Play size={18} fill="white" />
            <span>Launch Level 1</span>
          </button>
        </div>
      </div>

      {/* Recent Sessions Table */}
      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
        <h3 className="font-bubble text-lg text-white mb-3">📋 Recent Player Sessions</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-purple-300 font-bold uppercase tracking-wider">
                <th className="pb-3">Kid / Player</th>
                <th className="pb-3">Level</th>
                <th className="pb-3">Score</th>
                <th className="pb-3">Matches</th>
                <th className="pb-3">Wrong</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {sessions.slice(0, 5).map((s) => (
                <tr key={s.id} className="text-white hover:bg-white/5 transition-colors">
                  <td className="py-2.5 font-bold flex items-center gap-2">
                    <span className="text-base">👤</span>
                    {s.studentName}
                  </td>
                  <td className="py-2.5">Level {s.level}</td>
                  <td className="py-2.5 text-[#FFD700] font-bold">{s.score} pts</td>
                  <td className="py-2.5 text-green-400 font-bold">{s.correctTaps}</td>
                  <td className="py-2.5 text-red-400 font-bold">{s.wrongTaps}</td>
                  <td className="py-2.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        s.status === 'completed'
                          ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                          : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
