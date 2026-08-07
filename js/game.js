/**
 * MATCH & SORT FUN GAME — CORE GAMEPLAY ENGINE
 * Handles object spawning, animation, tap detection,
 * scoring, timer, hint system, and all game state transitions.
 */
"use strict";

const Game = (() => {
  // Internal refs
  let fieldEl           = null;
  let particleContainer = null;
  let animFrameId       = null;
  let spawnInterval     = null;
  let lastTimestamp     = 0;
  let activeObjects     = []; // { el, x, y, speed, isTarget, variantEmoji, color, id }
  let fieldWidth        = 0;
  let fieldHeight       = 0;
  let completedCount    = 0;  // Correct taps in this level
  const COMPLETION_TARGET = 10; // # of correct catches to complete a level

  // ─── Field Object Rendering ─────────────────────────────
  function createObjectElement(objData) {
    const el = document.createElement('div');
    el.className = 'game-object';
    el.setAttribute('aria-label', objData.name + ' — tap to catch!');
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');

    // Use a colored circle for balloons, emoji for others
    if (objData.type === 'balloon') {
      el.innerHTML = makeBalloonSVG(objData.color, objData.isTarget);
      el.style.width  = '72px';
      el.style.height = '72px';
      el.style.fontSize = '0';
    } else {
      el.textContent = objData.emoji;
      el.style.fontSize = '3.4rem';
    }

    el.style.left = objData.x + 'px';
    el.style.top  = objData.y + 'px';
    el.style.position = 'absolute';

    el.addEventListener('click',       () => handleObjectTap(objData.id));
    el.addEventListener('touchstart',  (e) => { e.preventDefault(); handleObjectTap(objData.id); }, { passive: false });
    el.addEventListener('keydown',     (e) => { if (e.key==='Enter'||e.key===' ') handleObjectTap(objData.id); });

    return el;
  }

  function makeBalloonSVG(color, isTarget) {
    const stroke = isTarget ? '#FFD700' : 'rgba(0,0,0,0.2)';
    const strokeW = isTarget ? 2 : 1;
    return `<svg width="72" height="88" viewBox="0 0 72 88" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="36" cy="34" rx="28" ry="32" fill="${color}" stroke="${stroke}" stroke-width="${strokeW}"/>
      <ellipse cx="28" cy="20" rx="8" ry="10" fill="rgba(255,255,255,0.25)"/>
      <path d="M36 66 Q38 72 36 78 Q34 72 36 66Z" fill="${color}" stroke="#aaa" stroke-width="1"/>
      <line x1="36" y1="78" x2="36" y2="86" stroke="#888" stroke-width="1.5"/>
    </svg>`;
  }

  // ─── Spawn Logic ────────────────────────────────────────
  function spawnObject() {
    const gs = window.AppState.game;
    const level = gs.currentLevel;
    if (!level || !gs.active || gs.paused) return;
    if (activeObjects.length >= (level.onScreenCount || 6)) return;

    const targetVariant = getTargetVariant(level);
    const distractors   = getDistractorObjects(level);

    // Decide if this spawn is target or distractor
    const totalObjects = (distractors.length || 1) + 1;
    const targetFrequency = 0.4; // 40% chance of spawning a target
    const isTarget = Math.random() < targetFrequency;

    let objData;
    if (isTarget || distractors.length === 0) {
      // Spawn target
      const targetObj = getGameObject(level.targetObjectId);
      objData = {
        id:        `obj_${Date.now()}_${Math.random()}`,
        isTarget:  true,
        type:      targetObj?.id,
        name:      targetVariant?.name || targetObj?.name || 'Target',
        emoji:     targetVariant?.emoji || targetObj?.emoji || '⭐',
        color:     targetVariant?.hex || '#FFD700',
      };
    } else {
      // Spawn a random distractor
      const d = distractors[Math.floor(Math.random() * distractors.length)];
      objData = {
        id:       `obj_${Date.now()}_${Math.random()}`,
        isTarget: false,
        type:     d.obj.id,
        name:     d.variant.name + ' ' + d.obj.name,
        emoji:    d.variant.emoji || d.obj.emoji,
        color:    d.variant.hex || '#888',
      };
    }

    // Random horizontal track
    const padding = 60;
    const leftPanel = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--left-panel-width'), 10) || 140;
    const trackWidth = fieldWidth - padding * 2;
    const x = padding + Math.random() * trackWidth;
    const y = fieldHeight + 20;

    // Speed calculation
    let speedLevel = level.speedLevel || 4;
    if (level.variableSpeed) {
      speedLevel = Math.max(1, Math.min(10, speedLevel + (Math.random() * 3 - 1.5)));
    }
    const maxSpeed = window.AppState.adminSettings?.speedSafetyMax ?? 8;
    speedLevel = Math.min(speedLevel, maxSpeed);
    // px per second conversion
    const pxPerSec = 30 + (speedLevel - 1) * 18;

    objData.x     = x - 36;
    objData.y     = y;
    objData.speed = pxPerSec;

    const el = createObjectElement(objData);
    fieldEl.appendChild(el);
    objData.el = el;
    activeObjects.push(objData);
  }

  // ─── Animation Loop ─────────────────────────────────────
  function animLoop(timestamp) {
    const delta = Math.min((timestamp - lastTimestamp) / 1000, 0.1); // cap at 100ms
    lastTimestamp = timestamp;

    const gs = window.AppState.game;
    if (!gs.active || gs.paused) {
      animFrameId = requestAnimationFrame(animLoop);
      return;
    }

    // Move each object upward
    for (let i = activeObjects.length - 1; i >= 0; i--) {
      const obj = activeObjects[i];
      obj.y -= obj.speed * delta;
      obj.el.style.top = obj.y + 'px';

      // Objects that pass the top get removed
      if (obj.y < -120) {
        obj.el.remove();
        activeObjects.splice(i, 1);

        // If a target escapes, lose a life
        if (obj.isTarget) {
          loseLife('escape');
        }
      }
    }

    animFrameId = requestAnimationFrame(animLoop);
  }

  // ─── Tap Handler ────────────────────────────────────────
  function handleObjectTap(objId) {
    const gs = window.AppState.game;
    if (!gs.active || gs.paused) return;

    const idx = activeObjects.findIndex(o => o.id === objId);
    if (idx === -1) return;
    const obj = activeObjects[idx];

    if (obj.isTarget) {
      handleCorrectTap(obj, idx);
    } else {
      handleWrongTap(obj, idx);
    }
  }

  function handleCorrectTap(obj, idx) {
    const gs = window.AppState.game;
    const level = gs.currentLevel;
    const pts = level.pointsCorrect || 10;
    gs.score += pts;
    gs.correctTaps++;
    completedCount++;

    // Remove from active tracking
    activeObjects.splice(idx, 1);

    // Visual — fly to basket
    obj.el.classList.add('correct-hit');
    setTimeout(() => { if (obj.el.parentNode) obj.el.remove(); }, 700);

    // Score popup
    spawnScorePopup(obj.x + 36, obj.y, `+${pts}`);
    // Particle burst
    spawnParticles(obj.x + 36, obj.y + 36, '#FFD700', 12);

    // Audio
    AudioEngine.play('correct');
    AudioEngine.play('swoosh');

    // Update HUD
    updateHUD();

    // Check level completion
    if (completedCount >= COMPLETION_TARGET) {
      setTimeout(triggerLevelComplete, 400);
    }
  }

  function handleWrongTap(obj, idx) {
    const gs = window.AppState.game;
    const level = gs.currentLevel;
    const penalty = level.pointsWrong || 5;
    gs.score = Math.max(0, gs.score - penalty);
    gs.wrongTaps++;
    gs.lastWrongObj = obj.name;

    // Crack animation
    obj.el.classList.add('wrong-hit');
    activeObjects.splice(idx, 1);
    setTimeout(() => { if (obj.el.parentNode) obj.el.remove(); }, 600);

    // Show wrong indicator flash
    flashWrongIndicator();
    AudioEngine.play('wrongTap');

    loseLife('tap');
    updateHUD();
  }

  function loseLife(reason) {
    const gs = window.AppState.game;
    if (!gs.active) return;
    gs.lives = Math.max(0, gs.lives - 1);
    updateLivesDisplay();
    if (gs.lives <= 0) {
      setTimeout(triggerGameOver, 500);
    }
  }

  function flashWrongIndicator() {
    const el = document.getElementById('wrong-indicator');
    if (!el) return;
    el.classList.add('wrong-flash');
    el.style.transform = 'scale(1.25)';
    el.style.boxShadow = '0 0 20px rgba(255,70,70,0.7)';
    setTimeout(() => {
      el.classList.remove('wrong-flash');
      el.style.transform = '';
      el.style.boxShadow = '';
    }, 500);
  }

  // ─── Particles & Popups ─────────────────────────────────
  function spawnParticles(cx, cy, color, count) {
    const container = document.getElementById('particles-container');
    if (!container) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      const angle = (i / count) * Math.PI * 2;
      const dist = 40 + Math.random() * 60;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      const starEmojis = ['⭐', '✨', '🌟', '💫'];
      if (i % 3 === 0) {
        p.className = 'star-particle';
        p.textContent = starEmojis[Math.floor(Math.random() * starEmojis.length)];
      } else {
        p.className = 'particle';
        p.style.width  = (6 + Math.random() * 8) + 'px';
        p.style.height = p.style.width;
        p.style.background = color;
      }
      p.style.left = (cx - 4) + 'px';
      p.style.top  = (cy - 4) + 'px';
      p.style.setProperty('--dx', dx + 'px');
      p.style.setProperty('--dy', dy + 'px');
      p.style.animationDuration = (0.5 + Math.random() * 0.5) + 's';
      container.appendChild(p);
      setTimeout(() => { if (p.parentNode) p.remove(); }, 1200);
    }
  }

  function spawnScorePopup(cx, cy, text) {
    const container = document.getElementById('particles-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'score-popup';
    el.textContent = text;
    el.style.left = (cx - 20) + 'px';
    el.style.top  = cy + 'px';
    container.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 1100);
  }

  // ─── HUD Updaters ────────────────────────────────────────
  function updateHUD() {
    const gs = window.AppState.game;
    const scoreEl = document.getElementById('score-value');
    if (scoreEl) {
      scoreEl.textContent = gs.score;
      scoreEl.style.transform = 'scale(1.25)';
      setTimeout(() => { scoreEl.style.transform = ''; }, 200);
    }
    document.getElementById('hud-level').textContent = gs.currentLevel?.order || 1;

    // Speed gauge
    const speedPct = ((gs.currentLevel?.speedLevel || 4) / 10) * 100;
    const fill = document.getElementById('speed-fill');
    if (fill) fill.style.width = speedPct + '%';
  }

  function updateLivesDisplay() {
    const gs = window.AppState.game;
    const el = document.getElementById('lives-display');
    if (!el) return;
    const lives = gs.lives;
    el.textContent = '❤️'.repeat(Math.max(0, lives)) + '🖤'.repeat(Math.max(0, (gs.currentLevel?.lives || 3) - lives));
  }

  function updateTimer() {
    const gs = window.AppState.game;
    const el = document.getElementById('hud-time');
    if (!el) return;
    const s = gs.timeLeft;
    const m = Math.floor(s / 60);
    const sec = s % 60;
    el.textContent = `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
    el.className = 'pill-value ' + (s > 20 ? 'time-green' : s > 10 ? 'time-orange' : 'time-red');
  }

  // ─── Timer ──────────────────────────────────────────────
  function startTimer() {
    const gs = window.AppState.game;
    const level = gs.currentLevel;
    if (!level?.timerEnabled || !level?.timeLimitSec) {
      document.getElementById('hud-time-block')?.style && (document.getElementById('hud-time-block').style.display = 'none');
      return;
    }
    document.getElementById('hud-time-block')?.style && (document.getElementById('hud-time-block').style.display = '');
    gs.timeLeft = level.timeLimitSec;
    updateTimer();
    clearInterval(gs.timerInterval);
    gs.timerInterval = setInterval(() => {
      if (!gs.active || gs.paused) return;
      gs.timeLeft--;
      updateTimer();
      if (gs.timeLeft <= 0) {
        clearInterval(gs.timerInterval);
        triggerGameOver();
      }
    }, 1000);
  }

  // ─── Game State Transitions ─────────────────────────────
  function triggerGameOver() {
    const gs = window.AppState.game;
    if (!gs.active) return;
    stopGame(false);
    AudioEngine.stopMusic();
    const el = document.getElementById('final-score');
    if (el) el.textContent = gs.score;
    showOverlay('overlay-gameover');
  }

  function triggerLevelComplete() {
    const gs = window.AppState.game;
    if (!gs.active) return;
    stopGame(false);
    AudioEngine.play('celebrate');

    // Save stars earned
    const level = gs.currentLevel;
    const starCount = gs.lives >= 3 ? 3 : gs.lives >= 2 ? 2 : 1;
    if (level) {
      const savedLevel = window.AppState.levels.find(l => l.id === level.id);
      if (savedLevel) savedLevel.stars = Math.max(savedLevel.stars || 0, starCount);
      saveAppData();
    }

    // Add to star currency
    window.AppState.starCurrency += gs.score;
    const scEl = document.getElementById('star-count');
    if (scEl) scEl.textContent = window.AppState.starCurrency;
    saveAppData();

    const lcScore = document.getElementById('level-complete-score');
    if (lcScore) lcScore.textContent = gs.score;
    const starsEl = document.getElementById('level-stars');
    if (starsEl) starsEl.textContent = '⭐'.repeat(starCount);
    showOverlay('overlay-level-complete');

    // Record session
    recordSession();
  }

  function recordSession() {
    const gs = window.AppState.game;
    const now = new Date().toISOString();
    const start = gs.sessionStart ? new Date(gs.sessionStart) : new Date();
    const durationMin = Math.round((Date.now() - gs.sessionStart) / 60000);
    const session = {
      id: 'ss' + Date.now(),
      studentId: 's_guest',
      studentName: 'Guest Player',
      startTime: start.toISOString(),
      endTime: now,
      level: gs.currentLevel?.order || 1,
      score: gs.score,
      correctTaps: gs.correctTaps,
      wrongTaps: gs.wrongTaps,
      duration: durationMin + 'm',
      status: 'completed',
    };
    window.AppState.sessions.unshift(session);
    if (window.AppState.sessions.length > 100) window.AppState.sessions.pop();
    saveAppData();
  }

  // ─── Hint System ─────────────────────────────────────────
  function useHint() {
    const gs = window.AppState.game;
    if (gs.hintsLeft <= 0) return;
    gs.hintsLeft--;
    const hintBadge = document.getElementById('hint-count');
    if (hintBadge) hintBadge.textContent = gs.hintsLeft;
    AudioEngine.play('hint');

    // Find all target objects on screen and flash them
    const targets = activeObjects.filter(o => o.isTarget);
    targets.forEach(t => {
      t.el.classList.remove('hint-glow');
      void t.el.offsetWidth; // reflow
      t.el.classList.add('hint-glow');
      setTimeout(() => t.el.classList.remove('hint-glow'), 1800);
    });

    // If no targets on screen, temporarily highlight basket
    if (targets.length === 0) {
      const basket = document.getElementById('basket');
      if (basket) {
        basket.style.boxShadow = '0 0 30px #FFD700, 0 0 60px #FFD700';
        setTimeout(() => { basket.style.boxShadow = ''; }, 1000);
      }
    }
  }

  // ─── Public API ─────────────────────────────────────────
  function startGame(levelId) {
    const level = getLevel(levelId);
    if (!level) { console.error('Level not found:', levelId); return; }

    // Cleanup previous game
    stopGame(true);

    const gs = window.AppState.game;
    gs.active         = true;
    gs.paused         = false;
    gs.currentLevel   = level;
    gs.score          = 0;
    gs.lives          = level.lives || 3;
    gs.hintsLeft      = window.AppState.adminSettings?.hintCount ?? 3;
    gs.correctTaps    = 0;
    gs.wrongTaps      = 0;
    gs.sessionStart   = Date.now();
    gs.lastWrongObj   = null;
    activeObjects     = [];
    completedCount    = 0;

    // Get field dimensions
    fieldEl = document.getElementById('game-field');
    particleContainer = document.getElementById('particles-container');
    if (!fieldEl) return;
    const rect = fieldEl.getBoundingClientRect();
    fieldWidth  = rect.width  || window.innerWidth - 140;
    fieldHeight = rect.height || window.innerHeight - 180;

    // Clear field
    fieldEl.querySelectorAll('.game-object').forEach(e => e.remove());
    if (particleContainer) particleContainer.innerHTML = '';

    // Update static HUD elements
    updateHUD();
    updateLivesDisplay();

    // Target card
    const targetVariant = getTargetVariant(level);
    const tEmojiEl = document.getElementById('target-emoji');
    const tNameEl  = document.getElementById('target-name');
    const basketPreview = document.getElementById('basket-preview');
    const instrKeyword  = document.getElementById('instruction-keyword');
    const objName = level.targetObjectId?.[0]?.toUpperCase() + level.targetObjectId?.slice(1);
    if (tEmojiEl) {
      if (level.targetObjectId === 'balloon' && targetVariant?.hex) {
        tEmojiEl.innerHTML = makeBalloonSVG(targetVariant.hex, false);
        tEmojiEl.style.fontSize = '0';
      } else {
        tEmojiEl.textContent = targetVariant?.emoji || '⭐';
        tEmojiEl.style.fontSize = '3rem';
      }
    }
    if (tNameEl)       tNameEl.textContent = targetVariant?.name ? targetVariant.name + ' ' + objName : objName || 'Target';
    if (basketPreview) basketPreview.textContent = targetVariant?.emoji || '⭐';
    if (instrKeyword)  instrKeyword.textContent = objName?.toUpperCase() || 'OBJECT';

    // Basket color for balloon levels
    const basketEl = document.getElementById('basket');
    if (basketEl && level.targetObjectId === 'balloon' && targetVariant?.hex) {
      basketEl.style.background = `linear-gradient(145deg, ${targetVariant.hex}cc, ${targetVariant.hex})`;
    } else if (basketEl) {
      basketEl.style.background = '';
    }

    // Hint count badge
    const hintBadge = document.getElementById('hint-count');
    if (hintBadge) hintBadge.textContent = gs.hintsLeft;

    // Speed gauge
    const sfill = document.getElementById('speed-fill');
    if (sfill) sfill.style.width = ((level.speedLevel || 4) / 10 * 100) + '%';

    // Show game screen
    showScreen('screen-gameplay');

    // Start spawner
    const spawnRate = Math.max(400, 1800 - (level.speedLevel || 4) * 120) | 0;
    spawnInterval = setInterval(spawnObject, spawnRate);
    // Spawn a few immediately
    for (let i = 0; i < 3; i++) setTimeout(spawnObject, i * 300);

    // Start animation
    lastTimestamp = performance.now();
    animFrameId = requestAnimationFrame(animLoop);

    // Start timer
    startTimer();

    // Start music
    if (window.AppState.adminSettings?.musicEnabled) {
      AudioEngine.startMusic();
    }
  }

  function stopGame(cleanup) {
    const gs = window.AppState.game;
    gs.active = false;
    clearInterval(gs.timerInterval);
    clearInterval(spawnInterval);
    if (animFrameId) { cancelAnimationFrame(animFrameId); animFrameId = null; }
    if (cleanup) {
      activeObjects.forEach(o => { if (o.el?.parentNode) o.el.remove(); });
      activeObjects = [];
    }
  }

  function pauseGame() {
    const gs = window.AppState.game;
    if (!gs.active) return;
    gs.paused = !gs.paused;
    if (gs.paused) {
      AudioEngine.stopMusic();
      showOverlay('overlay-pause');
    } else {
      hideOverlay('overlay-pause');
      if (window.AppState.adminSettings?.musicEnabled) AudioEngine.startMusic();
    }
  }

  function resumeGame() {
    const gs = window.AppState.game;
    gs.paused = false;
    hideOverlay('overlay-pause');
    if (window.AppState.adminSettings?.musicEnabled) AudioEngine.startMusic();
  }

  function nextLevel() {
    const gs = window.AppState.game;
    const currentOrder = gs.currentLevel?.order || 1;
    const nextLvl = window.AppState.levels.find(l => l.order === currentOrder + 1);
    if (nextLvl) {
      startGame(nextLvl.id);
    } else {
      // No more levels — go to menu
      AudioEngine.stopMusic();
      showScreen('screen-main-menu');
    }
  }

  // Helper to make SVG accessible in spawner
  function makeBalloonSVG(color, isTarget) {
    const stroke = isTarget ? '#FFD700' : 'rgba(0,0,0,0.2)';
    const strokeW = isTarget ? 2 : 1;
    return `<svg width="72" height="88" viewBox="0 0 72 88" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="36" cy="34" rx="28" ry="32" fill="${color}" stroke="${stroke}" stroke-width="${strokeW}"/>
      <ellipse cx="28" cy="20" rx="8" ry="10" fill="rgba(255,255,255,0.25)"/>
      <path d="M36 66 Q38 72 36 78 Q34 72 36 66Z" fill="${color}" stroke="#aaa" stroke-width="1"/>
      <line x1="36" y1="78" x2="36" y2="86" stroke="#888" stroke-width="1.5"/>
    </svg>`;
  }

  return {
    start:     startGame,
    stop:      stopGame,
    pause:     pauseGame,
    resume:    resumeGame,
    nextLevel,
    useHint,
  };
})();
