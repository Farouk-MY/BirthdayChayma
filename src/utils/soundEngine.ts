"use client";

import { OPTIONAL_AUDIO_EXISTS } from "@/src/data/media";
import type { SceneThemeTone } from "@/src/types";

export type AmbientMood = "none" | "hub" | "daylight" | "warm" | "night";

const CHORD_PROGRESSIONS: Record<Exclude<AmbientMood, "none">, number[][]> = {
  // Dreamy Fmaj7 -> Dm9 -> Bbmaj7 -> C6/9
  hub: [
    [174.61, 261.63, 329.63, 440.0, 523.25],
    [146.83, 220.0, 329.63, 349.23, 440.0],
    [116.54, 174.61, 293.66, 349.23, 440.0],
    [130.81, 196.0, 293.66, 329.63, 440.0],
  ],
  // Warm nostalgic Gmaj7 -> Em9 -> Cmaj7 -> D6
  daylight: [
    [196.0, 293.66, 369.99, 493.88, 587.33],
    [164.81, 246.94, 369.99, 392.0, 493.88],
    [130.81, 246.94, 329.63, 392.0, 493.88],
    [146.83, 220.0, 329.63, 369.99, 493.88],
  ],
  // Cozy intimate Cmaj9 -> Am9 -> Fmaj7 -> G6
  warm: [
    [130.81, 196.0, 293.66, 329.63, 493.88],
    [110.0, 196.0, 246.94, 261.63, 392.0],
    [174.61, 261.63, 329.63, 440.0, 523.25],
    [196.0, 293.66, 329.63, 493.88, 587.33],
  ],
  // Tranquil nocturnal Em9 -> Cmaj7 -> Am9 -> Bm7
  night: [
    [164.81, 246.94, 369.99, 392.0, 493.88],
    [130.81, 196.0, 246.94, 329.63, 493.88],
    [110.0, 164.81, 246.94, 261.63, 392.0],
    [123.47, 185.0, 220.0, 293.66, 440.0],
  ],
};

const AUDIO_PREFS_KEY = "olu_audio_prefs_v1";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private convolver: ConvolverNode | null = null;

  private musicTimer: number | null = null;
  private stepCounter = 0;
  private surfStop: (() => void) | null = null;
  private customAudio: HTMLAudioElement | null = null;
  private customAudioChecked = false;
  private customAudioAvailable = false;
  private customFadeRaf = 0;

  private currentMood: AmbientMood = "none";
  private enabled = true;
  private volume = 0.78;
  private ducked = false;
  private prefsLoaded = false;

  private loadPrefs(): void {
    if (this.prefsLoaded || typeof window === "undefined") return;
    this.prefsLoaded = true;
    try {
      const raw = window.localStorage.getItem(AUDIO_PREFS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { enabled?: unknown; volume?: unknown };
      if (typeof parsed.enabled === "boolean") {
        this.enabled = parsed.enabled;
      }
      if (typeof parsed.volume === "number" && Number.isFinite(parsed.volume)) {
        this.volume = Math.min(1, Math.max(0, parsed.volume));
      }
    } catch {
      // Ignore unavailable or malformed localStorage
    }
  }

  private savePrefs(): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        AUDIO_PREFS_KEY,
        JSON.stringify({ enabled: this.enabled, volume: this.volume })
      );
    } catch {
      // Ignore storage quota / private mode failures
    }
  }

  private getCustomTargetVolume(): number {
    if (!this.enabled) return 0;
    const base = 0.44 * this.volume;
    return this.ducked ? base * 0.2 : base;
  }

  private fadeCustomVolume(
    targetVol: number,
    durationMs = 450,
    onDone?: () => void
  ): void {
    if (typeof window === "undefined" || !this.customAudio) {
      onDone?.();
      return;
    }
    if (this.customFadeRaf) {
      cancelAnimationFrame(this.customFadeRaf);
      this.customFadeRaf = 0;
    }
    const audio = this.customAudio;
    const startVol = audio.volume;
    const start = performance.now();
    const clampedTarget = Math.min(1, Math.max(0, targetVol));

    const step = (now: number) => {
      const t = durationMs <= 0 ? 1 : Math.min(1, (now - start) / durationMs);
      audio.volume = startVol + (clampedTarget - startVol) * t;
      if (t < 1) {
        this.customFadeRaf = requestAnimationFrame(step);
      } else {
        this.customFadeRaf = 0;
        onDone?.();
      }
    };
    this.customFadeRaf = requestAnimationFrame(step);
  }

  public hydratePrefs(): { enabled: boolean; volume: number } {
    this.loadPrefs();
    return { enabled: this.enabled, volume: this.volume };
  }

  public getVolume(): number {
    this.loadPrefs();
    return this.volume;
  }

  public setVolume(nextVol: number): void {
    this.loadPrefs();
    this.volume = Math.min(1, Math.max(0, nextVol));
    this.savePrefs();

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(
        this.enabled ? 0.9 * this.volume : 0,
        now,
        0.08
      );
    }
    if (this.customAudio && this.enabled) {
      this.fadeCustomVolume(this.getCustomTargetVolume(), 180);
    }
  }

  private createHallImpulse(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 2.2);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2.8);
        data[i] = (Math.random() * 2 - 1) * decay * 0.45;
      }
    }
    return impulse;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    this.loadPrefs();
    if (!this.enabled) return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(
        0.9 * this.volume,
        this.ctx.currentTime + 0.45
      );
      this.masterGain.connect(this.ctx.destination);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = this.ducked ? 0.12 : 0.72;

      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.value = 0.65;

      this.wetGain = this.ctx.createGain();
      this.wetGain.gain.value = 0.48;

      this.convolver = this.ctx.createConvolver();
      this.convolver.buffer = this.createHallImpulse(this.ctx);

      this.musicBus.connect(this.dryGain);
      this.musicBus.connect(this.convolver);
      this.convolver.connect(this.wetGain);
      this.dryGain.connect(this.masterGain);
      this.wetGain.connect(this.masterGain);
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  private maybeProbeCustomTrack(): void {
    if (typeof window === "undefined" || this.customAudioChecked) return;
    this.customAudioChecked = true;
    this.loadPrefs();

    const candidates = [
      "/api/media/audio/background-music.mp3",
      "/assets/audio/background-music.mp3",
    ];
    const src = candidates.find((p) => Boolean(OPTIONAL_AUDIO_EXISTS[p]));
    if (!src) {
      this.customAudioAvailable = false;
      return;
    }

    this.customAudioAvailable = true;
    const audio = new Audio(src);
    audio.loop = true;
    audio.preload = "none";
    audio.volume = 0;
    this.customAudio = audio;
    if (this.enabled && this.currentMood !== "none") {
      this.stopProceduralMusic();
      void audio
        .play()
        .then(() => {
          this.fadeCustomVolume(this.getCustomTargetVolume(), 900);
        })
        .catch(() => {});
    }
  }

  public isCustomTrackAvailable(): boolean {
    return Boolean(
      OPTIONAL_AUDIO_EXISTS["/api/media/audio/background-music.mp3"] ||
        OPTIONAL_AUDIO_EXISTS["/assets/audio/background-music.mp3"]
    );
  }

  public isEnabled(): boolean {
    this.loadPrefs();
    return this.enabled;
  }

  public setEnabled(enabled: boolean): void {
    this.loadPrefs();
    this.enabled = enabled;
    this.savePrefs();

    if (this.customAudio) {
      if (enabled && this.currentMood !== "none") {
        void this.customAudio
          .play()
          .then(() => {
            this.fadeCustomVolume(this.getCustomTargetVolume(), 600);
          })
          .catch(() => {});
      } else {
        const audioRef = this.customAudio;
        this.fadeCustomVolume(0, 320, () => {
          if (!this.enabled) audioRef.pause();
        });
      }
    }

    if (!this.ctx || !this.masterGain) {
      return;
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(
      enabled ? 0.9 * this.volume : 0.0,
      now,
      0.12
    );
    if (!enabled) {
      this.stopProceduralMusic();
      this.stopNightSurf();
    } else if (this.currentMood !== "none" && !this.customAudioAvailable) {
      this.startProceduralMusic(this.currentMood);
      if (this.currentMood === "night") this.startNightSurf();
    }
  }

  public setDucked(ducked: boolean): void {
    this.ducked = ducked;
    if (this.customAudio && this.enabled) {
      this.fadeCustomVolume(this.getCustomTargetVolume(), 360);
    }
    if (!this.ctx || !this.musicBus || !this.enabled) return;
    const now = this.ctx.currentTime;
    this.musicBus.gain.setTargetAtTime(ducked ? 0.12 : 0.72, now, 0.28);
  }

  public setAmbientMood(mood: AmbientMood): void {
    this.currentMood = mood;
    this.maybeProbeCustomTrack();

    if (!this.enabled || mood === "none") {
      this.stopProceduralMusic();
      this.stopNightSurf();
      if (this.customAudio) this.customAudio.pause();
      return;
    }

    if (this.customAudioAvailable && this.customAudio) {
      this.stopProceduralMusic();
      if (this.customAudio.paused) {
        void this.customAudio.play().catch(() => {});
      }
      return;
    }

    if (!this.ctx || this.ctx.state !== "running") {
      return;
    }

    this.startProceduralMusic(mood);
    if (mood === "night") {
      this.startNightSurf();
    } else {
      this.stopNightSurf();
    }
  }

  public unlockFromGesture(): void {
    if (!this.enabled) return;
    this.maybeProbeCustomTrack();
    const ctx = this.ensureContext();
    if (this.customAudioAvailable && this.customAudio && this.currentMood !== "none") {
      if (this.customAudio.paused) {
        void this.customAudio.play().catch(() => {});
      }
      return;
    }
    if (ctx && this.currentMood !== "none" && this.musicTimer === null) {
      this.startProceduralMusic(this.currentMood);
      if (this.currentMood === "night") {
        this.startNightSurf();
      }
    }
  }

  /* ---------------------------------------------------------------------- */
  /*  Soft Felt-Piano & Music-Box Soundtrack                                */
  /* ---------------------------------------------------------------------- */

  private playFeltPianoNote(
    freq: number,
    velocity = 0.065,
    duration = 2.6,
    isMusicBox = false
  ): void {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus || !this.enabled) return;

    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, now);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(isMusicBox ? 2200 : 1250, now);
    filter.frequency.exponentialRampToValueAtTime(
      isMusicBox ? 680 : 320,
      now + Math.min(duration, 1.8)
    );

    const g1 = ctx.createGain();
    g1.gain.value = 0.78;
    const g2 = ctx.createGain();
    g2.gain.value = isMusicBox ? 0.28 : 0.14;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(velocity, now + (isMusicBox ? 0.01 : 0.024));
    env.gain.exponentialRampToValueAtTime(0.0004, now + duration);

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(filter);
    g2.connect(filter);
    filter.connect(env);
    env.connect(bus);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  private startProceduralMusic(_mood: Exclude<AmbientMood, "none">): void {
    void _mood;
    if (this.musicTimer !== null) return;
    if (typeof window === "undefined") return;

    const playNextBeat = () => {
      if (!this.enabled || this.currentMood === "none") return;
      const activeMood = this.currentMood;
      const progression = CHORD_PROGRESSIONS[activeMood];

      const bar = Math.floor(this.stepCounter / 8) % progression.length;
      const beat = this.stepCounter % 8;
      const chord = progression[bar];

      // Gentle left-hand arpeggiated felt-piano pattern
      if (beat === 0) {
        this.playFeltPianoNote(chord[0], 0.068, 3.4);
      } else if (beat === 1) {
        this.playFeltPianoNote(chord[1], 0.048, 2.7);
      } else if (beat === 2) {
        this.playFeltPianoNote(chord[2], 0.052, 2.6);
      } else if (beat === 3) {
        this.playFeltPianoNote(chord[3], 0.046, 2.4);
      } else if (beat === 4) {
        // Delicate melody / music-box upper note
        const top = chord[4] * (bar % 2 === 1 ? 2 : 1);
        this.playFeltPianoNote(top, 0.038, 2.5, bar % 2 === 1);
      } else if (beat === 6) {
        this.playFeltPianoNote(chord[2], 0.036, 2.1);
      }

      this.stepCounter += 1;
    };

    // Play immediately once on start, then continue at ~68 BPM eighth-note pulse (520ms)
    playNextBeat();
    this.musicTimer = window.setInterval(playNextBeat, 520);
  }

  private stopProceduralMusic(): void {
    if (this.musicTimer !== null && typeof window !== "undefined") {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private startNightSurf(): void {
    if (this.surfStop || !this.ctx || !this.musicBus) return;
    const ctx = this.ctx;
    const bufferSize = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.996 * b0 + w * 0.02;
      b1 = 0.98 * b1 + w * 0.02;
      data[i] = (b0 + b1) * 0.25;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 190;

    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.11;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 95;
    lfo.connect(lfoGain);
    lfoGain.connect(lp.frequency);

    const surfGain = ctx.createGain();
    surfGain.gain.value = 0.022;

    src.connect(lp);
    lp.connect(surfGain);
    surfGain.connect(this.musicBus);
    src.start();
    lfo.start();

    this.surfStop = () => {
      src.stop();
      lfo.stop();
      src.disconnect();
      lp.disconnect();
      lfo.disconnect();
      surfGain.disconnect();
    };
  }

  private stopNightSurf(): void {
    if (this.surfStop) {
      try {
        this.surfStop();
      } catch {
        // Ignore cleanup errors
      }
      this.surfStop = null;
    }
  }

  /* ---------------------------------------------------------------------- */
  /*  Tactile SFX                                                           */
  /* ---------------------------------------------------------------------- */

  public playDialTick(digit: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const len = Math.floor(ctx.sampleRate * 0.018);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1750 + digit * 85;
    bp.Q.value = 2.0;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.22, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now);

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(590 + digit * 30, now);
    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(0.065, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(oGain);
    oGain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  public playVaultError(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    [0, 0.11].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(idx === 0 ? 155 : 122, now + offset);
      osc.frequency.exponentialRampToValueAtTime(68, now + offset + 0.14);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.16, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.15);

      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.16);
    });
  }

  public playVaultUnlock(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
    notes.forEach((freq, i) => {
      const start = now + i * 0.085;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.11, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, start + 0.95);

      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 1.0);
    });
  }

  public playPortalChime(tone?: SceneThemeTone): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const pair =
      tone === "night"
        ? [392.0, 587.33]
        : tone === "dusk"
          ? [440.0, 659.25]
          : [523.25, 783.99];

    pair.forEach((freq, i) => {
      const start = now + i * 0.07;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.07, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, start + 0.72);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 0.75);
    });
  }

  public playHotspotPing(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(784, now);
    osc.frequency.exponentialRampToValueAtTime(987.77, now + 0.16);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.06, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  public playPhotoFlip(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const len = Math.floor(ctx.sampleRate * 0.05);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1400;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    src.connect(hp);
    hp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
  }

  public playBirthdayChord(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const notes = [392.0, 493.88, 587.33, 739.99, 987.77];
    notes.forEach((freq, i) => {
      const start = now + i * 0.1;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.085, start + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0008, start + 1.45);

      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 1.5);
    });
  }
}

export const soundEngine = new SoundEngine();

export function toneToAmbientMood(tone?: SceneThemeTone): AmbientMood {
  if (!tone) return "hub";
  if (tone === "night") return "night";
  if (tone === "daylight") return "daylight";
  return "warm";
}
