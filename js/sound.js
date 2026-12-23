// Zero-dependency Web Audio API sound synthesizer for offline tactile feedback.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  isMuted() {
    return this.muted;
  }

  _ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _tone(freq, duration, type = 'sine', gainPeak = 0.14, delay = 0, freqEnd = null) {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  place() {
    this._tone(320, 0.09, 'triangle', 0.15, 0, 220);
  }

  merge(chainLevel = 1, isGolden = false) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const baseIdx = Math.min(chainLevel - 1, scale.length - 3);
    this._tone(scale[baseIdx], 0.14, 'triangle', 0.16, 0);
    this._tone(scale[baseIdx + 1], 0.16, 'sine', 0.15, 0.06);
    if (isGolden || chainLevel >= 2) {
      this._tone(scale[baseIdx + 2], 0.24, 'sine', 0.18, 0.12);
    }
  }

  bearTrap() {
    this._tone(260, 0.1, 'square', 0.08, 0, 390);
    this._tone(520, 0.15, 'triangle', 0.12, 0.07);
  }

  chestOpen() {
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((n, i) => {
      this._tone(n, 0.18, 'triangle', 0.16, i * 0.055);
    });
  }

  botClear() {
    this._tone(640, 0.12, 'sawtooth', 0.08, 0, 180);
    this._tone(420, 0.08, 'sine', 0.09, 0.06, 820);
  }

  hold() {
    this._tone(440, 0.07, 'sine', 0.1, 0, 560);
  }

  timeBonus() {
    this._tone(783.99, 0.1, 'sine', 0.12, 0);
    this._tone(1046.5, 0.16, 'triangle', 0.14, 0.07);
  }

  tickUrgent() {
    this._tone(880, 0.05, 'sine', 0.07, 0, 660);
  }

  undo() {
    this._tone(420, 0.09, 'triangle', 0.12, 0, 310);
  }

  error() {
    this._tone(190, 0.09, 'sawtooth', 0.07, 0, 150);
  }

  gameOver() {
    this._tone(440, 0.18, 'triangle', 0.14, 0);
    this._tone(392, 0.18, 'triangle', 0.14, 0.15);
    this._tone(329.63, 0.35, 'sine', 0.15, 0.3);
  }
}

export const sound = new SoundEngine();
