// Thumb stick, keyboard, looking around and zooming → one simple state the game reads every frame.
import type { Input } from './sim/boat';
import { Helm, turnBetween } from './helm';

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

const GAME_KEYS = /^(Key[WASDE]|Arrow(Up|Down|Left|Right)|Space)$/;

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
  onFirstTouch: () => void = () => {};
  onStart: () => void = () => {};

  constructor(canvas: HTMLElement, private zone: HTMLElement, private base: HTMLElement, private knob: HTMLElement, act: HTMLElement, helmParts: HelmParts) {
    this.wireHelm(helmParts);
    addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey || !GAME_KEYS.test(e.code)) return;
      if (e.target instanceof HTMLButtonElement && e.code === 'Space') return; // the button's own click
      e.preventDefault();
      if (!e.repeat && (e.code === 'KeyE' || e.code === 'Space')) this.onAct();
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

    canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); this.look.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
    canvas.addEventListener('pointermove', e => {
      const p = this.look.get(e.pointerId);
      if (!p) return;
      if (this.look.size === 1) { this.drag.x += e.clientX - p.x; this.drag.y += e.clientY - p.y; }
      const before = this.spread();
      p.x = e.clientX; p.y = e.clientY;
      if (this.look.size === 2 && before > 0) this.zoom *= before / Math.max(1, this.spread());
    });
    const end = (e: PointerEvent) => { this.look.delete(e.pointerId); };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('wheel', e => { e.preventDefault(); this.zoom *= Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.0022); }, { passive: false });
    act.addEventListener('pointerdown', e => { e.preventDefault(); this.onAct(); });
    act.addEventListener('click', e => { if (e.detail === 0) this.onAct(); }); // keyboard or screen reader
    for (const ev of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(ev, e => e.preventDefault());
  }

  get looking() { return this.look.size > 0; }
  get steerType() { return this.type; }
  set steerType(t: SteerType) { this.type = t; this.helm.reset(); this.release(); }
  /** Once a frame, before reading `input`. */
  step(dt: number) { if (this.type === 'wheel') this.helm.step(dt, keysToInput(this.keys)); }

  private wireHelm({ wheel, bar, lever }: HelmParts) {
    const h = this.helm;
    let id = -1, dir = 0, at = 0;
    const where = (e: PointerEvent) => {
      const r = wheel.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      return { deg: (Math.atan2(y, x) * 180) / Math.PI, far: Math.hypot(x, y) > r.width * 0.1 };
    };
    wheel.addEventListener('pointerdown', e => {
      if (id >= 0) return;
      id = e.pointerId; wheel.setPointerCapture(id); dir = where(e).deg; at = e.timeStamp; h.grab(); this.onStart();
    });
    wheel.addEventListener('pointermove', e => {
      if (e.pointerId !== id) return;
      const w = where(e);
      if (w.far) h.turn(turnBetween(dir, w.deg), Math.max(0.004, (e.timeStamp - at) / 1000)); // the hub itself has no direction
      dir = w.deg; at = e.timeStamp;
    });
    const let_go = (e: PointerEvent) => { if (e.pointerId === id) { id = -1; h.release(e.timeStamp - at > 70); } };
    wheel.addEventListener('pointerup', let_go); wheel.addEventListener('lostpointercapture', let_go);
    bar.addEventListener('pointerdown', () => h.centre());

    let lid = -1;
    const slide = (e: PointerEvent) => {
      const r = lever.getBoundingClientRect(), v = (r.top + r.height / 2 - e.clientY) / (r.height / 2 - 26);
      h.setLever(Math.abs(v) < 0.07 ? 0 : v);
    };
    lever.addEventListener('pointerdown', e => { if (lid >= 0) return; lid = e.pointerId; lever.setPointerCapture(lid); slide(e); this.onStart(); });
    lever.addEventListener('pointermove', e => { if (e.pointerId === lid) slide(e); });
    const drop = (e: PointerEvent) => { if (e.pointerId === lid) { lid = -1; h.releaseLever(); } };
    lever.addEventListener('pointerup', drop); lever.addEventListener('lostpointercapture', drop);
  }

  get input(): Input {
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
