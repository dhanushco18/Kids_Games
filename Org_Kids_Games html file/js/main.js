/**
 * MATCH & SORT FUN GAME — MAIN ENTRY POINT
 * Screen routing, button wiring, PIN system, global helpers
 */
"use strict";

// ─── GLOBAL SCREEN HELPERS ───────────────────────────────────
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.style.display = 'none';
    s.style.opacity = '0';
  });
  const target = document.getElementById(id);
  if (target) {
    target.style.display = 'flex';
    requestAnimationFrame(() => {
      target.style.opacity = '1';
      target.classList.add('active');
    });
  }
}

function showOverlay(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('hidden');
}

function hideOverlay(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('hidden');
}

// ─── PIN SYSTEM ──────────────────────────────────────────────
const PINManager = (() => {
  let entered = '';

  function updateDots() {
    for (let i = 0; i < 4; i++) {
      const dot = document.getElementById('pin-dot-' + i);
      if (dot) dot.classList.toggle('filled', i < entered.length);
    }
  }

  function addDigit(d) {
    if (entered.length >= 4) return;
    entered += d;
    updateDots();
    AudioEngine.play('click');
  }

  function backspace() {
    entered = entered.slice(0, -1);
    updateDots();
    document.getElementById('pin-error')?.classList.add('hidden');
  }

  function submit() {
    const correct = window.AppState.adminSettings?.adminPin || '1234';
    if (entered === correct) {
      hideOverlay('overlay-admin-pin');
      window.AppState.admin.loggedIn = true;
      AudioEngine.play('correct');
      AudioEngine.stopMusic();
      showScreen('screen-admin');
      Admin.init();
    } else {
      document.getElementById('pin-error')?.classList.remove('hidden');
      AudioEngine.play('wrongTap');
      const display = document.getElementById('pin-display');
      if (display) {
        display.style.transform = 'translateX(8px)';
        setTimeout(() => { display.style.transform = 'translateX(-8px)'; }, 80);
        setTimeout(() => { display.style.transform = ''; }, 160);
      }
      entered = '';
      updateDots();
    }
  }

  function reset() {
    entered = '';
    updateDots();
    document.getElementById('pin-error')?.classList.add('hidden');
  }

  return { addDigit, backspace, submit, reset };
})();

// ─── MAIN INIT ───────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Initialize audio
  AudioEngine.init();

  // Update star currency display
  const starEl = document.getElementById('star-count');
  if (starEl) starEl.textContent = window.AppState.starCurrency;

  // ── MAIN MENU BUTTONS ──────────────────────────────────
  document.getElementById('btn-play-game')?.addEventListener('click', () => {
    AudioEngine.play('click');
    // Play first level by default
    const firstLevel = window.AppState.levels[0];
    if (firstLevel) Game.start(firstLevel.id);
  });

  document.getElementById('btn-how-to-play')?.addEventListener('click', () => {
    AudioEngine.play('click');
    showScreen('screen-how-to-play');
  });

  document.getElementById('btn-levels-menu')?.addEventListener('click', () => {
    AudioEngine.play('click');
    renderLevelSelect();
    showScreen('screen-level-select');
  });

  document.getElementById('btn-admin-login')?.addEventListener('click', () => {
    AudioEngine.play('click');
    PINManager.reset();
    showOverlay('overlay-admin-pin');
  });

  // Sound & Music toggles
  document.getElementById('btn-sound-toggle')?.addEventListener('click', function() {
    window.AppState.adminSettings.soundEnabled = !window.AppState.adminSettings.soundEnabled;
    AudioEngine.setSoundEnabled(window.AppState.adminSettings.soundEnabled);
    this.classList.toggle('muted', !window.AppState.adminSettings.soundEnabled);
    this.querySelector('.icon-emoji').textContent = window.AppState.adminSettings.soundEnabled ? '🔊' : '🔇';
    saveAppData();
  });

  document.getElementById('btn-music-toggle')?.addEventListener('click', function() {
    window.AppState.adminSettings.musicEnabled = !window.AppState.adminSettings.musicEnabled;
    AudioEngine.setMusicEnabled(window.AppState.adminSettings.musicEnabled);
    this.classList.toggle('muted', !window.AppState.adminSettings.musicEnabled);
    this.querySelector('.icon-emoji').textContent = window.AppState.adminSettings.musicEnabled ? '🎵' : '🔕';
    saveAppData();
  });

  document.getElementById('btn-exit')?.addEventListener('click', () => {
    if (confirm('Exit the game?')) window.close();
  });

  document.getElementById('btn-profile')?.addEventListener('click', () => {
    AudioEngine.play('click');
    alert('👤 Profile feature coming soon!\n\nSign in as a student to track your progress.');
  });

  // ── BACK BUTTONS ───────────────────────────────────────
  document.getElementById('btn-back-from-levels')?.addEventListener('click', () => {
    AudioEngine.play('click');
    showScreen('screen-main-menu');
  });

  document.getElementById('btn-back-from-howto')?.addEventListener('click', () => {
    AudioEngine.play('click');
    showScreen('screen-main-menu');
  });

  // ── GAMEPLAY CONTROLS ──────────────────────────────────
  document.getElementById('btn-pause')?.addEventListener('click', () => {
    Game.pause();
  });

  document.getElementById('btn-home-from-game')?.addEventListener('click', () => {
    Game.stop(true);
    AudioEngine.stopMusic();
    hideOverlay('overlay-pause');
    showScreen('screen-main-menu');
  });

  document.getElementById('btn-hint')?.addEventListener('click', () => {
    Game.useHint();
  });

  // ── PAUSE OVERLAY ──────────────────────────────────────
  document.getElementById('btn-resume')?.addEventListener('click', () => {
    Game.resume();
  });

  document.getElementById('btn-menu-from-pause')?.addEventListener('click', () => {
    Game.stop(true);
    AudioEngine.stopMusic();
    hideOverlay('overlay-pause');
    showScreen('screen-main-menu');
  });

  // ── GAME OVER OVERLAY ──────────────────────────────────
  document.getElementById('btn-try-again')?.addEventListener('click', () => {
    hideOverlay('overlay-gameover');
    const level = window.AppState.game.currentLevel;
    if (level) Game.start(level.id);
  });

  document.getElementById('btn-menu-from-gameover')?.addEventListener('click', () => {
    hideOverlay('overlay-gameover');
    AudioEngine.stopMusic();
    showScreen('screen-main-menu');
  });

  // ── LEVEL COMPLETE OVERLAY ─────────────────────────────
  document.getElementById('btn-next-level')?.addEventListener('click', () => {
    hideOverlay('overlay-level-complete');
    Game.nextLevel();
  });

  document.getElementById('btn-menu-from-win')?.addEventListener('click', () => {
    hideOverlay('overlay-level-complete');
    AudioEngine.stopMusic();
    showScreen('screen-main-menu');
    const starEl = document.getElementById('star-count');
    if (starEl) starEl.textContent = window.AppState.starCurrency;
  });

  // ── PIN KEYPAD ─────────────────────────────────────────
  document.querySelectorAll('.pin-key[data-digit]').forEach(btn => {
    btn.addEventListener('click', () => PINManager.addDigit(btn.dataset.digit));
  });
  document.getElementById('pin-clear')?.addEventListener('click', () => PINManager.backspace());
  document.getElementById('pin-enter')?.addEventListener('click', () => PINManager.submit());
  document.getElementById('pin-cancel')?.addEventListener('click', () => {
    hideOverlay('overlay-admin-pin');
    PINManager.reset();
  });

  // Keyboard support for PIN
  document.addEventListener('keydown', (e) => {
    const pinVisible = !document.getElementById('overlay-admin-pin')?.classList.contains('hidden');
    if (pinVisible) {
      if (e.key >= '0' && e.key <= '9') PINManager.addDigit(e.key);
      else if (e.key === 'Backspace') PINManager.backspace();
      else if (e.key === 'Enter') PINManager.submit();
      else if (e.key === 'Escape') {
        hideOverlay('overlay-admin-pin');
        PINManager.reset();
      }
    }
    // Escape to pause in game
    if (e.key === 'Escape' && window.AppState.game.active) {
      Game.pause();
    }
  });

  // ── ORIENTATION WARNING ────────────────────────────────
  checkOrientation();
  window.addEventListener('resize', checkOrientation);
  window.addEventListener('orientationchange', checkOrientation);

  // Initial screen (always main menu)
  showScreen('screen-main-menu');
});

// ─── LEVEL SELECT RENDERER ───────────────────────────────────
function renderLevelSelect() {
  const container = document.getElementById('level-cards-container');
  if (!container) return;
  const levels = window.AppState.levels;
  container.innerHTML = levels.map(l => `
    <div class="level-card" data-level-id="${l.id}" role="button" tabindex="0" aria-label="Level ${l.order}: ${l.name}">
      <div class="level-card-num">${l.order}</div>
      <div class="level-card-name">${l.name}</div>
      <div class="level-card-desc">${l.description}</div>
      <div class="level-card-stars">${'⭐'.repeat(l.stars||0) || '<span style="color:#ccc;font-size:.8rem;">Not played</span>'}</div>
    </div>`).join('');

  container.querySelectorAll('.level-card').forEach(card => {
    const handler = () => {
      const id = +card.dataset.levelId;
      AudioEngine.play('click');
      Game.start(id);
    };
    card.addEventListener('click',   handler);
    card.addEventListener('keydown', e => { if (e.key==='Enter'||e.key===' ') handler(); });
  });
}

// ─── ORIENTATION CHECK ───────────────────────────────────────
function checkOrientation() {
  const existing = document.getElementById('orientation-warning');
  const isPortrait = window.innerHeight > window.innerWidth;
  if (isPortrait && window.innerWidth < 700) {
    if (!existing) {
      const el = document.createElement('div');
      el.id = 'orientation-warning';
      el.style.cssText = `
        position:fixed;inset:0;z-index:9999;
        background:linear-gradient(135deg,#2D1B6B,#1A1040);
        display:flex;flex-direction:column;align-items:center;justify-content:center;
        color:white;text-align:center;gap:16px;padding:24px;font-family:'Fredoka One',cursive;
      `;
      el.innerHTML = `
        <div style="font-size:4rem;animation:spin 2s linear infinite">📱</div>
        <div style="font-size:1.8rem;">Rotate Your Device!</div>
        <div style="font-size:1rem;opacity:.8;font-family:'Nunito',sans-serif;">
          This game plays best in <strong>Landscape</strong> mode.<br/>
          Please rotate your phone or tablet sideways.
        </div>
        <style>@keyframes spin{0%{transform:rotate(0)}50%{transform:rotate(90deg)}100%{transform:rotate(90deg)}}</style>
      `;
      document.body.appendChild(el);
    }
  } else {
    if (existing) existing.remove();
  }
}
