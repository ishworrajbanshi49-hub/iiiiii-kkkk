import type { ModelId } from '../three/batteryAndRouterModels';

export type ModelAudioEvent =
  | { type: 'enter'; modelId: ModelId }
  | { type: 'activate'; modelId: ModelId; active: boolean }
  | { type: 'explode'; modelId: ModelId; exploded: boolean }
  | { type: 'dispose'; modelId?: ModelId };

interface ActiveSession {
  modelId: ModelId;
  masterBus: GainNode;
  oneShotNodes: Set<AudioNode>;
  oneShotSources: Set<AudioScheduledSourceNode>;
  loopBus: GainNode | null;
  loopNodes: Set<AudioNode>;
  loopSources: Set<AudioScheduledSourceNode>;
  loopTimers: Set<number>;
  isActive: boolean;
  isExploded: boolean;
}

export class ModelSoundEngine extends EventTarget {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;

  private whiteNoiseBuf: AudioBuffer | null = null;
  private pinkNoiseBuf: AudioBuffer | null = null;
  private crackleBuf: AudioBuffer | null = null;

  private session: ActiveSession | null = null;
  private unlockHandlerBound: () => void;
  private audioListenerBound: (evt: Event) => void;
  private disposed = false;

  constructor() {
    super();

    this.unlockHandlerBound = () => {
      this.unlock();
    };

    this.audioListenerBound = (evt: Event) => {
      const detail = (evt as CustomEvent<ModelAudioEvent>).detail;
      if (!detail || this.disposed) return;
      switch (detail.type) {
        case 'enter':
          this.handleModelEnter(detail.modelId);
          break;
        case 'activate':
          this.handleModelActivation(detail.modelId, detail.active);
          break;
        case 'explode':
          this.handleExplodeState(detail.modelId, detail.exploded);
          break;
        case 'dispose':
          this.disposeActiveModelAudio();
          break;
      }
    };

    this.addEventListener('model-audio', this.audioListenerBound);
    if (typeof window !== 'undefined') {
      window.addEventListener('pointerdown', this.unlockHandlerBound, { passive: true });
      window.addEventListener('keydown', this.unlockHandlerBound, { passive: true });
      window.addEventListener('touchstart', this.unlockHandlerBound, { passive: true });
    }
  }

  emit(detail: ModelAudioEvent): void {
    if (this.disposed) return;
    this.dispatchEvent(new CustomEvent<ModelAudioEvent>('model-audio', { detail }));
  }

  unlock(): void {
    if (this.disposed) return;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.disposed || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.18;

      const master = ctx.createGain();
      master.gain.value = 0.72;

      compressor.connect(master);
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.compressor = compressor;
      this.masterGain = master;

      this.buildNoiseBuffers(ctx);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private buildNoiseBuffers(ctx: AudioContext): void {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 2;

    // 1. White noise buffer (muzzle blasts, sparks, steam, airflow)
    const white = ctx.createBuffer(1, length, sampleRate);
    const whiteData = white.getChannelData(0);
    for (let i = 0; i < length; i++) {
      whiteData[i] = Math.random() * 2 - 1;
    }
    this.whiteNoiseBuf = white;

    // 2. Pink-filtered noise buffer (wind, fans, engine exhaust, flame rumble)
    const pink = ctx.createBuffer(1, length, sampleRate);
    const pinkData = pink.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.0168980;
      pinkData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    }
    this.pinkNoiseBuf = pink;

    // 3. Crackle impulse buffer (butane flame flutter, heater coil, electrical fizzle)
    const crackle = ctx.createBuffer(1, length, sampleRate);
    const crackleData = crackle.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const r = Math.random();
      crackleData[i] = r > 0.994 ? (Math.random() * 2 - 1) * 0.95 : (Math.random() * 2 - 1) * 0.03;
    }
    this.crackleBuf = crackle;
  }

  private createSession(modelId: ModelId): ActiveSession | null {
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return null;

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(1, ctx.currentTime);
    bus.connect(this.compressor);

    const session: ActiveSession = {
      modelId,
      masterBus: bus,
      oneShotNodes: new Set(),
      oneShotSources: new Set(),
      loopBus: null,
      loopNodes: new Set(),
      loopSources: new Set(),
      loopTimers: new Set(),
      isActive: false,
      isExploded: false
    };
    this.session = session;
    return session;
  }

  private ensureSession(modelId: ModelId): ActiveSession | null {
    if (this.session && this.session.modelId === modelId) {
      return this.session;
    }
    this.disposeActiveModelAudio();
    return this.createSession(modelId);
  }

  private handleModelEnter(modelId: ModelId): void {
    this.disposeActiveModelAudio();
    const s = this.createSession(modelId);
    if (!s || !this.ctx) return;

    this.playEnterSound(s, modelId);
  }

  private handleModelActivation(modelId: ModelId, active: boolean): void {
    const s = this.ensureSession(modelId);
    if (!s || !this.ctx) return;
    if (s.isActive === active) return;

    s.isActive = active;
    if (active) {
      this.stopLoopOnly(s);
      this.startActiveLoopAndOnSound(s, modelId);
    } else {
      this.stopLoopOnly(s);
      this.playDeactivationSound(s, modelId);
    }
  }

  private handleExplodeState(modelId: ModelId, exploded: boolean): void {
    const s = this.ensureSession(modelId);
    if (!s || !this.ctx) return;
    if (s.isExploded === exploded) return;
    s.isExploded = exploded;

    if (exploded) {
      this.playFilteredNoiseBurst(s, false, this.pinkNoiseBuf, 420, 1.4, 0.22, 0.14, 1.6, 1300);
      this.playToneSweep(s, false, 'sine', 220, 440, 0.16, 0.08);
    } else {
      this.playFilteredNoiseBurst(s, false, this.pinkNoiseBuf, 980, 1.2, 0.16, 0.11, 1.4, 280);
      this.playToneSweep(s, false, 'sine', 340, 170, 0.12, 0.06);
    }
  }

  private stopLoopOnly(s: ActiveSession): void {
    for (const timerId of s.loopTimers) {
      window.clearInterval(timerId);
      window.clearTimeout(timerId);
    }
    s.loopTimers.clear();

    const ctx = this.ctx;
    const bus = s.loopBus;
    const sources = Array.from(s.loopSources);
    const nodes = Array.from(s.loopNodes);
    s.loopSources.clear();
    s.loopNodes.clear();
    s.loopBus = null;

    if (ctx && bus) {
      const now = ctx.currentTime;
      try {
        bus.gain.cancelScheduledValues(now);
        bus.gain.setValueAtTime(bus.gain.value, now);
        bus.gain.linearRampToValueAtTime(0.0001, now + 0.035);
      } catch {
        // ignore
      }
      window.setTimeout(() => {
        for (const src of sources) {
          try {
            src.stop();
          } catch {
            // already stopped
          }
          try {
            src.disconnect();
          } catch {
            // ignore
          }
        }
        for (const n of nodes) {
          try {
            n.disconnect();
          } catch {
            // ignore
          }
        }
        try {
          bus.disconnect();
        } catch {
          // ignore
        }
      }, 45);
    } else {
      for (const src of sources) {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // ignore
        }
      }
      for (const n of nodes) {
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      }
    }
  }

  disposeActiveModelAudio(): void {
    const s = this.session;
    if (!s) return;
    this.session = null;

    this.stopLoopOnly(s);

    const ctx = this.ctx;
    const oneShots = Array.from(s.oneShotSources);
    const nodes = Array.from(s.oneShotNodes);
    const bus = s.masterBus;
    s.oneShotSources.clear();
    s.oneShotNodes.clear();

    if (ctx) {
      const now = ctx.currentTime;
      try {
        bus.gain.cancelScheduledValues(now);
        bus.gain.setValueAtTime(bus.gain.value, now);
        bus.gain.linearRampToValueAtTime(0.0001, now + 0.025);
      } catch {
        // ignore
      }
      window.setTimeout(() => {
        for (const src of oneShots) {
          try {
            src.stop();
          } catch {
            // already stopped
          }
          try {
            src.disconnect();
          } catch {
            // ignore
          }
        }
        for (const n of nodes) {
          try {
            n.disconnect();
          } catch {
            // ignore
          }
        }
        try {
          bus.disconnect();
        } catch {
          // ignore
        }
      }, 35);
    } else {
      for (const src of oneShots) {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // ignore
        }
      }
      for (const n of nodes) {
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      }
      try {
        bus.disconnect();
      } catch {
        // ignore
      }
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.disposeActiveModelAudio();
    this.removeEventListener('model-audio', this.audioListenerBound);
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointerdown', this.unlockHandlerBound);
      window.removeEventListener('keydown', this.unlockHandlerBound);
      window.removeEventListener('touchstart', this.unlockHandlerBound);
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.compressor = null;
    this.whiteNoiseBuf = null;
    this.pinkNoiseBuf = null;
    this.crackleBuf = null;
  }

  // -------------------------------------------------------------------------
  // Low-level Synthesis Helpers
  // -------------------------------------------------------------------------

  private getLoopBus(s: ActiveSession): GainNode | null {
    const ctx = this.ctx;
    if (!ctx) return null;
    if (!s.loopBus) {
      const bus = ctx.createGain();
      bus.gain.setValueAtTime(1, ctx.currentTime);
      bus.connect(s.masterBus);
      s.loopBus = bus;
    }
    return s.loopBus;
  }

  private getTargetBus(s: ActiveSession, inLoop: boolean): GainNode | null {
    return inLoop ? this.getLoopBus(s) : s.masterBus;
  }

  private trackSource(s: ActiveSession, inLoop: boolean, src: AudioScheduledSourceNode): void {
    const set = inLoop ? s.loopSources : s.oneShotSources;
    set.add(src);
    src.onended = () => {
      set.delete(src);
      try {
        src.disconnect();
      } catch {
        // ignore
      }
    };
  }

  private trackNode(s: ActiveSession, inLoop: boolean, node: AudioNode): void {
    (inLoop ? s.loopNodes : s.oneShotNodes).add(node);
  }

  private playToneSweep(
    s: ActiveSession,
    inLoop: boolean,
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    duration: number,
    peakGain: number,
    delay = 0
  ): void {
    const ctx = this.ctx;
    const target = this.getTargetBus(s, inLoop);
    if (!ctx || !target) return;

    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(18, startFreq), t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(18, endFreq), t0 + duration);

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(peakGain, t0 + Math.min(0.014, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(gain);
    gain.connect(target);

    this.trackSource(s, inLoop, osc);
    this.trackNode(s, inLoop, gain);

    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  private playMetallicPing(
    s: ActiveSession,
    inLoop: boolean,
    freqs: number[],
    duration: number,
    peakGain: number,
    delay = 0
  ): void {
    for (let i = 0; i < freqs.length; i++) {
      this.playToneSweep(
        s,
        inLoop,
        i % 2 === 0 ? 'sine' : 'triangle',
        freqs[i],
        freqs[i] * 0.992,
        duration / (1 + i * 0.25),
        peakGain / (i + 1),
        delay
      );
    }
  }

  private playFilteredNoiseBurst(
    s: ActiveSession,
    inLoop: boolean,
    buffer: AudioBuffer | null,
    startFreq: number,
    q: number,
    duration: number,
    peakGain: number,
    filterTypeOrDelay: number = 1,
    endFreq?: number,
    delay = 0
  ): void {
    const ctx = this.ctx;
    const target = this.getTargetBus(s, inLoop);
    if (!ctx || !target || !buffer) return;

    const actualDelay = endFreq !== undefined ? delay : 0;
    const t0 = ctx.currentTime + actualDelay;

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(startFreq, t0);
    if (endFreq !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + duration);
    }
    filter.Q.value = q;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(peakGain, t0 + Math.min(0.012, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(target);

    this.trackSource(s, inLoop, src);
    this.trackNode(s, inLoop, filter);
    this.trackNode(s, inLoop, gain);

    const randomOffset = Math.random() * Math.max(0.1, buffer.duration - 0.2);
    src.start(t0, randomOffset, duration + 0.02);
    void filterTypeOrDelay;
  }

  private playLowpassNoiseBurst(
    s: ActiveSession,
    inLoop: boolean,
    buffer: AudioBuffer | null,
    cutoff: number,
    duration: number,
    peakGain: number,
    delay = 0
  ): void {
    const ctx = this.ctx;
    const target = this.getTargetBus(s, inLoop);
    if (!ctx || !target || !buffer) return;

    const t0 = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, t0);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(peakGain, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(target);

    this.trackSource(s, inLoop, src);
    this.trackNode(s, inLoop, filter);
    this.trackNode(s, inLoop, gain);

    src.start(t0, Math.random() * 0.8, duration + 0.02);
  }

  private startContinuousNoiseLoop(
    s: ActiveSession,
    buffer: AudioBuffer | null,
    filterType: BiquadFilterType,
    freq: number,
    q: number,
    gainLevel: number,
    rampSec = 0.22,
    lfoRate = 0,
    lfoDepth = 0
  ): void {
    const ctx = this.ctx;
    const target = this.getTargetBus(s, true);
    if (!ctx || !target || !buffer) return;

    const t0 = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, t0);
    filter.Q.value = q;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainLevel, t0 + rampSec);

    if (lfoRate > 0 && lfoDepth > 0) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = lfoRate;
      lfoGain.gain.value = lfoDepth;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      this.trackSource(s, true, lfo);
      this.trackNode(s, true, lfoGain);
      lfo.start(t0);
    }

    src.connect(filter);
    filter.connect(gain);
    gain.connect(target);

    this.trackSource(s, true, src);
    this.trackNode(s, true, filter);
    this.trackNode(s, true, gain);

    src.start(t0, Math.random() * 0.5);
  }

  private startContinuousToneLoop(
    s: ActiveSession,
    type: OscillatorType,
    startFreq: number,
    targetFreq: number,
    rampSec: number,
    gainLevel: number,
    lfoRate = 0,
    lfoDepth = 0
  ): void {
    const ctx = this.ctx;
    const target = this.getTargetBus(s, true);
    if (!ctx || !target) return;

    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(18, startFreq), t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(18, targetFreq), t0 + rampSec);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = Math.max(400, targetFreq * 5);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainLevel, t0 + Math.min(0.25, rampSec * 0.6));

    if (lfoRate > 0 && lfoDepth > 0) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = lfoRate;
      lfoGain.gain.value = lfoDepth;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      this.trackSource(s, true, lfo);
      this.trackNode(s, true, lfoGain);
      lfo.start(t0);
    }

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(target);

    this.trackSource(s, true, osc);
    this.trackNode(s, true, filter);
    this.trackNode(s, true, gain);

    osc.start(t0);
  }

  // -------------------------------------------------------------------------
  // Per-Model Enter Stage Sounds
  // -------------------------------------------------------------------------

  private playEnterSound(s: ActiveSession, modelId: ModelId): void {
    switch (modelId) {
      case 'battery':
        this.playToneSweep(s, false, 'sine', 110, 48, 0.14, 0.22);
        this.playMetallicPing(s, false, [2400, 3850], 0.08, 0.12, 0.03);
        break;
      case 'router':
        this.playToneSweep(s, false, 'triangle', 150, 62, 0.11, 0.16);
        this.playToneSweep(s, false, 'sine', 780, 1180, 0.07, 0.09, 0.05);
        break;
      case 'motor':
        this.playToneSweep(s, false, 'triangle', 95, 38, 0.18, 0.26);
        this.playMetallicPing(s, false, [680, 1120], 0.14, 0.11, 0.01);
        break;
      case 'generator':
        this.playToneSweep(s, false, 'sawtooth', 76, 28, 0.22, 0.24);
        this.playLowpassNoiseBurst(s, false, this.pinkNoiseBuf, 420, 0.16, 0.18);
        break;
      case 'lighter':
        // Zippo metallic lid clink-open
        this.playMetallicPing(s, false, [2680, 4180, 6450], 0.22, 0.18);
        this.playFilteredNoiseBurst(s, false, this.whiteNoiseBuf, 3400, 3.2, 0.04, 0.12);
        break;
      case 'torch':
        this.playToneSweep(s, false, 'triangle', 260, 110, 0.09, 0.16);
        this.playMetallicPing(s, false, [1820, 2940], 0.09, 0.12, 0.02);
        break;
      case 'mp5':
        // Stamped steel charging handle clack-rack
        this.playFilteredNoiseBurst(s, false, this.whiteNoiseBuf, 2100, 2.2, 0.05, 0.24);
        this.playMetallicPing(s, false, [1450, 2850], 0.09, 0.15, 0.01);
        this.playFilteredNoiseBurst(s, false, this.whiteNoiseBuf, 2600, 2.8, 0.05, 0.22, 1, 1800, 0.09);
        this.playToneSweep(s, false, 'triangle', 190, 85, 0.08, 0.2, 0.09);
        break;
      case 'mp40':
        // Vintage heavy steel open-bolt clank
        this.playMetallicPing(s, false, [1180, 2190, 3420], 0.14, 0.18);
        this.playToneSweep(s, false, 'sawtooth', 165, 62, 0.11, 0.2);
        this.playFilteredNoiseBurst(s, false, this.whiteNoiseBuf, 1600, 1.8, 0.07, 0.2, 1, 900, 0.08);
        break;
      case 'riceCooker':
        this.playToneSweep(s, false, 'sine', 135, 58, 0.14, 0.2);
        this.playMetallicPing(s, false, [1580, 3160], 0.18, 0.1, 0.02);
        break;
      case 'fan':
        this.playToneSweep(s, false, 'sine', 140, 56, 0.12, 0.18);
        this.playFilteredNoiseBurst(s, false, this.pinkNoiseBuf, 650, 1.4, 0.14, 0.08);
        break;
      case 'smartBulb':
        this.playMetallicPing(s, false, [1960, 2940, 3920], 0.2, 0.11);
        break;
      case 'heater':
        this.playToneSweep(s, false, 'triangle', 160, 66, 0.13, 0.19);
        this.playMetallicPing(s, false, [980, 1740], 0.11, 0.09, 0.02);
        break;
      case 'airPurifier':
        this.playToneSweep(s, false, 'sine', 128, 52, 0.13, 0.18);
        this.playToneSweep(s, false, 'sine', 520, 780, 0.09, 0.07, 0.04);
        break;
      case 'boyGirl':
      case 'boy':
      case 'girl':
        // Soft footsteps + warm breath whoosh
        this.playLowpassNoiseBurst(s, false, this.pinkNoiseBuf, 260, 0.11, 0.16);
        this.playToneSweep(s, false, 'sine', modelId === 'girl' ? 280 : 196, modelId === 'girl' ? 370 : 262, 0.16, 0.07, 0.04);
        this.playLowpassNoiseBurst(s, false, this.pinkNoiseBuf, 220, 0.1, 0.12, 0.12);
        break;
    }
  }

  // -------------------------------------------------------------------------
  // Per-Model Activation Loops (10-Finger Gesture ON)
  // -------------------------------------------------------------------------

  private triggerGunShot(s: ActiveSession, kind: 'mp5' | 'mp40'): void {
    if (!this.ctx || !s.isActive) return;
    const isMp5 = kind === 'mp5';
    const jitter = (Math.random() - 0.5) * 0.07;

    // 1. Punchy sub-bass muzzle thump
    this.playToneSweep(
      s,
      true,
      'triangle',
      isMp5 ? 172 * (1 + jitter) : 134 * (1 + jitter),
      isMp5 ? 40 : 32,
      isMp5 ? 0.06 : 0.088,
      isMp5 ? 0.36 : 0.42
    );

    // 2. Sharp supersonic crack & propellant blast
    this.playFilteredNoiseBurst(
      s,
      true,
      this.whiteNoiseBuf,
      isMp5 ? 2550 : 1720,
      isMp5 ? 1.0 : 0.88,
      isMp5 ? 0.072 : 0.098,
      isMp5 ? 0.38 : 0.44,
      1,
      isMp5 ? 620 : 390
    );

    // 3. Metallic bolt cycle clack + brass casing tinkle
    this.playMetallicPing(
      s,
      true,
      isMp5 ? [3150, 4900] : [1880, 3220],
      0.032,
      isMp5 ? 0.075 : 0.1,
      0.014
    );
    this.playMetallicPing(
      s,
      true,
      isMp5 ? [5200 + Math.random() * 600] : [4400 + Math.random() * 500],
      0.045,
      0.025,
      0.065
    );
  }

  private startActiveLoopAndOnSound(s: ActiveSession, modelId: ModelId): void {
    switch (modelId) {
      case 'lighter': {
        // 1. Flint wheel scrape + spark
        this.playFilteredNoiseBurst(s, true, this.whiteNoiseBuf, 4300, 2.4, 0.068, 0.3, 1, 6600);
        this.playMetallicPing(s, true, [3850, 5600], 0.075, 0.15);
        // 2. Butane gas ignition whoosh
        this.playFilteredNoiseBurst(s, true, this.pinkNoiseBuf, 540, 1.05, 0.24, 0.32, 1, 210, 0.045);
        // 3. Continuous warm butane flame flutter + crackle loop
        this.startContinuousNoiseLoop(s, this.pinkNoiseBuf, 'bandpass', 250, 0.82, 0.18, 0.18, 6.2, 55);
        this.startContinuousNoiseLoop(s, this.crackleBuf, 'highpass', 1800, 0.7, 0.1, 0.25);
        const flameFlicker = () => {
          if (!s.isActive) return;
          this.playFilteredNoiseBurst(
            s,
            true,
            this.pinkNoiseBuf,
            320 + Math.random() * 140,
            1.1,
            0.16,
            0.075,
            1,
            200
          );
        };
        const flickerId = window.setInterval(flameFlicker, 310);
        s.loopTimers.add(flickerId);
        break;
      }

      case 'torch': {
        // Tactile mechanical tail-cap click + regulated LED hum
        this.playMetallicPing(s, true, [2200, 4400], 0.045, 0.18);
        this.playFilteredNoiseBurst(s, true, this.whiteNoiseBuf, 3200, 3.0, 0.025, 0.22);
        this.playToneSweep(s, true, 'sine', 380, 920, 0.16, 0.07, 0.02);
        this.startContinuousToneLoop(s, 'sine', 960, 1280, 0.25, 0.022, 3.0, 0.004);
        this.startContinuousNoiseLoop(s, this.pinkNoiseBuf, 'bandpass', 1100, 1.4, 0.025, 0.3);
        break;
      }

      case 'mp5': {
        // Crisp rapid submachine gun fire loop (~780 RPM -> 78ms cycle)
        this.triggerGunShot(s, 'mp5');
        const id = window.setInterval(() => {
          this.triggerGunShot(s, 'mp5');
        }, 78);
        s.loopTimers.add(id);
        break;
      }

      case 'mp40': {
        // Heavier WWII open-bolt 9mm automatic fire loop (~500 RPM -> 122ms cycle)
        this.triggerGunShot(s, 'mp40');
        const id = window.setInterval(() => {
          this.triggerGunShot(s, 'mp40');
        }, 122);
        s.loopTimers.add(id);
        break;
      }

      case 'motor': {
        // Continuous electric motor hum & spinning armature whir ("भिनभिन")
        this.startContinuousToneLoop(s, 'triangle', 44, 152, 0.65, 0.16, 18.0, 0.018);
        this.startContinuousToneLoop(s, 'sawtooth', 88, 304, 0.65, 0.055, 18.0, 0.008);
        this.startContinuousToneLoop(s, 'sine', 132, 456, 0.7, 0.028);
        this.startContinuousNoiseLoop(s, this.pinkNoiseBuf, 'bandpass', 620, 1.4, 0.11, 0.5, 12.0, 45);
        break;
      }

      case 'generator': {
        // Recoil crank + combustion catch -> steady diesel engine chug + 50Hz alternator hum
        this.playFilteredNoiseBurst(s, true, this.whiteNoiseBuf, 950, 1.6, 0.14, 0.18);
        this.playToneSweep(s, true, 'sawtooth', 42, 72, 0.24, 0.18, 0.08);
        this.startContinuousToneLoop(s, 'sawtooth', 48, 62, 0.45, 0.16, 15.5, 0.065);
        this.startContinuousToneLoop(s, 'sine', 96, 124, 0.45, 0.09, 15.5, 0.03);
        this.startContinuousNoiseLoop(s, this.pinkNoiseBuf, 'lowpass', 320, 0.9, 0.18, 0.4, 15.5, 65);
        break;
      }

      case 'battery': {
        // DC high-voltage boot chirp + steady power hum + plasma ion crackle
        this.playToneSweep(s, true, 'sine', 420, 1260, 0.18, 0.11);
        this.startContinuousToneLoop(s, 'sine', 95, 110, 0.35, 0.085, 2.5, 0.01);
        this.startContinuousToneLoop(s, 'triangle', 220, 220, 0.35, 0.035);
        this.startContinuousNoiseLoop(s, this.crackleBuf, 'bandpass', 2600, 1.2, 0.055, 0.4);
        break;
      }

      case 'router': {
        // Wi-Fi boot chime + periodic packet telemetry chirps
        this.playToneSweep(s, true, 'sine', 587, 880, 0.11, 0.09);
        this.playToneSweep(s, true, 'sine', 880, 1318, 0.14, 0.09, 0.09);
        this.startContinuousToneLoop(s, 'sine', 180, 180, 0.3, 0.018);
        const pingData = () => {
          if (!s.isActive) return;
          const f = 1450 + Math.random() * 900;
          this.playToneSweep(s, true, 'sine', f, f * 1.18, 0.035, 0.025);
        };
        const id = window.setInterval(pingData, 260);
        s.loopTimers.add(id);
        break;
      }

      case 'riceCooker': {
        // Cook lever click + ding -> simmering boil + warm steam hiss + periodic steam valve bursts
        this.playMetallicPing(s, true, [1320, 2640], 0.24, 0.14);
        this.startContinuousNoiseLoop(s, this.whiteNoiseBuf, 'bandpass', 3100, 1.1, 0.095, 0.55, 1.6, 260);
        this.startContinuousNoiseLoop(s, this.pinkNoiseBuf, 'lowpass', 420, 0.8, 0.085, 0.55);
        const bubble = () => {
          if (!s.isActive) return;
          const f = 260 + Math.random() * 340;
          this.playToneSweep(s, true, 'sine', f, f * 1.65, 0.055, 0.048);
        };
        const steamPuff = () => {
          if (!s.isActive) return;
          this.playFilteredNoiseBurst(s, true, this.whiteNoiseBuf, 3600, 1.4, 0.42, 0.14, 1, 2400);
          this.playToneSweep(s, true, 'sine', 1950, 1680, 0.38, 0.025);
        };
        const bubbleId = window.setInterval(bubble, 230);
        const steamId = window.setInterval(steamPuff, 2100);
        s.loopTimers.add(bubbleId);
        s.loopTimers.add(steamId);
        break;
      }

      case 'fan': {
        // Continuous electric fan humming ("भिनभिन") + smooth aerodynamic blade airflow loop
        this.playMetallicPing(s, true, [1950, 3200], 0.04, 0.11);
        this.startContinuousNoiseLoop(s, this.pinkNoiseBuf, 'bandpass', 420, 0.72, 0.25, 0.55, 7.2, 110);
        this.startContinuousToneLoop(s, 'triangle', 48, 96, 0.65, 0.085, 7.2, 0.015);
        this.startContinuousToneLoop(s, 'sine', 96, 192, 0.65, 0.032, 7.2, 0.006);
        break;
      }

      case 'smartBulb': {
        // Relay click + luminous glass harmonic chord
        this.playMetallicPing(s, true, [2400], 0.03, 0.1);
        this.playToneSweep(s, true, 'sine', 523.25, 523.25, 0.45, 0.08, 0.02);
        this.playToneSweep(s, true, 'sine', 659.25, 659.25, 0.45, 0.07, 0.06);
        this.playToneSweep(s, true, 'sine', 783.99, 783.99, 0.5, 0.07, 0.1);
        this.startContinuousToneLoop(s, 'sine', 523.25, 523.25, 0.4, 0.02, 2.2, 0.004);
        break;
      }

      case 'heater': {
        // Thermostat relay clunk -> thermal coil crackle + warm blower airflow
        this.playMetallicPing(s, true, [920, 1850], 0.06, 0.16);
        this.playToneSweep(s, true, 'triangle', 140, 72, 0.08, 0.16);
        this.startContinuousNoiseLoop(s, this.pinkNoiseBuf, 'lowpass', 360, 0.8, 0.18, 0.45);
        this.startContinuousNoiseLoop(s, this.crackleBuf, 'bandpass', 2400, 1.0, 0.065, 0.4);
        break;
      }

      case 'airPurifier': {
        // Modern soft touch chime -> ultra-smooth laminar HEPA airflow
        this.playToneSweep(s, true, 'sine', 660, 990, 0.16, 0.085);
        this.startContinuousNoiseLoop(s, this.pinkNoiseBuf, 'bandpass', 580, 0.65, 0.19, 0.65, 1.2, 40);
        this.startContinuousToneLoop(s, 'sine', 64, 118, 0.65, 0.035);
        break;
      }

      case 'boyGirl':
      case 'boy':
      case 'girl': {
        // Realistic rhythmic lub-dub heartbeat loop + gentle soft breath air
        const playHeartbeat = () => {
          if (!s.isActive) return;
          // Lub
          this.playToneSweep(s, true, 'sine', 96, 44, 0.12, 0.34);
          this.playLowpassNoiseBurst(s, true, this.pinkNoiseBuf, 140, 0.09, 0.12);
          // Dub
          this.playToneSweep(s, true, 'sine', 82, 38, 0.095, 0.24, 0.19);
        };
        playHeartbeat();
        const hbId = window.setInterval(playHeartbeat, 840);
        s.loopTimers.add(hbId);
        this.startContinuousNoiseLoop(s, this.pinkNoiseBuf, 'bandpass', 380, 0.7, 0.045, 0.6, 0.28, 90);
        break;
      }
    }
  }

  // -------------------------------------------------------------------------
  // Per-Model Deactivation Sounds (OFF)
  // -------------------------------------------------------------------------

  private playDeactivationSound(s: ActiveSession, modelId: ModelId): void {
    switch (modelId) {
      case 'lighter':
        // Zippo metallic lid snap shut + snuff puff
        this.playFilteredNoiseBurst(s, false, this.pinkNoiseBuf, 700, 1.2, 0.08, 0.14, 1, 220);
        this.playMetallicPing(s, false, [2350, 3920, 5800], 0.16, 0.18, 0.02);
        break;
      case 'torch':
        this.playMetallicPing(s, false, [2050, 3900], 0.04, 0.15);
        this.playFilteredNoiseBurst(s, false, this.whiteNoiseBuf, 2800, 2.8, 0.022, 0.18);
        break;
      case 'mp5':
      case 'mp40':
        // Bolt lock click + echo tail
        this.playMetallicPing(s, false, [1600, 2900], 0.07, 0.13);
        this.playLowpassNoiseBurst(s, false, this.pinkNoiseBuf, 540, 0.18, 0.12);
        break;
      case 'motor':
        this.playToneSweep(s, false, 'triangle', 174, 34, 0.48, 0.15);
        break;
      case 'generator':
        this.playToneSweep(s, false, 'sawtooth', 62, 24, 0.42, 0.16);
        this.playLowpassNoiseBurst(s, false, this.pinkNoiseBuf, 240, 0.35, 0.14);
        break;
      case 'riceCooker':
        // Classic keep-warm pop-ding!
        this.playMetallicPing(s, false, [1568, 2352], 0.35, 0.15);
        break;
      case 'fan':
        this.playMetallicPing(s, false, [1750], 0.035, 0.09);
        this.playFilteredNoiseBurst(s, false, this.pinkNoiseBuf, 440, 0.9, 0.42, 0.14, 1, 140);
        break;
      case 'smartBulb':
        this.playMetallicPing(s, false, [2100], 0.03, 0.08);
        this.playToneSweep(s, false, 'sine', 659.25, 392, 0.18, 0.06);
        break;
      case 'heater':
        this.playMetallicPing(s, false, [860, 1640], 0.055, 0.13);
        this.playFilteredNoiseBurst(s, false, this.pinkNoiseBuf, 340, 0.9, 0.28, 0.1, 1, 120);
        break;
      case 'airPurifier':
        this.playToneSweep(s, false, 'sine', 880, 520, 0.18, 0.075);
        this.playFilteredNoiseBurst(s, false, this.pinkNoiseBuf, 520, 0.8, 0.32, 0.1, 1, 160);
        break;
      case 'battery':
        this.playToneSweep(s, false, 'sine', 340, 95, 0.22, 0.09);
        break;
      case 'router':
        this.playToneSweep(s, false, 'sine', 880, 520, 0.14, 0.07);
        break;
      case 'boyGirl':
      case 'boy':
      case 'girl':
        this.playToneSweep(s, false, 'sine', 240, 140, 0.22, 0.08);
        this.playLowpassNoiseBurst(s, false, this.pinkNoiseBuf, 280, 0.22, 0.08);
        break;
    }
  }
}
