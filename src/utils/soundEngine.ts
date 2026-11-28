"use client";

import type { SceneThemeTone } from "@/src/types";

export type AmbientMood = "none" | "hub" | "daylight" | "warm" | "night";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientStop: (() => void) | null = null;
  private currentMood: AmbientMood = "none";
  private enabled = true;
  private ducked = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.enabled) return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.0;
      this.ambientGain.connect(this.masterGain);
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!this.ctx || !this.masterGain || !this.ambientGain) {
      if (enabled && this.currentMood !== "none") {
        // Ambient will activate smoothly on next user gesture
      }
      return;
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(enabled ? 0.85 : 0.0, now, 0.06);
    if (!enabled) {
      this.stopAmbientNodes();
    } else if (this.currentMood !== "none") {
      this.startAmbientNodes(this.currentMood);
    }
  }

  public setDucked(ducked: boolean): void {
    this.ducked = ducked;
    if (!this.ctx || !this.ambientGain || !this.enabled) return;
    const now = this.ctx.currentTime;
    const target =
      this.currentMood === "none" ? 0 : ducked ? 0.004 : 0.032;
    this.ambientGain.gain.setTargetAtTime(target, now, 0.25);
  }

  public setAmbientMood(mood: AmbientMood): void {
    if (mood === this.currentMood && this.ambientStop) return;
    this.currentMood = mood;

    if (!this.enabled || mood === "none") {
      this.stopAmbientNodes();
      return;
    }

    if (!this.ctx || this.ctx.state !== "running") {
      return;
    }

    this.startAmbientNodes(mood);
  }

  public unlockFromGesture(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (ctx && this.currentMood !== "none" && !this.ambientStop) {
      this.startAmbientNodes(this.currentMood);
    }
  }

  private stopAmbientNodes(): void {
    if (this.ambientStop) {
      try {
        this.ambientStop();
      } catch {
        // Ignore cleanup errors
      }
      this.ambientStop = null;
    }
  }

  private startAmbientNodes(mood: Exclude<AmbientMood, "none">): void {
    this.stopAmbientNodes();
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain) return;

    const now = ctx.currentTime;
    const targetGain = this.ducked ? 0.004 : 0.032;
    this.ambientGain.gain.setValueAtTime(0.0001, now);
    this.ambientGain.gain.exponentialRampToValueAtTime(targetGain, now + 1.2);

    if (mood === "night") {
      // Soft Mediterranean night surf via filtered pink-ish noise modulated by a slow wave LFO
      const bufferSize = ctx.sampleRate * 3;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.06) * 0.45;
      }

      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 340;

      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.14;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      src.connect(filter);
      filter.connect(this.ambientGain);
      src.start();
      lfo.start();

      this.ambientStop = () => {
        src.stop();
        lfo.stop();
        src.disconnect();
        filter.disconnect();
        lfo.disconnect();
      };
      return;
    }

    // Ultra-soft warm harmonic pad shimmer (Hub / Daylight / Warm interior)
    const freqs =
      mood === "daylight"
        ? [196.0, 293.66, 392.0]
        : mood === "warm"
          ? [174.61, 261.63, 329.63]
          : [164.81, 246.94, 329.63];

    const oscs: OscillatorNode[] = [];
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 520;
    padFilter.connect(this.ambientGain);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? "sine" : "triangle";
      osc.frequency.value = f;
      osc.detune.value = (idx - 1) * 4;
      const g = ctx.createGain();
      g.gain.value = idx === 0 ? 0.42 : 0.24;
      osc.connect(g);
      g.connect(padFilter);
      osc.start();
      oscs.push(osc);
    });

    this.ambientStop = () => {
      oscs.forEach((o) => {
        o.stop();
        o.disconnect();
      });
      padFilter.disconnect();
    };
  }

  /* ---------------------------------------------------------------------- */
  /*  Tactile SFX                                                           */
  /* ---------------------------------------------------------------------- */

  public playDialTick(digit: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // 1. Short crisp mechanical click burst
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
    bp.frequency.value = 1800 + digit * 90;
    bp.Q.value = 2.2;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.24, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now);

    // 2. Subtle brass tumbler ping
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(620 + digit * 34, now);
    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(0.08, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(oGain);
    oGain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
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
      g.gain.setValueAtTime(0.18, now + offset);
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

    // Golden celesta/harp major-9th arpeggio
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
    notes.forEach((freq, i) => {
      const start = now + i * 0.085;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.14, start + 0.02);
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
      g.gain.linearRampToValueAtTime(0.09, start + 0.02);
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
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.18);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.015);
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

    const len = Math.floor(ctx.sampleRate * 0.055);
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
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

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
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.09, start + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0008, start + 1.4);

      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 1.45);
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
