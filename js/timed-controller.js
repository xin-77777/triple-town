// Timed Mode countdown, pause/resume lifecycle, speed/combo multiplier, and time bonuses.

import { TIMED_DIFFICULTIES, TIMED_MULTIPLIERS, TIMED_RULES } from './config.js';

export class TimedController {
  constructor({ onTick, onUrgentSecond, onTimeout }) {
    this.onTick = onTick;
    this.onUrgentSecond = onUrgentSecond;
    this.onTimeout = onTimeout;

    this.active = false;
    this.paused = false;
    this.difficultyId = 'standard';
    this.remainingMs = 90000;
    this.multiplierIndex = 0;
    this.maxMultiplier = 1.0;
    this.lastMergeAtMs = 0;
    this.elapsedActiveMs = 0;
    this.heatRemainingMs = 0;

    this._rafId = null;
    this._lastFrameTime = 0;
    this._lastWholeSecond = 90;
  }

  start(difficultyId = 'standard') {
    this.stop();
    const diff = TIMED_DIFFICULTIES[difficultyId] || TIMED_DIFFICULTIES.standard;
    this.difficultyId = diff.id;
    this.remainingMs = diff.duration * 1000;
    this.multiplierIndex = 0;
    this.maxMultiplier = 1.0;
    this.elapsedActiveMs = 0;
    this.lastMergeAtMs = -999999;
    this.heatRemainingMs = 0;
    this._lastWholeSecond = diff.duration;
    this.active = true;
    this.paused = false;
    this._lastFrameTime = performance.now();
    this._emitTick();
    this._loop();
  }

  stop() {
    this.active = false;
    this.paused = false;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  pause() {
    if (!this.active || this.paused) return;
    this.paused = true;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    this._emitTick();
  }

  resume() {
    if (!this.active || !this.paused) return;
    this.paused = false;
    this._lastFrameTime = performance.now();
    this._emitTick();
    this._loop();
  }

  getMultiplier() {
    return TIMED_MULTIPLIERS[this.multiplierIndex] || 1.0;
  }

  getRemainingSeconds() {
    return Math.max(0, Math.ceil(this.remainingMs / 1000));
  }

  getHeatRatio() {
    if (this.multiplierIndex === 0) return 0;
    return Math.max(0, Math.min(1, this.heatRemainingMs / TIMED_RULES.decayIntervalMs));
  }

  addTime(seconds) {
    if (!this.active || seconds <= 0) return;
    this.remainingMs += seconds * 1000;
    this._lastWholeSecond = this.getRemainingSeconds();
    this._emitTick();
  }

  registerMerge({ isSuper = false, chainCount = 1 }) {
    if (!this.active) return this.getMultiplier();
    const sinceLast = this.elapsedActiveMs - this.lastMergeAtMs;
    let stepsUp = 0;

    if (isSuper || chainCount >= 2) {
      stepsUp = Math.min(2, 1 + (chainCount >= 2 ? 1 : 0));
    } else if (sinceLast <= TIMED_RULES.fastMergeWindowMs || this.multiplierIndex === 0) {
      stepsUp = 1;
    }

    if (stepsUp > 0) {
      this.multiplierIndex = Math.min(TIMED_MULTIPLIERS.length - 1, this.multiplierIndex + stepsUp);
    }

    this.lastMergeAtMs = this.elapsedActiveMs;
    this.heatRemainingMs = TIMED_RULES.decayIntervalMs;
    const mult = this.getMultiplier();
    if (mult > this.maxMultiplier) {
      this.maxMultiplier = mult;
    }
    this._emitTick();
    return mult;
  }

  _loop() {
    if (!this.active || this.paused) return;
    this._rafId = requestAnimationFrame((now) => {
      if (!this.active || this.paused) return;
      const dt = Math.min(250, Math.max(0, now - this._lastFrameTime));
      this._lastFrameTime = now;

      this.elapsedActiveMs += dt;
      this.remainingMs = Math.max(0, this.remainingMs - dt);

      // Decay multiplier if player pauses too long without merging
      if (this.multiplierIndex > 0) {
        this.heatRemainingMs -= dt;
        if (this.heatRemainingMs <= 0) {
          this.multiplierIndex = Math.max(0, this.multiplierIndex - 1);
          this.heatRemainingMs = this.multiplierIndex > 0 ? TIMED_RULES.decayIntervalMs : 0;
        }
      }

      const wholeSec = this.getRemainingSeconds();
      if (wholeSec < this._lastWholeSecond) {
        this._lastWholeSecond = wholeSec;
        if (wholeSec > 0 && wholeSec <= 10 && this.onUrgentSecond) {
          this.onUrgentSecond(wholeSec);
        }
      }

      this._emitTick();

      if (this.remainingMs <= 0) {
        this.stop();
        if (this.onTimeout) this.onTimeout();
        return;
      }

      this._loop();
    });
  }

  _emitTick() {
    if (!this.onTick) return;
    const sec = this.getRemainingSeconds();
    this.onTick({
      remainingSeconds: sec,
      isUrgent: sec <= TIMED_RULES.urgentThresholdSec,
      multiplier: this.getMultiplier(),
      maxMultiplier: this.maxMultiplier,
      heatRatio: this.getHeatRatio(),
      paused: this.paused,
    });
  }
}

export function formatCountdown(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
