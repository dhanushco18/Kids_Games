import { useState, useEffect, useRef, useCallback } from 'react';
import { Level, GameObject, ActiveGameObject, ColorVariant } from '../types/game';
import { audio } from '../services/audioService';

interface UseGameLoopProps {
  level: Level;
  gameObjects: GameObject[];
  speedSafetyMax: number;
  onLevelComplete: (score: number, correctTaps: number, wrongTaps: number) => void;
  onGameOver: (score: number, correctTaps: number, wrongTaps: number) => void;
  isPaused: boolean;
  fieldWidth: number;
  fieldHeight: number;
}

export const useGameLoop = ({
  level,
  gameObjects,
  speedSafetyMax,
  onLevelComplete,
  onGameOver,
  isPaused,
  fieldWidth,
  fieldHeight,
}: UseGameLoopProps) => {
  const [activeObjects, setActiveObjects] = useState<ActiveGameObject[]>([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(level.lives || 3);
  const [hintsLeft, setHintsLeft] = useState(3);
  const [timeLeft, setTimeLeft] = useState(level.timeLimitSec || 60);
  const [correctTaps, setCorrectTaps] = useState(0);
  const [wrongTaps, setWrongTaps] = useState(0);
  const [wrongIndicatorActive, setWrongIndicatorActive] = useState(false);
  const [basketBounced, setBasketBounced] = useState(false);

  const requestRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const spawnTimerRef = useRef<number | null>(null);

  const CATCHES_NEEDED = 10; // 10 correct catches to complete level

  // Find target variant & distractor variants
  const targetObj = gameObjects.find((o) => o.id === level.targetObjectId) || gameObjects[0];
  const targetVariant =
    targetObj?.colorVariants.find((v) => v.id === level.targetVariantId) ||
    targetObj?.colorVariants.find((v) => v.isTarget) ||
    targetObj?.colorVariants[0];

  // Distractors
  const distractors = useCallback(() => {
    const list: { obj: GameObject; variant: ColorVariant }[] = [];
    const activeIds = level.activeObjectIds && level.activeObjectIds.length > 0
      ? level.activeObjectIds
      : gameObjects.map((o) => o.id);

    for (const objId of activeIds) {
      const obj = gameObjects.find((o) => o.id === objId);
      if (!obj || !obj.enabled) continue;
      for (const v of obj.colorVariants) {
        if (!v.active) continue;
        // Exclude the exact target variant
        if (obj.id === targetObj?.id && v.id === targetVariant?.id) continue;
        list.push({ obj, variant: v });
      }
    }
    return list;
  }, [level.activeObjectIds, gameObjects, targetObj?.id, targetVariant?.id]);

  // Spawn new object
  const spawnObject = useCallback(() => {
    if (isPaused || fieldWidth <= 0 || fieldHeight <= 0) return;

    setActiveObjects((prev) => {
      if (prev.length >= (level.onScreenCount || 6)) return prev;

      const distractorList = distractors();
      const isTarget = Math.random() < 0.45 || distractorList.length === 0;

      let objData: ActiveGameObject;
      if (isTarget || distractorList.length === 0) {
        objData = {
          id: `obj_${Date.now()}_${Math.random()}`,
          isTarget: true,
          type: targetObj?.id || 'apple',
          name: targetVariant?.name || targetObj?.name || 'Target',
          emoji: targetVariant?.emoji || targetObj?.emoji || '🍎',
          color: targetVariant?.hex || '#FF4444',
          x: 0,
          y: 0,
          speed: 0,
        };
      } else {
        const d = distractorList[Math.floor(Math.random() * distractorList.length)];
        objData = {
          id: `obj_${Date.now()}_${Math.random()}`,
          isTarget: false,
          type: d.obj.id,
          name: `${d.variant.name} ${d.obj.name}`,
          emoji: d.variant.emoji || d.obj.emoji,
          color: d.variant.hex || '#888888',
          x: 0,
          y: 0,
          speed: 0,
        };
      }

      // X track position
      const padding = 70;
      const effectiveWidth = Math.max(200, fieldWidth - padding * 2);
      objData.x = padding + Math.random() * effectiveWidth;
      objData.y = fieldHeight + 40; // start below bottom

      // Speed calculation
      let sLevel = level.speedLevel || 4;
      if (level.variableSpeed) {
        sLevel = Math.max(1, Math.min(10, sLevel + (Math.random() * 2.5 - 1.25)));
      }
      sLevel = Math.min(sLevel, speedSafetyMax || 8);
      // Px per second
      objData.speed = 40 + (sLevel - 1) * 22;

      return [...prev, objData];
    });
  }, [
    isPaused,
    fieldWidth,
    fieldHeight,
    level.onScreenCount,
    level.speedLevel,
    level.variableSpeed,
    speedSafetyMax,
    distractors,
    targetObj,
    targetVariant,
  ]);

  // Main animation frame loop
  const animate = useCallback(
    (timestamp: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = timestamp;
      }
      const delta = Math.min((timestamp - lastTimeRef.current) / 1000, 0.1);
      lastTimeRef.current = timestamp;

      if (!isPaused) {
        setActiveObjects((prev) => {
          return prev
            .map((obj) => {
              if (obj.enteringBasket) {
                // Fly towards basket at bottom center
                const targetX = fieldWidth / 2;
                const targetY = fieldHeight - 50;
                const dx = targetX - obj.x;
                const dy = targetY - obj.y;
                return {
                  ...obj,
                  x: obj.x + dx * 0.2,
                  y: obj.y + dy * 0.2,
                  isPopping: true,
                };
              }

              // Float upward
              return {
                ...obj,
                y: obj.y - obj.speed * delta,
              };
            })
            .filter((obj) => {
              // Remove if floated above screen or finished entering basket
              if (obj.enteringBasket && obj.y >= fieldHeight - 60) return false;
              return obj.y > -120;
            });
        });
      }

      requestRef.current = requestAnimationFrame(animate);
    },
    [isPaused, fieldWidth, fieldHeight]
  );

  // Start animation loop
  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current !== null) cancelAnimationFrame(requestRef.current);
    };
  }, [animate]);

  // Spawn interval timer
  useEffect(() => {
    if (isPaused) return;
    const interval = window.setInterval(spawnObject, 1100);
    spawnTimerRef.current = interval;
    return () => clearInterval(interval);
  }, [isPaused, spawnObject]);

  // Level Countdown Timer
  useEffect(() => {
    if (isPaused || !level.timerEnabled) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // Level complete or time over
          if (score > 0) {
            onLevelComplete(score, correctTaps, wrongTaps);
          } else {
            onGameOver(score, correctTaps, wrongTaps);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused, level.timerEnabled, score, correctTaps, wrongTaps, onLevelComplete, onGameOver]);

  // Tap handler
  const handleObjectTap = (id: string) => {
    if (isPaused) return;

    setActiveObjects((prev) => {
      const obj = prev.find((o) => o.id === id);
      if (!obj || obj.enteringBasket) return prev;

      if (obj.isTarget) {
        // Target hit!
        audio.playCorrect();
        audio.playSwoosh();

        setScore((s) => s + (level.pointsCorrect || 10));
        setCorrectTaps((c) => {
          const nextCount = c + 1;
          if (nextCount >= CATCHES_NEEDED) {
            // Level Completed!
            setTimeout(() => {
              onLevelComplete(score + (level.pointsCorrect || 10), nextCount, wrongTaps);
            }, 600);
          }
          return nextCount;
        });

        // Trigger basket bounce
        setBasketBounced(true);
        setTimeout(() => setBasketBounced(false), 500);

        // Animate flying into basket
        return prev.map((o) => (o.id === id ? { ...o, enteringBasket: true } : o));
      } else {
        // Wrong object tap
        audio.playWrong();
        setWrongTaps((w) => w + 1);
        setScore((s) => Math.max(0, s - (level.pointsWrong || 5)));
        setWrongIndicatorActive(true);
        setTimeout(() => setWrongIndicatorActive(false), 800);

        if (level.lives && level.lives > 0) {
          setLives((l) => {
            const nextL = l - 1;
            if (nextL <= 0) {
              setTimeout(() => {
                onGameOver(score, correctTaps, wrongTaps + 1);
              }, 400);
            }
            return nextL;
          });
        }

        return prev.filter((o) => o.id !== id);
      }
    });
  };

  // Trigger Hint
  const handleUseHint = () => {
    if (hintsLeft <= 0 || isPaused) return;
    audio.playHint();
    setHintsLeft((prev) => prev - 1);

    // Highlight all target objects
    setActiveObjects((prev) =>
      prev.map((obj) => (obj.isTarget ? { ...obj, isHinted: true } : obj))
    );

    setTimeout(() => {
      setActiveObjects((prev) =>
        prev.map((obj) => (obj.isTarget ? { ...obj, isHinted: false } : obj))
      );
    }, 2800);
  };

  return {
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
    catchesNeeded: CATCHES_NEEDED,
  };
};
