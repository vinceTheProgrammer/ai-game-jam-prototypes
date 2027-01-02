// WebAudio: sample playback with distance attenuation and panning, music, synth whooshes.
import { G } from './state.js';

const SFX = ['shot1', 'shot2', 'spread', 'lance', 'eshot', 'orb', 'clang1', 'clang2', 'clang3', 'boom1', 'boom2', 'boomBig', 'hit1', 'hit2', 'metal', 'gong', 'slam', 'slam2', 'door', 'fog', 'shield', 'ui', 'lever', 'warp', 'dash', 'amb', 'hum', 'click', 'pickup', 'beep', 'glass', 'squish', 'rocket'];
const MUSIC = ['boss', 'warden'];

export const Audio = {
  ctx: null, buffers: {}, master: null, sfxBus: null, musicBus: null, music: null, musicName: null, amb: null,
  async init() {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.ctx = ctx;
    this.master = ctx.createGain(); this.master.gain.value = 0.8;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    this.master.connect(comp); comp.connect(ctx.destination);
    this.sfxBus = ctx.createGain(); this.sfxBus.connect(this.master);
    this.musicBus = ctx.createGain(); this.musicBus.gain.value = 0.55; this.musicBus.connect(this.master);
    await Promise.all([...SFX, ...MUSIC].map(async (n) => {
      try {
        const r = await fetch(`assets/sfx/${n}.ogg`);
        this.buffers[n] = await ctx.decodeAudioData(await r.arrayBuffer());
      } catch (e) { console.warn('audio', n, e); }
    }));
  },
  resume() { this.ctx?.resume(); },
  // opts: vol, rate, pos (Vector3) for spatial, jitter
  play(name, opts = {}) {
    const ctx = this.ctx, buf = this.buffers[name];
    if (!ctx || !buf) return null;
    let vol = opts.vol ?? 1;
    let pan = 0;
    if (opts.pos && G.camera) {
      const d = opts.pos.distanceTo(G.camera.position);
      vol *= 1 / (1 + Math.max(0, d - 4) * 0.07);
      if (!(vol >= 0.02)) return null;
      const right = G.camRight;
      if (right) { const dx = opts.pos.x - G.camera.position.x, dz = opts.pos.z - G.camera.position.z; const l = Math.hypot(dx, dz) || 1; pan = ((dx * right.x + dz * right.z) / l) * 0.7; }
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const j = opts.jitter ?? 0.06;
    src.playbackRate.value = (opts.rate ?? 1) * (1 + (Math.random() * 2 - 1) * j) * (G.slowmo > 0 ? 0.75 : 1);
    const g = ctx.createGain(); g.gain.value = vol;
    const p = ctx.createStereoPanner(); p.pan.value = isFinite(pan) ? pan : 0;
    src.connect(g); g.connect(p); p.connect(this.sfxBus);
    src.loop = !!opts.loop;
    src.start(0, opts.offset ?? 0);
    return { src, gain: g };
  },
  // Filtered-noise whoosh for swings and dodges.
  whoosh(vol = 0.35, f0 = 600, f1 = 2400, dur = 0.22) {
    const ctx = this.ctx; if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    const s = ctx.createBufferSource(); s.buffer = b;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(f0, ctx.currentTime); f.frequency.exponentialRampToValueAtTime(f1, ctx.currentTime + dur);
    const g = ctx.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(this.sfxBus); s.start();
  },
  tone(freq = 220, dur = 0.3, vol = 0.2, type = 'sawtooth', slide = 0) {
    const ctx = this.ctx; if (!ctx) return;
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), ctx.currentTime + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g); g.connect(this.sfxBus); o.start(); o.stop(ctx.currentTime + dur);
  },
  playMusic(name, vol = 0.55) {
    if (this.musicName === name) return;
    this.stopMusic(1.5);
    const h = this.play(name, { loop: true, vol: 0.0001, jitter: 0 });
    if (!h) return;
    h.src.disconnect(); h.gain.disconnect(); h.src.connect(h.gain); h.gain.connect(this.musicBus);
    h.gain.gain.linearRampToValueAtTime(vol, this.ctx.currentTime + 1.2);
    this.music = h; this.musicName = name;
  },
  stopMusic(fade = 2) {
    if (!this.music) return;
    const m = this.music, t = this.ctx.currentTime;
    m.gain.gain.cancelScheduledValues(t); m.gain.gain.setValueAtTime(m.gain.gain.value, t); m.gain.gain.linearRampToValueAtTime(0.0001, t + fade);
    setTimeout(() => { try { m.src.stop(); } catch (e) {} }, fade * 1000 + 100);
    this.music = null; this.musicName = null;
  },
  startAmbient() {
    if (this.amb) return;
    this.amb = this.play('amb', { loop: true, vol: 0.22, jitter: 0 });
    this.hum = this.play('hum', { loop: true, vol: 0.12, jitter: 0, rate: 0.6 });
  },
};
