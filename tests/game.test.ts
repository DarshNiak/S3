import { describe, expect, it } from 'vitest';
import { newBoat, STEP } from '../src/sim/boat';
import { GOODS, HEAVY, LIGHT } from '../src/sim/cargo';
import { DECK, halfWidth, keepOnDeck, overDeck, toBoat, toWorld, WINCH_SPOT } from '../src/sim/deck';
import { act, action, gain, guide, leave, nearestSunk, newGame, newJob, newSailor, pay, sailor, startJob, stepGame as step, type Game } from '../src/sim/game';
import { HARBOUR, LIGHTHOUSE, QUAY } from '../src/sim/world';

const still = { x: 0, y: 0 }, idle = { throttle: 0, steer: 0 };
const stepGame = (g: Game, steer = idle, move = still) => step(g, { me: { steer, move } });
const post = (g: Game) => g.crew[0].post, leaveWinch = (g: Game) => { if (post(g) === 'winch') leave(g, g.crew[0]); };
const run = (g: Game, s: number, steer = idle, move = still) => { for (let i = 0; i < s / STEP; i++) stepGame(g, steer, move); };
const unit = (x: number, y: number) => { const l = Math.max(0.6, Math.hypot(x, y)); return { x: x / l, y: y / l }; };

/** A robot that plays by the same controls as a person. */
function toWinch(g: Game) {
  if (post(g) === 'helm') act(g);
  for (let i = 0; i < 600 && post(g) === 'walk'; i++) {
    if (action(g) === 'crane') { act(g); break; }
    const round = g.crew[0].z > -1.0 && g.crew[0].x < 0.7 ? { x: 0.9, z: -0.7 } : WINCH_SPOT;
    stepGame(g, idle, unit(-(round.x - g.crew[0].x), round.z - g.crew[0].z));
  }
  expect(post(g)).toBe('winch');
}
function hookTo(g: Game, spot: () => { x: number; z: number }) {
  for (let i = 0; i < 1200; i++) {
    const p = spot(), dx = p.x - g.crane.x, dz = p.z - g.crane.z;
    if (Math.hypot(dx, dz) < 0.15 && g.crane.moving === 'no') break;
    stepGame(g, idle, unit(-dx * 2, dz * 2));
  }
  run(g, 2.5);
}
function lift(g: Game, drop: { x: number; z: number }) {
  run(g, 9); // the crew hauls the boat alongside
  const n = nearestSunk(g).i, l = g.job!.loads[n];
  hookTo(g, () => toBoat(g.boat, l.x, g.boat.y, l.z));
  expect(action(g)).toBe('lower'); act(g); run(g, 7);
  expect(l.at).toBe('hook');
  hookTo(g, () => drop); act(g); run(g, 4);
  expect(l.at).toBe('deck');
}
function beside(g: Game, i: number, angle = 0.4) {
  const l = g.job!.loads[i]; Object.assign(g.boat, { x: l.x + 5, z: l.z + 3, heading: angle, u: 0, v: 0, yaw: 0 });
}
const home = (g: Game) => Object.assign(g.boat, { x: QUAY.x, z: QUAY.z + 3, u: 0, v: 0, yaw: 0 });

describe('deck', () => {
  it('turns boat space into the world and back', () => {
    const b = { ...newBoat(12, -7, 2.1), pitch: 0.2, roll: -0.3 }, w = toWorld(b, 1.2, 3, -4), q = toBoat(b, w.x, w.y, w.z);
    expect(q.x).toBeCloseTo(1.2); expect(q.y).toBeCloseTo(3); expect(q.z).toBeCloseTo(-4);
  });
  it('keeps the sailor on deck wherever they push', () => {
    const g = newGame(); act(g);
    for (let i = 0; i < 20000; i++) {
      stepGame(g, idle, { x: Math.sin(i / 90), y: Math.cos(i / 211) });
      expect(Math.abs(g.crew[0].x)).toBeLessThan(halfWidth(g.crew[0].z)); expect(overDeck(g.crew[0].x, g.crew[0].z)).toBe(true);
    }
  });
  it('lets you walk all the way to the bow', () => { const p = { x: 1.25, z: -1 }; while (p.z < 2.6) { p.z += 0.02; const z = p.z; keepOnDeck(p, 0.24); expect(p.z).toBeCloseTo(z); } });
});

describe('salvage job', () => {
  it('is the same for the same number, and varied over many', () => {
    expect(newJob(4)).toEqual(newJob(4));
    const all = Array.from({ length: 40 }, (_, i) => newJob(i));
    expect(new Set(all.map(j => j.wreck.x)).size).toBeGreaterThan(3); expect(new Set(all.flatMap(j => j.loads.map(l => l.kind))).size).toBe(HEAVY.length + LIGHT.length);
    for (const j of all) for (const l of j.loads) for (const r of [LIGHTHOUSE, HARBOUR]) expect(Math.hypot(l.x - r.x, l.z - r.z)).toBeGreaterThan(r.r + 8);
  });
  for (const seed of [1, 2, 3, 4, 5, 6]) it(`can be played from start to pay (job ${seed})`, () => {
    const g = newGame(); startJob(g, seed);
    const drops = [{ x: -0.75, z: -2.9 }, { x: 0.75, z: -2.9 }, { x: -0.9, z: -1.6 }];
    for (let n = 0; n < 3; n++) { beside(g, n, seed); if (post(g) !== 'winch') toWinch(g); lift(g, drops[n]); }
    leaveWinch(g); expect(guide(g).text).toMatch(/wheel/);
    home(g); run(g, 4);
    expect(g.job!.done).toBe(true); expect(g.events.some(e => e.is === 'done')).toBe(true);
    expect(pay(g.job!)).toBeGreaterThan(150);
  });
  it('a miss brings the hook back up empty', () => {
    const g = newGame(); startJob(g, 1); g.boat.x = 60; toWinch(g); hookTo(g, () => ({ x: -4, z: -2 })); act(g); run(g, 6);
    expect(g.events.some(e => e.is === 'miss')).toBe(true); expect(g.crane.moving).toBe('no'); expect(g.crane.load).toBe(-1);
  });
});

describe('weight', () => {
  const loaded = (x: number) => { const g = newGame(); startJob(g, 1); g.boat.z = 60; g.job!.loads.forEach((l, i) => Object.assign(l, { at: 'deck', x: i ? x : x * 0.9, z: -3 + i * 1.1 })); return g; };
  const lean = (g: Game) => { let s = 0; for (let i = 0; i < 1800; i++) { stepGame(g, idle, still); s += g.boat.roll; } return s / 1800; };
  it('leans the boat towards badly placed cargo', () => {
    expect(lean(loaded(1))).toBeLessThan(-0.04); expect(lean(loaded(-1))).toBeGreaterThan(0.04); // port side down, starboard side down
  });
  it('stays put on a gentle trip, and goes overboard in a hard turn at full speed', () => {
    const sail = (steer: number) => { const g = loaded(-0.6); g.boat.x = -300; g.boat.z = -400; run(g, 8, { throttle: 1, steer: 0 }); run(g, 8, { throttle: 1, steer }); return g; };
    expect(sail(0.25).job!.loads.every(l => l.at === 'deck')).toBe(true);
    const wild = sail(1); expect(wild.events.some(e => e.is === 'lost')).toBe(true); expect(wild.job!.loads.some(l => l.at === 'sunk')).toBe(true);
  });
  it('keeps every number finite and cargo on deck level through rough play', () => {
    const g = loaded(0.5);
    for (let i = 0; i < 30000; i++) {
      if (i % 700 === 0) act(g); if (i % 1900 === 0) leaveWinch(g);
      stepGame(g, { throttle: Math.sin(i / 300), steer: Math.sin(i / 170) }, { x: Math.sin(i / 60), y: Math.cos(i / 130) });
      for (const n of [g.boat.x, g.boat.roll, g.crane.px, g.crane.rope, ...g.job!.loads.map(l => l.x + l.z)]) if (!Number.isFinite(n)) throw new Error('not finite');
      if (Math.abs(g.boat.roll) > 0.9) throw new Error(`capsized ${g.boat.roll}`);
      for (const l of g.job!.loads) if (l.at === 'deck' && !overDeck(l.x, l.z)) throw new Error('through the side');
    }
    expect(DECK).toBeGreaterThan(0);
  });
});

describe('crew', () => {
  const pair = () => { const g = newGame(); g.crew.push(newSailor('b', 'Bo', 1)); startJob(g, 1); g.boat.z = 60; return g; };
  const at = (g: Game, id: string, x: number, z: number) => Object.assign(sailor(g, id)!, { x, z });
  it('gives each station to one player only, even when both press at once', () => {
    const g = pair(); at(g, 'b', 0, -0.5); expect(action(g, 'b')).toBe(null);
    act(g, 'me'); expect(action(g, 'b')).toBe('steer');
    step(g, { me: { steer: idle, move: still, press: 'steer' }, b: { steer: idle, move: still, press: 'steer' } });
    expect(g.crew.map(s => s.post)).toEqual(['helm', 'walk']);
  });
  it('lets one steer while the other works the crane, and holds still when the wheel is let go', () => {
    const g = pair(); at(g, 'b', 0.85, -1.5); act(g, 'b'); expect(sailor(g, 'b')!.post).toBe('winch');
    const go = (throttle: number, s: number) => { for (let i = 0; i < s * 60; i++) step(g, { me: { steer: { throttle, steer: 0 }, move: still }, b: { steer: idle, move: { x: 1, y: 0 } } }); };
    go(1, 5); expect(g.boat.u).toBeGreaterThan(5); expect(g.crane.x).toBeLessThan(-1);
    go(0, 3); expect(g.boat.u).toBeLessThan(0.6);
  });
  it('a stoked engine sails faster; too much coal blows off steam', () => {
    const trip = (when: (i: number) => boolean) => { const g = pair(); g.boat.x = -300; g.boat.z = -600; at(g, 'b', -1.2, 0.35); act(g, 'b'); for (let i = 0; i < 1200; i++) step(g, { me: { steer: { throttle: 1, steer: 0 }, move: still }, b: { steer: idle, move: still, press: when(i) ? 'stoke' : undefined } }); return g; };
    const plain = trip(() => false), good = trip(i => i % 190 === 0 || (i < 200 && i % 40 === 0)), wild = trip(i => i % 30 === 0);
    expect(good.boat.u).toBeGreaterThan(plain.boat.u * 1.12); expect(good.events.some(e => e.is === 'steam')).toBe(false);
    expect(wild.events.some(e => e.is === 'steam')).toBe(true); expect(gain(good)).toBeGreaterThan(1);
  });
  it('the light finds bottles and sailing over them pays', () => {
    const g = pair(), q = g.job!.bottles[0]; Object.assign(g.boat, { x: q.x, z: q.z - 30 });
    at(g, 'b', 0, 2.4); act(g, 'b'); expect(sailor(g, 'b')!.post).toBe('lamp');
    for (let i = 0; i < 60; i++) step(g, { b: { steer: idle, move: { x: 0, y: g.lamp.z < 30 ? 0.3 : 0 } } });
    expect(q.at).toBe('found'); const was = pay(g.job!); Object.assign(g.boat, { x: q.x, z: q.z }); step(g, {});
    expect(q.at).toBe('taken'); expect(pay(g.job!)).toBe(was + 20);
  });
  it('puts bottles in open water on every job', () => { for (let i = 0; i < 60; i++) { const j = newJob(i); expect(j.bottles.length).toBeGreaterThan(1); for (const b of j.bottles) expect(Math.hypot(b.x - j.wreck.x, b.z - j.wreck.z)).toBeGreaterThan(8); } });
});
