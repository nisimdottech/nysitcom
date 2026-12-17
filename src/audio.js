export class AudioController {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.musicPlaying = false;
    this._musicTimer = null;
    this._step = 0;
  }

  _ensureCtx() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.7;
    this.master.connect(this.ctx.destination);
    return this.ctx;
  }

  unlock() {
    this._ensureCtx();
  }

  isMuted() {
    return this.muted;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.7, this.ctx.currentTime, 0.04);
    }
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  _tone({ freq = 440, endFreq = null, type = 'sine', dur = 0.14, gain = 0.16, delay = 0 } = {}) {
    if (this.muted) return;
    const ctx = this._ensureCtx();
    if (!ctx || !this.master) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(gain, now + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(amp);
    amp.connect(this.master);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  _noise({ dur = 0.2, gain = 0.08, lowpass = 1200, highpass = 200, delay = 0 } = {}) {
    if (this.muted) return;
    const ctx = this._ensureCtx();
    if (!ctx || !this.master) return;

    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = highpass;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = lowpass;

    const amp = ctx.createGain();
    const now = ctx.currentTime + delay;
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(gain, now + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(hp);
    hp.connect(lp);
    lp.connect(amp);
    amp.connect(this.master);

    src.start(now);
    src.stop(now + dur + 0.02);
  }

  playDoor(open = true) {
    if (open) {
      this._tone({ freq: 185, endFreq: 240, type: 'triangle', dur: 0.16, gain: 0.12 });
      this._noise({ dur: 0.12, gain: 0.05, lowpass: 850, highpass: 150, delay: 0.03 });
    } else {
      this._tone({ freq: 130, endFreq: 70, type: 'triangle', dur: 0.14, gain: 0.18 });
      this._noise({ dur: 0.08, gain: 0.08, lowpass: 650, highpass: 90 });
    }
  }

  playSwitch() {
    this._tone({ freq: 920, endFreq: 420, type: 'square', dur: 0.035, gain: 0.08 });
  }

  playFridge(open = true) {
    this._noise({ dur: 0.18, gain: 0.07, lowpass: 1600, highpass: 400 });
    this._tone({
      freq: open ? 260 : 190,
      endFreq: open ? 320 : 140,
      type: 'sine',
      dur: 0.12,
      gain: 0.09,
    });
  }

  playTvClick() {
    this._tone({ freq: 1400, endFreq: 680, type: 'square', dur: 0.04, gain: 0.09 });
    this._noise({ dur: 0.07, gain: 0.06, lowpass: 3500, highpass: 900, delay: 0.02 });
  }

  playKettle() {
    this._tone({ freq: 1120, endFreq: 1340, type: 'sine', dur: 0.36, gain: 0.07 });
    this._noise({ dur: 0.35, gain: 0.04, lowpass: 3200, highpass: 1400, delay: 0.05 });
  }

  playCoffeeBrew() {
    this._noise({ dur: 0.55, gain: 0.06, lowpass: 1800, highpass: 500 });
    this._tone({ freq: 380, endFreq: 420, type: 'triangle', dur: 0.12, gain: 0.06, delay: 0.1 });
    this._tone({ freq: 440, endFreq: 480, type: 'triangle', dur: 0.12, gain: 0.06, delay: 0.28 });
  }

  playWater(on = true) {
    if (on) {
      this._noise({ dur: 0.65, gain: 0.09, lowpass: 2400, highpass: 650 });
      this._tone({ freq: 520, endFreq: 760, type: 'sine', dur: 0.25, gain: 0.05 });
    } else {
      this._tone({ freq: 380, endFreq: 210, type: 'sine', dur: 0.14, gain: 0.08 });
    }
  }

  playClink() {
    this._tone({ freq: 1760, endFreq: 1620, type: 'sine', dur: 0.18, gain: 0.1 });
    this._tone({ freq: 2340, endFreq: 2210, type: 'sine', dur: 0.14, gain: 0.06, delay: 0.02 });
  }

  playClosetClatter() {
    this._noise({ dur: 0.26, gain: 0.09, lowpass: 1900, highpass: 260 });
    this._tone({ freq: 310, endFreq: 180, type: 'triangle', dur: 0.12, gain: 0.1, delay: 0.03 });
    this._tone({ freq: 540, endFreq: 260, type: 'triangle', dur: 0.11, gain: 0.08, delay: 0.11 });
    this._tone({ freq: 220, endFreq: 120, type: 'triangle', dur: 0.14, gain: 0.1, delay: 0.18 });
  }

  playChime() {
    this._tone({ freq: 659.25, type: 'sine', dur: 0.22, gain: 0.08 });
    this._tone({ freq: 880, type: 'sine', dur: 0.28, gain: 0.07, delay: 0.11 });
  }

  playPhoneBeep() {
    this._tone({ freq: 980, type: 'sine', dur: 0.24, gain: 0.09 });
    this._tone({ freq: 980, type: 'sine', dur: 0.18, gain: 0.07, delay: 0.34 });
  }

  playFoosball() {
    this._tone({ freq: 420, endFreq: 290, type: 'triangle', dur: 0.09, gain: 0.11 });
    this._tone({ freq: 560, endFreq: 380, type: 'triangle', dur: 0.09, gain: 0.1, delay: 0.09 });
    this._tone({ freq: 240, endFreq: 120, type: 'square', dur: 0.12, gain: 0.07, delay: 0.19 });
    this._tone({ freq: 880, type: 'sine', dur: 0.22, gain: 0.09, delay: 0.27 });
  }

  playRecliner() {
    this._noise({ dur: 0.22, gain: 0.06, lowpass: 950, highpass: 140 });
    this._tone({ freq: 165, endFreq: 240, type: 'triangle', dur: 0.18, gain: 0.1 });
  }

  playMarker() {
    this._noise({ dur: 0.16, gain: 0.05, lowpass: 2400, highpass: 700 });
    this._tone({ freq: 620, endFreq: 780, type: 'sine', dur: 0.08, gain: 0.06 });
  }

  playComputerBeep() {
    this._tone({ freq: 1046.5, type: 'square', dur: 0.08, gain: 0.05 });
    this._tone({ freq: 1318.5, type: 'square', dur: 0.12, gain: 0.05, delay: 0.09 });
  }

  playMicrowave() {
    this._noise({ dur: 0.38, gain: 0.05, lowpass: 520, highpass: 90 });
    this._tone({ freq: 1480, type: 'sine', dur: 0.35, gain: 0.09, delay: 0.36 });
  }

  playWelcomeStrum() {
    const notes = [261.63, 329.63, 392.0, 523.25];
    notes.forEach((f, idx) => {
      this._tone({ freq: f, type: 'triangle', dur: 0.55, gain: 0.07, delay: idx * 0.055 });
    });
  }

  startAcousticLoop() {
    if (this.musicPlaying) return;
    this._ensureCtx();
    this.musicPlaying = true;
    const progression = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 349.23],
      [196.0, 246.94, 293.66, 392.0],
    ];

    const tick = () => {
      if (!this.musicPlaying) return;
      const chord = progression[Math.floor(this._step / 4) % progression.length];
      const note = chord[this._step % 4];
      this._step += 1;
      if (!this.muted) {
        this._tone({
          freq: note,
          endFreq: note * 0.996,
          type: 'triangle',
          dur: 0.42,
          gain: 0.045,
        });
      }
      this._musicTimer = window.setTimeout(tick, 440);
    };

    tick();
  }

  stopAcousticLoop() {
    this.musicPlaying = false;
    if (this._musicTimer !== null) {
      window.clearTimeout(this._musicTimer);
      this._musicTimer = null;
    }
  }

  toggleAcousticLoop() {
    if (this.musicPlaying) {
      this.stopAcousticLoop();
      return false;
    }
    this.startAcousticLoop();
    return true;
  }
}
