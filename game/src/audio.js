'use strict';
/* Lantern Shoal — every sound is synthesised with WebAudio:
   river water, cast whoosh, bite plip, reel clicks, coin chime. */
window.LS = window.LS || {};

LS.MASTER_VOLUME = 0.9;

LS.audio = {
  ctx: null, master: null, muted: false, waterGain: null,

  ensureStarted() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : LS.MASTER_VOLUME;
    this.master.connect(this.ctx.destination);
    this.startWater();
  },

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.9;
    return this.muted;
  },

  /* Looping filtered noise, slowly breathing like a river. */
  startWater() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer; src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 420;
    this.waterGain = ctx.createGain(); this.waterGain.gain.value = 0.05;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.018;
    lfo.connect(lfoGain); lfoGain.connect(this.waterGain.gain);
    src.connect(filter); filter.connect(this.waterGain);
    this.waterGain.connect(this.master);
    src.start(); lfo.start();
  },

  tone(freq, dur, type, vol, slideTo, delay) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + (delay || 0);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol || 0.15, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain); gain.connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  },

  noiseBurst(dur, filterFreq, vol, delay) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + (delay || 0);
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass'; filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain(); gain.gain.value = vol;
    src.connect(filter); filter.connect(gain); gain.connect(this.master);
    src.start(t0);
  },

  castWhoosh() { this.noiseBurst(0.35, 900, 0.16); },
  splash(big) { this.noiseBurst(big ? 0.5 : 0.25, big ? 600 : 1100, big ? 0.3 : 0.14); },
  plip() { this.tone(720, 0.14, 'sine', 0.22, 240); },
  biteAlarm() { this.tone(1180, 0.12, 'triangle', 0.2); this.tone(1560, 0.16, 'triangle', 0.2, null, 0.1); },
  reelClick() { this.noiseBurst(0.03, 2600, 0.06); },
  lineSnap() { this.tone(1400, 0.2, 'sawtooth', 0.12, 180); },
  coin() { this.tone(1320, 0.1, 'square', 0.07); this.tone(1760, 0.18, 'square', 0.07, null, 0.07); },
  catchJingle(rare) {
    const notes = rare ? [659, 880, 1109, 1319] : [523, 659, 784];
    notes.forEach((n, i) => this.tone(n, 0.22, 'triangle', 0.16, null, i * 0.09));
  },
  buyChime() { this.coin(); this.tone(988, 0.2, 'triangle', 0.12, null, 0.12); },
  denied() { this.tone(196, 0.18, 'square', 0.08); },
};
