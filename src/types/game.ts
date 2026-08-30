export type CombinationMode = 'single' | 'two' | 'three';

export interface ColorVariant {
  id: string;
  name: string;
  hex: string;
  emoji: string;
  active: boolean;
  isTarget: boolean;
}

export interface GameObject {
  id: string;
  name: string;
  emoji: string;
  category: string;
  enabled: boolean;
  colorVariants: ColorVariant[];
}

export interface Level {
  id: number;
  name: string;
  order: number;
  timeLimitSec: number;
  timerEnabled: boolean;
  lives: number;
  pointsCorrect: number;
  pointsWrong: number;
  speedLevel: number;
  randomSpeed: boolean;
  variableSpeed: boolean;
  combinationMode: CombinationMode;
  activeObjectIds: string[];
  targetObjectId: string;
  targetVariantId: string;
  onScreenCount: number;
  description: string;
  stars: number;
}

export interface Student {
  id: string;
  name: string;
  age: number;
  avatar: string;
  totalScore: number;
  sessions: string[];
  speedMode?: 'default' | 'custom';
  customSpeed?: number;
  colorMode?: 'default' | 'custom';
  customColorMap?: Record<string, string>; // { [objectId]: variantId }
  notes?: string;
}

export interface GameSession {
  id: string;
  studentId: string;
  studentName: string;
  startTime: string;
  endTime: string | null;
  level: number;
  score: number;
  correctTaps: number;
  wrongTaps: number;
  duration: string;
  status: 'completed' | 'playing' | 'abandoned';
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  objectCount: number;
}

export interface AdminSettings {
  soundEnabled: boolean;
  soundVolume: number; // 0 - 100
  musicEnabled: boolean;
  musicVolume: number; // 0 - 100
  voiceEnabled: boolean;
  voiceVolume: number; // 0 - 100
  language: string;
  orientationLock: boolean;
  speedSafetyMax: number;
  adminPin: string;
  hintCount: number;
  showTimer: boolean;
  highContrast?: boolean;
}

export interface ActiveGameObject {
  id: string;
  isTarget: boolean;
  type: string;
  name: string;
  emoji: string;
  color: string;
  x: number;
  y: number;
  speed: number;
  wobbleOffset?: number;
  isHinted?: boolean;
  isPopping?: boolean;
  enteringBasket?: boolean;
}

export type ScreenType = 'menu' | 'levels' | 'howto' | 'game' | 'admin';

export type AdminPage =
  | 'dashboard'
  | 'game-settings'
  | 'objects'
  | 'speed-control'
  | 'levels'
  | 'users'
  | 'reports'
  | 'categories'
  | 'app-settings'
  | 'device-display'
  | 'help';
