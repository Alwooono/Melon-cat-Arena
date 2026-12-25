export type MusicMode =
  | 'off'
  | 'wave'
  | 'boss'
  | 'big_al'
  | 'chrono_rind'
  | 'd0'
  | 'd1'
  | 'd2'
  | 'd3'
  | 'd4'
  | 'd5'
  | 'carnival'
  | 'vs'
  | 'grave_shop'
  | 'grave_wave'
  | 'grave_boss'
  | 'shop_starlight'
  | 'shop_forge'
  | 'shop_fungal';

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
  private lastBurnTime = 0;
  private lastPourTime = 0;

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
    // Step cadence: chill-tense groove (~108 BPM eighth notes = 278ms),
    // boss battle (~150 BPM = 200ms), Big Al gym boss (~158 BPM = 190ms)
    const intervalMs =
      this.musicMode === 'chrono_rind'
        ? 172
        : this.musicMode === 'big_al'
          ? 190
          : this.musicMode === 'vs'
            ? 168
            : this.musicMode === 'boss'
              ? 200
          : this.musicMode === 'carnival'
            ? 215
            : this.musicMode === 'd3'
              ? 220
              : this.musicMode === 'd5'
                ? 210
                : this.musicMode === 'd4'
                  ? 250
                  : this.musicMode === 'grave_shop'
                    ? 360
                    : this.musicMode === 'grave_wave'
                      ? 230
                      : this.musicMode === 'grave_boss'
                        ? 182
                        : this.musicMode === 'shop_starlight'
                          ? 240
                          : this.musicMode === 'shop_forge'
                            ? 235
                            : this.musicMode === 'shop_fungal'
                              ? 265
                              : 275;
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
    } else if (this.musicMode === 'big_al') {
      // High-energy pumping gym boss theme (E minor power-rock synth anthem, ~158 BPM)
      const step = this.stepIdx % 16;
      const bar = Math.floor(this.stepIdx / 16) % 2;
      // Driving octave power-bass riff (E1/E2 -> G1 -> A1 -> C2/B1)
      const bassA = [82.41, 164.81, 82.41, 164.81, 98.0, 196.0, 82.41, 164.81, 110.0, 220.0, 110.0, 98.0, 123.47, 110.0, 98.0, 82.41];
      const bassB = [82.41, 164.81, 82.41, 146.83, 130.81, 130.81, 123.47, 110.0, 98.0, 98.0, 110.0, 123.47, 146.83, 130.81, 123.47, 92.5];
      const bass = (bar === 0 ? bassA : bassB)[step];
      this.musicNote(bass, bass * 0.99, 0.16, 'sawtooth', 0.22, now, 520);

      // Punchy gym-synth lead stab riff
      const leadA = [329.63, 0, 392.0, 329.63, 493.88, 0, 440.0, 392.0, 329.63, 0, 392.0, 440.0, 493.88, 0, 587.33, 493.88];
      const leadB = [659.25, 0, 587.33, 493.88, 523.25, 0, 493.88, 440.0, 392.0, 0, 440.0, 493.88, 587.33, 493.88, 440.0, 392.0];
      const lead = (bar === 0 ? leadA : leadB)[step];
      if (lead > 0) {
        this.musicNote(lead, lead, 0.145, 'sawtooth', 0.09, now, 1850);
        this.musicNote(lead * 0.5, lead * 0.5, 0.145, 'square', 0.055, now, 1100);
      }

      // Power brass flex chords on downbeats
      if (step === 0 || step === 8) {
        const root = step === 0 ? 164.81 : bar === 0 ? 196.0 : 220.0;
        this.musicNote(root, root, 0.52, 'sawtooth', 0.075, now, 900);
        this.musicNote(root * 1.498, root * 1.498, 0.52, 'sawtooth', 0.06, now, 900);
        this.musicNote(root * 2, root * 2, 0.42, 'square', 0.032, now, 1200);
      }

      // Four-on-the-floor heavy kick + double-kick pickup + crisp gym clap
      if (step % 4 === 0 || step === 14) {
        this.musicNote(162, 40, 0.115, 'sine', 0.39, now);
      }
      if (step % 4 === 2) {
        this.noiseBurst(0.095, 0.14, 1850, now);
        this.musicNote(220, 120, 0.065, 'triangle', 0.12, now);
      } else if (step % 2 === 1) {
        this.noiseBurst(0.028, 0.055, 5200, now);
      }
    } else if (this.musicMode === 'd0') {
      // Sunlit Garden: breezy cheerful acoustic pluck in F major
      const step = this.stepIdx % 16;
      const bass = [87.31, 0, 110, 0, 98, 0, 130.81, 0, 87.31, 0, 116.54, 0, 130.81, 0, 98, 0][step];
      const lead = [349.23, 0, 440, 523.25, 0, 440, 392, 0, 349.23, 392, 440, 0, 587.33, 523.25, 440, 392][step];
      if (bass > 0) this.musicNote(bass, bass, 0.25, 'triangle', 0.26, now);
      if (lead > 0) this.musicNote(lead, lead * 1.002, 0.2, 'sine', 0.13, now);
      if (step % 4 === 0) this.musicNote(120, 48, 0.09, 'sine', 0.15, now);
      if (step % 4 === 2) this.noiseBurst(0.025, 0.025, 4200, now);
    } else if (this.musicMode === 'd1') {
      // Autumn Orchard: warm folk-minor bounce in A minor
      const step = this.stepIdx % 16;
      const bass = [110, 0, 110, 98, 87.31, 0, 98, 0, 110, 0, 130.81, 0, 98, 0, 82.41, 0][step];
      const lead = [440, 0, 392, 349.23, 329.63, 0, 349.23, 392, 440, 0, 523.25, 493.88, 392, 0, 329.63, 0][step];
      if (bass > 0) this.musicNote(bass, bass * 0.995, 0.24, 'triangle', 0.3, now, 650);
      if (lead > 0) this.musicNote(lead, lead, 0.2, 'triangle', 0.11, now, 1800);
      if (step % 4 === 0) this.musicNote(128, 45, 0.11, 'sine', 0.22, now);
      if (step % 2 === 1) this.noiseBurst(0.03, 0.03, 3000, now);
    } else if (this.musicMode === 'd2') {
      // Twilight Marsh: mysterious swampy pulse in C minor
      const step = this.stepIdx % 16;
      const bass = [65.41, 0, 77.78, 0, 65.41, 0, 98, 0, 69.3, 0, 65.41, 0, 58.27, 0, 73.42, 0][step];
      const marimba = [261.63, 0, 311.13, 0, 392, 311.13, 0, 293.66, 277.18, 0, 261.63, 0, 233.08, 261.63, 0, 196][step];
      if (bass > 0) this.musicNote(bass, bass * 0.97, 0.32, 'sine', 0.36, now);
      if (marimba > 0) this.musicNote(marimba, marimba * 0.99, 0.14, 'triangle', 0.13, now, 1100);
      if (step % 8 === 0) this.musicNote(155.56, 155.56, 0.7, 'sine', 0.06, now);
      if (step % 4 === 2) this.noiseBurst(0.04, 0.04, 2100, now);
    } else if (this.musicMode === 'd3') {
      // Volcanic Foundry: heavy industrial chug in E Phrygian
      const step = this.stepIdx % 16;
      const bass = [82.41, 82.41, 87.31, 0, 82.41, 82.41, 98, 0, 82.41, 87.31, 82.41, 0, 73.42, 77.78, 82.41, 0][step];
      const lead = [329.63, 0, 349.23, 0, 329.63, 392, 440, 0, 349.23, 329.63, 293.66, 0, 246.94, 0, 329.63, 0][step];
      if (bass > 0) this.musicNote(bass, bass * 0.98, 0.18, 'sawtooth', 0.21, now, 460);
      if (lead > 0) this.musicNote(lead, lead, 0.15, 'square', 0.06, now, 1250);
      if (step % 4 === 0) this.musicNote(150, 38, 0.12, 'sine', 0.34, now);
      if (step % 4 === 2) this.noiseBurst(0.09, 0.12, 1300, now);
    } else if (this.musicMode === 'd4') {
      // Frost Citadel: crystalline arpeggios in D minor/Dorian
      const step = this.stepIdx % 16;
      const pad = [146.83, 0, 0, 0, 174.61, 0, 0, 0, 164.81, 0, 0, 0, 130.81, 0, 0, 0][step];
      const chime = [587.33, 698.46, 880, 698.46, 523.25, 659.25, 783.99, 659.25, 587.33, 739.99, 880, 1046.5, 523.25, 587.33, 698.46, 523.25][step];
      if (pad > 0) this.musicNote(pad, pad, 0.72, 'triangle', 0.18, now, 900);
      this.musicNote(chime, chime * 1.001, 0.18, 'sine', 0.085, now);
      if (step % 2 === 0) this.musicNote(chime * 0.5, chime * 0.5, 0.22, 'triangle', 0.04, now, 1800);
      if (step % 4 === 0) this.musicNote(98, 44, 0.09, 'sine', 0.15, now);
    } else if (this.musicMode === 'd5') {
      // Eclipse Sanctum: dark cosmic cathedral synth in C# minor
      const step = this.stepIdx % 16;
      const bass = [69.3, 69.3, 0, 69.3, 82.41, 0, 92.5, 87.31, 61.74, 61.74, 0, 73.42, 65.41, 0, 103.83, 92.5][step];
      const arp = [277.18, 329.63, 415.3, 554.37, 415.3, 329.63, 493.88, 415.3, 246.94, 329.63, 369.99, 493.88, 369.99, 329.63, 415.3, 523.25][step];
      if (bass > 0) this.musicNote(bass, bass * 0.96, 0.2, 'sawtooth', 0.22, now, 480);
      this.musicNote(arp, arp, 0.15, 'sawtooth', 0.055, now, 1500);
      if (step % 8 === 0) {
        this.musicNote(138.59, 138.59, 0.9, 'triangle', 0.09, now, 700);
        this.musicNote(207.65, 207.65, 0.9, 'sine', 0.06, now);
      }
      if (step % 4 === 0) this.musicNote(155, 36, 0.11, 'sine', 0.34, now);
      if (step % 4 === 2) this.noiseBurst(0.08, 0.11, 1600, now);
    } else if (this.musicMode === 'carnival') {
      // Bouncy playful calliope oom-pah Carnival Fun Shop theme (G major!)
      const step = this.stepIdx % 16;
      const oom = [98, 0, 146.83, 0, 110, 0, 164.81, 0, 123.47, 0, 146.83, 0, 130.81, 0, 146.83, 0][step];
      const pah = [0, 196, 0, 246.94, 0, 220, 0, 261.63, 0, 246.94, 0, 293.66, 0, 261.63, 0, 293.66][step];
      const calliope = [392, 493.88, 587.33, 493.88, 523.25, 440, 392, 0, 493.88, 587.33, 659.25, 587.33, 523.25, 493.88, 440, 392][step];
      if (oom > 0) this.musicNote(oom, oom, 0.18, 'triangle', 0.3, now);
      if (pah > 0) this.musicNote(pah, pah, 0.11, 'square', 0.045, now, 1200);
      if (calliope > 0) {
        this.musicNote(calliope, calliope * 1.006, 0.16, 'triangle', 0.12, now);
        this.musicNote(calliope * 2, calliope * 2.008, 0.12, 'sine', 0.035, now);
      }
      if (step % 4 === 0) this.musicNote(140, 52, 0.09, 'sine', 0.18, now);
      if (step % 4 === 2) this.noiseBurst(0.035, 0.055, 3400, now);
    } else if (this.musicMode === 'vs') {
      // Unique high-tempo VS Arena duel anthem (F# minor electronic breakbeat + brass stabs + laser arp)
      const step = this.stepIdx % 16;
      const bar = Math.floor(this.stepIdx / 16) % 2;
      const bassA = [92.5, 0, 185.0, 92.5, 110.0, 0, 92.5, 123.47, 73.42, 0, 146.83, 73.42, 82.41, 110.0, 92.5, 0];
      const bassB = [92.5, 185.0, 0, 110.0, 123.47, 0, 138.59, 123.47, 110.0, 0, 164.81, 146.83, 123.47, 110.0, 98.0, 92.5];
      const bass = (bar === 0 ? bassA : bassB)[step];
      if (bass > 0) this.musicNote(bass, bass * 0.99, 0.14, 'sawtooth', 0.24, now, 740);

      const leadA = [369.99, 0, 554.37, 493.88, 440.0, 0, 554.37, 659.25, 739.99, 0, 659.25, 554.37, 493.88, 440.0, 554.37, 0];
      const leadB = [739.99, 659.25, 0, 554.37, 659.25, 739.99, 880.0, 0, 830.61, 739.99, 659.25, 554.37, 493.88, 554.37, 659.25, 493.88];
      const lead = (bar === 0 ? leadA : leadB)[step];
      if (lead > 0) {
        this.musicNote(lead, lead, 0.13, 'square', 0.08, now, 2100);
        this.musicNote(lead * 0.5, lead * 0.5, 0.12, 'sawtooth', 0.045, now, 1100);
      }

      // Syncopated arena arp sparkle
      const arp = [739.99, 880.0, 1108.73, 1479.98][step % 4];
      if (step % 2 === 1) this.musicNote(arp, arp * 1.01, 0.06, 'triangle', 0.035, now);

      // Punchy breakbeat kick + rimshot clap + crisp hats
      if (step === 0 || step === 6 || step === 10) {
        this.musicNote(165, 36, 0.11, 'sine', 0.36, now);
      }
      if (step === 4 || step === 12) {
        this.noiseBurst(0.085, 0.14, 2100, now);
        this.musicNote(260, 130, 0.05, 'triangle', 0.1, now);
      } else {
        this.noiseBurst(0.022, 0.045, 5600, now);
      }
    } else if (this.musicMode === 'chrono_rind') {
      // Boss Rush W11 finale: relentless clockwork-cathedral crimson titan anthem
      const step = this.stepIdx % 16;
      const bar = Math.floor(this.stepIdx / 16) % 2;
      const bass = bar === 0
        ? [73.42, 146.83, 73.42, 146.83, 82.41, 164.81, 87.31, 174.61, 69.3, 138.59, 69.3, 138.59, 65.41, 130.81, 82.41, 98.0][step]
        : [73.42, 73.42, 146.83, 110.0, 92.5, 92.5, 185.0, 110.0, 87.31, 174.61, 82.41, 164.81, 77.78, 155.56, 69.3, 138.59][step];
      const lead = bar === 0
        ? [587.33, 440, 554.37, 440, 659.25, 554.37, 698.46, 587.33, 554.37, 440, 523.25, 392, 493.88, 369.99, 554.37, 659.25][step]
        : [880, 698.46, 659.25, 587.33, 739.99, 587.33, 554.37, 440, 698.46, 587.33, 659.25, 554.37, 783.99, 659.25, 554.37, 440][step];
      this.musicNote(bass, bass * 0.99, 0.145, 'sawtooth', 0.24, now, 620);
      this.musicNote(lead, lead, 0.135, step % 2 === 0 ? 'square' : 'sawtooth', 0.085, now, 2200);
      // Clockwork ticking chime on offbeats
      if (step % 2 === 1) this.musicNote(step % 4 === 1 ? 1318.5 : 1046.5, 987.77, 0.04, 'triangle', 0.07, now);
      if (step % 4 === 0) {
        this.musicNote(146.83, 146.83, 0.55, 'sawtooth', 0.07, now, 540);
        this.musicNote(220.0, 220.0, 0.55, 'sawtooth', 0.05, now, 540);
      }
      if (step % 2 === 0) this.musicNote(160, 34, 0.1, 'sine', 0.36, now);
      if (step % 4 === 2) this.noiseBurst(0.08, 0.14, 1500, now);
    } else if (this.musicMode === 'grave_shop') {
      // Haunting Graveyard Shop: pipe-organ minor waltz, tubular church bells, sparse harpsichord echoes (C harmonic minor)
      const step = this.stepIdx % 12;
      const bar = Math.floor(this.stepIdx / 12) % 2;
      const organRoot = bar === 0 ? 130.81 : 103.83;
      if (step === 0) {
        this.musicNote(organRoot, organRoot, 2.05, 'triangle', 0.16, now, 480);
        this.musicNote(organRoot * 1.189, organRoot * 1.189, 1.95, 'sine', 0.085, now);
        this.musicNote(organRoot * 1.498, organRoot * 1.498, 1.95, 'triangle', 0.075, now, 640);
        // Distant tubular church bell toll
        this.musicNote(organRoot * 4, organRoot * 3.98, 1.75, 'sine', 0.048, now);
        this.musicNote(organRoot * 5.99, organRoot * 5.95, 1.15, 'triangle', 0.018, now, 2200);
      } else if (step === 6) {
        const fifth = bar === 0 ? 98.0 : 123.47;
        this.musicNote(fifth, fifth, 1.65, 'triangle', 0.13, now, 440);
        this.musicNote(fifth * 1.5, fifth * 1.5, 1.5, 'sine', 0.065, now);
      }
      const harps = bar === 0
        ? [523.25, 0, 392.0, 311.13, 0, 392.0, 493.88, 0, 392.0, 293.66, 0, 246.94]
        : [415.3, 0, 311.13, 261.63, 0, 311.13, 392.0, 0, 493.88, 392.0, 311.13, 246.94];
      const h = harps[step];
      if (h > 0) {
        this.musicNote(h, h * 0.996, 0.3, 'sawtooth', 0.045, now, 1280);
        this.musicNote(h * 0.5, h * 0.5, 0.36, 'triangle', 0.048, now, 840);
      }
      if (step === 0 || step === 6) {
        this.musicNote(65.41, 46.0, 0.25, 'sine', 0.18, now);
      }
    } else if (this.musicMode === 'grave_wave') {
      // The Graveyard Wave March: gothic timpani, eerie choir-pad swells, iron-chain percussion, baroque minor arp (D harmonic minor)
      const step = this.stepIdx % 16;
      const bar = Math.floor(this.stepIdx / 16) % 2;
      const bass = bar === 0
        ? [73.42, 0, 73.42, 110.0, 65.41, 0, 65.41, 98.0, 58.27, 0, 58.27, 87.31, 69.3, 0, 82.41, 98.0]
        : [73.42, 0, 87.31, 0, 82.41, 0, 110.0, 0, 103.83, 0, 87.31, 0, 73.42, 69.3, 65.41, 82.41];
      const b = bass[step];
      if (b > 0) {
        this.musicNote(b, b * 0.985, 0.24, 'sawtooth', 0.17, now, 420);
        this.musicNote(b * 0.5, b * 0.5, 0.28, 'sine', 0.16, now);
      }
      const arp = bar === 0
        ? [293.66, 349.23, 440.0, 587.33, 554.37, 440.0, 349.23, 293.66, 261.63, 349.23, 440.0, 523.25, 493.88, 392.0, 329.63, 277.18]
        : [587.33, 440.0, 349.23, 440.0, 554.37, 440.0, 329.63, 440.0, 523.25, 440.0, 349.23, 440.0, 493.88, 369.99, 277.18, 293.66];
      const note = arp[step];
      this.musicNote(note, note * 0.998, 0.19, 'triangle', 0.095, now, 1650);
      // Choir-pad swell every 8 steps
      if (step === 0 || step === 8) {
        const root = bar === 0 ? (step === 0 ? 146.83 : 116.54) : step === 0 ? 174.61 : 138.59;
        this.musicNote(root, root, 1.45, 'triangle', 0.085, now, 620);
        this.musicNote(root * 1.189, root * 1.189, 1.45, 'sine', 0.055, now);
      }
      // Timpani & iron chain rattle
      if (step % 4 === 0) this.musicNote(122, 42, 0.16, 'sine', 0.31, now);
      if (step === 12 || step === 14) this.musicNote(96, 38, 0.14, 'sine', 0.24, now);
      if (step % 4 === 2) {
        this.noiseBurst(0.06, 0.065, 3600, now);
      } else if (step % 2 === 1) {
        this.noiseBurst(0.024, 0.032, 4800, now);
      }
    } else if (this.musicMode === 'grave_boss') {
      // Lord Sepulcher, The Crypt Warden: cathedral organ stabs, racing low-string ostinato, booming bell tolls (C# harmonic minor)
      const step = this.stepIdx % 16;
      const bar = Math.floor(this.stepIdx / 16) % 2;
      const bass = bar === 0
        ? [69.3, 69.3, 138.59, 69.3, 73.42, 69.3, 103.83, 69.3, 61.74, 61.74, 123.47, 61.74, 65.41, 69.3, 82.41, 103.83]
        : [69.3, 138.59, 69.3, 155.56, 164.81, 138.59, 103.83, 69.3, 92.5, 138.59, 92.5, 123.47, 103.83, 92.5, 82.41, 69.3];
      const lead = bar === 0
        ? [554.37, 0, 523.25, 415.3, 554.37, 659.25, 0, 622.25, 493.88, 0, 415.3, 369.99, 415.3, 493.88, 554.37, 659.25]
        : [830.61, 659.25, 554.37, 659.25, 739.99, 622.25, 554.37, 415.3, 659.25, 554.37, 493.88, 415.3, 554.37, 622.25, 659.25, 554.37];
      this.musicNote(bass[step], bass[step] * 0.985, 0.16, 'sawtooth', 0.24, now, 540);
      if (lead[step] > 0) {
        this.musicNote(lead[step], lead[step], 0.16, step % 2 === 0 ? 'sawtooth' : 'square', 0.088, now, 1950);
        this.musicNote(lead[step] * 0.5, lead[step] * 0.5, 0.16, 'triangle', 0.045, now, 1100);
      }
      // Cathedral organ stabs & booming bell toll on bar starts
      if (step === 0 || step === 8) {
        const root = step === 0 ? 138.59 : bar === 0 ? 123.47 : 110.0;
        this.musicNote(root, root, 0.65, 'sawtooth', 0.095, now, 720);
        this.musicNote(root * 1.189, root * 1.189, 0.62, 'sawtooth', 0.06, now, 780);
        this.musicNote(root * 1.498, root * 1.498, 0.62, 'sawtooth', 0.055, now, 780);
      }
      if (step === 0 && bar === 0) {
        this.musicNote(277.18, 275.5, 1.9, 'sine', 0.11, now);
        this.musicNote(554.37, 551.0, 1.35, 'triangle', 0.04, now, 2200);
      }
      if (step % 2 === 0) this.musicNote(158, 36, 0.12, 'sine', 0.37, now);
      if (step % 4 === 2) this.noiseBurst(0.085, 0.13, 1550, now);
      else this.noiseBurst(0.025, 0.045, 4200, now);
    } else if (this.musicMode === 'shop_starlight') {
      // Twinkling celestial harp & music-box arpeggios (E major / Lydian shimmer)
      const step = this.stepIdx % 16;
      const bar = Math.floor(this.stepIdx / 16) % 2;
      const arpA = [329.63, 415.3, 493.88, 659.25, 739.99, 659.25, 493.88, 415.3, 369.99, 493.88, 622.25, 739.99, 987.77, 739.99, 622.25, 493.88];
      const arpB = [329.63, 440.0, 554.37, 659.25, 830.61, 659.25, 554.37, 440.0, 293.66, 369.99, 493.88, 659.25, 739.99, 659.25, 493.88, 415.3];
      const note = (bar === 0 ? arpA : arpB)[step];
      this.musicNote(note, note * 1.002, 0.42, 'sine', 0.095, now);
      if (step % 2 === 0) {
        this.musicNote(note * 2, note * 2.003, 0.28, 'triangle', 0.032, now);
      }
      if (step === 0 || step === 8) {
        const pad = bar === 0 ? (step === 0 ? 164.81 : 185.0) : step === 0 ? 146.83 : 123.47;
        this.musicNote(pad, pad, 1.4, 'sine', 0.11, now);
        this.musicNote(pad * 1.5, pad * 1.5, 1.25, 'triangle', 0.04, now, 1100);
      }
    } else if (this.musicMode === 'shop_forge') {
      // Heavy rhythmic anvil-clang industrial furnace groove (D Phrygian)
      const step = this.stepIdx % 16;
      const bass = [73.42, 73.42, 0, 77.78, 73.42, 0, 110.0, 0, 73.42, 73.42, 0, 65.41, 69.3, 0, 82.41, 77.78][step];
      if (bass > 0) {
        this.musicNote(bass, bass * 0.97, 0.2, 'sawtooth', 0.18, now, 420);
      }
      // Metallic anvil strike on off-beats and downbeats
      if (step === 0 || step === 4 || step === 8 || step === 12) {
        this.musicNote(142, 39, 0.14, 'sine', 0.28, now);
      }
      if (step === 2 || step === 6 || step === 10 || step === 14) {
        this.musicNote(880, 698.46, 0.18, 'triangle', 0.065, now);
        this.musicNote(1760, 1396.9, 0.11, 'square', 0.025, now, 2800);
        this.noiseBurst(0.045, 0.075, 2900, now);
      }
      if (step === 0 || step === 8) {
        this.musicNote(146.83, 146.83, 0.72, 'sawtooth', 0.06, now, 460);
        this.musicNote(220.0, 220.0, 0.72, 'sawtooth', 0.045, now, 460);
      }
      if (step === 15) {
        this.noiseBurst(0.11, 0.065, 1600, now);
      }
    } else if (this.musicMode === 'shop_fungal') {
      // Bubbling marimba & subterranean bioluminescent pulse (F# Dorian)
      const step = this.stepIdx % 16;
      const bar = Math.floor(this.stepIdx / 16) % 2;
      const bass = [92.5, 0, 110.0, 0, 92.5, 0, 138.59, 0, 110.0, 0, 123.47, 0, 92.5, 0, 82.41, 0][step];
      if (bass > 0) this.musicNote(bass, bass * 0.99, 0.26, 'sine', 0.25, now);
      const marimbaA = [369.99, 0, 440.0, 554.37, 0, 493.88, 369.99, 0, 440.0, 554.37, 0, 659.25, 554.37, 0, 440.0, 0];
      const marimbaB = [369.99, 440.0, 0, 493.88, 554.37, 0, 659.25, 493.88, 440.0, 0, 369.99, 329.63, 293.66, 0, 369.99, 440.0];
      const m = (bar === 0 ? marimbaA : marimbaB)[step];
      if (m > 0) {
        this.musicNote(m, m * 0.995, 0.14, 'triangle', 0.11, now, 1350);
      }
      // Soft spore-bubble plop accents
      if (step === 3 || step === 11) {
        this.musicNote(260, 620, 0.085, 'sine', 0.065, now);
      } else if (step === 7) {
        this.musicNote(310, 740, 0.095, 'sine', 0.055, now);
      }
      if (step % 4 === 2) {
        this.noiseBurst(0.032, 0.032, 2400, now);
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

  playBurnCrackle(isDouble = false) {
    const nowMs = performance.now();
    if (nowMs - this.lastBurnTime < (isDouble ? 85 : 135)) return;
    this.lastBurnTime = nowMs;
    if (this.sfxMuted || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const dur = isDouble ? 0.14 : 0.095;
    const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      // Sparse sharp crackle spikes over warm hiss
      const spike = Math.random() < (isDouble ? 0.065 : 0.035) ? 1.0 : 0.22;
      data[i] = (Math.random() * 2 - 1) * spike;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(isDouble ? 1900 + Math.random() * 900 : 1400 + Math.random() * 650, now);
    bp.Q.setValueAtTime(1.1, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(isDouble ? 0.11 : 0.065, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(bp);
    bp.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);
    noise.stop(now + dur + 0.02);
    if (isDouble) {
      this.tone(180 + Math.random() * 70, 95, 0.11, 'sawtooth', 0.028);
    }
  }

  playGasPour() {
    const nowMs = performance.now();
    if (nowMs - this.lastPourTime < 150) return;
    this.lastPourTime = nowMs;
    this.tone(240 + Math.random() * 80, 150, 0.08, 'sine', 0.038);
    this.tone(360 + Math.random() * 90, 220, 0.07, 'triangle', 0.024, 0.04);
  }

  playPotionSplash(kind: 'heal' | 'acid' | 'frost' | 'volatile') {
    if (kind === 'heal') {
      this.tone(520, 880, 0.13, 'sine', 0.045);
      this.tone(780, 1040, 0.14, 'triangle', 0.032, 0.04);
    } else if (kind === 'acid') {
      this.tone(310, 140, 0.14, 'sawtooth', 0.038);
      this.tone(620, 390, 0.08, 'triangle', 0.022, 0.03);
    } else if (kind === 'frost') {
      this.tone(1180, 1680, 0.1, 'sine', 0.04);
      this.tone(860, 1320, 0.12, 'triangle', 0.028, 0.03);
    } else {
      this.tone(220, 90, 0.16, 'square', 0.045);
      this.tone(640, 180, 0.12, 'sawtooth', 0.032, 0.03);
    }
  }

  playSignatureAbility(kind: 'drop_beat' | 'symphony' | 'soul_summon' | 'grave_bell' | 'soul_drain') {
    switch (kind) {
      case 'drop_beat':
      case 'symphony':
        this.tone(262, 262, 0.18, 'triangle', 0.05);
        this.tone(330, 330, 0.18, 'triangle', 0.042, 0.03);
        this.tone(392, 524, 0.22, 'sine', 0.045, 0.06);
        break;
      case 'soul_summon':
        this.tone(190, 420, 0.26, 'triangle', 0.065);
        this.tone(285, 620, 0.3, 'sine', 0.05, 0.04);
        this.tone(110, 72, 0.24, 'sawtooth', 0.04);
        break;
      case 'grave_bell':
        this.tone(277.18, 274, 0.65, 'sine', 0.095);
        this.tone(554.37, 548, 0.45, 'triangle', 0.045);
        break;
      case 'soul_drain':
        this.tone(380, 210, 0.14, 'sine', 0.032);
        this.tone(540, 290, 0.12, 'triangle', 0.02);
        break;
    }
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

  playSummonRise() {
    this.tone(185, 290, 0.14, 'triangle', 0.048, 0);
    this.tone(370, 520, 0.16, 'sine', 0.035, 0.05);
  }

  playReactionCombo(
    kind:
      | 'meltdown'
      | 'shatter'
      | 'detonate'
      | 'bloom'
      | 'soul_nova'
      | 'comet_hail'
      | 'hellfire'
      | 'permafrost'
      | 'prism'
      | 'solar'
      | 'boiling'
      | 'mind_break'
  ) {
    switch (kind) {
      case 'meltdown':
      case 'solar':
        this.tone(190, 62, 0.24, 'sawtooth', 0.075, 0);
        this.tone(540, 180, 0.18, 'square', 0.042, 0.03);
        break;
      case 'shatter':
      case 'comet_hail':
      case 'permafrost':
        this.tone(1320, 2100, 0.09, 'triangle', 0.055, 0);
        this.tone(1760, 880, 0.16, 'sine', 0.045, 0.04);
        break;
      case 'detonate':
      case 'boiling':
        this.tone(240, 78, 0.2, 'square', 0.06, 0);
        this.tone(680, 220, 0.14, 'triangle', 0.04, 0.03);
        break;
      case 'bloom':
        this.tone(320, 640, 0.16, 'sine', 0.052, 0);
        this.tone(480, 780, 0.18, 'triangle', 0.042, 0.05);
        break;
      case 'soul_nova':
      case 'prism':
        this.tone(620, 1240, 0.15, 'sine', 0.052, 0);
        this.tone(930, 1480, 0.18, 'triangle', 0.04, 0.04);
        break;
      case 'hellfire':
        this.tone(140, 52, 0.28, 'sawtooth', 0.075, 0);
        this.tone(415, 207, 0.22, 'triangle', 0.045, 0.04);
        break;
      case 'mind_break':
        this.tone(880, 260, 0.16, 'sawtooth', 0.052, 0);
        this.tone(1180, 440, 0.18, 'sine', 0.042, 0.04);
        break;
    }
  }
}

export const soundEngine = new SoundEngine();
