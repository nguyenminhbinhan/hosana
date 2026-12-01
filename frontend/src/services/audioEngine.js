import { getSafeUrl } from '../utils/safeUrl';

class HosanaAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.compressor = null;

    this.ambientNodes = null;
    this.ambientActive = false;

    this.currentTrack = null;
    this.isPlayingTrack = false;
    this.trackInterval = null;
    this.trackStep = 0;

    this.htmlAudio = null;
    this.mediaSourceMap = new WeakMap();
    this.useSyntheticSpectrum = false;

    this.listeners = new Set();
    this.spectrumBuffer = new Uint8Array(64);
  }

  ensureContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      throw new Error('Trình duyệt không hỗ trợ Web Audio API.');
    }

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -16;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.72;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.82;

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.spectrumBuffer = new Uint8Array(this.analyser.frequencyBinCount);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener(this.getState());
    return () => this.listeners.delete(listener);
  }

  notify() {
    const snapshot = this.getState();
    this.listeners.forEach((cb) => cb(snapshot));
  }

  getState() {
    return {
      ambientActive: this.ambientActive,
      currentTrackId: this.currentTrack?.id || null,
      currentTrack: this.currentTrack,
      isPlayingTrack: this.isPlayingTrack
    };
  }

  playTone(freq, { type = 'triangle', startOffset = 0, duration = 0.9, gain = 0.22, cutoff = 2800 } = {}) {
    const ctx = this.ensureContext();
    const now = ctx.currentTime + startOffset;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(240, cutoff * 0.35), now + duration);

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(amp);
    amp.connect(this.compressor);

    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  playNoiseHit({ startOffset = 0, duration = 0.14, filterType = 'highpass', freq = 5500, gain = 0.18 } = {}) {
    const ctx = this.ensureContext();
    const now = ctx.currentTime + startOffset;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, now);

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(amp);
    amp.connect(this.compressor);

    source.start(now);
    source.stop(now + duration + 0.02);
  }

  playInstrumentPreview(profile = 'acoustic') {
    const normalized = String(profile || 'acoustic').toLowerCase();
    this.ensureContext();

    if (normalized === 'acoustic') {
      const notes = [196.0, 246.94, 293.66, 369.99, 440.0, 587.33];
      notes.forEach((n, idx) => {
        this.playTone(n, {
          type: 'triangle',
          startOffset: idx * 0.11,
          duration: 1.35,
          gain: 0.2,
          cutoff: 2400
        });
      });
      return;
    }

    if (normalized === 'electric') {
      const chord = [220.0, 277.18, 329.63, 415.3, 493.88];
      chord.forEach((n, idx) => {
        this.playTone(n, {
          type: 'sawtooth',
          startOffset: idx * 0.07,
          duration: 1.7,
          gain: 0.11,
          cutoff: 1900
        });
      });
      this.playTone(659.25, { type: 'sine', startOffset: 0.45, duration: 1.5, gain: 0.14, cutoff: 3200 });
      return;
    }

    if (normalized === 'piano') {
      const voicing = [261.63, 329.63, 392.0, 493.88, 587.33];
      voicing.forEach((n, idx) => {
        this.playTone(n, {
          type: 'triangle',
          startOffset: idx * 0.08,
          duration: 1.8,
          gain: 0.18,
          cutoff: 3400
        });
        this.playTone(n * 2, {
          type: 'sine',
          startOffset: idx * 0.08,
          duration: 0.65,
          gain: 0.05,
          cutoff: 4200
        });
      });
      return;
    }

    if (normalized === 'synth') {
      const pad = [146.83, 220.0, 261.63, 329.63, 440.0];
      pad.forEach((n) => {
        this.playTone(n, {
          type: 'sawtooth',
          startOffset: 0,
          duration: 2.3,
          gain: 0.09,
          cutoff: 1450
        });
      });
      return;
    }

    if (normalized === 'bass') {
      const bassline = [
        [73.42, 0, 0.42],
        [73.42, 0.42, 0.25],
        [110.0, 0.72, 0.35],
        [98.0, 1.1, 0.55],
        [82.41, 1.65, 0.7]
      ];
      bassline.forEach(([freq, offset, dur]) => {
        this.playTone(freq, {
          type: 'triangle',
          startOffset: offset,
          duration: dur,
          gain: 0.32,
          cutoff: 680
        });
      });
      return;
    }

    if (normalized === 'drums') {
      const ctx = this.ensureContext();
      const triggerKick = (offset) => {
        const now = ctx.currentTime + offset;
        const osc = ctx.createOscillator();
        const amp = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
        amp.gain.setValueAtTime(0.48, now);
        amp.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.connect(amp);
        amp.connect(this.compressor);
        osc.start(now);
        osc.stop(now + 0.28);
      };

      [0, 0.5, 0.875].forEach(triggerKick);
      [0.25, 0.75, 1.25].forEach((offset) => {
        this.playNoiseHit({ startOffset: offset, duration: 0.16, filterType: 'bandpass', freq: 1800, gain: 0.24 });
        this.playTone(185, { type: 'triangle', startOffset: offset, duration: 0.1, gain: 0.14, cutoff: 900 });
      });
      [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1.0, 1.125, 1.25].forEach((offset) => {
        this.playNoiseHit({ startOffset: offset, duration: 0.055, filterType: 'highpass', freq: 7200, gain: 0.1 });
      });
      return;
    }

    // mic / vocal tube warmth preview
    const vocalFormant = [220.0, 329.63, 440.0, 523.25];
    vocalFormant.forEach((n, idx) => {
      this.playTone(n, {
        type: 'sine',
        startOffset: idx * 0.06,
        duration: 1.9,
        gain: 0.14,
        cutoff: 2200
      });
    });
  }

  toggleAmbient() {
    const ctx = this.ensureContext();

    if (this.ambientActive && this.ambientNodes) {
      const now = ctx.currentTime;
      this.ambientNodes.master.gain.setValueAtTime(this.ambientNodes.master.gain.value, now);
      this.ambientNodes.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      const oldNodes = this.ambientNodes;
      setTimeout(() => {
        oldNodes.oscillators.forEach((osc) => {
          try {
            osc.stop();
          } catch {
            // ignore already stopped
          }
        });
      }, 700);
      this.ambientNodes = null;
      this.ambientActive = false;
      this.notify();
      return false;
    }

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.16, now + 1.4);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, now);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.12;
    lfoGain.gain.value = 240;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const drones = [
      { freq: 73.42, type: 'sine', gain: 0.35 },
      { freq: 110.0, type: 'triangle', gain: 0.2 },
      { freq: 146.83, type: 'sine', gain: 0.16 },
      { freq: 220.0, type: 'sawtooth', gain: 0.06 }
    ];

    const oscillators = [lfo];
    drones.forEach(({ freq, type, gain }) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      oscGain.gain.value = gain;
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start(now);
      oscillators.push(osc);
    });

    lfo.start(now);
    filter.connect(master);
    master.connect(this.compressor);

    this.ambientNodes = { master, oscillators };
    this.ambientActive = true;
    this.notify();
    return true;
  }

  stopTrack() {
    if (this.trackInterval) {
      clearInterval(this.trackInterval);
      this.trackInterval = null;
    }

    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio.currentTime = 0;
    }

    this.useSyntheticSpectrum = false;
    this.isPlayingTrack = false;
    this.currentTrack = null;
    this.notify();
  }

  startSynthesizedLoop(track) {
    const mode = String(track?.mode || 'ambient').toLowerCase();
    const bpm = Number(track?.bpm) > 40 ? Number(track.bpm) : 80;
    const stepMs = Math.max(280, Math.round((60 / bpm) * 1000));

    const progressions = {
      ambient: [
        [146.83, 220.0, 261.63, 329.63],
        [130.81, 196.0, 246.94, 293.66],
        [116.54, 174.61, 220.0, 261.63],
        [110.0, 164.81, 220.0, 277.18]
      ],
      acoustic: [
        [196.0, 246.94, 293.66, 369.99],
        [164.81, 246.94, 293.66, 392.0],
        [130.81, 196.0, 246.94, 329.63],
        [146.83, 220.0, 293.66, 369.99]
      ],
      electric: [
        [220.0, 261.63, 329.63, 440.0],
        [174.61, 220.0, 261.63, 349.23],
        [196.0, 246.94, 293.66, 392.0],
        [164.81, 196.0, 246.94, 329.63]
      ],
      piano: [
        [174.61, 220.0, 261.63, 329.63],
        [146.83, 174.61, 220.0, 293.66],
        [130.81, 164.81, 196.0, 246.94],
        [196.0, 246.94, 293.66, 392.0]
      ],
      synth: [
        [146.83, 220.0, 293.66, 349.23],
        [116.54, 174.61, 233.08, 293.66],
        [130.81, 196.0, 261.63, 329.63],
        [110.0, 164.81, 220.0, 277.18]
      ]
    };

    const chords = progressions[mode] || progressions.ambient;
    this.trackStep = 0;

    const triggerStep = () => {
      const chordIdx = Math.floor(this.trackStep / 4) % chords.length;
      const beatInBar = this.trackStep % 4;
      const chord = chords[chordIdx];

      if (beatInBar === 0) {
        this.playTone(chord[0] * 0.5, {
          type: 'sine',
          duration: (stepMs / 1000) * 3.6,
          gain: 0.22,
          cutoff: 520
        });
      }

      const note = chord[beatInBar % chord.length];
      this.playTone(note, {
        type: mode === 'electric' || mode === 'synth' ? 'sawtooth' : 'triangle',
        duration: (stepMs / 1000) * 1.9,
        gain: mode === 'synth' ? 0.1 : 0.16,
        cutoff: mode === 'ambient' ? 1400 : 2400
      });

      if (beatInBar === 2) {
        this.playTone(chord[(beatInBar + 1) % chord.length] * 1.5, {
          type: 'sine',
          startOffset: 0.08,
          duration: (stepMs / 1000) * 1.4,
          gain: 0.08,
          cutoff: 2800
        });
      }

      this.trackStep += 1;
    };

    triggerStep();
    this.trackInterval = setInterval(triggerStep, stepMs);
  }

  async toggleTrack(track) {
    if (!track) return this.getState();

    const isSameTrack = this.currentTrack && this.currentTrack.id === track.id;
    if (isSameTrack && this.isPlayingTrack) {
      this.stopTrack();
      return this.getState();
    }

    this.stopTrack();
    this.ensureContext();
    this.currentTrack = track;

    const audioUrl = getSafeUrl(track.audioUrl || '');
    if (audioUrl) {
      try {
        const audio = new Audio();
        audio.crossOrigin = 'anonymous';
        audio.src = audioUrl;

        try {
          if (!this.mediaSourceMap.has(audio)) {
            const source = this.ctx.createMediaElementSource(audio);
            source.connect(this.masterGain);
            this.mediaSourceMap.set(audio, source);
          }
          this.useSyntheticSpectrum = false;
        } catch {
          this.useSyntheticSpectrum = true;
        }

        audio.onended = () => {
          this.stopTrack();
        };

        this.htmlAudio = audio;
        await audio.play();
        this.isPlayingTrack = true;
        this.notify();
        return this.getState();
      } catch {
        // Fallback to direct HTMLAudio without crossOrigin or synth loop
        try {
          const plainAudio = new Audio(audioUrl);
          plainAudio.onended = () => this.stopTrack();
          this.htmlAudio = plainAudio;
          this.useSyntheticSpectrum = true;
          await plainAudio.play();
          this.isPlayingTrack = true;
          this.notify();
          return this.getState();
        } catch {
          this.useSyntheticSpectrum = false;
        }
      }
    }

    this.startSynthesizedLoop(track);
    this.isPlayingTrack = true;
    this.notify();
    return this.getState();
  }

  getSpectrumData() {
    if (!this.analyser) {
      this.spectrumBuffer.fill(8);
      return this.spectrumBuffer;
    }

    if (this.useSyntheticSpectrum && this.isPlayingTrack) {
      const t = performance.now() / 160;
      for (let i = 0; i < this.spectrumBuffer.length; i += 1) {
        const wave = Math.sin(t + i * 0.38) * 0.5 + 0.5;
        const pulse = Math.cos(t * 0.7 - i * 0.19) * 0.5 + 0.5;
        const decay = Math.max(0.25, 1 - i / this.spectrumBuffer.length);
        this.spectrumBuffer[i] = Math.round((45 + wave * 110 + pulse * 85) * decay);
      }
      return this.spectrumBuffer;
    }

    this.analyser.getByteFrequencyData(this.spectrumBuffer);
    return this.spectrumBuffer;
  }
}

export const audioEngine = new HosanaAudioEngine();
export default audioEngine;
