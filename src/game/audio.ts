import { Season } from './types';

// Relaxing procedural acoustic Web Audio engine for pastoral background music and prominent farm animal SFX.
// Zero external audio files needed — works 100% offline during travel!

const SEASON_SCALES: Record<Season, number[]> = {
  // Warm C-major pentatonic (bright morning folk)
  Spring: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25],
  // Sunlit G-major pentatonic
  Summer: [293.66, 220.0, 329.63, 392.0, 440.0, 493.88, 587.33, 783.99],
  // Cozy F-major / D-minor pastoral warmth
  Autumn: [220.0, 261.63, 293.66, 349.23, 392.0, 440.0, 523.25, 587.33],
  // Gentle crystalline Winter lullaby
  Winter: [261.63, 293.66, 329.63, 493.88, 523.25, 659.25, 783.99, 987.77],
};

const CHORD_PROGRESSIONS: Record<Season, number[][]> = {
  Spring: [
    [130.81, 196.0, 261.63],
    [174.61, 220.0, 261.63],
    [196.0, 246.94, 293.66],
    [130.81, 196.0, 329.63],
  ],
  Summer: [
    [196.0, 246.94, 293.66],
    [146.83, 220.0, 293.66],
    [164.81, 246.94, 329.63],
    [130.81, 196.0, 261.63],
  ],
  Autumn: [
    [146.83, 220.0, 261.63],
    [174.61, 220.0, 261.63],
    [130.81, 196.0, 261.63],
    [174.61, 220.0, 293.66],
  ],
  Winter: [
    [130.81, 196.0, 246.94],
    [110.0, 164.81, 261.63],
    [174.61, 220.0, 261.63],
    [196.0, 246.94, 293.66],
  ],
};

export type FarmSfxType =
  | 'till'
  | 'plant'
  | 'water'
  | 'compost'
  | 'harvest'
  | 'coin'
  | 'chicken'
  | 'chick'
  | 'rooster'
  | 'cow'
  | 'cowHerd'
  | 'goat'
  | 'goatKid'
  | 'sheep'
  | 'horse'
  | 'bull'
  | 'bullRoar'
  | 'pig'
  | 'dog'
  | 'puppy'
  | 'duck'
  | 'duckFlock'
  | 'duckling'
  | 'owl'
  | 'milk'
  | 'shovel'
  | 'craft'
  | 'tractor'
  | 'day'
  | 'levelUp'
  | 'heal'
  | 'ribbon'
  | 'click';

const ANIMAL_SFX_SET = new Set<FarmSfxType>([
  'chicken',
  'chick',
  'rooster',
  'cow',
  'cowHerd',
  'goat',
  'goatKid',
  'sheep',
  'bull',
  'bullRoar',
  'horse',
  'pig',
  'dog',
  'puppy',
  'duck',
  'duckFlock',
  'duckling',
  'owl',
]);

interface RealAudioSampleConfig {
  url: string;
  gain: number;
  duckSec: number;
  startOffsetSec?: number;
  maxDurationSec?: number;
}

const REAL_AUDIO_SAMPLES: Partial<Record<FarmSfxType, RealAudioSampleConfig>> = {
  pig: {
    url: '/assets/aistudio/pig-oink-single_de37cf9c.mp3',
    gain: 1.35,
    duckSec: 2.6,
  },
  chicken: {
    url: '/assets/aistudio/ribhavagrawal-chicken-cluking-type-3-293320_8f98d07c.mp3',
    gain: 1.35,
    duckSec: 3.4,
    maxDurationSec: 3.8,
  },
  chick: {
    url: '/assets/aistudio/nikin-short-chick-sound-171389_47053f71.mp3',
    gain: 1.4,
    duckSec: 1.8,
  },
  rooster: {
    url: '/assets/aistudio/mixkit-rooster-crowing-in-the-morning-2462_0ad72e18.wav',
    gain: 1.4,
    duckSec: 3.6,
  },
  horse: {
    url: '/assets/aistudio/mixkit-intense-horse-stallion-neigh-76_0d7e3d51.wav',
    gain: 1.4,
    duckSec: 2.8,
  },
  sheep: {
    url: '/assets/aistudio/universfield-sheep-bleat-122256_3b6efbb1.mp3',
    gain: 1.4,
    duckSec: 1.8,
  },
  dog: {
    url: '/assets/aistudio/dragon-studio-dog-barking-406629_f6017f45.mp3',
    gain: 1.35,
    duckSec: 3.1,
    maxDurationSec: 3.2,
  },
  puppy: {
    url: '/assets/aistudio/stu9-small-bark-352865_4d37d30c.mp3',
    gain: 1.4,
    duckSec: 2.6,
  },
  cow: {
    url: '/assets/aistudio/u_jd81cxyq22-cow-mooing-343423_493bd681.mp3',
    gain: 1.4,
    duckSec: 2.6,
  },
  cowHerd: {
    url: '/assets/aistudio/dragon-studio-herd-of-cows-mooing-515267_8fe89f2c.mp3',
    gain: 1.35,
    duckSec: 4.5,
    maxDurationSec: 4.8,
  },
  goat: {
    url: '/assets/aistudio/dragon-studio-goat-baa-390303_38aa2162.mp3',
    gain: 1.4,
    duckSec: 1.8,
  },
  goatKid: {
    url: '/assets/aistudio/freesound_community-baby-goat-bleating-87916_70757946.mp3',
    gain: 1.4,
    duckSec: 3.2,
    maxDurationSec: 3.4,
  },
  duck: {
    url: '/assets/aistudio/iedurodrigues-duck-quack-112941_3048c749.mp3',
    gain: 1.4,
    duckSec: 1.8,
  },
  duckFlock: {
    url: '/assets/aistudio/sondangsirait419-bebek-220068_a4df8fb8.mp3',
    gain: 1.35,
    duckSec: 2.8,
    maxDurationSec: 3.2,
  },
  duckling: {
    url: '/assets/aistudio/sahidullah-natural-duck-328631_cf4eed85.mp3',
    gain: 1.45,
    duckSec: 3.2,
    startOffsetSec: 2.1,
    maxDurationSec: 3.4,
  },
  owl: {
    url: '/assets/aistudio/lazychillzone-owl-hooting-223549_aab98b7d.mp3',
    gain: 1.4,
    duckSec: 3.2,
    maxDurationSec: 3.8,
  },
  bull: {
    url: '/assets/aistudio/Bull_-_QuickSounds.com_0f46cf96.mp3',
    gain: 1.4,
    duckSec: 3.1,
    maxDurationSec: 3.3,
  },
  bullRoar: {
    url: '/assets/aistudio/Bull_Roar_-_QuickSounds.com_7e4019dd.mp3',
    gain: 1.45,
    duckSec: 2.8,
    maxDurationSec: 3.2,
  },
};

class FarmAudioEngine {
  private ctx: AudioContext | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private sampleBuffers = new Map<FarmSfxType, AudioBuffer>();
  private loadingSamples = new Set<FarmSfxType>();
  private activeSampleStop = new Map<FarmSfxType, () => void>();
  private musicEnabled = true;
  private sfxEnabled = true;
  private season: Season = 'Spring';
  private timerId: number | null = null;
  private step = 0;
  private isPlayingMusic = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Dedicated soft pastoral music bus (ducks automatically when animals speak!)
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.setValueAtTime(0.75, this.ctx.currentTime);
      this.musicBus.connect(this.ctx.destination);

      // Dedicated punchy SFX bus with soft compressor so every animal sound is loud, clear, and never clips!
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-12, this.ctx.currentTime);
      comp.knee.setValueAtTime(14, this.ctx.currentTime);
      comp.ratio.setValueAtTime(4, this.ctx.currentTime);
      comp.attack.setValueAtTime(0.004, this.ctx.currentTime);
      comp.release.setValueAtTime(0.14, this.ctx.currentTime);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.setValueAtTime(1.45, this.ctx.currentTime);
      this.sfxBus.connect(comp);
      comp.connect(this.ctx.destination);

      // Pre-build 1.5s white noise buffer for lifelike snorts, barks, breathy clucks & whinnies
      const sampleRate = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, Math.floor(sampleRate * 1.5), sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.preloadSamples(this.ctx);
    return this.ctx;
  }

  private preloadSamples(ctx: AudioContext) {
    (Object.keys(REAL_AUDIO_SAMPLES) as FarmSfxType[]).forEach((type) => {
      if (this.sampleBuffers.has(type) || this.loadingSamples.has(type)) return;
      const cfg = REAL_AUDIO_SAMPLES[type];
      if (!cfg) return;
      this.loadingSamples.add(type);
      fetch(cfg.url)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.arrayBuffer();
        })
        .then((arrayBuf) => ctx.decodeAudioData(arrayBuf.slice(0)))
        .then((audioBuf) => {
          this.sampleBuffers.set(type, audioBuf);
        })
        .catch(() => {
          // Keep loadingSamples clear or fall back cleanly on playback if offline/unsupported
        })
        .finally(() => {
          this.loadingSamples.delete(type);
        });
    });
  }

  private stopActiveSample(type: FarmSfxType) {
    const prevStop = this.activeSampleStop.get(type);
    if (prevStop) {
      prevStop();
      this.activeSampleStop.delete(type);
    }
  }

  private playRealSample(
    ctx: AudioContext,
    type: FarmSfxType,
    pitchScale = 1,
    delaySec = 0,
    gainMultiplier = 1
  ): boolean {
    const cfg = REAL_AUDIO_SAMPLES[type];
    if (!cfg) return false;

    this.stopActiveSample(type);
    const clampedRate = Math.max(0.9, Math.min(1.14, pitchScale));
    const buffer = this.sampleBuffers.get(type);

    if (buffer) {
      const startTime = ctx.currentTime + Math.max(0, delaySec);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.setValueAtTime(clampedRate, startTime);

      const gain = ctx.createGain();
      const targetGain = cfg.gain * gainMultiplier;
      const offsetSec = Math.min(cfg.startOffsetSec ?? 0, Math.max(0, buffer.duration - 0.5));
      const rawDuration = Math.max(0.2, (buffer.duration - offsetSec) / clampedRate);
      const playDuration = cfg.maxDurationSec
        ? Math.min(rawDuration, cfg.maxDurationSec)
        : rawDuration;

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(targetGain, startTime + 0.02);

      if (cfg.maxDurationSec && rawDuration > cfg.maxDurationSec) {
        const fadeStart = Math.max(startTime + 0.1, startTime + playDuration - 0.25);
        gain.gain.setValueAtTime(targetGain, fadeStart);
        gain.gain.linearRampToValueAtTime(0.0001, startTime + playDuration);
      }

      source.connect(gain);
      gain.connect(this.getSfxDest(ctx));

      source.start(startTime, offsetSec);
      if (cfg.maxDurationSec && rawDuration > cfg.maxDurationSec) {
        source.stop(startTime + playDuration + 0.04);
      }

      const stopFn = () => {
        try {
          const t = ctx.currentTime;
          gain.gain.cancelScheduledValues(t);
          gain.gain.setValueAtTime(Math.max(0.001, gain.gain.value), t);
          gain.gain.linearRampToValueAtTime(0.0001, t + 0.06);
          source.stop(t + 0.07);
        } catch {
          // Already stopped
        }
      };

      this.activeSampleStop.set(type, stopFn);
      source.onended = () => {
        if (this.activeSampleStop.get(type) === stopFn) {
          this.activeSampleStop.delete(type);
        }
      };

      this.duckMusic(Math.max(cfg.duckSec, playDuration + delaySec));
      return true;
    }

    // Immediate HTMLAudioElement playback while AudioBuffer finishes decoding on first tap
    if (typeof Audio !== 'undefined') {
      const audio = new Audio(cfg.url);
      audio.volume = Math.min(1, 0.92 * gainMultiplier);
      audio.playbackRate = clampedRate;

      let timeoutId: number | null = null;
      let delayId: number | null = null;
      let stopped = false;

      const stopFn = () => {
        stopped = true;
        if (delayId !== null) window.clearTimeout(delayId);
        if (timeoutId !== null) window.clearTimeout(timeoutId);
        try {
          audio.pause();
          audio.currentTime = 0;
        } catch {
          // Ignore
        }
      };

      const beginPlay = () => {
        if (stopped) return;
        if (cfg.startOffsetSec) {
          try {
            const safeOffset =
              Number.isFinite(audio.duration) && audio.duration > 0.5
                ? Math.min(cfg.startOffsetSec, audio.duration - 0.5)
                : cfg.startOffsetSec;
            audio.currentTime = safeOffset;
          } catch {
            // Ignore seek error if stream not ready
          }
        }
        audio.play().catch(() => {});
        if (cfg.maxDurationSec) {
          timeoutId = window.setTimeout(() => {
            stopFn();
            if (this.activeSampleStop.get(type) === stopFn) {
              this.activeSampleStop.delete(type);
            }
          }, cfg.maxDurationSec * 1000);
        }
      };

      const startPlayback = () => {
        if (stopped) return;
        if (cfg.startOffsetSec && audio.readyState < 1) {
          audio.addEventListener('loadedmetadata', beginPlay, { once: true });
          audio.load();
        } else {
          beginPlay();
        }
      };

      this.activeSampleStop.set(type, stopFn);
      audio.onended = () => {
        if (this.activeSampleStop.get(type) === stopFn) {
          this.activeSampleStop.delete(type);
        }
      };

      if (delaySec > 0) {
        delayId = window.setTimeout(startPlayback, delaySec * 1000);
      } else {
        startPlayback();
      }

      this.duckMusic(cfg.duckSec + delaySec);
      return true;
    }

    return false;
  }

  private getSfxDest(ctx: AudioContext): AudioNode {
    return this.sfxBus ?? ctx.destination;
  }

  private getMusicDest(ctx: AudioContext): AudioNode {
    return this.musicBus ?? ctx.destination;
  }

  private duckMusic(durationSec: number) {
    if (!this.ctx || !this.musicBus) return;
    const now = this.ctx.currentTime;
    const g = this.musicBus.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0.14, now + 0.04);
    g.setValueAtTime(0.14, now + Math.max(0.45, durationSec));
    g.linearRampToValueAtTime(0.75, now + Math.max(0.45, durationSec) + 0.35);
  }

  public unlockAndStartMusic(season: Season) {
    this.season = season;
    this.ensureContext();
    if (this.musicEnabled && !this.isPlayingMusic) {
      this.startMusicLoop();
    }
  }

  public setSeason(season: Season) {
    this.season = season;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled) {
      this.ensureContext();
      this.startMusicLoop();
    } else {
      this.stopMusicLoop();
    }
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
    if (!enabled) {
      this.activeSampleStop.forEach((stopFn) => stopFn());
      this.activeSampleStop.clear();
    }
  }

  public getSettings() {
    return {
      musicEnabled: this.musicEnabled,
      sfxEnabled: this.sfxEnabled,
    };
  }

  private startMusicLoop() {
    if (this.timerId !== null) return;
    this.isPlayingMusic = true;
    this.tickMusic();
    this.timerId = window.setInterval(() => this.tickMusic(), 460);
  }

  private stopMusicLoop() {
    this.isPlayingMusic = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private tickMusic() {
    if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const scale = SEASON_SCALES[this.season];
    const chords = CHORD_PROGRESSIONS[this.season];

    if (this.step % 8 === 0) {
      const chordIdx = Math.floor(this.step / 8) % chords.length;
      const chord = chords[chordIdx];
      chord.forEach((freq, idx) => {
        this.playWarmPadNote(freq, now + idx * 0.04, 3.2, 0.02);
      });
    }

    const pattern = [0, 2, 4, -1, 5, 4, 2, -1, 3, 5, 6, 4, 2, -1, 1, -1];
    const noteChoice = pattern[this.step % pattern.length];
    if (noteChoice >= 0) {
      const shift = Math.floor(this.step / 16) % 2 === 1 && this.step % 4 === 0 ? 1 : 0;
      const freq = scale[(noteChoice + shift) % scale.length];
      this.playPluckNote(freq, now, 1.4, 0.036);
    }

    if (this.step % 12 === 5) {
      const highFreq = scale[scale.length - 1] * (this.season === 'Winter' ? 1.5 : 1);
      this.playPluckNote(highFreq, now + 0.05, 1.8, 0.018);
    }

    this.step = (this.step + 1) % 64;
  }

  private playWarmPadNote(freq: number, startTime: number, duration: number, peakGain: number) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.55);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.getMusicDest(this.ctx));

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  private playPluckNote(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    toSfx = false
  ) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, startTime);
    filter.frequency.exponentialRampToValueAtTime(480, startTime + duration * 0.7);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const overGain = this.ctx.createGain();
    overGain.gain.setValueAtTime(0.24, startTime);

    osc.connect(filter);
    overtone.connect(overGain);
    overGain.connect(filter);
    filter.connect(gain);
    gain.connect(toSfx ? this.getSfxDest(this.ctx) : this.getMusicDest(this.ctx));

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.05);
    overtone.stop(startTime + duration + 0.05);
  }

  public playSfx(type: FarmSfxType, pitchScale = 1) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const p = Math.max(0.75, Math.min(1.35, pitchScale));

    if (ANIMAL_SFX_SET.has(type)) {
      this.duckMusic(type === 'pig' || type === 'rooster' ? 1.45 : 1.05);
    }

    switch (type) {
      case 'till': {
        this.tone(ctx, 'triangle', 155, 78, now, 0.14, 0.16);
        this.tone(ctx, 'sine', 110, 65, now + 0.03, 0.1, 0.12);
        break;
      }
      case 'plant': {
        this.tone(ctx, 'sine', 420, 620, now, 0.09, 0.11);
        this.tone(ctx, 'sine', 560, 760, now + 0.06, 0.09, 0.09);
        break;
      }
      case 'water': {
        this.tone(ctx, 'sine', 640, 920, now, 0.08, 0.09);
        this.tone(ctx, 'sine', 780, 1140, now + 0.06, 0.09, 0.08);
        this.tone(ctx, 'sine', 960, 1320, now + 0.12, 0.1, 0.07);
        break;
      }
      case 'compost': {
        this.tone(ctx, 'triangle', 260, 340, now, 0.12, 0.11);
        this.tone(ctx, 'sine', 392, 523, now + 0.07, 0.14, 0.1);
        break;
      }
      case 'harvest': {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          this.tone(ctx, 'sine', f, f * 1.01, now + i * 0.055, 0.16, 0.12);
        });
        break;
      }
      case 'coin': {
        this.tone(ctx, 'sine', 987.77, 987.77, now, 0.09, 0.12);
        this.tone(ctx, 'sine', 1318.5, 1318.5, now + 0.07, 0.18, 0.14);
        break;
      }
      case 'chicken': {
        if (this.playRealSample(ctx, 'chicken', p)) break;
        // Fallback procedural hen cluck
        this.formantVoice(ctx, 'sawtooth', 760 * p, 520 * p, now, 0.085, 0.34, 1550, 980, 2.2);
        this.tone(ctx, 'triangle', 760 * p, 540 * p, now, 0.08, 0.22, 2200);
        this.noiseBurst(ctx, now, 0.045, 0.14, 1800, 1.5);
        break;
      }
      case 'chick': {
        if (this.playRealSample(ctx, 'chick', p)) break;
        // Fallback procedural baby chick chirp "Peep! Peep!"
        this.tone(ctx, 'sine', 2400 * p, 3300 * p, now, 0.09, 0.22);
        this.tone(ctx, 'triangle', 2600 * p, 3500 * p, now, 0.08, 0.12);
        this.tone(ctx, 'sine', 2500 * p, 3450 * p, now + 0.14, 0.1, 0.22);
        this.tone(ctx, 'triangle', 2700 * p, 3600 * p, now + 0.14, 0.09, 0.12);
        break;
      }
      case 'rooster': {
        if (this.playRealSample(ctx, 'rooster', p)) break;
        // Fallback procedural rooster crow
        this.formantVoice(ctx, 'sawtooth', 540 * p, 820 * p, now, 0.15, 0.38, 1350, 2250, 2.0);
        this.formantVoice(ctx, 'sawtooth', 780 * p, 1020 * p, now + 0.27, 0.16, 0.4, 1850, 2550, 2.0);
        this.vibratoVoice(ctx, 'sawtooth', 990 * p, 710 * p, now + 0.45, 0.68, 0.36, 15, 24, 2500);
        break;
      }
      case 'cow': {
        this.stopActiveSample('cowHerd');
        if (this.playRealSample(ctx, 'cow', p)) break;
        // Fallback procedural cow moo
        this.formantVoice(ctx, 'sawtooth', 148 * p, 114 * p, now, 0.78, 0.42, 420, 240, 2.1);
        this.formantVoice(ctx, 'sawtooth', 148 * p, 114 * p, now, 0.78, 0.26, 860, 520, 2.6);
        this.tone(ctx, 'triangle', 148 * p, 114 * p, now, 0.76, 0.26, 480);
        this.tone(ctx, 'sine', 74 * p, 57 * p, now, 0.72, 0.2, 220);
        break;
      }
      case 'cowHerd': {
        this.stopActiveSample('cow');
        if (this.playRealSample(ctx, 'cowHerd', p)) break;
        if (this.playRealSample(ctx, 'cow', p)) break;
        // Fallback procedural cow moo
        this.formantVoice(ctx, 'sawtooth', 148 * p, 114 * p, now, 0.78, 0.42, 420, 240, 2.1);
        this.formantVoice(ctx, 'sawtooth', 148 * p, 114 * p, now, 0.78, 0.26, 860, 520, 2.6);
        this.tone(ctx, 'triangle', 148 * p, 114 * p, now, 0.76, 0.26, 480);
        this.tone(ctx, 'sine', 74 * p, 57 * p, now, 0.72, 0.2, 220);
        break;
      }
      case 'goat': {
        if (this.playRealSample(ctx, 'goat', p)) break;
        // Fallback procedural billy-goat bleat
        this.vibratoVoice(ctx, 'sawtooth', 440 * p, 360 * p, now, 0.48, 0.34, 17, 32, 1750);
        this.formantVoice(ctx, 'sawtooth', 440 * p, 360 * p, now, 0.46, 0.26, 1250, 960, 2.8);
        this.tone(ctx, 'triangle', 440 * p, 360 * p, now, 0.44, 0.16, 1600);
        break;
      }
      case 'goatKid': {
        if (this.playRealSample(ctx, 'goatKid', p)) break;
        // Fallback procedural baby goat kid bleat
        this.vibratoVoice(ctx, 'sawtooth', 640 * p, 540 * p, now, 0.36, 0.28, 22, 36, 2100);
        this.formantVoice(ctx, 'sawtooth', 640 * p, 540 * p, now, 0.34, 0.22, 1650, 1300, 2.6);
        break;
      }
      case 'sheep': {
        if (this.playRealSample(ctx, 'sheep', p)) break;
        // Fallback procedural sheep bleat
        this.vibratoVoice(ctx, 'sawtooth', 325 * p, 260 * p, now, 0.62, 0.36, 11, 20, 1300);
        this.formantVoice(ctx, 'sawtooth', 325 * p, 260 * p, now, 0.6, 0.28, 920, 680, 2.5);
        this.tone(ctx, 'triangle', 162 * p, 130 * p, now, 0.56, 0.18, 600);
        break;
      }
      case 'horse': {
        if (this.playRealSample(ctx, 'horse', p)) break;
        // Spirited bright rising neigh squeal -> descending cascading whickers "NEEEE-he-he-hu-hu!"
        this.vibratoVoice(ctx, 'sawtooth', 620 * p, 980 * p, now, 0.32, 0.34, 20, 32, 2600);
        this.formantVoice(ctx, 'sawtooth', 640 * p, 960 * p, now, 0.32, 0.24, 1700, 2450, 2.4);
        this.noiseBurst(ctx, now, 0.28, 0.14, 2100, 1.5);

        const whickers = [
          { t: 0.34, f1: 720, f2: 560, d: 0.13, fFilt: 1650 },
          { t: 0.49, f1: 600, f2: 460, d: 0.13, fFilt: 1400 },
          { t: 0.64, f1: 490, f2: 370, d: 0.13, fFilt: 1180 },
          { t: 0.79, f1: 390, f2: 290, d: 0.14, fFilt: 960 },
          { t: 0.95, f1: 310, f2: 210, d: 0.16, fFilt: 740 },
        ];
        whickers.forEach((w) => {
          this.formantVoice(ctx, 'sawtooth', w.f1 * p, w.f2 * p, now + w.t, w.d, 0.32, w.fFilt, w.fFilt * 0.72, 2.3);
          this.tone(ctx, 'triangle', w.f1 * p, w.f2 * p, now + w.t, w.d * 0.9, 0.16, w.fFilt * 1.2);
          this.noiseBurst(ctx, now + w.t, w.d * 0.75, 0.1, w.fFilt * 0.95, 1.6);
        });
        break;
      }
      case 'bull': {
        this.stopActiveSample('bullRoar');
        if (this.playRealSample(ctx, 'bull', p)) break;
        // Fallback calm bull bellow
        this.noiseBurst(ctx, now, 0.14, 0.24, 620, 1.4);
        this.formantVoice(ctx, 'sawtooth', 98 * p, 72 * p, now + 0.08, 0.62, 0.44, 320, 185, 2.2);
        this.formantVoice(ctx, 'sawtooth', 98 * p, 72 * p, now + 0.08, 0.58, 0.24, 640, 390, 2.4);
        this.tone(ctx, 'triangle', 98 * p, 72 * p, now + 0.08, 0.6, 0.28, 340);
        this.tone(ctx, 'sine', 52 * p, 42 * p, now + 0.1, 0.56, 0.22, 160);
        break;
      }
      case 'bullRoar': {
        this.stopActiveSample('bull');
        if (this.playRealSample(ctx, 'bullRoar', p)) break;
        // Fallback angry rodeo bull roar
        this.noiseBurst(ctx, now, 0.22, 0.34, 780, 1.2);
        this.formantVoice(ctx, 'sawtooth', 124 * p, 68 * p, now + 0.04, 0.78, 0.52, 420, 210, 2.0);
        this.formantVoice(ctx, 'sawtooth', 124 * p, 68 * p, now + 0.04, 0.72, 0.3, 820, 440, 2.2);
        this.tone(ctx, 'sine', 62 * p, 44 * p, now + 0.06, 0.7, 0.28, 180);
        break;
      }
      case 'pig': {
        if (this.playRealSample(ctx, 'pig', p)) break;
        // Fallback procedural pig grunt
        this.pigGruntSyllable(ctx, now, 0.17, 118 * p, 142 * p, 0.42, 34);
        this.pigGruntSyllable(ctx, now + 0.21, 0.18, 112 * p, 148 * p, 0.44, 32);
        this.pigGruntSyllable(ctx, now + 0.46, 0.34, 92 * p, 132 * p, 0.48, 28);
        break;
      }
      case 'dog': {
        if (this.playRealSample(ctx, 'dog', p)) break;
        // Fallback procedural Border Collie bark
        this.dogBarkSyllable(ctx, now, 0.15, 360 * p, 155 * p, 0.44);
        this.dogBarkSyllable(ctx, now + 0.21, 0.17, 405 * p, 175 * p, 0.46);
        break;
      }
      case 'puppy': {
        if (this.playRealSample(ctx, 'puppy', p)) break;
        // Fallback procedural playful puppy yaps
        this.dogBarkSyllable(ctx, now, 0.1, 680 * p, 340 * p, 0.34);
        this.dogBarkSyllable(ctx, now + 0.15, 0.11, 740 * p, 380 * p, 0.36);
        break;
      }
      case 'duck': {
        this.stopActiveSample('duckFlock');
        this.stopActiveSample('duckling');
        if (this.playRealSample(ctx, 'duck', p)) break;
        // Fallback procedural farm duck "Quack! Quack!"
        this.formantVoice(ctx, 'sawtooth', 390 * p, 310 * p, now, 0.13, 0.36, 1380, 920, 3.2);
        this.tone(ctx, 'triangle', 410 * p, 330 * p, now, 0.12, 0.18, 1600);
        this.noiseBurst(ctx, now, 0.08, 0.11, 1450, 2.2);
        this.formantVoice(ctx, 'sawtooth', 420 * p, 300 * p, now + 0.18, 0.16, 0.38, 1480, 880, 3.2);
        this.tone(ctx, 'triangle', 440 * p, 310 * p, now + 0.18, 0.15, 0.2, 1650);
        this.noiseBurst(ctx, now + 0.18, 0.1, 0.12, 1450, 2.2);
        break;
      }
      case 'duckFlock': {
        this.stopActiveSample('duck');
        this.stopActiveSample('duckling');
        if (this.playRealSample(ctx, 'duckFlock', p)) break;
        if (this.playRealSample(ctx, 'duck', p)) break;
        // Fallback procedural duck flock quacks
        this.formantVoice(ctx, 'sawtooth', 390 * p, 310 * p, now, 0.13, 0.36, 1380, 920, 3.2);
        this.formantVoice(ctx, 'sawtooth', 420 * p, 300 * p, now + 0.18, 0.16, 0.38, 1480, 880, 3.2);
        break;
      }
      case 'duckling': {
        this.stopActiveSample('duck');
        this.stopActiveSample('duckFlock');
        if (this.playRealSample(ctx, 'duckling', p)) break;
        // Fallback procedural baby duckling peeps "Peep-peep!"
        this.tone(ctx, 'sine', 2100 * p, 2850 * p, now, 0.095, 0.22);
        this.tone(ctx, 'triangle', 2250 * p, 2950 * p, now, 0.085, 0.12);
        this.tone(ctx, 'sine', 2200 * p, 3000 * p, now + 0.13, 0.1, 0.22);
        this.tone(ctx, 'triangle', 2350 * p, 3100 * p, now + 0.13, 0.09, 0.12);
        break;
      }
      case 'owl': {
        if (this.playRealSample(ctx, 'owl', p)) break;
        // Fallback procedural barn owl "Hoo... hoo-hoooo"
        this.noiseBurst(ctx, now, 0.12, 0.05, 620, 1.4);
        this.vibratoVoice(ctx, 'sine', 370 * p, 345 * p, now + 0.02, 0.24, 0.32, 6, 7, 920);
        this.tone(ctx, 'triangle', 185 * p, 172 * p, now + 0.02, 0.22, 0.1, 520);
        this.vibratoVoice(ctx, 'sine', 395 * p, 325 * p, now + 0.32, 0.56, 0.36, 5.5, 9, 880);
        this.tone(ctx, 'triangle', 198 * p, 162 * p, now + 0.32, 0.52, 0.12, 500);
        break;
      }
      case 'milk': {
        this.tone(ctx, 'sine', 520, 840, now, 0.09, 0.12);
        this.tone(ctx, 'sine', 680, 980, now + 0.055, 0.08, 0.1);
        break;
      }
      case 'shovel': {
        // Crisp scoop & soil toss sound
        this.tone(ctx, 'triangle', 190, 95, now, 0.11, 0.18, 600);
        this.noiseBurst(ctx, now, 0.09, 0.12, 950, 1.2);
        this.tone(ctx, 'sine', 290, 460, now + 0.09, 0.12, 0.11, 1200);
        break;
      }
      case 'craft': {
        // Happy wooden workshop craft chime
        this.tone(ctx, 'triangle', 330, 440, now, 0.09, 0.14);
        this.tone(ctx, 'triangle', 440, 554.37, now + 0.08, 0.1, 0.14);
        this.tone(ctx, 'sine', 659.25, 880, now + 0.16, 0.18, 0.14);
        break;
      }
      case 'heal': {
        // Warm soothing Care Hut healing chime
        [392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
          this.playPluckNote(f, now + i * 0.075, 0.75, 0.13, true);
        });
        break;
      }
      case 'ribbon': {
        // Celebratory County Fair 1st Prize Blue Ribbon fanfare!
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
        notes.forEach((f, i) => {
          this.tone(ctx, 'triangle', f, f * 1.005, now + i * 0.085, 0.28, 0.18, 3200);
          this.playPluckNote(f, now + i * 0.085, 0.9, 0.14, true);
        });
        break;
      }
      case 'tractor': {
        [0, 0.09, 0.18, 0.27].forEach((offset) => {
          this.tone(ctx, 'sawtooth', 92, 72, now + offset, 0.07, 0.11, 320);
        });
        break;
      }
      case 'day': {
        this.duckMusic(3.6);
        [392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
          this.playPluckNote(f, now + i * 0.11, 0.85, 0.1, true);
        });
        // Real sunrise rooster crow from Sunny!
        if (!this.playRealSample(ctx, 'rooster', 1, 0.35, 0.85)) {
          this.formantVoice(ctx, 'sawtooth', 540, 800, now + 0.34, 0.14, 0.26, 1350, 2150, 2.0);
          this.formantVoice(ctx, 'sawtooth', 760, 990, now + 0.59, 0.14, 0.26, 1800, 2400, 2.0);
          this.vibratoVoice(ctx, 'sawtooth', 960, 700, now + 0.75, 0.52, 0.24, 15, 22, 2200);
        }
        break;
      }
      case 'levelUp': {
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
          this.playPluckNote(f, now + i * 0.08, 1.1, 0.13, true);
        });
        break;
      }
      case 'click': {
        this.tone(ctx, 'sine', 520, 440, now, 0.045, 0.06);
        break;
      }
    }
  }

  private pigGruntSyllable(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    startFreq: number,
    endFreq: number,
    peakGain: number,
    raspRateHz: number
  ) {
    // Low guttural vocal pulse with strong throat-flutter AM rasp + dual snout formants + wet snort air
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const raspLfo = ctx.createOscillator();
    const raspDepth = ctx.createGain();
    const amGain = ctx.createGain();

    const formant1 = ctx.createBiquadFilter();
    const formant2 = ctx.createBiquadFilter();
    const f2Gain = ctx.createGain();
    const env = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(45, endFreq), startTime + duration * 0.65);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, startFreq * 0.82), startTime + duration);

    sub.type = 'triangle';
    sub.frequency.setValueAtTime(startFreq * 0.5, startTime);
    sub.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq * 0.52), startTime + duration * 0.7);

    // Guttural vocal-fold flutter (characteristic rolling pig grunt rattle)
    raspLfo.type = 'sine';
    raspLfo.frequency.setValueAtTime(raspRateHz, startTime);
    raspDepth.gain.setValueAtTime(0.45, startTime);
    amGain.gain.setValueAtTime(0.65, startTime);
    raspLfo.connect(raspDepth);
    raspDepth.connect(amGain.gain);

    // Snout formant 1 (deep nasal cavity resonance)
    formant1.type = 'bandpass';
    formant1.Q.setValueAtTime(2.6, startTime);
    formant1.frequency.setValueAtTime(420, startTime);
    formant1.frequency.exponentialRampToValueAtTime(720, startTime + duration * 0.55);
    formant1.frequency.exponentialRampToValueAtTime(360, startTime + duration);

    // Snout formant 2 (upper oink nasal bite)
    formant2.type = 'bandpass';
    formant2.Q.setValueAtTime(3.2, startTime);
    formant2.frequency.setValueAtTime(980, startTime);
    formant2.frequency.exponentialRampToValueAtTime(1420, startTime + duration * 0.55);
    formant2.frequency.exponentialRampToValueAtTime(840, startTime + duration);
    f2Gain.gain.setValueAtTime(0.6, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.032, duration * 0.22));
    env.gain.setValueAtTime(peakGain * 0.92, startTime + duration * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(amGain);
    sub.connect(amGain);
    amGain.connect(formant1);
    amGain.connect(formant2);
    formant1.connect(env);
    formant2.connect(f2Gain);
    f2Gain.connect(env);
    env.connect(this.getSfxDest(ctx));

    osc.start(startTime);
    sub.start(startTime);
    raspLfo.start(startTime);
    osc.stop(startTime + duration + 0.04);
    sub.stop(startTime + duration + 0.04);
    raspLfo.stop(startTime + duration + 0.04);

    // Synchronized nasal snort puff
    this.noiseBurst(ctx, startTime + 0.01, duration * 0.78, peakGain * 0.42, 920, 2.2);
  }

  private dogBarkSyllable(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    startFreq: number,
    endFreq: number,
    peakGain: number
  ) {
    this.formantVoice(ctx, 'sawtooth', startFreq, endFreq, startTime, duration, peakGain, 1250, 440, 1.9);
    this.tone(ctx, 'triangle', startFreq * 1.25, endFreq * 1.15, startTime, duration * 0.85, peakGain * 0.65, 1600);
    this.noiseBurst(ctx, startTime, duration * 0.55, peakGain * 0.45, 1350, 1.4);
  }

  private noiseBurst(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    peakGain: number,
    centerFreq: number,
    q = 1.8
  ) {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(centerFreq, startTime);
    filter.Q.setValueAtTime(q, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.02, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getSfxDest(ctx));

    src.start(startTime);
    src.stop(startTime + duration + 0.03);
  }

  private formantVoice(
    ctx: AudioContext,
    wave: OscillatorType,
    startFreq: number,
    endFreq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    filterStart: number,
    filterEnd: number,
    q = 2.2
  ) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), startTime + duration);

    filter.type = 'bandpass';
    filter.Q.setValueAtTime(q, startTime);
    filter.frequency.setValueAtTime(filterStart, startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, filterEnd), startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.03, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.getSfxDest(ctx));

    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  private vibratoVoice(
    ctx: AudioContext,
    wave: OscillatorType,
    startFreq: number,
    endFreq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    vibRate: number,
    vibDepth: number,
    lowpassFreq: number
  ) {
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), startTime + duration);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(vibRate, startTime);
    lfoGain.gain.setValueAtTime(vibDepth, startTime);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(lowpassFreq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.getSfxDest(ctx));

    osc.start(startTime);
    lfo.start(startTime);
    osc.stop(startTime + duration + 0.04);
    lfo.stop(startTime + duration + 0.04);
  }

  private tone(
    ctx: AudioContext,
    wave: OscillatorType,
    startFreq: number,
    endFreq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    lowpassFreq = 2400
  ) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(lowpassFreq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.getSfxDest(ctx));

    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }
}

export const farmAudio = new FarmAudioEngine();
