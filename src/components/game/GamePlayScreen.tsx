import React, { useState, useRef, useEffect } from 'react';
import { useGameData } from '../../context/GameDataContext';
import { audio } from '../../services/audioService';
import { TopHUD } from './TopHUD';
import { TargetPanel } from './TargetPanel';
import { Basket } from './Basket';
import { FloatingObjectItem } from './FloatingObjectItem';
import { PauseModal } from './PauseModal';
import { LevelCompleteModal } from './LevelCompleteModal';
import { GameOverModal } from './GameOverModal';
import { ChooseTargetModal } from './ChooseTargetModal';
import { useGameLoop } from '../../hooks/useGameLoop';
import { Lightbulb, HeartCrack } from 'lucide-react';

export const GamePlayScreen: React.FC = () => {
  const {
    levels,
    selectedLevelId,
    setSelectedLevelId,
    gameObjects,
    adminSettings,
    activeStudent,
    addSession,
    addStars,
    updateLevel,
    setCurrentScreen,
  } = useGameData();

  const currentLevel = levels.find((l) => l.id === selectedLevelId) || levels[0];

  const [isChoosingTarget, setIsChoosingTarget] = useState(true);
  const [isLevelUp, setIsLevelUp] = useState(false);
  const [customTarget, setCustomTarget] = useState<{ objectId: string; variantId: string } | null>(
    null
  );

  const [isPaused, setIsPaused] = useState(false);
  const [isLevelComplete, setIsLevelComplete] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [starsAwarded, setStarsAwarded] = useState(3);
  const [sessionStartTime] = useState(() => new Date().toISOString());

  const fieldRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 600 });

  // Compute effective level with student's chosen target and custom speed
  const effectiveLevel = React.useMemo(() => {
    const baseActive = currentLevel.activeObjectIds || [];
    const speed =
      activeStudent?.speedMode === 'custom' && typeof activeStudent.customSpeed === 'number'
        ? activeStudent.customSpeed
        : currentLevel.speedLevel;

    if (!customTarget) {
      return {
        ...currentLevel,
        speedLevel: speed,
      };
    }

    return {
      ...currentLevel,
      speedLevel: speed,
      targetObjectId: customTarget.objectId,
      targetVariantId: customTarget.variantId,
      activeObjectIds: baseActive.includes(customTarget.objectId)
        ? baseActive
        : [...baseActive, customTarget.objectId],
    };
  }, [currentLevel, customTarget, activeStudent]);

  // Update dimensions
  useEffect(() => {
    const updateSize = () => {
      if (fieldRef.current) {
        setDimensions({
          width: fieldRef.current.clientWidth,
          height: fieldRef.current.clientHeight,
        });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const handleLevelWin = (score: number, correct: number, wrong: number) => {
    setFinalScore(score);
    setIsLevelComplete(true);

    // Calculate stars: 3 stars if 0 wrong, 2 stars if <=2 wrong, 1 star otherwise
    const stars = wrong === 0 ? 3 : wrong <= 2 ? 2 : 1;
    setStarsAwarded(stars);
    addStars(score);

    // Update level saved stars
    if (currentLevel) {
      updateLevel({ ...currentLevel, stars: Math.max(currentLevel.stars || 0, stars) });
    }

    // Save session
    addSession({
      studentId: activeStudent?.id || 's1',
      studentName: activeStudent?.name || 'Kid',
      startTime: sessionStartTime,
      endTime: new Date().toISOString(),
      level: currentLevel.order,
      score,
      correctTaps: correct,
      wrongTaps: wrong,
      duration: '1m',
      status: 'completed',
    });
  };

  const handleGameOver = (score: number, correct: number, wrong: number) => {
    setFinalScore(score);
    setIsGameOver(true);

    addSession({
      studentId: activeStudent?.id || 's1',
      studentName: activeStudent?.name || 'Kid',
      startTime: sessionStartTime,
      endTime: new Date().toISOString(),
      level: currentLevel.order,
      score,
      correctTaps: correct,
      wrongTaps: wrong,
      duration: '1m',
      status: 'abandoned',
    });
  };

  const handleSelectTarget = (objectId: string, variantId: string) => {
    setCustomTarget({ objectId, variantId });
    setIsChoosingTarget(false);
    setIsLevelUp(false);
  };

  const {
    activeObjects,
    score,
    lives,
    hintsLeft,
    timeLeft,
    correctTaps,
    wrongTaps,
    wrongIndicatorActive,
    basketBounced,
    handleObjectTap,
    handleUseHint,
    targetObj,
    targetVariant,
    catchesNeeded,
  } = useGameLoop({
    level: effectiveLevel,
    gameObjects,
    speedSafetyMax: adminSettings.speedSafetyMax,
    onLevelComplete: handleLevelWin,
    onGameOver: handleGameOver,
    isPaused: isPaused || isLevelComplete || isGameOver || isChoosingTarget,
    fieldWidth: dimensions.width,
    fieldHeight: dimensions.height,
  });

  const nextLevel = levels.find((l) => l.order === currentLevel.order + 1);

  const handleNextLevel = () => {
    if (nextLevel) {
      setSelectedLevelId(nextLevel.id);
      setIsLevelComplete(false);
      setIsLevelUp(true);
      setIsChoosingTarget(true);
    } else {
      setCurrentScreen('levels');
    }
  };

  const handleRestart = () => {
    setIsPaused(false);
    setIsLevelComplete(false);
    setIsGameOver(false);
    setIsChoosingTarget(true);
    setIsLevelUp(false);
  };

  const handleHome = () => {
    setCurrentScreen('menu');
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-game-sky flex flex-col justify-between select-none">
      {/* Sky clouds floating in background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-40">
        <div className="absolute top-8 text-6xl cloud-anim-1">☁️</div>
        <div className="absolute top-24 text-7xl cloud-anim-2">☁️</div>
        <div className="absolute top-44 text-5xl cloud-anim-3">☁️</div>
      </div>

      {/* TOP HUD BAR */}
      <TopHUD
        levelNumber={currentLevel.order}
        timeLeft={timeLeft}
        timerEnabled={currentLevel.timerEnabled && adminSettings.showTimer}
        speedLevel={currentLevel.speedLevel}
        onPause={() => setIsPaused(true)}
        onHome={handleHome}
      />

      {/* MAIN PLAY ARENA (Left HUD + Floating Field) */}
      <div className="relative z-10 flex-1 flex px-3 sm:px-6 py-1 gap-3 sm:gap-6 overflow-hidden">
        {/* Left Side Target & Status Panel */}
        <TargetPanel
          targetObj={targetObj}
          targetVariant={targetVariant}
          score={score}
          lives={lives}
          correctTaps={correctTaps}
          catchesNeeded={catchesNeeded}
        />

        {/* Floating Game Field */}
        <div
          ref={fieldRef}
          className="relative flex-1 rounded-3xl bg-white/10 backdrop-blur-sm border-2 border-white/25 overflow-hidden shadow-2xl"
        >
          {/* Floating Objects */}
          {activeObjects.map((obj) => (
            <FloatingObjectItem key={obj.id} obj={obj} onTap={handleObjectTap} />
          ))}

          {/* Catch Basket at bottom center */}
          <Basket
            targetObj={targetObj}
            targetVariant={targetVariant}
            isBounced={basketBounced}
          />
        </div>
      </div>

      {/* BOTTOM INSTRUCTION & CONTROLS STRIP */}
      <footer className="relative z-20 flex items-center justify-between px-4 sm:px-8 py-2 bg-black/40 backdrop-blur-md border-t-2 border-white/15">
        {/* Instruction sentence */}
        <div className="flex-1 text-center pr-4">
          <p className="font-bubble text-sm sm:text-lg text-white drop-shadow">
            Tap the{' '}
            <span className="text-[#FFD700] uppercase font-black tracking-wider">
              {targetVariant?.name || ''} {targetObj?.name || 'TARGET'}
            </span>{' '}
            and send it to the basket!
          </p>
        </div>

        {/* Bottom Action Controls */}
        <div className="flex items-center gap-3">
          {/* Wrong tap feedback indicator */}
          <div
            className={`flex items-center gap-1 px-3 py-1.5 rounded-2xl border transition-all duration-200 ${
              wrongIndicatorActive
                ? 'bg-red-500 text-white border-red-300 scale-110 shadow-lg shadow-red-500/50'
                : 'bg-white/10 text-white/40 border-white/10'
            }`}
          >
            <HeartCrack size={18} className={wrongIndicatorActive ? 'animate-bounce' : ''} />
            <span className="text-xs font-bold font-bubble">Wrong</span>
          </div>

          {/* Free Hint Button */}
          <button
            onClick={handleUseHint}
            disabled={hintsLeft <= 0}
            className={`relative flex items-center gap-1.5 px-4 py-2 rounded-2xl font-bubble text-sm sm:text-base transition-all shadow-lg active:scale-95 ${
              hintsLeft > 0
                ? 'bg-bubble-yellow text-yellow-950 hover:brightness-105'
                : 'bg-white/10 text-white/30 cursor-not-allowed'
            }`}
            aria-label="Use Hint"
          >
            <Lightbulb size={20} className={hintsLeft > 0 ? 'animate-pulse' : ''} />
            <span>Hint</span>
            <span className="w-5 h-5 rounded-full bg-yellow-950 text-yellow-200 text-xs font-bold flex items-center justify-center -mr-1">
              {hintsLeft}
            </span>
          </button>
        </div>
      </footer>

      {/* OVERLAY MODALS */}
      <PauseModal
        isOpen={isPaused}
        onResume={() => setIsPaused(false)}
        onRestart={handleRestart}
        onHome={handleHome}
      />

      <LevelCompleteModal
        isOpen={isLevelComplete}
        score={finalScore}
        levelNumber={currentLevel.order}
        starsEarned={starsAwarded}
        onNextLevel={handleNextLevel}
        onRestart={handleRestart}
        onHome={handleHome}
        hasNextLevel={Boolean(nextLevel)}
      />

      <GameOverModal
        isOpen={isGameOver}
        score={finalScore}
        onRestart={handleRestart}
        onHome={handleHome}
      />

      <ChooseTargetModal
        isOpen={isChoosingTarget}
        levelNumber={currentLevel.order}
        gameObjects={gameObjects}
        onSelectTarget={handleSelectTarget}
        isLevelUp={isLevelUp}
        activeStudent={activeStudent}
      />
    </div>
  );
};
