import React from 'react';
import { useGameData } from '../../../context/GameDataContext';
import { audio } from '../../../services/audioService';
import { BarChart3, Trash2, Download, CheckCircle, XCircle } from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const { sessions, clearSessions, students } = useGameData();

  const handleClear = () => {
    if (confirm('Are you sure you want to clear all gameplay session logs?')) {
      audio.playWrong();
      clearSessions();
    }
  };

  const handleExportCSV = () => {
    audio.playClick();
    const headers = ['Session ID,Student Name,Level,Score,Correct,Wrong,Status,Start Time'];
    const rows = sessions.map(
      (s) =>
        `"${s.id}","${s.studentName}",${s.level},${s.score},${s.correctTaps},${s.wrongTaps},"${s.status}","${s.startTime}"`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `kids_game_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-bubble text-xl text-white flex items-center gap-2">
            <BarChart3 size={22} className="text-[#FFD700]" />
            <span>Reports & Performance Analytics</span>
          </h3>
          <p className="text-xs text-purple-300">Detailed session logs and accuracy metrics</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 font-bold text-xs rounded-xl border border-white/20 transition-colors"
          >
            <Download size={16} />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleClear}
            className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 font-bold text-xs rounded-xl border border-red-500/30 transition-colors"
          >
            <Trash2 size={16} />
            <span>Clear Logs</span>
          </button>
        </div>
      </div>

      {/* Accuracy Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {students.slice(0, 3).map((st) => {
          const stSessions = sessions.filter((s) => s.studentId === st.id);
          const totalC = stSessions.reduce((sum, s) => sum + (s.correctTaps || 0), 0);
          const totalW = stSessions.reduce((sum, s) => sum + (s.wrongTaps || 0), 0);
          const totalTaps = totalC + totalW;
          const accuracy = totalTaps > 0 ? Math.round((totalC / totalTaps) * 100) : 100;

          return (
            <div key={st.id} className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{st.avatar}</span>
                <div className="font-bubble text-base text-white">{st.name}</div>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-purple-300 font-bold">Accuracy</span>
                <span className="font-bubble text-2xl text-green-400">{accuracy}%</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden mt-1.5">
                <div
                  className="h-full bg-gradient-to-r from-green-500 to-emerald-400"
                  style={{ width: `${accuracy}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Complete Session History Table */}
      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
        <h4 className="font-bubble text-lg text-white mb-3">All Gameplay Sessions</h4>

        {sessions.length === 0 ? (
          <p className="text-xs text-purple-300 py-6 text-center">No sessions recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-purple-300 font-bold uppercase tracking-wider">
                  <th className="pb-3">Kid</th>
                  <th className="pb-3">Level</th>
                  <th className="pb-3">Score</th>
                  <th className="pb-3">Correct</th>
                  <th className="pb-3">Wrong</th>
                  <th className="pb-3">Accuracy</th>
                  <th className="pb-3">Timestamp</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sessions.map((s) => {
                  const total = s.correctTaps + s.wrongTaps;
                  const acc = total > 0 ? Math.round((s.correctTaps / total) * 100) : 100;
                  return (
                    <tr key={s.id} className="text-white hover:bg-white/5">
                      <td className="py-2.5 font-bold">{s.studentName}</td>
                      <td className="py-2.5">Level {s.level}</td>
                      <td className="py-2.5 text-[#FFD700] font-bold">{s.score}</td>
                      <td className="py-2.5 text-green-400 font-bold">{s.correctTaps}</td>
                      <td className="py-2.5 text-red-400 font-bold">{s.wrongTaps}</td>
                      <td className="py-2.5 font-bold">{acc}%</td>
                      <td className="py-2.5 text-purple-300 text-[11px]">
                        {s.startTime ? new Date(s.startTime).toLocaleTimeString() : 'Recent'}
                      </td>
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
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
