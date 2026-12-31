// The ship's wheel and the gas/brake lever. Unlike the joystick, both stay where you leave them.
import type { Input } from './sim/boat';

/** Two full turns from the middle to hard over, each way. */
export const FULL_LOCK = 720;
const SPOKE = 45, CENTRE_SNAP = 14, LEVER_SNAP = 0.09, KEY_TURN = 420, KEY_LEVER = 1.1;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/** Shortest way round from one direction to another, in degrees (-180…180). */
export const turnBetween = (from: number, to: number) => ((((to - from + 180) % 360) + 360) % 360) - 180;

export class Helm {
  /** degrees from the middle; clockwise (right) is positive */
  angle = 0;
  /** -1 full brake / astern … 0 idle … 1 full gas */
  lever = 0;
  private spin = 0; private held = false; private centring = false; private leverHeld = false;
  onSpoke: () => void = () => {};

  grab() { this.held = true; this.centring = false; this.spin = 0; }
  /** Turn by hand: degrees moved in `dt` seconds. */
  turn(deg: number, dt = 0) {
    this.set(this.angle + deg);
    if (dt > 0) this.spin += (clamp(deg / dt, -900, 900) - this.spin) * 0.4;
  }
  /** Let go; `still` = the hand had stopped, so the wheel does not run on. */
  release(still = false) { this.held = false; if (still) this.spin = 0; }
  centre() { this.centring = true; this.spin = 0; }
  setLever(v: number) { this.leverHeld = true; this.lever = clamp(v, -1, 1); }
  releaseLever() { this.leverHeld = false; if (Math.abs(this.lever) < LEVER_SNAP) this.lever = 0; }
  reset() { this.angle = this.lever = this.spin = 0; this.held = this.centring = this.leverHeld = false; }

  step(dt: number, keys: Input) {
    if (keys.steer) { this.centring = false; this.spin = 0; this.set(this.angle + keys.steer * KEY_TURN * dt); }
    else if (this.centring) {
      const move = Math.min(Math.abs(this.angle), Math.max(120, Math.abs(this.angle) * 6) * dt);
      this.set(this.angle - Math.sign(this.angle) * move);
      if (!this.angle) this.centring = false;
    } else if (!this.held) {
      this.set(this.angle + this.spin * dt); // a flick runs on a little
      this.spin *= Math.exp(-dt * 3.2);
      if (Math.abs(this.spin) < 25) { this.spin = 0; if (this.angle && Math.abs(this.angle) < CENTRE_SNAP) this.centring = true; }
    }
    if (keys.throttle) this.lever = clamp(this.lever + keys.throttle * KEY_LEVER * dt, -1, 1);
    else if (!this.leverHeld) this.releaseLever();
  }

  get input(): Input { return { throttle: this.lever, steer: this.angle / FULL_LOCK }; }

  private set(a: number) {
    const was = Math.round(this.angle / SPOKE);
    this.angle = clamp(a, -FULL_LOCK, FULL_LOCK);
    if (Math.abs(this.angle) === FULL_LOCK) this.spin = 0;
    if (Math.round(this.angle / SPOKE) !== was) this.onSpoke();
  }
}
