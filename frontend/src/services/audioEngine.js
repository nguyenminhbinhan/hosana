import { getSafeAudioUrl } from '../utils/safeUrl';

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
    this.playbackMode = null; // 'audio' | 'synth' | null
    this.trackInterval = null;
    this.progressInterval = null;
    this.trackStep = 0;

    this.progress = { currentTime: 0, duration: 0 };

    this.htmlAudio = null;
    this.mediaSourceMap = new WeakMap();
    this.useSyntheticSpectrum = false;

    this.previewNodes = new Set();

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
      isPlayingTrack: this.isPlayingTrack,
      playbackMode: this.playbackMode,
      progress: {
        currentTime: this.progress.currentTime,
        duration: this.progress.duration
      }
    };
  }

  registerPreviewNode(sourceNode, ampNode) {
    const entry = { sourceNode, ampNode };
    this.previewNodes.add(entry);
    sourceNode.onended = () => {
      this.previewNodes.delete(entry);
    };
  }

  stopPreviews() {
    if (this.previewNodes.size === 0) return;
    const now = this.ctx ? this.ctx.currentTime : 0;

    this.previewNodes.forEach(({ sourceNode, ampNode }) => {
      try {
        if (ampNode && this.ctx) {
          ampNode.gain.cancelScheduledValues(now);
          ampNode.gain.setValueAtTime(Math.max(0.0001, ampNode.gain.value), now);
          ampNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
        }
        sourceNode.stop(now + 0.05);
      } catch {
        // Ignore nodes already stopped
      }
    });

    this.previewNodes.clear();
  }

  playTone(
    freq,
    {
      type = 'triangle',
      startOffset = 0,
      duration = 0.9,
      gain = 0.22,
      cutoff = 2800,
      isPreview = false
    } = {}
  ) {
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

    if (isPreview) {
      this.registerPreviewNode(osc, amp);
    }

    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  playNoiseHit({
    startOffset = 0,
    duration = 0.14,
    filterType = 'highpass',
    freq = 5500,
    gain = 0.18,
    isPreview = false
  } = {}) {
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

    if (isPreview) {
      this.registerPreviewNode(source, amp);
    }

    source.start(now);
    source.stop(now + duration + 0.02);
  }

  playInstrumentPreview(profile = 'acoustic') {
    this.stopTrackAndPreviews();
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
          cutoff: 2400,
          isPreview: true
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
          cutoff: 1900,
          isPreview: true
        });
      });
      this.playTone(659.25, {
        type: 'sine',
        startOffset: 0.45,
        duration: 1.5,
        gain: 0.14,
        cutoff: 3200,
        isPreview: true
      });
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
          cutoff: 3400,
          isPreview: true
        });
        this.playTone(n * 2, {
          type: 'sine',
          startOffset: idx * 0.08,
          duration: 0.65,
          gain: 0.05,
          cutoff: 4200,
          isPreview: true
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
          cutoff: 1450,
          isPreview: true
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
          cutoff: 680,
          isPreview: true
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
        this.registerPreviewNode(osc, amp);
        osc.start(now);
        osc.stop(now + 0.28);
      };

      [0, 0.5, 0.875].forEach(triggerKick);
      [0.25, 0.75, 1.25].forEach((offset) => {
        this.playNoiseHit({
          startOffset: offset,
          duration: 0.16,
          filterType: 'bandpass',
          freq: 1800,
          gain: 0.24,
          isPreview: true
        });
        this.playTone(185, {
          type: 'triangle',
          startOffset: offset,
          duration: 0.1,
          gain: 0.14,
          cutoff: 900,
          isPreview: true
        });
      });
      [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1.0, 1.125, 1.25].forEach((offset) => {
        this.playNoiseHit({
          startOffset: offset,
          duration: 0.055,
          filterType: 'highpass',
          freq: 7200,
          gain: 0.1,
          isPreview: true
        });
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
        cutoff: 2200,
        isPreview: true
      });
    });
  }

  stopAmbient() {
    if (!this.ambientActive || !this.ambientNodes) return false;
    const ctx = this.ctx;
    const oldNodes = this.ambientNodes;

    if (ctx) {
      const now = ctx.currentTime;
      try {
        oldNodes.master.gain.setValueAtTime(oldNodes.master.gain.value, now);
        oldNodes.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      } catch {
        // ignore
      }
      setTimeout(() => {
        oldNodes.oscillators.forEach((osc) => {
          try {
            osc.stop();
          } catch {
            // ignore already stopped
          }
        });
      }, 700);
    } else {
      oldNodes.oscillators.forEach((osc) => {
        try {
          osc.stop();
        } catch {
          // ignore
        }
      });
    }

    this.ambientNodes = null;
    this.ambientActive = false;
    this.notify();
    return false;
  }

  toggleAmbient() {
    const ctx = this.ensureContext();

    if (this.ambientActive && this.ambientNodes) {
      return this.stopAmbient();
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

  clearTrackTimers() {
    if (this.trackInterval) {
      clearInterval(this.trackInterval);
      this.trackInterval = null;
    }
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
      this.progressInterval = null;
    }
  }

  syncHtmlAudioProgress(notify = true) {
    if (!this.htmlAudio) return;
    const currentTime = Number.isFinite(this.htmlAudio.currentTime)
      ? this.htmlAudio.currentTime
      : 0;
    const duration = Number.isFinite(this.htmlAudio.duration)
      ? this.htmlAudio.duration
      : 0;
    this.progress = { currentTime, duration };
    if (notify) {
      this.notify();
    }
  }

  startProgressPolling() {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
    }
    this.progressInterval = setInterval(() => {
      if (this.htmlAudio && this.isPlayingTrack) {
        this.syncHtmlAudioProgress(true);
      }
    }, 250);
  }

  attachHtmlAudioEvents(audio) {
    audio.onloadedmetadata = () => this.syncHtmlAudioProgress(true);
    audio.ondurationchange = () => this.syncHtmlAudioProgress(true);
    audio.ontimeupdate = () => this.syncHtmlAudioProgress(true);
    audio.onended = () => {
      this.stopTrack();
    };
  }

  pauseTrack() {
    this.clearTrackTimers();

    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.syncHtmlAudioProgress(false);
    }

    this.isPlayingTrack = false;
    this.notify();
  }

  stopTrack() {
    this.clearTrackTimers();

    if (this.htmlAudio) {
      this.htmlAudio.onloadedmetadata = null;
      this.htmlAudio.ondurationchange = null;
      this.htmlAudio.ontimeupdate = null;
      this.htmlAudio.onended = null;
      this.htmlAudio.pause();
      try {
        this.htmlAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.htmlAudio = null;
    }

    this.useSyntheticSpectrum = false;
    this.isPlayingTrack = false;
    this.currentTrack = null;
    this.playbackMode = null;
    this.trackStep = 0;
    this.progress = { currentTime: 0, duration: 0 };
    this.notify();
  }

  stopTrackAndPreviews() {
    this.stopTrack();
    this.stopPreviews();
  }

  stopAll() {
    this.stopTrackAndPreviews();
    this.stopAmbient();
  }

  seekTo(seconds) {
    if (!this.htmlAudio || !Number.isFinite(seconds)) return;
    const rawDuration = Number.isFinite(this.htmlAudio.duration)
      ? this.htmlAudio.duration
      : this.progress.duration;
    const clamped =
      rawDuration > 0 ? Math.max(0, Math.min(seconds, rawDuration)) : Math.max(0, seconds);
    try {
      this.htmlAudio.currentTime = clamped;
    } catch {
      return;
    }
    this.progress = {
      currentTime: clamped,
      duration: rawDuration || 0
    };
    this.notify();
  }

  startSynthesizedLoop(track, preserveStep = false) {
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
    if (!preserveStep) {
      this.trackStep = 0;
    }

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
      this.pauseTrack();
      return this.getState();
    }

    if (isSameTrack && !this.isPlayingTrack) {
      this.stopPreviews();
      this.ensureContext();
      if (this.htmlAudio && this.playbackMode === 'audio') {
        try {
          await this.htmlAudio.play();
          this.isPlayingTrack = true;
          this.startProgressPolling();
          this.notify();
          return this.getState();
        } catch {
          // fall through to fresh playback if resume fails
        }
      } else if (this.playbackMode === 'synth') {
        this.startSynthesizedLoop(this.currentTrack, true);
        this.isPlayingTrack = true;
        this.notify();
        return this.getState();
      }
    }

    this.stopTrackAndPreviews();
    this.ensureContext();
    this.currentTrack = track;
    this.progress = { currentTime: 0, duration: 0 };

    const audioUrl = getSafeAudioUrl(track.audioUrl || '');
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

        this.attachHtmlAudioEvents(audio);
        this.htmlAudio = audio;
        this.playbackMode = 'audio';
        await audio.play();
        this.isPlayingTrack = true;
        this.syncHtmlAudioProgress(false);
        this.startProgressPolling();
        this.notify();
        return this.getState();
      } catch {
        // Fallback to direct HTMLAudio without crossOrigin or synth loop
        try {
          const plainAudio = new Audio(audioUrl);
          this.attachHtmlAudioEvents(plainAudio);
          this.htmlAudio = plainAudio;
          this.playbackMode = 'audio';
          this.useSyntheticSpectrum = true;
          await plainAudio.play();
          this.isPlayingTrack = true;
          this.syncHtmlAudioProgress(false);
          this.startProgressPolling();
          this.notify();
          return this.getState();
        } catch {
          this.htmlAudio = null;
          this.useSyntheticSpectrum = false;
        }
      }
    }

    this.playbackMode = 'synth';
    this.startSynthesizedLoop(track, false);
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
