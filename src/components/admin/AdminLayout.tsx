import React from 'react';
import { useGameData } from '../../context/GameDataContext';
import { audio } from '../../services/audioService';
import { AdminPage } from '../../types/game';
import {
  LayoutDashboard,
  Gamepad2,
  Layers,
  Zap,
  Sliders,
  Users,
  BarChart3,
  Tag,
  Settings,
  Monitor,
  HelpCircle,
  LogOut,
  Play,
  Save,
  User,
} from 'lucide-react';

import { DashboardPage } from './pages/DashboardPage';
import { GameSettingsPage } from './pages/GameSettingsPage';
import { ObjectsPage } from './pages/ObjectsPage';
import { SpeedControlPage } from './pages/SpeedControlPage';
import { LevelsPage } from './pages/LevelsPage';
import { UsersPage } from './pages/UsersPage';
import { ReportsPage } from './pages/ReportsPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { AppSettingsPage } from './pages/AppSettingsPage';
import { DevicePage } from './pages/DevicePage';
import { HelpPage } from './pages/HelpPage';

export const AdminLayout: React.FC = () => {
  const {
    adminPage,
    setAdminPage,
    setIsAdminLoggedIn,
    setCurrentScreen,
    students,
    sessions,
  } = useGameData();

  const totalStudents = students.length;
  const totalSessions = sessions.length;
  const totalCorrect = sessions.reduce((sum, s) => sum + (s.correctTaps || 0), 0);

  const navItems: { id: AdminPage; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'game-settings', label: 'Game Settings', icon: <Gamepad2 size={18} /> },
    { id: 'objects', label: 'Objects & Colors', icon: <Layers size={18} /> },
    { id: 'speed-control', label: 'Speed Control', icon: <Zap size={18} /> },
    { id: 'levels', label: 'Levels Manager', icon: <Sliders size={18} /> },
    { id: 'users', label: 'Students & Roster', icon: <Users size={18} /> },
    { id: 'reports', label: 'Reports & Scores', icon: <BarChart3 size={18} /> },
    { id: 'categories', label: 'Categories', icon: <Tag size={18} /> },
    { id: 'app-settings', label: 'App Settings', icon: <Settings size={18} /> },
    { id: 'device-display', label: 'Device & Display', icon: <Monitor size={18} /> },
    { id: 'help', label: 'Help & Guide', icon: <HelpCircle size={18} /> },
  ];

  const handleNav = (page: AdminPage) => {
    audio.playClick();
    setAdminPage(page);
  };

  const handleLogout = () => {
    audio.playClick();
    setIsAdminLoggedIn(false);
    setCurrentScreen('menu');
  };

  const handlePreviewGame = () => {
    audio.playClick();
    setCurrentScreen('game');
  };

  return (
    <div className="flex w-screen h-screen overflow-hidden bg-[#130826] font-kids text-white select-none">
      {/* ADMIN SIDEBAR */}
      <aside className="w-64 shrink-0 h-full bg-[#1B0B36] border-r border-white/10 flex flex-col justify-between p-4 overflow-y-auto">
        <div>
          {/* Logo & Portal Header */}
          <div className="flex items-center gap-3 px-2 py-3 mb-4 border-b border-white/10">
            <span className="text-3xl">⭐🍎</span>
            <div>
              <h1 className="font-bubble text-base text-[#FFD700] leading-tight">
                Match & Sort
              </h1>
              <span className="text-[10px] font-bold text-purple-300 uppercase tracking-wider block">
                Admin Portal
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = adminPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-kids text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#6C3DFF] to-[#9B59FF] text-white shadow-md'
                      : 'text-purple-200 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className={isActive ? 'text-[#FFD700]' : 'text-purple-300'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer: Mini Stats & Logout */}
        <div className="pt-4 border-t border-white/10 space-y-3">
          <div className="p-3 bg-black/40 rounded-xl space-y-1.5 text-[11px] text-purple-200">
            <div className="flex justify-between">
              <span className="text-purple-400">Total Students:</span>
              <strong className="text-white font-bold">{totalStudents}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-purple-400">Sessions Played:</span>
              <strong className="text-white font-bold">{totalSessions}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-purple-400">Total Correct:</span>
              <strong className="text-green-400 font-bold">{totalCorrect}</strong>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 font-bold text-xs transition-colors"
          >
            <LogOut size={16} />
            <span>Exit Admin</span>
          </button>
        </div>
      </aside>

      {/* ADMIN MAIN CONTENT AREA */}
      <div className="flex-1 h-full flex flex-col overflow-hidden">
        {/* Admin Top Bar */}
        <header className="h-16 px-6 border-b border-white/10 bg-[#17092F] flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-bubble text-xl text-white capitalize">
              {adminPage.replace('-', ' ')}
            </h2>
            <p className="text-[11px] text-purple-300">Teacher & Parent Configuration Center</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePreviewGame}
              className="flex items-center gap-2 px-4 py-2 bg-bubble-green font-bubble text-xs text-white rounded-xl shadow-md transition-transform"
            >
              <Play size={15} fill="white" />
              <span>Preview Game</span>
            </button>

            <div className="flex items-center gap-2.5 pl-3 border-l border-white/10">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#6C3DFF] to-[#FF4081] flex items-center justify-center text-white text-sm">
                <User size={16} />
              </div>
              <div className="hidden sm:block text-left">
                <div className="font-bold text-xs text-white leading-tight">Admin</div>
                <div className="text-[10px] text-purple-300 leading-tight">Educator</div>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Sub-Page Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-[#130826]">
          {adminPage === 'dashboard' && <DashboardPage />}
          {adminPage === 'game-settings' && <GameSettingsPage />}
          {adminPage === 'objects' && <ObjectsPage />}
          {adminPage === 'speed-control' && <SpeedControlPage />}
          {adminPage === 'levels' && <LevelsPage />}
          {adminPage === 'users' && <UsersPage />}
          {adminPage === 'reports' && <ReportsPage />}
          {adminPage === 'categories' && <CategoriesPage />}
          {adminPage === 'app-settings' && <AppSettingsPage />}
          {adminPage === 'device-display' && <DevicePage />}
          {adminPage === 'help' && <HelpPage />}
        </main>
      </div>
    </div>
  );
};
