/**
 * MATCH & SORT FUN GAME — AUDIO ENGINE
 * Generates sounds using Web Audio API (no external files needed)
 * Accessibility: positive/gentle sounds only — no harsh buzzers
 */
"use strict";

const AudioEngine = (() => {
  let ctx = null;
  let musicGain = null;
  let musicInterval = null;
  let soundEnabled = true;
  let musicEnabled = true;

  function getCtx() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        musicGain = ctx.createGain();
        musicGain.gain.value = 0.12;
        musicGain.connect(ctx.destination);
      } catch(e) {
        console.warn('Web Audio not available');
      }
    }
    return ctx;
  }

  function resumeCtx() {
    const c = getCtx();
    if (c && c.state === 'suspended') c.resume();
    return c;
  }

  // ─── Sound Primitives ──────────────────────────────────────
  function playTone(freq, type, duration, gain, delay = 0) {
    if (!soundEnabled) return;
    const c = resumeCtx();
    if (!c) return;
    try {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.connect(g);
      g.connect(c.destination);
      osc.type = type;
      osc.frequency.value = freq;
      const start = c.currentTime + delay;
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(gain, start + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.start(start);
      osc.stop(start + duration + 0.01);
    } catch(e) {}
  }

  function playChord(notes, type, duration, gain, delay = 0) {
    notes.forEach(n => playTone(n, type, duration, gain, delay));
  }

  // ─── Sound Effects ─────────────────────────────────────────
  const sounds = {
    // Cheerful chime when correct object caught
    correct() {
      playChord([523, 659, 784], 'sine', 0.3, 0.25, 0);
      playChord([659, 784, 988], 'sine', 0.25, 0.2, 0.2);
      playTone(1047, 'sine', 0.4, 0.3, 0.4);
    },

    // Extra celebrate for level complete
    celebrate() {
      const melody = [523, 659, 784, 1047, 1319];
      melody.forEach((f, i) => playTone(f, 'sine', 0.3, 0.3, i * 0.12));
      setTimeout(() => {
        playChord([523,659,784,1047], 'sine', 0.6, 0.25, 0);
      }, melody.length * 120 + 50);
    },

    // Soft gentle "oops" — not jarring
    wrongTap() {
      if (!soundEnabled) return;
      const c = resumeCtx();
      if (!c) return;
      try {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.connect(g);
        g.connect(c.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, c.currentTime);
        osc.frequency.linearRampToValueAtTime(330, c.currentTime + 0.18);
        g.gain.setValueAtTime(0.15, c.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.28);
        osc.start(c.currentTime);
        osc.stop(c.currentTime + 0.3);
      } catch(e) {}
    },

    // Gentle UI click
    click() {
      playTone(800, 'sine', 0.08, 0.12, 0);
    },

    // Hint reveal sparkle
    hint() {
      [1200, 1400, 1600].forEach((f, i) => playTone(f, 'sine', 0.12, 0.15, i * 0.06));
    },

    // Object exits (flies into basket)
    swoosh() {
      if (!soundEnabled) return;
      const c = resumeCtx();
      if (!c) return;
      try {
        const bufferSize = c.sampleRate * 0.15;
        const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        const src = c.createBufferSource();
        src.buffer = buffer;
        const filt = c.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.value = 1200;
        filt.Q.value = 0.5;
        const g = c.createGain();
        g.gain.setValueAtTime(0.1, c.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.15);
        src.connect(filt);
        filt.connect(g);
        g.connect(c.destination);
        src.start(c.currentTime);
        src.stop(c.currentTime + 0.2);
      } catch(e) {}
    },

    // Level transition
    levelUp() {
      [392, 523, 659, 784, 1047].forEach((f, i) => {
        playTone(f, 'triangle', 0.2, 0.25, i * 0.1);
      });
    },

    // Background ambient (gentle nature loop)
    startMusic() {
      if (!musicEnabled) return;
      stopMusic();
      if (!ctx) getCtx();
      const playNote = () => {
        if (!musicEnabled) return;
        const notes = [261, 294, 330, 349, 392, 440, 494, 523];
        const n = notes[Math.floor(Math.random() * notes.length)];
        const c = getCtx();
        if (!c || !musicGain) return;
        try {
          const osc = c.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = n;
          const g = c.createGain();
          g.gain.setValueAtTime(0, c.currentTime);
          g.gain.linearRampToValueAtTime(0.06, c.currentTime + 0.1);
          g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.8);
          osc.connect(g);
          g.connect(musicGain);
          osc.start(c.currentTime);
          osc.stop(c.currentTime + 0.9);
        } catch(e) {}
      };
      playNote();
      musicInterval = setInterval(playNote, 600);
    },

    stopMusic() {
      if (musicInterval) { clearInterval(musicInterval); musicInterval = null; }
    },
  };

  function stopMusic() {
    if (musicInterval) { clearInterval(musicInterval); musicInterval = null; }
  }

  return {
    play(name) {
      if (sounds[name]) sounds[name]();
    },
    setSoundEnabled(v) { soundEnabled = v; },
    setMusicEnabled(v) {
      musicEnabled = v;
      if (!v) stopMusic();
      else if (window.AppState?.game?.active) sounds.startMusic();
    },
    startMusic: () => sounds.startMusic(),
    stopMusic,
    init() {
      soundEnabled = window.AppState?.adminSettings?.soundEnabled ?? true;
      musicEnabled = window.AppState?.adminSettings?.musicEnabled ?? true;
      // Start music when user first interacts (autoplay policy)
      const startOnInteract = () => {
        if (musicEnabled) sounds.startMusic();
        document.removeEventListener('click', startOnInteract);
        document.removeEventListener('touchstart', startOnInteract);
      };
      document.addEventListener('click', startOnInteract);
      document.addEventListener('touchstart', startOnInteract);
    }
  };
})();
