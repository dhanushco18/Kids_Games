/**
 * MATCH & SORT FUN GAME — WEB AUDIO ENGINE
 * Zero-dependency Web Audio API synthesizer + Warm Kid-Friendly Speech Engine.
 */

class AudioService {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private isMusicPlaying = false;

  public soundEnabled = true;
  public soundVolume = 0.8; // 0.0 to 1.0

  public musicEnabled = true;
  public musicVolume = 0.5; // 0.0 to 1.0

  public voiceEnabled = true;
  public voiceVolume = 0.9; // 0.0 to 1.0

  private availableVoices: SpeechSynthesisVoice[] = [];
  private selectedVoice: SpeechSynthesisVoice | null = null;

  constructor() {
    this.initVoices();
  }

  private initVoices() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const load = () => {
        this.availableVoices = window.speechSynthesis.getVoices();
        this.selectBestKidVoice();
      };
      load();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = load;
      }
    }
  }

  /**
   * Automatically selects the most pleasant, warm, friendly, natural voice for kids.
   * Filters out harsh or deep robotic voices.
   */
  private selectBestKidVoice(): SpeechSynthesisVoice | null {
    if (!this.availableVoices || this.availableVoices.length === 0) return null;

    // Preferred cheerful & friendly voice name keywords
    const preferredKeywords = [
      'google us english',
      'samantha',
      'victoria',
      'karen',
      'zira',
      'jenny',
      'aria',
      'sonia',
      'natural',
      'female',
      'en-us',
      'en_us',
      'english',
    ];

    for (const keyword of preferredKeywords) {
      const match = this.availableVoices.find(
        (v) =>
          v.name.toLowerCase().includes(keyword) ||
          v.lang.toLowerCase().replace('_', '-').includes(keyword)
      );
      if (match) {
        this.selectedVoice = match;
        return match;
      }
    }

    this.selectedVoice = this.availableVoices[0] || null;
    return this.selectedVoice;
  }

  private getCtx(): AudioContext | null {
    if (!this.ctx && typeof window !== 'undefined') {
      try {
        const AudioCtxClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new AudioCtxClass();
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.08 * this.musicVolume;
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

  private playTone(
    freq: number,
    type: OscillatorType,
    duration: number,
    gainValue: number,
    delay = 0
  ) {
    if (!this.soundEnabled || this.soundVolume <= 0) return;
    const c = this.getCtx();
    if (!c) return;

    try {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.connect(gain);
      gain.connect(c.destination);

      osc.type = type;
      osc.frequency.value = freq;

      const effectiveGain = gainValue * this.soundVolume;
      const start = c.currentTime + delay;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(effectiveGain, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.start(start);
      osc.stop(start + duration + 0.02);
    } catch {
      // Ignore audio interruption errors
    }
  }

  private playChord(
    notes: number[],
    type: OscillatorType,
    duration: number,
    gainValue: number,
    delay = 0
  ) {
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
    if (!this.soundEnabled || this.soundVolume <= 0) return;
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

      const effectiveGain = 0.12 * this.soundVolume;
      gain.gain.setValueAtTime(effectiveGain, c.currentTime);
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
    if (!this.soundEnabled || this.soundVolume <= 0) return;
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
      gain.gain.setValueAtTime(0.15 * this.soundVolume, c.currentTime);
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
    if (!this.musicEnabled || this.isMusicPlaying || this.musicVolume <= 0) return;
    const c = this.getCtx();
    if (!c) return;

    this.isMusicPlaying = true;

    // A sweet, soothing nursery lullaby arpeggio pattern in C Major / F Major / G Major
    const patterns = [
      [523.25, 659.25, 783.99, 1046.5], // C Major
      [440.0, 523.25, 659.25, 880.0], // A Minor
      [349.23, 440.0, 523.25, 698.46], // F Major
      [392.0, 493.88, 587.33, 783.99], // G Major
    ];

    let patternIndex = 0;
    let noteIndex = 0;

    const playNextNote = () => {
      if (!this.isMusicPlaying || !this.musicEnabled || this.musicVolume <= 0) return;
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
        const noteVol = 0.08 * this.musicVolume;
        noteGain.gain.setValueAtTime(0, now);
        noteGain.gain.linearRampToValueAtTime(noteVol, now + 0.04);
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

  // ─── VOLUME & TOGGLE CONTROLS ─────────────────────────────────

  public setSoundEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
  }

  public setSoundVolume(volume: number) {
    // volume is 0 to 1
    this.soundVolume = Math.max(0, Math.min(1, volume));
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled && this.musicVolume > 0) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  public setMusicVolume(volume: number) {
    // volume is 0 to 1
    this.musicVolume = Math.max(0, Math.min(1, volume));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setValueAtTime(0.08 * this.musicVolume, this.ctx.currentTime);
    }
    if (this.musicVolume <= 0) {
      this.stopMusic();
    } else if (this.musicEnabled && !this.isMusicPlaying) {
      this.startMusic();
    }
  }

  public setVoiceEnabled(enabled: boolean) {
    this.voiceEnabled = enabled;
  }

  public setVoiceVolume(volume: number) {
    // volume is 0 to 1
    this.voiceVolume = Math.max(0, Math.min(1, volume));
  }

  // ─── WARM & GENTLE VOICE PROMPTS ──────────────────────────────

  public speak(text: string) {
    if (
      !this.voiceEnabled ||
      this.voiceVolume <= 0 ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    )
      return;

    try {
      window.speechSynthesis.cancel(); // Stop any pending speech

      const utterance = new SpeechSynthesisUtterance(text);

      // Warm, sweet, pleasant kid-friendly voice settings
      utterance.rate = 0.92; // gentle, clear pace for young kids
      utterance.pitch = 1.25; // warm, friendly, higher pitch (non-robotic)
      utterance.volume = this.voiceVolume;

      // Select gentle voice if available
      const voice = this.selectedVoice || this.selectBestKidVoice();
      if (voice) {
        utterance.voice = voice;
      }

      window.speechSynthesis.speak(utterance);
    } catch {
      // Speech fallback
    }
  }

  public testVoice() {
    this.speak('Hello little star! Ready to match and play?');
  }
}

export const audio = new AudioService();
