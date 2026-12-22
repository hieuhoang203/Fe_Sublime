export type AudioFxPreset =
  | "normal"
  | "slowed-reverb"
  | "nightcore"
  | "bass-boost"
  | "8d"
  | "vocal";

export interface AmbientLevels {
  rain: number; // 0..100
  cafe: number; // 0..100
  ocean: number; // 0..100
}

/**
 * Web Audio API Studio Engine:
 * - Real-time FX chain on HTMLAudioElement (EQ, Bass Boost, Reverb Delay, 8D Stereo Panning)
 * - Procedural Ambient Sound Mixer (Rain, Lo-fi Cafe Hum, Ocean Waves) with zero external audio dependencies
 */
export class AudioStudioEngine {
  private ctx: AudioContext | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private bassFilter: BiquadFilterNode | null = null;
  private vocalFilter: BiquadFilterNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private panner: StereoPannerNode | null = null;
  private eightDInterval: ReturnType<typeof setInterval> | null = null;
  private eightDPhase = 0;

  // Ambient nodes
  private rainGain: GainNode | null = null;
  private cafeGain: GainNode | null = null;
  private oceanGain: GainNode | null = null;
  private ambientInitialized = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public attachAudioElement(audioEl: HTMLAudioElement) {
    if (this.source) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      this.source = ctx.createMediaElementSource(audioEl);
      this.bassFilter = ctx.createBiquadFilter();
      this.bassFilter.type = "lowshelf";
      this.bassFilter.frequency.value = 110;
      this.bassFilter.gain.value = 0;

      this.vocalFilter = ctx.createBiquadFilter();
      this.vocalFilter.type = "peaking";
      this.vocalFilter.frequency.value = 2600;
      this.vocalFilter.Q.value = 1.2;
      this.vocalFilter.gain.value = 0;

      // Subtle Reverb/Echo send
      this.delayNode = ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.24;
      this.delayFeedback = ctx.createGain();
      this.delayFeedback.gain.value = 0.35;
      this.wetGain = ctx.createGain();
      this.wetGain.gain.value = 0;

      this.panner = ctx.createStereoPanner();
      this.panner.pan.value = 0;

      // Dry path: source -> bass -> vocal -> panner -> destination
      this.source.connect(this.bassFilter);
      this.bassFilter.connect(this.vocalFilter);
      this.vocalFilter.connect(this.panner);
      this.panner.connect(ctx.destination);

      // Wet reverb loop: vocal -> delay -> wetGain -> panner
      this.vocalFilter.connect(this.delayNode);
      this.delayNode.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      this.delayNode.connect(this.wetGain);
      this.wetGain.connect(this.panner);
    } catch {
      // Element already connected or CORS restricted
    }
  }

  public applyPreset(preset: AudioFxPreset, audioEl: HTMLAudioElement | null) {
    if (this.eightDInterval) {
      clearInterval(this.eightDInterval);
      this.eightDInterval = null;
    }

    if (audioEl) {
      audioEl.preservesPitch = preset !== "slowed-reverb" && preset !== "nightcore";
      if (preset === "slowed-reverb") {
        audioEl.playbackRate = 0.85;
      } else if (preset === "nightcore") {
        audioEl.playbackRate = 1.22;
      } else {
        audioEl.playbackRate = 1.0;
      }
    }

    if (!this.ctx || !this.bassFilter || !this.vocalFilter || !this.wetGain || !this.panner) {
      return;
    }

    const now = this.ctx.currentTime;
    this.bassFilter.gain.setTargetAtTime(
      preset === "bass-boost" ? 11 : preset === "slowed-reverb" ? 4 : 0,
      now,
      0.08
    );
    this.vocalFilter.gain.setTargetAtTime(preset === "vocal" ? 7 : 0, now, 0.08);
    this.wetGain.gain.setTargetAtTime(
      preset === "slowed-reverb" ? 0.32 : preset === "8d" ? 0.18 : 0,
      now,
      0.08
    );

    if (preset === "8d") {
      this.eightDInterval = setInterval(() => {
        if (!this.panner || !this.ctx) return;
        this.eightDPhase += 0.06;
        const pan = Math.sin(this.eightDPhase) * 0.85;
        this.panner.pan.setTargetAtTime(pan, this.ctx.currentTime, 0.05);
      }, 60);
    } else {
      this.panner.pan.setTargetAtTime(0, now, 0.08);
    }
  }

  private createNoiseBuffer(ctx: AudioContext, seconds = 3, brown = false): AudioBuffer {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (brown) {
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.2;
      } else {
        data[i] = white * 0.35;
      }
    }
    return buffer;
  }

  private ensureAmbientNodes() {
    if (this.ambientInitialized) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // 1. Rain (soft filtered white noise)
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = this.createNoiseBuffer(ctx, 4, false);
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.value = 1400;
    rainFilter.Q.value = 0.6;
    this.rainGain = ctx.createGain();
    this.rainGain.gain.value = 0;
    rainSrc.connect(rainFilter);
    rainFilter.connect(this.rainGain);
    this.rainGain.connect(ctx.destination);
    rainSrc.start();

    // 2. Cozy Cafe / Lo-fi Warm Hum (deep brown noise)
    const cafeSrc = ctx.createBufferSource();
    cafeSrc.buffer = this.createNoiseBuffer(ctx, 4, true);
    cafeSrc.loop = true;
    const cafeFilter = ctx.createBiquadFilter();
    cafeFilter.type = "lowpass";
    cafeFilter.frequency.value = 340;
    this.cafeGain = ctx.createGain();
    this.cafeGain.gain.value = 0;
    cafeSrc.connect(cafeFilter);
    cafeFilter.connect(this.cafeGain);
    this.cafeGain.connect(ctx.destination);
    cafeSrc.start();

    // 3. Ocean Waves (brown noise modulated by slow LFO)
    const oceanSrc = ctx.createBufferSource();
    oceanSrc.buffer = this.createNoiseBuffer(ctx, 5, true);
    oceanSrc.loop = true;
    const oceanFilter = ctx.createBiquadFilter();
    oceanFilter.type = "lowpass";
    oceanFilter.frequency.value = 600;
    const waveLfo = ctx.createOscillator();
    waveLfo.frequency.value = 0.14;
    const waveLfoGain = ctx.createGain();
    waveLfoGain.gain.value = 260;
    waveLfo.connect(waveLfoGain);
    waveLfoGain.connect(oceanFilter.frequency);
    waveLfo.start();
    this.oceanGain = ctx.createGain();
    this.oceanGain.gain.value = 0;
    oceanSrc.connect(oceanFilter);
    oceanFilter.connect(this.oceanGain);
    this.oceanGain.connect(ctx.destination);
    oceanSrc.start();

    this.ambientInitialized = true;
  }

  public setAmbientLevels(levels: AmbientLevels) {
    const anyActive = levels.rain > 0 || levels.cafe > 0 || levels.ocean > 0;
    if (anyActive) {
      this.ensureAmbientNodes();
    }
    if (!this.ctx || !this.ambientInitialized) return;
    const now = this.ctx.currentTime;
    this.rainGain?.gain.setTargetAtTime((levels.rain / 100) * 0.25, now, 0.1);
    this.cafeGain?.gain.setTargetAtTime((levels.cafe / 100) * 0.35, now, 0.1);
    this.oceanGain?.gain.setTargetAtTime((levels.ocean / 100) * 0.3, now, 0.1);
  }
}
