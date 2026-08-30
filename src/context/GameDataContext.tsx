import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Level,
  GameObject,
  Student,
  GameSession,
  Category,
  AdminSettings,
  ScreenType,
  AdminPage,
} from '../types/game';
import {
  DEFAULT_LEVELS,
  DEFAULT_GAME_OBJECTS,
  DEFAULT_STUDENTS,
  MOCK_SESSIONS,
  DEFAULT_CATEGORIES,
  DEFAULT_ADMIN_SETTINGS,
  STORAGE_KEY,
} from '../data/defaultData';
import { audio } from '../services/audioService';

interface GameDataContextType {
  // Navigation & Screen
  currentScreen: ScreenType;
  setCurrentScreen: (screen: ScreenType) => void;
  adminPage: AdminPage;
  setAdminPage: (page: AdminPage) => void;
  isAdminLoggedIn: boolean;
  setIsAdminLoggedIn: (logged: boolean) => void;
  selectedLevelId: number;
  setSelectedLevelId: (id: number) => void;

  // Active kid/student
  activeStudent: Student | null;
  setActiveStudentId: (id: string) => void;

  // Entities
  levels: Level[];
  gameObjects: GameObject[];
  students: Student[];
  sessions: GameSession[];
  categories: Category[];
  adminSettings: AdminSettings;
  starCurrency: number;
  isChildLocked: boolean;
  setIsChildLocked: (locked: boolean) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;

  // Actions
  updateLevel: (level: Level) => void;
  addLevel: (level: Omit<Level, 'id'>) => void;
  deleteLevel: (id: number) => void;
  reorderLevels: (levels: Level[]) => void;
  toggleGameObject: (id: string) => void;
  updateGameObject: (obj: GameObject) => void;
  addStudent: (student: Omit<Student, 'id' | 'sessions' | 'totalScore'>) => void;
  updateStudent: (student: Student) => void;
  deleteStudent: (id: string) => void;
  addSession: (session: Omit<GameSession, 'id'>) => void;
  clearSessions: () => void;
  updateAdminSettings: (settings: Partial<AdminSettings>) => void;
  addStars: (count: number) => void;
  resetAllData: () => void;
  exportDataJSON: () => string;
  importDataJSON: (jsonStr: string) => boolean;
}

const GameDataContext = createContext<GameDataContextType | null>(null);

export const GameDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('menu');
  const [adminPage, setAdminPage] = useState<AdminPage>('dashboard');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);
  const [selectedLevelId, setSelectedLevelId] = useState<number>(1);
  const [activeStudentId, setActiveStudentId] = useState<string>('s1');

  // Stored state
  const [levels, setLevels] = useState<Level[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw).levels || DEFAULT_LEVELS;
    } catch {}
    return DEFAULT_LEVELS;
  });

  const [gameObjects, setGameObjects] = useState<GameObject[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw).gameObjects || DEFAULT_GAME_OBJECTS;
    } catch {}
    return DEFAULT_GAME_OBJECTS;
  });

  const [students, setStudents] = useState<Student[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw).students || DEFAULT_STUDENTS;
    } catch {}
    return DEFAULT_STUDENTS;
  });

  const [sessions, setSessions] = useState<GameSession[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw).sessions || MOCK_SESSIONS;
    } catch {}
    return MOCK_SESSIONS;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw).categories || DEFAULT_CATEGORIES;
    } catch {}
    return DEFAULT_CATEGORIES;
  });

  const [adminSettings, setAdminSettings] = useState<AdminSettings>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw).adminSettings || DEFAULT_ADMIN_SETTINGS;
    } catch {}
    return DEFAULT_ADMIN_SETTINGS;
  });

  const [starCurrency, setStarCurrency] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw).starCurrency ?? 125;
    } catch {}
    return 125;
  });

  const [isChildLocked, setIsChildLocked] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Sync settings with audio service
  useEffect(() => {
    audio.setSoundEnabled(adminSettings.soundEnabled);
    audio.setSoundVolume((adminSettings.soundVolume ?? 80) / 100);
    audio.setMusicEnabled(adminSettings.musicEnabled);
    audio.setMusicVolume((adminSettings.musicVolume ?? 50) / 100);
    audio.setVoiceEnabled(adminSettings.voiceEnabled ?? true);
    audio.setVoiceVolume((adminSettings.voiceVolume ?? 90) / 100);
  }, [
    adminSettings.soundEnabled,
    adminSettings.soundVolume,
    adminSettings.musicEnabled,
    adminSettings.musicVolume,
    adminSettings.voiceEnabled,
    adminSettings.voiceVolume,
  ]);

  // Persist to localStorage
  useEffect(() => {
    try {
      const data = {
        levels,
        gameObjects,
        students,
        sessions,
        categories,
        adminSettings,
        starCurrency,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }, [levels, gameObjects, students, sessions, categories, adminSettings, starCurrency]);

  const activeStudent = students.find((s) => s.id === activeStudentId) || students[0] || null;

  const updateLevel = (updated: Level) => {
    setLevels((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
  };

  const addLevel = (newLevel: Omit<Level, 'id'>) => {
    const nextId = Math.max(0, ...levels.map((l) => l.id)) + 1;
    const nextOrder = Math.max(0, ...levels.map((l) => l.order)) + 1;
    setLevels((prev) => [...prev, { ...newLevel, id: nextId, order: nextOrder, stars: 0 }]);
  };

  const deleteLevel = (id: number) => {
    setLevels((prev) => prev.filter((l) => l.id !== id));
  };

  const reorderLevels = (newLevels: Level[]) => {
    setLevels(newLevels.map((lvl, index) => ({ ...lvl, order: index + 1 })));
  };

  const toggleGameObject = (id: string) => {
    setGameObjects((prev) =>
      prev.map((obj) => (obj.id === id ? { ...obj, enabled: !obj.enabled } : obj))
    );
  };

  const updateGameObject = (updated: GameObject) => {
    setGameObjects((prev) => prev.map((obj) => (obj.id === updated.id ? updated : obj)));
  };

  const addStudent = (newStudent: Omit<Student, 'id' | 'sessions' | 'totalScore'>) => {
    const id = `s_${Date.now()}`;
    const student: Student = { ...newStudent, id, sessions: [], totalScore: 0 };
    setStudents((prev) => [...prev, student]);
    setActiveStudentId(id);
  };

  const updateStudent = (updated: Student) => {
    setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };

  const deleteStudent = (id: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== id));
    if (activeStudentId === id) {
      const remaining = students.filter((s) => s.id !== id);
      if (remaining.length > 0) setActiveStudentId(remaining[0].id);
    }
  };

  const addSession = (newSess: Omit<GameSession, 'id'>) => {
    const id = `ss_${Date.now()}`;
    const session: GameSession = { ...newSess, id };
    setSessions((prev) => [session, ...prev]);

    // Update student's score and sessions list
    if (session.studentId) {
      setStudents((prev) =>
        prev.map((st) => {
          if (st.id === session.studentId) {
            return {
              ...st,
              totalScore: st.totalScore + session.score,
              sessions: [session.id, ...st.sessions],
            };
          }
          return st;
        })
      );
    }
  };

  const clearSessions = () => {
    setSessions([]);
  };

  const updateAdminSettings = (partial: Partial<AdminSettings>) => {
    setAdminSettings((prev) => ({ ...prev, ...partial }));
  };

  const addStars = (count: number) => {
    setStarCurrency((prev) => prev + count);
  };

  const resetAllData = () => {
    setLevels(DEFAULT_LEVELS);
    setGameObjects(DEFAULT_GAME_OBJECTS);
    setStudents(DEFAULT_STUDENTS);
    setSessions(MOCK_SESSIONS);
    setCategories(DEFAULT_CATEGORIES);
    setAdminSettings(DEFAULT_ADMIN_SETTINGS);
    setStarCurrency(125);
    setActiveStudentId('s1');
  };

  const exportDataJSON = () => {
    return JSON.stringify(
      {
        levels,
        gameObjects,
        students,
        sessions,
        categories,
        adminSettings,
        starCurrency,
      },
      null,
      2
    );
  };

  const importDataJSON = (jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (parsed.levels) setLevels(parsed.levels);
      if (parsed.gameObjects) setGameObjects(parsed.gameObjects);
      if (parsed.students) setStudents(parsed.students);
      if (parsed.sessions) setSessions(parsed.sessions);
      if (parsed.categories) setCategories(parsed.categories);
      if (parsed.adminSettings) setAdminSettings(parsed.adminSettings);
      if (typeof parsed.starCurrency === 'number') setStarCurrency(parsed.starCurrency);
      return true;
    } catch {
      return false;
    }
  };

  return (
    <GameDataContext.Provider
      value={{
        currentScreen,
        setCurrentScreen,
        adminPage,
        setAdminPage,
        isAdminLoggedIn,
        setIsAdminLoggedIn,
        selectedLevelId,
        setSelectedLevelId,
        activeStudent,
        setActiveStudentId,
        levels,
        gameObjects,
        students,
        sessions,
        categories,
        adminSettings,
        starCurrency,
        isChildLocked,
        setIsChildLocked,
        isSettingsOpen,
        setIsSettingsOpen,
        updateLevel,
        addLevel,
        deleteLevel,
        reorderLevels,
        toggleGameObject,
        updateGameObject,
        addStudent,
        updateStudent,
        deleteStudent,
        addSession,
        clearSessions,
        updateAdminSettings,
        addStars,
        resetAllData,
        exportDataJSON,
        importDataJSON,
      }}
    >
      {children}
    </GameDataContext.Provider>
  );
};

export const useGameData = () => {
  const context = useContext(GameDataContext);
  if (!context) {
    throw new Error('useGameData must be used within a GameDataProvider');
  }
  return context;
};
