/**
 * Procedural Web Audio API sound synthesizer for Metro Station simulation.
 * Zero external audio files, 100% synthesized in code.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  
  // Ambient nodes
  private streetAmbientNode: AudioNode | null = null;
  private stationAmbientNode: AudioNode | null = null;
  private trainRumbleNode: { osc: OscillatorNode; filter: BiquadFilterNode; gain: GainNode } | null = null;
  private isInitialized = false;

  public init() {
    if (this.isInitialized && this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.8, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
      this.ambientGain.connect(this.masterGain);

      this.startAmbientGenerators();
      this.isInitialized = true;
    } catch (e) {
      console.warn('AudioContext failed to initialize', e);
    }
  }

  public resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.8, this.ctx.currentTime, 0.05);
    }
  }

  public isSoundMuted(): boolean {
    return this.isMuted;
  }

  private startAmbientGenerators() {
    if (!this.ctx || !this.ambientGain) return;

    // Pink/Brown noise for deep cavernous underground room tone
    const bufferSize = 2 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 1.5; // boost
    }

    const whiteNoiseSource = this.ctx.createBufferSource();
    whiteNoiseSource.buffer = noiseBuffer;
    whiteNoiseSource.loop = true;

    const ambientFilter = this.ctx.createBiquadFilter();
    ambientFilter.type = 'lowpass';
    ambientFilter.frequency.setValueAtTime(180, this.ctx.currentTime);

    const filterGain = this.ctx.createGain();
    filterGain.gain.setValueAtTime(0.25, this.ctx.currentTime);

    whiteNoiseSource.connect(ambientFilter);
    ambientFilter.connect(filterGain);
    filterGain.connect(this.ambientGain);

    whiteNoiseSource.start(0);
    this.stationAmbientNode = filterGain;

    // Train tunnel rumble synthesizer
    const rumbleOsc = this.ctx.createOscillator();
    rumbleOsc.type = 'triangle';
    rumbleOsc.frequency.setValueAtTime(45, this.ctx.currentTime);

    const rumbleFilter = this.ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.setValueAtTime(90, this.ctx.currentTime);

    const rumbleGain = this.ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.0, this.ctx.currentTime); // silent until train moves

    rumbleOsc.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(this.ambientGain);
    rumbleOsc.start(0);

    this.trainRumbleNode = { osc: rumbleOsc, filter: rumbleFilter, gain: rumbleGain };
  }

  public setTrainSound(speedRatio: number, distanceRatio: number) {
    if (!this.ctx || !this.trainRumbleNode) return;
    const targetGain = Math.max(0, Math.min(0.6, speedRatio * 0.4 * (1 - Math.min(1, distanceRatio))));
    const targetFreq = 40 + speedRatio * 65;
    this.trainRumbleNode.gain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.1);
    this.trainRumbleNode.osc.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.1);
  }

  public playFootstep(surfaceType: 'concrete' | 'metal' | 'train' = 'concrete') {
    if (this.isMuted || !this.ctx || !this.sfxGain) return;
    this.resume();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;

    if (surfaceType === 'metal') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320 + Math.random() * 40, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.08);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    } else if (surfaceType === 'train') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140 + Math.random() * 20, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.06);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180 + Math.random() * 30, now);
      osc.frequency.exponentialRampToValueAtTime(50, now + 0.07);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    }

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playTurnstileBeep() {
    if (this.isMuted || !this.ctx || !this.sfxGain) return;
    this.resume();
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(1480, now);
    gain1.gain.setValueAtTime(0.15, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc1.connect(gain1);
    gain1.connect(this.sfxGain);
    osc1.start(now);
    osc1.stop(now + 0.09);

    // Second higher pip
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1960, now + 0.08);
    gain2.gain.setValueAtTime(0.18, now + 0.08);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc2.connect(gain2);
    gain2.connect(this.sfxGain);
    osc2.start(now + 0.08);
    osc2.stop(now + 0.19);
  }

  public playDoorChime() {
    if (this.isMuted || !this.ctx || !this.sfxGain) return;
    this.resume();
    const now = this.ctx.currentTime;

    // Chime tone 1 (high)
    const o1 = this.ctx.createOscillator();
    const g1 = this.ctx.createGain();
    o1.type = 'sine';
    o1.frequency.setValueAtTime(880, now);
    g1.gain.setValueAtTime(0.2, now);
    g1.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    o1.connect(g1);
    g1.connect(this.sfxGain);
    o1.start(now);
    o1.stop(now + 0.5);

    // Chime tone 2 (lower)
    const o2 = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(659.25, now + 0.35); // E5
    g2.gain.setValueAtTime(0.2, now + 0.35);
    g2.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    o2.connect(g2);
    g2.connect(this.sfxGain);
    o2.start(now + 0.35);
    o2.stop(now + 0.9);
  }

  public playTrainBrake() {
    if (this.isMuted || !this.ctx || !this.sfxGain) return;
    this.resume();
    const now = this.ctx.currentTime;

    // High pitched brake squeal
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(2600, now);
    osc.frequency.exponentialRampToValueAtTime(1400, now + 1.8);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.Q.setValueAtTime(12, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.4);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 2.1);
  }

  public playAirRelease() {
    if (this.isMuted || !this.ctx || !this.sfxGain) return;
    this.resume();
    const now = this.ctx.currentTime;

    // Noise burst for pneumatic brake hiss
    const bufferSize = this.ctx.sampleRate * 0.8;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.25));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1200, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(now);
  }

  public playStationJingle() {
    if (this.isMuted || !this.ctx || !this.sfxGain) return;
    this.resume();
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.22);
      gain.gain.setValueAtTime(0.15, now + idx * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.22 + 0.5);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + idx * 0.22);
      osc.stop(now + idx * 0.22 + 0.55);
    });
  }

  // Iconic convenience store entrance door chime (Famima / Circle K style chime)
  public playConvenienceStoreChime() {
    if (this.isMuted || !this.ctx || !this.sfxGain) return;
    this.resume();
    const now = this.ctx.currentTime;
    // F#4, D4, A3, D4, E4, A4, E4, F#4, E4, A3, D4
    const notes = [
      { f: 369.99, t: 0.00, d: 0.25 },
      { f: 293.66, t: 0.22, d: 0.25 },
      { f: 220.00, t: 0.44, d: 0.3 },
      { f: 293.66, t: 0.68, d: 0.25 },
      { f: 329.63, t: 0.90, d: 0.25 },
      { f: 440.00, t: 1.12, d: 0.45 },
      { f: 329.63, t: 1.48, d: 0.25 },
      { f: 369.99, t: 1.70, d: 0.25 },
      { f: 329.63, t: 1.92, d: 0.25 },
      { f: 220.00, t: 2.14, d: 0.3 },
      { f: 293.66, t: 2.38, d: 0.5 },
    ];
    notes.forEach((n) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      gain.gain.setValueAtTime(0.18, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.05);
    });
  }

  // Dual rail click-clack during high-speed cruising
  public playRailClick() {
    if (this.isMuted || !this.ctx || !this.sfxGain) return;
    this.resume();
    const now = this.ctx.currentTime;
    [0, 0.08].forEach((offset) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now + offset);
      osc.frequency.exponentialRampToValueAtTime(60, now + offset + 0.05);
      gain.gain.setValueAtTime(0.12, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.05);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.06);
    });
  }
}

export const sound = new SoundEngine();
