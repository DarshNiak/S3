import { describe, expect, it } from 'vitest';
import { compass, newBoat, stepBoat, STEP, TOP_SPEED, type Boat, type Input } from '../src/sim/boat';
import { heightAt, MAX_HEIGHT, WAVES_GLSL } from '../src/sim/waves';
import { EDGE, LIGHTHOUSE } from '../src/sim/world';
import { FULL_LOCK, Helm, LEVER_BACK, turnBetween, WHEEL_BACK } from '../src/helm';
import { DoubleTap, keysToInput, stickToInput } from '../src/input';

function sail(b: Boat, input: Input, seconds: number, each?: (hit: number, t: number) => void) {
  for (let i = 0; i < seconds / STEP; i++) { const h = stepBoat(b, input, i * STEP); each?.(h, i * STEP); }
  return b;
}

describe('sea', () => {
  it('stays within its highest wave and moves with time', () => {
    for (let i = 0; i < 2000; i++) expect(Math.abs(heightAt(i * 3.1, i * -1.7, i * 0.3))).toBeLessThanOrEqual(MAX_HEIGHT);
    expect(heightAt(5, 5, 0)).not.toBeCloseTo(heightAt(5, 5, 2), 3);
  });
  it('writes valid GLSL numbers', () => expect(WAVES_GLSL).not.toMatch(/NaN|Infinity|undefined/));
});

describe('boat', () => {
  it('reaches its top speed and no more', () => {
    const b = sail(newBoat(0, 400), { throttle: 1, steer: 0 }, 25);
    expect(b.u).toBeGreaterThan(TOP_SPEED * 0.93);
    expect(b.u).toBeLessThanOrEqual(TOP_SPEED + 0.01);
  });
  it('is under way within three seconds', () => expect(sail(newBoat(), { throttle: 1, steer: 0 }, 3).u).toBeGreaterThan(5));
  it('coasts to a near stop when the stick is let go', () => {
    const b = sail(newBoat(0, 400), { throttle: 1, steer: 0 }, 15);
    expect(sail(b, { throttle: 0, steer: 0 }, 20).u).toBeLessThan(1);
  });
  it('turns to its own right when steered right', () => {
    const b = sail(newBoat(), { throttle: 1, steer: 1 }, 4);
    expect(b.heading).toBeLessThan(-0.5);
    expect(b.x).toBeLessThan(-1); // facing +z, right is -x
    expect(compass(b.heading)).toMatch(/E/);
  });
  it('can turn round in a tight circle', () => {
    const b = newBoat(0, 700); let minX = 0, maxX = 0;
    sail(b, { throttle: 1, steer: 1 }, 25, () => { minX = Math.min(minX, b.x); maxX = Math.max(maxX, b.x); });
    expect(maxX - minX).toBeLessThan(60);
  });
  it('goes astern, slower', () => {
    const b = sail(newBoat(0, 400), { throttle: -1, steer: 0 }, 12);
    expect(b.u).toBeLessThan(-2); expect(b.u).toBeGreaterThan(-TOP_SPEED * 0.8);
  });
  it('bumps off the lighthouse rock and never enters it', () => {
    const b = newBoat(LIGHTHOUSE.x, LIGHTHOUSE.z - 80); let hits = 0, nearest = 1e9;
    sail(b, { throttle: 1, steer: 0 }, 20, h => { if (h > 1) hits++; nearest = Math.min(nearest, Math.hypot(b.x - LIGHTHOUSE.x, b.z - LIGHTHOUSE.z)); });
    expect(hits).toBeGreaterThan(0);
    expect(nearest).toBeGreaterThan(LIGHTHOUSE.r + 2);
  });
  it('is carried back at the edge of the sea', () => {
    const b = sail(newBoat(0, EDGE - 20), { throttle: 1, steer: 0 }, 60);
    expect(Math.hypot(b.x, b.z)).toBeLessThan(EDGE + 80);
  });
  it('rides the waves upright for ten minutes of wild steering', () => {
    const b = newBoat(0, 600); let i = 0;
    for (let t = 0; t < 600; t += STEP) {
      i++; stepBoat(b, { throttle: Math.sin(i / 400), steer: Math.sin(i / 173) * 1.5 }, t);
      expect(Math.abs(b.roll) < 0.6 && Math.abs(b.pitch) < 0.5 && Math.abs(b.y - heightAt(b.x, b.z, t)) < 0.8).toBe(true);
    }
  });
});

describe('controls', () => {
  it('stick: up is ahead, right is right, the middle is still', () => {
    expect(stickToInput(0, -50, 50)).toEqual({ throttle: 1, steer: 0 });
    expect(stickToInput(50, 0, 50).steer).toBeCloseTo(1);
    expect(stickToInput(3, 3, 50)).toEqual({ throttle: 0, steer: 0 });
    expect(Math.abs(stickToInput(500, 500, 50).steer)).toBeLessThanOrEqual(1);
  });
  it('keys: WASD and arrows', () => {
    expect(keysToInput(new Set(['KeyW', 'KeyD']))).toEqual({ throttle: 1, steer: 1 });
    expect(keysToInput(new Set(['ArrowDown', 'ArrowLeft']))).toEqual({ throttle: -1, steer: -1 });
  });
});

describe('ship’s wheel and lever', () => {
  const none: Input = { throttle: 0, steer: 0 };
  const run = (h: Helm, s: number, keys = none) => { for (let i = 0; i < s * 60; i++) h.step(1 / 60, keys); };
  it('takes two full turns each way and stops there', () => {
    const h = new Helm(); h.grab();
    for (let i = 0; i < 72; i++) h.turn(10);
    expect(h.angle).toBe(FULL_LOCK); expect(h.input.steer).toBe(1);
    h.turn(50); expect(h.angle).toBe(FULL_LOCK);
    h.turn(-FULL_LOCK); expect(h.input.steer).toBe(0);
  });
  it('counts turns past the top without jumping', () => { expect(turnBetween(170, -170)).toBe(20); expect(turnBetween(-170, 170)).toBe(-20); });
  it('stays where it is left, runs on after a flick, and snaps straight near the middle', () => {
    const h = new Helm(); h.grab(); h.turn(300); h.release(true); run(h, 5); expect(h.angle).toBe(300);
    h.grab(); for (let i = 0; i < 6; i++) h.turn(8, 0.016); h.release(); run(h, 3); expect(h.angle).toBeGreaterThan(370);
    const n = new Helm(); n.grab(); n.turn(9); n.release(true); run(n, 1); expect(n.angle).toBe(0);
  });
  it('goes back to the middle when asked', () => { const h = new Helm(); h.grab(); h.turn(-700); h.release(true); h.centre(); run(h, 2); expect(h.angle).toBe(0); });
  it('returns to the middle at a steady speed, wheel and lever', () => {
    const h = new Helm(); h.grab(); h.turn(700); h.release(true); h.setLever(1); h.releaseLever(); h.centre(); h.idle();
    let a = h.angle, l = h.lever;
    for (let i = 0; i < 30; i++) { h.step(1 / 60, none); expect(a - h.angle).toBeCloseTo(WHEEL_BACK / 60); expect(l - h.lever).toBeCloseTo(LEVER_BACK / 60); a = h.angle; l = h.lever; }
    run(h, 1); expect(h.input).toEqual({ throttle: 0, steer: 0 });
  });
  it('knows a double tap from drags and slow taps', () => {
    const d = new DoubleTap(); expect(d.down(0, 0, 0)).toBe(false); d.up(80); expect(d.down(5, 0, 250)).toBe(true); d.up(300); expect(d.down(5, 0, 400)).toBe(false);
    const s = new DoubleTap(); s.down(0, 0, 0); s.up(80); expect(s.down(0, 0, 900)).toBe(false);
    const m = new DoubleTap(); m.down(0, 0, 0); m.moved(40, 0); m.up(100); expect(m.down(0, 0, 200)).toBe(false); // hand over hand
  });
  it('lever keeps its place and rests at idle', () => {
    const h = new Helm(); h.setLever(0.6); h.releaseLever(); run(h, 3); expect(h.input.throttle).toBe(0.6);
    h.setLever(-0.05); h.releaseLever(); expect(h.lever).toBe(0);
  });
  it('keys turn the wheel and move the lever', () => { const h = new Helm(); run(h, 1, { throttle: 1, steer: -1 }); expect(h.lever).toBeGreaterThan(0.9); expect(h.angle).toBeLessThan(-300); run(h, 1); expect(h.lever).toBeGreaterThan(0.9); });
  it('brakes much faster than coasting', () => {
    const go = () => sail(newBoat(0, 400), { throttle: 1, steer: 0 }, 15);
    expect(sail(go(), { throttle: -1, steer: 0 }, 4).u).toBeLessThan(sail(go(), none, 4).u - 3);
  });
});
