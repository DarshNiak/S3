// Thumb stick, keyboard, looking around and zooming → one simple state the game reads every frame.
import type { Input } from './sim/boat';
import { Helm, turnBetween } from './helm';
import type { Post } from './sim/game';

const DEAD = 0.14;
/** Thumb offset from the stick's middle (px) → throttle and steering. Up is ahead. */
export function stickToInput(dx: number, dy: number, radius: number): Input {
  const len = Math.hypot(dx, dy) / radius;
  if (len < DEAD) return { throttle: 0, steer: 0 };
  const k = Math.min(1, (len - DEAD) / (1 - DEAD)) / (len * radius);
  const x = dx * k, y = -dy * k;
  // steering starts gently; a push that is nearly straight up still gives full power
  return { throttle: Math.max(-1, Math.min(1, y * 1.12)), steer: Math.sign(x) * Math.abs(x) ** 1.4 };
}

export function keysToInput(down: Set<string>): Input {
  const on = (...k: string[]) => (k.some(c => down.has(c)) ? 1 : 0);
  return { throttle: on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown'), steer: on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft') };
}

const GAME_KEYS = /^(Key[WASDEQ]|Arrow(Up|Down|Left|Right)|Space)$/;

const TAP_MS = 300, TAP_GAP = 350, TAP_MOVE = 12;
/** Tells a double tap from drags: both presses must be short and still, and close together. */
export class DoubleTap {
  private x = 0; private y = 0; private t = 0; private still = false; private lastTap = -1e9; private lastX = 0; private lastY = 0;
  /** Finger down; true = this is the second tap. */
  down(x: number, y: number, t: number): boolean {
    const twice = t - this.lastTap < TAP_GAP && Math.hypot(x - this.lastX, y - this.lastY) < 40;
    this.x = x; this.y = y; this.t = t; this.still = !twice; this.lastTap = -1e9;
    return twice;
  }
  /** Finger moved; true once it has gone far enough to be a drag. */
  moved(x: number, y: number): boolean { const far = Math.hypot(x - this.x, y - this.y) > TAP_MOVE; if (far) this.still = false; return far; }
  up(t: number) { if (this.still && t - this.t < TAP_MS) { this.lastTap = t; this.lastX = this.x; this.lastY = this.y; } this.still = false; }
}

export type SteerType = 'stick' | 'wheel';
export interface HelmParts { wheel: HTMLElement; bar: HTMLElement; lever: HTMLElement }

export class Controls {
  readonly helm = new Helm();
  private type: SteerType = 'stick';
  private keys = new Set<string>();
  private stick: Input = { throttle: 0, steer: 0 };
  private stickId = -1;
  private look = new Map<number, { x: number; y: number }>();
  /** Drag since the last frame (px) and zoom factor since the last frame. */
  drag = { x: 0, y: 0 };
  zoom = 1;
  onAct: () => void = () => {};
  onSecond: () => void = () => {};
  /** A short tap on the picture, in page pixels. */
  onTap: (x: number, y: number) => void = () => {};
  onNumber: (n: number) => void = () => {};
  private use: Post = 'helm';
  onFirstTouch: () => void = () => {};
  onStart: () => void = () => {};

  constructor(canvas: HTMLElement, private zone: HTMLElement, private base: HTMLElement, private knob: HTMLElement, act: HTMLElement, second: HTMLElement, helmParts: HelmParts) {
    this.wireHelm(helmParts);
    addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
      if (/^Digit[1-4]$/.test(e.code) && !e.repeat) { this.onNumber(Number(e.code[5]) - 1); return; }
      if (!GAME_KEYS.test(e.code)) return;
      if (e.target instanceof HTMLButtonElement && e.code === 'Space') return; // the button's own click
      e.preventDefault();
      if (!e.repeat && (e.code === 'KeyE' || (e.code === 'Space' && this.use !== 'helm'))) this.onAct();
      if (!e.repeat && (e.code === 'KeyQ' || (e.code === 'Space' && this.use === 'helm'))) this.onSecond();
      this.keys.add(e.code);
      this.onStart();
    });
    addEventListener('keyup', e => this.keys.delete(e.code));
    addEventListener('blur', () => this.release());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.release(); });
    addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') this.onFirstTouch(); }, { capture: true });

    zone.addEventListener('pointerdown', e => {
      if (this.stickId >= 0) return;
      this.stickId = e.pointerId;
      zone.setPointerCapture(e.pointerId);
      // the stick comes to the thumb, kept whole inside its zone
      const z = zone.getBoundingClientRect(), r = base.offsetWidth / 2;
      const x = Math.min(z.width - r, Math.max(r, e.clientX - z.left)), y = Math.min(z.height - r, Math.max(r, e.clientY - z.top));
      base.style.left = `${x}px`; base.style.top = `${y}px`;
      base.classList.add('held');
      this.moveStick(e);
      this.onStart();
    });
    zone.addEventListener('pointermove', e => { if (e.pointerId === this.stickId) this.moveStick(e); });
    const up = (e: PointerEvent) => { if (e.pointerId === this.stickId) this.dropStick(); };
    zone.addEventListener('pointerup', up);
    zone.addEventListener('pointercancel', up);

    let tap = { x: 0, y: 0, t: 0, id: -1 };
    canvas.addEventListener('pointerdown', e => { tap = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: this.look.size ? -1 : e.pointerId }; canvas.setPointerCapture(e.pointerId); this.look.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
    canvas.addEventListener('pointermove', e => {
      const p = this.look.get(e.pointerId);
      if (!p) return;
      if (this.look.size === 1) { this.drag.x += e.clientX - p.x; this.drag.y += e.clientY - p.y; }
      const before = this.spread();
      p.x = e.clientX; p.y = e.clientY;
      if (this.look.size === 2 && before > 0) this.zoom *= before / Math.max(1, this.spread());
    });
    const end = (e: PointerEvent) => { this.look.delete(e.pointerId); };
    canvas.addEventListener('pointerup', e => { end(e); if (e.pointerId === tap.id && e.timeStamp - tap.t < TAP_MS && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < TAP_MOVE) this.onTap(e.clientX, e.clientY); });
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('wheel', e => { e.preventDefault(); this.zoom *= Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.0022); }, { passive: false });
    for (const [el, go] of [[act, () => this.onAct()], [second, () => this.onSecond()]] as const) {
      el.addEventListener('pointerdown', e => { e.preventDefault(); go(); });
      el.addEventListener('click', e => { if (e.detail === 0) go(); }); // keyboard or screen reader
    }
    for (const ev of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(ev, e => e.preventDefault());
  }

  get looking() { return this.look.size > 0; }
  get steerType() { return this.type; }
  set steerType(t: SteerType) { this.type = t; this.helm.reset(); this.release(); }
  /** Changing post lets go of everything, so a held stick never carries over. */
  setUse(u: Post) { if (u === this.use) return; this.use = u; this.helm.reset(); this.release(); }
  /** The stick or keys as a direction on screen: x right, y up. */
  get move() { const k = keysToInput(this.keys); return { x: k.steer || this.stick.steer, y: k.throttle || this.stick.throttle }; }
  /** Once a frame, before reading `input`. */
  step(dt: number) { if (this.type === 'wheel' && this.use === 'helm') this.helm.step(dt, keysToInput(this.keys)); }

  private wireHelm({ wheel, bar, lever }: HelmParts) {
    const h = this.helm;
    const wheelTap = new DoubleTap(), leverTap = new DoubleTap();
    // after a double tap the control moves by itself: the thumb must really drag to take it back
    let id = -1, dir = 0, at = 0, auto = false;
    const where = (e: PointerEvent) => {
      const r = wheel.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      return { deg: (Math.atan2(y, x) * 180) / Math.PI, far: Math.hypot(x, y) > r.width * 0.1 };
    };
    wheel.addEventListener('pointerdown', e => {
      if (id >= 0) return;
      id = e.pointerId; wheel.setPointerCapture(id); dir = where(e).deg; at = e.timeStamp; this.onStart();
      auto = wheelTap.down(e.clientX, e.clientY, at);
      if (auto) h.centre(); else h.grab();
    });
    wheel.addEventListener('pointermove', e => {
      if (e.pointerId !== id) return;
      const w = where(e), drag = wheelTap.moved(e.clientX, e.clientY);
      if (auto && drag) { auto = false; dir = w.deg; h.grab(); }
      if (auto) return;
      if (w.far) h.turn(turnBetween(dir, w.deg), Math.max(0.004, (e.timeStamp - at) / 1000)); // the hub itself has no direction
      dir = w.deg; at = e.timeStamp;
    });
    const let_go = (e: PointerEvent) => { if (e.pointerId === id) { id = -1; wheelTap.up(e.timeStamp); if (!auto) h.release(e.timeStamp - at > 70); auto = false; } };
    wheel.addEventListener('pointerup', let_go); wheel.addEventListener('lostpointercapture', let_go);
    bar.addEventListener('pointerdown', () => h.centre());

    let lid = -1, from = 0, leverAuto = false;
    const spot = (e: PointerEvent) => { const r = lever.getBoundingClientRect(); return (r.top + r.height / 2 - e.clientY) / (r.height / 2 - 26); };
    const slide = (e: PointerEvent) => {
      const v = spot(e) + from;
      h.setLever(Math.abs(v) < 0.07 ? 0 : v);
    };
    lever.addEventListener('pointerdown', e => { if (lid >= 0) return; lid = e.pointerId; lever.setPointerCapture(lid); this.onStart();
      leverAuto = leverTap.down(e.clientX, e.clientY, e.timeStamp);
      // on the handle: move with the thumb, no jump. Elsewhere on the lever: go straight to the thumb
      const off = h.lever - spot(e), onGrip = Math.abs(off) * (lever.offsetHeight / 2 - 26) <= 24;
      from = onGrip ? off : 0;
      if (leverAuto) h.idle(); else if (!onGrip) slide(e);
    });
    lever.addEventListener('pointermove', e => { 
      if (e.pointerId !== lid) return;
      const drag = leverTap.moved(e.clientX, e.clientY);
      if (leverAuto && drag) { leverAuto = false; from = h.lever - spot(e); }
      if (!leverAuto) slide(e);
    });
    const drop = (e: PointerEvent) => { if (e.pointerId === lid) { lid = -1; leverTap.up(e.timeStamp); h.releaseLever(); } };
    lever.addEventListener('pointerup', drop); lever.addEventListener('lostpointercapture', drop);
  }

  get input(): Input {
    if (this.use !== 'helm') return { throttle: 0, steer: 0 };
    if (this.type === 'wheel') return this.helm.input;
    const k = keysToInput(this.keys);
    return { throttle: k.throttle || this.stick.throttle, steer: k.steer || this.stick.steer };
  }

  private spread() { const [a, b] = [...this.look.values()]; return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; }
  private moveStick(e: PointerEvent) {
    const b = this.base.getBoundingClientRect(), r = b.width / 2;
    const dx = e.clientX - b.left - r, dy = e.clientY - b.top - r;
    this.stick = stickToInput(dx, dy, r * 0.8);
    const k = Math.min(1, (r * 0.8) / (Math.hypot(dx, dy) || 1));
    this.knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
  }
  private dropStick() {
    this.stickId = -1; this.stick = { throttle: 0, steer: 0 };
    this.base.classList.remove('held');
    this.base.style.left = this.base.style.top = this.knob.style.transform = '';
  }
  private release() {
    this.keys.clear(); this.look.clear();
    if (this.stickId >= 0) { try { this.zone.releasePointerCapture(this.stickId); } catch { /* already gone */ } }
    this.dropStick();
  }
}
