// All sound is made in the browser: the sea, the engine and the horn.
import { STORE } from './config';
import type { Boat } from './sim/boat';

export class Sound {
  private ctx: AudioContext | null = null;
  private out!: GainNode; private engine!: OscillatorNode; private engine2!: OscillatorNode; private engineGain!: GainNode; private tone!: BiquadFilterNode; private rush!: GainNode; private gale!: GainNode;
  private ride!: GainNode; private signals!: GainNode; private music!: GainNode; private vol = [1, 1, 1];
  /** Sea and engine, signals and tools, music: 0…1 each. */
  volumes(v: number[]) { this.vol = [...v]; if (this.ctx) [this.ride, this.signals, this.music].forEach((g, i) => g.gain.setTargetAtTime(v[i] ** 2, this.ctx!.currentTime, 0.03)); }
  get levels() { return this.ctx ? [this.ride, this.signals, this.music].map(g => g.gain.value) : null; }
  private buf: AudioBuffer | null = null;
  muted = false;
  constructor() { try { this.muted = localStorage.getItem(`${STORE}.muted`) === '1'; } catch { /* private mode */ } }

  /** Browsers allow sound only after a touch, click or key. */
  start() {
    if (this.ctx) { if (this.ctx.state !== 'running' && !document.hidden) void this.ctx.resume().catch(() => {}); return; }
    try { this.ctx = new AudioContext(); } catch { return; }
    const c = this.ctx;
    this.out = c.createGain(); this.out.gain.value = this.muted ? 0 : 0.8;
    this.out.connect(c.destination);
    [this.ride, this.signals, this.music] = this.vol.map(v => { const g = c.createGain(); g.gain.value = v ** 2; g.connect(this.out); return g; });
    const buf = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { last = last * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = last * 6; }
    for (let i = 0; i < 4000; i++) d[i] = d[i] * (i / 4000) + d[d.length - 4000 + i] * (1 - i / 4000); // hide the loop
    this.buf = buf;
    const noise = (freq: number, gain: number) => {
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = buf; s.loop = true; s.loopEnd = 4 - 4000 / c.sampleRate; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = gain;
      s.connect(f).connect(g).connect(this.ride); s.start(0, Math.random() * 3);
      return g;
    };
    const swell = noise(520, 0.16), lfo = c.createOscillator(), depth = c.createGain();
    lfo.frequency.value = 0.13; depth.gain.value = 0.08; lfo.connect(depth).connect(swell.gain); lfo.start();
    this.rush = noise(1900, 0); this.gale = noise(950, 0);
    this.tone = c.createBiquadFilter(); this.tone.type = 'lowpass'; this.tone.frequency.value = 200;
    this.engineGain = c.createGain(); this.engineGain.gain.value = 0;
    this.engine = c.createOscillator(); this.engine.type = 'sawtooth'; this.engine2 = c.createOscillator(); this.engine2.type = 'square';
    const half = c.createGain(); half.gain.value = 0.45;
    this.engine.connect(this.tone); this.engine2.connect(half).connect(this.tone);
    this.tone.connect(this.engineGain).connect(this.ride);
    this.engine.start(); this.engine2.start();
    if (c.state !== 'running') void c.resume().catch(() => {});
  }

  update(b: Boat, storm = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, p = Math.abs(b.power), s = Math.min(1, Math.abs(b.u) / 11), hz = 21 + p * 17 + s * 9;
    this.engine.frequency.setTargetAtTime(hz, t, 0.12); this.engine2.frequency.setTargetAtTime(hz * 1.507, t, 0.12);
    this.tone.frequency.setTargetAtTime(150 + p * 260, t, 0.12);
    this.engineGain.gain.setTargetAtTime(0.10 + p * 0.13, t, 0.12);
    this.rush.gain.setTargetAtTime(s * s * 0.2, t, 0.25); this.gale.gain.setTargetAtTime(storm * (0.3 + 0.12 * Math.sin(t * 0.7) + 0.06 * Math.sin(t * 1.9)), t, 0.5);
  }

  private hornUntil = 0;
  /** kind: the harbour horn, a goose, or a grand liner. */
  horn(kind = 0) {
    this.start();
    const c = this.ctx; if (!c || c.currentTime < this.hornUntil) return;
    const t = c.currentTime + 0.01, g = c.createGain(), f = c.createBiquadFilter();
    this.hornUntil = t + 0.5;
    if (kind === 1) { for (const at of [0, 0.24]) { this.note(330, at, 0.2, 0.2, 'sawtooth'); this.note(392, at + 0.03, 0.16, 0.12, 'square'); } return; }
    if (kind === 2) { for (const hz of [73.4, 92.5, 110]) this.note(hz, 0, 2.4, 0.3, 'sawtooth'); return; }
    f.type = 'lowpass'; f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(950, t + 0.12);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.3, t + 0.07); g.gain.setValueAtTime(0.3, t + 0.85); g.gain.exponentialRampToValueAtTime(0.001, t + 1.5);
    f.connect(g).connect(this.signals);
    for (const hz of [116.5, 146.8, 175]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(hz * 0.97, t); o.frequency.linearRampToValueAtTime(hz, t + 0.1); o.connect(f); o.start(t); o.stop(t + 1.55); }
  }

  private note(hz: number, at: number, len: number, gain: number, type: OscillatorType = 'triangle', to = this.signals) {
    const c = this.ctx; if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(this.signals); o.start(t); o.stop(t + len + 0.02);
  }
  /** The harbour bell, twice. */
  bell() { for (const at of [0, 1.1]) for (const [k, g] of [[1, 0.25], [2.02, 0.12], [2.98, 0.08], [4.1, 0.05]]) this.note(294 * k, at, 2.6 / k + 0.4, g, 'sine'); }
  private bar = 0; private wait = 0;
  /** The music hall plays a small waltz while the boat is near: near runs from 0 to 1. */
  waltz(near: number, dt: number) {
    if (near <= 0 || this.ctx?.state !== 'running' || (this.wait -= dt) > 0) return;
    const tune = [[523, 659, 784], [698, 659, 587], [587, 698, 880], [784, 698, 587], [523, 659, 1047], [988, 880, 784], [698, 587, 494], [523, 0, 0]], low = [131, 175, 147, 196, 131, 175, 196, 131], n = this.bar++ % 8, q = 0.36, g = 0.07 * near;
    this.wait = q * 3; this.note(low[n], 0, 0.5, g * 1.3, 'triangle', this.music); for (const b of [1, 2]) this.note(low[n] * 3, q * b, 0.2, g * 0.6, 'triangle', this.music); tune[n].forEach((hz, i) => { if (hz) this.note(hz, i * q, 0.42, g, 'triangle', this.music); });
  }
  /** Good things chime, higher with each one in a row. */
  chime(step = 0) { const n = [392, 440, 523.3, 587.3, 659.3, 784][Math.min(5, step)]; this.note(n, 0, 0.5, 0.2); this.note(n * 1.5, 0.08, 0.6, 0.16); this.note(n * 2, 0.16, 0.9, 0.12); }
  fanfare() { [523.3, 659.3, 784, 1046.5].forEach((n, i) => { this.note(n, i * 0.13, i === 3 ? 1.6 : 0.4, 0.22); this.note(n / 2, i * 0.13, i === 3 ? 1.6 : 0.4, 0.12, 'sine'); }); }
  /** A hammer on brass: rings when it lands well. */
  hammer(good: boolean) { this.note(good ? 1180 : 320, 0, good ? 0.3 : 0.08, 0.16, 'square'); if (good) this.note(1770, 0.01, 0.4, 0.08); }
  shovel() { this.bump(0.8); this.note(150, 0.05, 0.12, 0.1, 'sawtooth'); }
  pip(up = true) { this.note(up ? 740 : 587, 0, 0.12, 0.14); this.note(up ? 988 : 440, 0.08, 0.22, 0.12); }
  coin() { this.note(988, 0, 0.12, 0.14, 'square'); this.note(1319, 0.07, 0.35, 0.12, 'square'); }
  splash(force: number) {
    const c = this.ctx; if (!c || !this.buf) return;
    const t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.buf; s.playbackRate.value = 2.2; f.type = 'bandpass'; f.frequency.setValueAtTime(1900, t); f.frequency.exponentialRampToValueAtTime(420, t + 0.5); f.Q.value = 0.5;
    g.gain.setValueAtTime(Math.min(2.2, 0.7 + force * 0.6), t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
    s.connect(f).connect(g).connect(this.signals); s.start(t, Math.random() * 2, 0.8);
  }
  private clank = 0;
  /** The winch's ratchet while the rope runs; slower under a heavy load. */
  winch(running: boolean, heavy: number, dt: number) {
    if (!running) { this.clank = 0; return; }
    this.clank -= dt;
    if (this.clank <= 0) { this.clank = 0.07 + heavy * 0.035; this.note(210 - heavy * 30, 0, 0.05, 0.1, 'square'); }
  }
  /** A spoke of the wheel clicking past. */
  tick() {
    const c = this.ctx; if (!c || c.state !== 'running') return;
    const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(240, t + 0.03);
    g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    o.connect(g).connect(this.signals); o.start(t); o.stop(t + 0.05);
  }

  bump(speed: number) {
    const c = this.ctx; if (!c) return;
    const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.25);
    g.gain.setValueAtTime(Math.min(0.7, 0.15 + speed * 0.07), t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    o.connect(g).connect(this.signals); o.start(t); o.stop(t + 0.4);
  }

  toggle(): boolean {
    this.muted = !this.muted; this.start();
    if (this.ctx) this.out.gain.setTargetAtTime(this.muted ? 0 : 0.8, this.ctx.currentTime, 0.03);
    try { localStorage.setItem(`${STORE}.muted`, this.muted ? '1' : '0'); } catch { /* private mode */ }
    return this.muted;
  }
  pause() { if (this.ctx?.state === 'running') void this.ctx.suspend().catch(() => {}); }
}
