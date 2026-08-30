/**
 * MATCH & SORT FUN GAME — WEB AUDIO ENGINE
 * Pure zero-dependency Web Audio API synthesizer for positive, accessible feedback.
 */

class AudioService {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private isMusicPlaying = false;
  public soundEnabled = true;
  public musicEnabled = true;

  private getCtx(): AudioContext | null {
    if (!this.ctx && typeof window !== 'undefined') {
      try {
        const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new AudioCtxClass();
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.08; // gentle background volume
        this.musicGain.connect(this.ctx.destination);
      } catch (e) {
        console.warn('Web Audio API not supported on this device/browser', e);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(freq: number, type: OscillatorType, duration: number, gainValue: number, delay = 0) {
    if (!this.soundEnabled) return;
    const c = this.getCtx();
    if (!c) return;

    try {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.connect(gain);
      gain.connect(c.destination);

      osc.type = type;
      osc.frequency.value = freq;

      const start = c.currentTime + delay;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(gainValue, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.start(start);
      osc.stop(start + duration + 0.02);
    } catch {
      // Ignore audio interruption errors
    }
  }

  private playChord(notes: number[], type: OscillatorType, duration: number, gainValue: number, delay = 0) {
    notes.forEach((f) => this.playTone(f, type, duration, gainValue, delay));
  }

  public playClick() {
    this.playTone(720, 'sine', 0.08, 0.12);
  }

  public playCorrect() {
    // Happy double chime [C5, E5, G5] then [E5, G5, B5] then C6
    this.playChord([523.25, 659.25, 783.99], 'sine', 0.25, 0.2, 0);
    this.playChord([659.25, 783.99, 987.77], 'sine', 0.25, 0.18, 0.12);
    this.playTone(1046.5, 'sine', 0.35, 0.25, 0.24);
  }

  public playCelebrate() {
    // Victory fanfare melody
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 'sine', 0.3, 0.25, idx * 0.12);
    });
    setTimeout(() => {
      this.playChord([523.25, 659.25, 783.99, 1046.5], 'sine', 0.8, 0.3, 0);
    }, notes.length * 120 + 60);
  }

  public playWrong() {
    if (!this.soundEnabled) return;
    const c = this.getCtx();
    if (!c) return;

    try {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.connect(gain);
      gain.connect(c.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, c.currentTime);
      osc.frequency.linearRampToValueAtTime(320, c.currentTime + 0.2);

      gain.gain.setValueAtTime(0.12, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.28);

      osc.start(c.currentTime);
      osc.stop(c.currentTime + 0.3);
    } catch {
      // Audio fallback
    }
  }

  public playHint() {
    [1200, 1450, 1700, 2000].forEach((freq, i) => {
      this.playTone(freq, 'sine', 0.15, 0.14, i * 0.07);
    });
  }

  public playSwoosh() {
    if (!this.soundEnabled) return;
    const c = this.getCtx();
    if (!c) return;

    try {
      const bufferSize = Math.floor(c.sampleRate * 0.18);
      const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }

      const src = c.createBufferSource();
      src.buffer = buffer;

      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900, c.currentTime);
      filter.frequency.exponentialRampToValueAtTime(300, c.currentTime + 0.18);

      const gain = c.createGain();
      gain.gain.setValueAtTime(0.15, c.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, c.currentTime + 0.18);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);

      src.start();
    } catch {
      // Fallback
    }
  }

  public playStar() {
    this.playTone(1318.51, 'sine', 0.2, 0.18, 0);
    this.playTone(1567.98, 'sine', 0.3, 0.22, 0.1);
  }

  // ─── BACKGROUND MUSIC LOOP ────────────────────────────────────
  public startMusic() {
    if (!this.musicEnabled || this.isMusicPlaying) return;
    const c = this.getCtx();
    if (!c) return;

    this.isMusicPlaying = true;

    // A sweet, soothing nursery lullaby arpeggio pattern in C Major / F Major / G Major
    const patterns = [
      [523.25, 659.25, 783.99, 1046.5], // C Major
      [440.00, 523.25, 659.25, 880.00], // A Minor
      [349.23, 440.00, 523.25, 698.46], // F Major
      [392.00, 493.88, 587.33, 783.99], // G Major
    ];

    let patternIndex = 0;
    let noteIndex = 0;

    const playNextNote = () => {
      if (!this.isMusicPlaying || !this.musicEnabled) return;
      const currentCtx = this.getCtx();
      if (!currentCtx || !this.musicGain) return;

      const currentPattern = patterns[patternIndex];
      const freq = currentPattern[noteIndex];

      try {
        const osc = currentCtx.createOscillator();
        const noteGain = currentCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;

        osc.connect(noteGain);
        noteGain.connect(this.musicGain);

        const now = currentCtx.currentTime;
        noteGain.gain.setValueAtTime(0, now);
        noteGain.gain.linearRampToValueAtTime(0.08, now + 0.04);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

        osc.start(now);
        osc.stop(now + 0.48);
      } catch {
        // Safe fail
      }

      noteIndex++;
      if (noteIndex >= currentPattern.length) {
        noteIndex = 0;
        patternIndex = (patternIndex + 1) % patterns.length;
      }

      this.musicTimer = window.setTimeout(playNextNote, 340);
    };

    playNextNote();
  }

  public stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimer !== null) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public setSoundEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }
}

export const audio = new AudioService();
