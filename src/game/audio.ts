export type MusicMode = 'off' | 'wave' | 'boss';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicMuted = false;
  private sfxMuted = false;
  private musicMode: MusicMode = 'off';
  private musicTimer: number | null = null;
  private stepIdx = 0;

  private pickupCombo = 0;
  private lastPickupTime = 0;
  private lastShotTime = 0;
  private lastHitTime = 0;

  setMuted(muted: boolean) {
    this.musicMuted = muted;
    this.sfxMuted = muted;
    this.updateGainNodes();
  }

  setMusicMuted(muted: boolean) {
    this.musicMuted = muted;
    this.updateGainNodes();
  }

  setSfxMuted(muted: boolean) {
    this.sfxMuted = muted;
    this.updateGainNodes();
  }

  isMusicMuted(): boolean {
    return this.musicMuted;
  }

  isSfxMuted(): boolean {
    return this.sfxMuted;
  }

  private updateGainNodes() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.musicGain) {
      this.musicGain.gain.setTargetAtTime(this.musicMuted ? 0 : 0.24, now, 0.08);
    }
    if (this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(this.sfxMuted ? 0 : 1, now, 0.02);
    }
  }

  unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = this.musicMuted ? 0 : 0.24;
        this.musicGain.connect(this.ctx.destination);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxMuted ? 0 : 1;
        this.sfxGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.musicMode !== 'off' && this.musicTimer === null) {
      this.startScheduler();
    }
  }

  setMusicMode(mode: MusicMode) {
    if (this.musicMode === mode) return;
    this.musicMode = mode;
    this.stepIdx = 0;
    this.stopScheduler();
    if (mode !== 'off') {
      this.startScheduler();
    }
  }

  private stopScheduler() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private startScheduler() {
    this.stopScheduler();
    if (typeof window === 'undefined') return;
    // Step cadence: chill-tense groove (~108 BPM eighth notes = 278ms)
    // vs urgent boss battle (~144 BPM eighth notes = 208ms)
    const intervalMs = this.musicMode === 'boss' ? 200 : 275;
    this.tickMusic();
    this.musicTimer = window.setInterval(() => {
      this.tickMusic();
    }, intervalMs);
  }

  private tickMusic() {
    if (!this.ctx || !this.musicGain || this.musicMuted || this.ctx.state !== 'running') return;
    if (this.musicMode === 'off') return;
    const now = this.ctx.currentTime;

    if (this.musicMode === 'wave') {
      // Chill-tense minor-key groove (D minor / Phrygian hint)
      const bassPattern = [73.42, 0, 73.42, 87.31, 65.41, 0, 69.3, 0, 73.42, 0, 82.41, 0, 58.27, 0, 65.41, 0];
      const pluckPattern = [293.66, 0, 349.23, 0, 440, 0, 329.63, 293.66, 261.63, 0, 329.63, 0, 349.23, 0, 277.18, 0];
      const step = this.stepIdx % 16;

      const bass = bassPattern[step];
      if (bass > 0) {
        this.musicNote(bass, bass * 0.99, 0.24, 'triangle', 0.34, now);
      }
      const pluck = pluckPattern[step];
      if (pluck > 0) {
        this.musicNote(pluck, pluck * 1.003, 0.22, 'sine', 0.14, now);
        // Subtle tension shimmer every 8 steps
        if (step % 8 === 4) {
          this.musicNote(pluck * 1.5, pluck * 1.5, 0.35, 'triangle', 0.055, now);
        }
      }
      // Subtle muted kick & hat pulse
      if (step % 4 === 0) {
        this.musicNote(112, 42, 0.12, 'sine', 0.24, now);
      }
      if (step % 2 === 1) {
        this.noiseBurst(0.032, 0.035, 3200, now);
      }
    } else if (this.musicMode === 'boss') {
      // Intense urgent Boss battle loop (D minor diminished / driving ostinato)
      const bassPattern = [73.42, 73.42, 0, 73.42, 87.31, 0, 82.41, 77.78, 73.42, 73.42, 0, 65.41, 69.3, 0, 92.5, 87.31];
      const leadPattern = [293.66, 0, 311.13, 293.66, 440, 0, 415.3, 349.23, 329.63, 0, 293.66, 277.18, 220, 0, 293.66, 349.23];
      const step = this.stepIdx % 16;

      const bass = bassPattern[step];
      if (bass > 0) {
        this.musicNote(bass, bass * 0.96, 0.17, 'sawtooth', 0.2, now, 360);
      }
      const lead = leadPattern[step];
      if (lead > 0) {
        this.musicNote(lead, lead, 0.16, 'square', 0.075, now, 1300);
      }
      // Dissonant low brass swell every bar
      if (step === 0 || step === 8) {
        const root = step === 0 ? 146.83 : 138.59;
        this.musicNote(root, root, 0.85, 'sawtooth', 0.065, now, 520);
        this.musicNote(root * 1.498, root * 1.498, 0.85, 'sawtooth', 0.045, now, 520);
      }
      // Heavy driving kick & snare
      if (step % 2 === 0) {
        this.musicNote(145, 38, 0.11, 'sine', 0.34, now);
      }
      if (step % 4 === 2) {
        this.noiseBurst(0.085, 0.11, 1400, now);
      } else {
        this.noiseBurst(0.025, 0.04, 4200, now);
      }
    }

    this.stepIdx = (this.stepIdx + 1) % 64;
  }

  private musicNote(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    startTime: number,
    lowpassFreq?: number
  ) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, freqStart), startTime);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    if (lowpassFreq) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(lowpassFreq, startTime);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(this.musicGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  private noiseBurst(duration: number, volume: number, filterFreq: number, startTime: number) {
    if (!this.ctx || !this.musicGain) return;
    const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(filterFreq, startTime);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    noise.start(startTime);
    noise.stop(startTime + duration + 0.02);
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ) {
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freqStart), now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playShoot(heavy = false) {
    const now = performance.now();
    if (now - this.lastShotTime < 45) return;
    this.lastShotTime = now;
    if (heavy) {
      this.tone(240, 80, 0.12, 'triangle', 0.08);
    } else {
      this.tone(540 + Math.random() * 120, 210, 0.065, 'triangle', 0.045);
    }
  }

  playTurretShot() {
    const now = performance.now();
    if (now - this.lastShotTime < 55) return;
    this.lastShotTime = now;
    this.tone(420, 190, 0.06, 'square', 0.025);
  }

  playZap() {
    this.tone(920, 310, 0.09, 'sawtooth', 0.032);
  }

  playMelee() {
    this.tone(360, 140, 0.09, 'sawtooth', 0.032);
  }

  playHit(crit = false) {
    const now = performance.now();
    if (now - this.lastHitTime < 35) return;
    this.lastHitTime = now;
    if (crit) {
      this.tone(680, 420, 0.08, 'triangle', 0.055);
    } else {
      this.tone(200, 120, 0.05, 'sine', 0.03);
    }
  }

  playDodge() {
    this.tone(640, 980, 0.1, 'sine', 0.055);
  }

  playThorns() {
    this.tone(510, 220, 0.08, 'sawtooth', 0.045);
  }

  playKill() {
    this.tone(280 + Math.random() * 90, 520, 0.09, 'triangle', 0.05);
  }

  playPickup() {
    const now = performance.now();
    if (now - this.lastPickupTime < 450) {
      this.pickupCombo = Math.min(10, this.pickupCombo + 1);
    } else {
      this.pickupCombo = 0;
    }
    this.lastPickupTime = now;
    const base = 520 + this.pickupCombo * 42;
    this.tone(base, base * 1.25, 0.075, 'sine', 0.042);
  }

  playHeal() {
    this.tone(440, 660, 0.12, 'sine', 0.055);
    this.tone(660, 880, 0.14, 'sine', 0.05, 0.07);
  }

  playHurt() {
    this.tone(160, 65, 0.16, 'sawtooth', 0.09);
  }

  playDash() {
    this.tone(320, 620, 0.09, 'sine', 0.045);
  }

  playLevelUp() {
    this.tone(440, 440, 0.1, 'triangle', 0.065, 0);
    this.tone(554.37, 554.37, 0.1, 'triangle', 0.065, 0.07);
    this.tone(659.25, 659.25, 0.12, 'triangle', 0.07, 0.14);
    this.tone(880, 880, 0.22, 'triangle', 0.075, 0.21);
  }

  playBuy() {
    this.tone(660, 880, 0.08, 'triangle', 0.06, 0);
    this.tone(990, 1175, 0.12, 'sine', 0.06, 0.06);
  }

  playMerge() {
    this.tone(392, 523.25, 0.12, 'triangle', 0.07, 0);
    this.tone(523.25, 659.25, 0.14, 'triangle', 0.075, 0.08);
    this.tone(783.99, 1046.5, 0.24, 'sine', 0.08, 0.16);
  }

  playWaveClear() {
    this.tone(523.25, 523.25, 0.12, 'triangle', 0.07, 0);
    this.tone(659.25, 659.25, 0.12, 'triangle', 0.07, 0.1);
    this.tone(783.99, 783.99, 0.25, 'triangle', 0.08, 0.2);
  }

  playBossSpawn() {
    this.tone(110, 52, 0.55, 'sawtooth', 0.1);
    this.tone(165, 76, 0.45, 'triangle', 0.085, 0.1);
    this.tone(220, 98, 0.4, 'sawtooth', 0.065, 0.2);
  }

  playUnlock() {
    this.tone(523.25, 523.25, 0.1, 'triangle', 0.07, 0);
    this.tone(659.25, 659.25, 0.1, 'triangle', 0.07, 0.08);
    this.tone(783.99, 783.99, 0.1, 'triangle', 0.07, 0.16);
    this.tone(1046.5, 1046.5, 0.28, 'sine', 0.08, 0.24);
  }

  playGameOver() {
    this.tone(330, 260, 0.18, 'triangle', 0.07, 0);
    this.tone(240, 150, 0.32, 'triangle', 0.075, 0.16);
  }
}

export const soundEngine = new SoundEngine();
