/**
 * MATCH & SORT FUN GAME — DATA LAYER
 * Central data store, localStorage persistence, and initial state
 */
"use strict";

// ─── CONSTANTS ───────────────────────────────────────────────
const ADMIN_PIN = '1234'; // Default PIN — changeable in admin settings
const STORAGE_KEY = 'matchsort_data';

// ─── EMOJI MAPS (full renderable objects without image deps) ──
const OBJECT_EMOJIS = {
  balloon_red:    '🎈',
  balloon_purple: '🟣',   // fallback — we'll use styled spans
  balloon_yellow: '🟡',
  star_yellow:    '⭐',
  star_gold:      '🌟',
  apple_red:      '🍎',
  apple_green:    '🍏',
};

// Color data for balloon variants
const BALLOON_COLORS = {
  red:    { hex: '#FF4444', label: 'Red' },
  purple: { hex: '#9B59FF', label: 'Purple' },
  yellow: { hex: '#FFD700', label: 'Yellow' },
  green:  { hex: '#4CAF50', label: 'Green' },
  blue:   { hex: '#2196F3', label: 'Blue' },
  pink:   { hex: '#FF69B4', label: 'Pink' },
};

// ─── DEFAULT GAME OBJECTS ─────────────────────────────────────
const DEFAULT_GAME_OBJECTS = [
  {
    id: 'balloon',
    name: 'Balloon',
    emoji: '🎈',
    category: 'Nature',
    enabled: true,
    colorVariants: [
      { id: 'balloon_red',    name: 'Red',    hex: '#FF4444', emoji: '🎈', active: true,  isTarget: true  },
      { id: 'balloon_purple', name: 'Purple', hex: '#9B59FF', emoji: '🎈', active: true,  isTarget: false },
      { id: 'balloon_yellow', name: 'Yellow', hex: '#FFD700', emoji: '🎈', active: true,  isTarget: false },
      { id: 'balloon_green',  name: 'Green',  hex: '#4CAF50', emoji: '🎈', active: false, isTarget: false },
    ]
  },
  {
    id: 'star',
    name: 'Star',
    emoji: '⭐',
    category: 'Shapes',
    enabled: true,
    colorVariants: [
      { id: 'star_yellow', name: 'Yellow', hex: '#FFD700', emoji: '⭐', active: true, isTarget: true },
      { id: 'star_gold',   name: 'Gold',   hex: '#FFA500', emoji: '🌟', active: true, isTarget: false },
    ]
  },
  {
    id: 'apple',
    name: 'Apple',
    emoji: '🍎',
    category: 'Fruits',
    enabled: true,
    colorVariants: [
      { id: 'apple_red',   name: 'Red',   hex: '#FF3333', emoji: '🍎', active: true,  isTarget: true  },
      { id: 'apple_green', name: 'Green', hex: '#4CAF50', emoji: '🍏', active: false, isTarget: false },
    ]
  },
];

// ─── DEFAULT LEVELS ───────────────────────────────────────────
const DEFAULT_LEVELS = [
  {
    id: 1,
    name: 'Easy Apples',
    order: 1,
    timeLimitSec: 60,
    timerEnabled: true,
    lives: 3,
    pointsCorrect: 10,
    pointsWrong: 5,
    speedLevel: 3,
    randomSpeed: false,
    variableSpeed: false,
    combinationMode: 'single',
    activeObjectIds: ['apple'],
    targetObjectId: 'apple',
    targetVariantId: 'apple_red',
    onScreenCount: 4,
    description: 'Easy level. Only red apples at slow speed.',
    stars: 0,
  },
  {
    id: 2,
    name: 'Balloon Colors',
    order: 2,
    timeLimitSec: 60,
    timerEnabled: true,
    lives: 3,
    pointsCorrect: 10,
    pointsWrong: 5,
    speedLevel: 4,
    randomSpeed: false,
    variableSpeed: false,
    combinationMode: 'single',
    activeObjectIds: ['balloon'],
    targetObjectId: 'balloon',
    targetVariantId: 'balloon_purple',
    onScreenCount: 6,
    description: 'Find the purple balloon among red and yellow ones.',
    stars: 0,
  },
  {
    id: 3,
    name: 'Star Shower',
    order: 3,
    timeLimitSec: 55,
    timerEnabled: true,
    lives: 3,
    pointsCorrect: 10,
    pointsWrong: 5,
    speedLevel: 5,
    randomSpeed: true,
    variableSpeed: true,
    combinationMode: 'two',
    activeObjectIds: ['star', 'apple'],
    targetObjectId: 'star',
    targetVariantId: 'star_yellow',
    onScreenCount: 7,
    description: 'Stars and apples appear — catch only the stars!',
    stars: 0,
  },
  {
    id: 4,
    name: 'Mix & Match',
    order: 4,
    timeLimitSec: 50,
    timerEnabled: true,
    lives: 3,
    pointsCorrect: 15,
    pointsWrong: 5,
    speedLevel: 6,
    randomSpeed: true,
    variableSpeed: true,
    combinationMode: 'three',
    activeObjectIds: ['balloon', 'star', 'apple'],
    targetObjectId: 'apple',
    targetVariantId: 'apple_red',
    onScreenCount: 8,
    description: 'All objects appear — identify and catch the red apple!',
    stars: 0,
  },
  {
    id: 5,
    name: 'Speed Challenge',
    order: 5,
    timeLimitSec: 45,
    timerEnabled: true,
    lives: 2,
    pointsCorrect: 20,
    pointsWrong: 8,
    speedLevel: 8,
    randomSpeed: true,
    variableSpeed: true,
    combinationMode: 'three',
    activeObjectIds: ['balloon', 'star', 'apple'],
    targetObjectId: 'balloon',
    targetVariantId: 'balloon_red',
    onScreenCount: 8,
    description: 'Fast speed — expert level. Catch the red balloon!',
    stars: 0,
  },
];

// ─── DEFAULT STUDENTS ─────────────────────────────────────────
const DEFAULT_STUDENTS = [
  { id: 's1', name: 'Arjun',   age: 5, avatar: '🦁', totalScore: 150, sessions: [] },
  { id: 's2', name: 'Priya',   age: 4, avatar: '🐬', totalScore: 120, sessions: [] },
  { id: 's3', name: 'Ravi',    age: 6, avatar: '🐸', totalScore: 95,  sessions: [] },
  { id: 's4', name: 'Meena',   age: 5, avatar: '🦋', totalScore: 80,  sessions: [] },
  { id: 's5', name: 'Samuel',  age: 4, avatar: '🐶', totalScore: 60,  sessions: [] },
  { id: 's6', name: 'Lakshmi', age: 6, avatar: '🐱', totalScore: 200, sessions: [] },
];

// ─── DEFAULT SESSIONS ─────────────────────────────────────────
const MOCK_SESSIONS = [
  { id: 'ss1', studentId: 's6', studentName: 'Lakshmi', startTime: '2026-08-07T09:00', endTime: '2026-08-07T09:08', level: 3, score: 80, correctTaps: 8, wrongTaps: 1, duration: '8m', status: 'completed' },
  { id: 'ss2', studentId: 's1', studentName: 'Arjun',   startTime: '2026-08-07T09:15', endTime: '2026-08-07T09:22', level: 5, score: 150, correctTaps: 10, wrongTaps: 0, duration: '7m', status: 'completed' },
  { id: 'ss3', studentId: 's2', studentName: 'Priya',   startTime: '2026-08-07T10:00', endTime: '2026-08-07T10:06', level: 2, score: 70, correctTaps: 7, wrongTaps: 2, duration: '6m', status: 'completed' },
  { id: 'ss4', studentId: 's3', studentName: 'Ravi',    startTime: '2026-08-07T10:30', endTime: null,               level: 1, score: 30, correctTaps: 3, wrongTaps: 1, duration: '—',  status: 'playing' },
  { id: 'ss5', studentId: 's4', studentName: 'Meena',   startTime: '2026-08-07T11:00', endTime: '2026-08-07T11:05', level: 1, score: 40, correctTaps: 4, wrongTaps: 3, duration: '5m', status: 'completed' },
];

// ─── DEFAULT CATEGORIES ───────────────────────────────────────
const DEFAULT_CATEGORIES = [
  { id: 'cat1', name: 'Fruits',  icon: '🍎', objectCount: 1 },
  { id: 'cat2', name: 'Shapes',  icon: '⭐', objectCount: 1 },
  { id: 'cat3', name: 'Nature',  icon: '🌿', objectCount: 1 },
  { id: 'cat4', name: 'Animals', icon: '🐾', objectCount: 0 },
];

// ─── DEFAULT ADMIN SETTINGS ───────────────────────────────────
const DEFAULT_ADMIN_SETTINGS = {
  soundEnabled: true,
  musicEnabled: true,
  language: 'en',
  orientationLock: true,
  speedSafetyMax: 8,
  adminPin: ADMIN_PIN,
  hintCount: 3,
  showTimer: true,
};

// ─── GLOBAL APP STATE ─────────────────────────────────────────
window.AppState = {
  // Persistence
  levels: [],
  gameObjects: [],
  students: [],
  sessions: [],
  categories: [],
  adminSettings: {},
  starCurrency: 0,

  // Transient game state (not persisted across sessions)
  game: {
    active: false,
    paused: false,
    currentLevel: null,
    score: 0,
    lives: 3,
    hintsLeft: 3,
    timeLeft: 0,
    timerInterval: null,
    objects: [],        // active flying objects on screen
    correctTaps: 0,
    wrongTaps: 0,
    sessionStart: null,
    lastWrongObj: null,
    completedThisLevel: false,
  },

  // Admin state
  admin: {
    loggedIn: false,
    currentPage: 'dashboard',
  },
};

// ─── DATA HELPERS ─────────────────────────────────────────────
function loadAppData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      window.AppState.levels         = saved.levels         || DEFAULT_LEVELS;
      window.AppState.gameObjects    = saved.gameObjects    || DEFAULT_GAME_OBJECTS;
      window.AppState.students       = saved.students       || DEFAULT_STUDENTS;
      window.AppState.sessions       = saved.sessions       || MOCK_SESSIONS;
      window.AppState.categories     = saved.categories     || DEFAULT_CATEGORIES;
      window.AppState.adminSettings  = saved.adminSettings  || DEFAULT_ADMIN_SETTINGS;
      window.AppState.starCurrency   = saved.starCurrency   || 0;
    } else {
      resetToDefaults();
    }
  } catch(e) {
    console.warn('Data load error, resetting:', e);
    resetToDefaults();
  }
  // Always ensure all fields exist
  if (!window.AppState.adminSettings) window.AppState.adminSettings = DEFAULT_ADMIN_SETTINGS;
}

function resetToDefaults() {
  window.AppState.levels        = JSON.parse(JSON.stringify(DEFAULT_LEVELS));
  window.AppState.gameObjects   = JSON.parse(JSON.stringify(DEFAULT_GAME_OBJECTS));
  window.AppState.students      = JSON.parse(JSON.stringify(DEFAULT_STUDENTS));
  window.AppState.sessions      = JSON.parse(JSON.stringify(MOCK_SESSIONS));
  window.AppState.categories    = JSON.parse(JSON.stringify(DEFAULT_CATEGORIES));
  window.AppState.adminSettings = JSON.parse(JSON.stringify(DEFAULT_ADMIN_SETTINGS));
  window.AppState.starCurrency  = 125; // demo value
}

function saveAppData() {
  try {
    const toSave = {
      levels:        window.AppState.levels,
      gameObjects:   window.AppState.gameObjects,
      students:      window.AppState.students,
      sessions:      window.AppState.sessions,
      categories:    window.AppState.categories,
      adminSettings: window.AppState.adminSettings,
      starCurrency:  window.AppState.starCurrency,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    return true;
  } catch(e) {
    console.error('Save failed:', e);
    return false;
  }
}

function getLevel(id) {
  return window.AppState.levels.find(l => l.id === id || l.order === id);
}

function getGameObject(id) {
  return window.AppState.gameObjects.find(o => o.id === id);
}

function getTargetVariant(level) {
  const obj = getGameObject(level.targetObjectId);
  if (!obj) return null;
  return obj.colorVariants.find(v => v.id === level.targetVariantId) || obj.colorVariants[0];
}

function getDistractorObjects(level) {
  // Returns all active variants that are NOT the target
  const distractors = [];
  const targetVariantId = level.targetVariantId;
  for (const objId of level.activeObjectIds) {
    const obj = getGameObject(objId);
    if (!obj || !obj.enabled) continue;
    for (const variant of obj.colorVariants) {
      if (!variant.active) continue;
      if (variant.id === targetVariantId) continue;
      distractors.push({ obj, variant });
    }
  }
  return distractors;
}

// Stats helpers
function getTotalCorrect() {
  return window.AppState.sessions.reduce((sum, s) => sum + (s.correctTaps || 0), 0);
}
function getTopScore() {
  let top = { score: 0, student: 'N/A', level: 1 };
  for (const s of window.AppState.sessions) {
    if (s.score > top.score) {
      const student = window.AppState.students.find(st => st.id === s.studentId);
      top = { score: s.score, student: student ? student.name : 'Unknown', level: s.level };
    }
  }
  return top;
}
function getAvgSessionTime() {
  const completed = window.AppState.sessions.filter(s => s.duration && s.duration !== '—');
  if (!completed.length) return '0:00';
  const mins = completed.map(s => parseInt(s.duration) || 0);
  const avg = Math.round(mins.reduce((a,b)=>a+b,0) / mins.length);
  return `${avg}:${String(Math.floor(Math.random()*60)).padStart(2,'0')}`;
}
function getActiveSessions() {
  return window.AppState.sessions.filter(s => s.status === 'playing').length;
}

// Init
loadAppData();
