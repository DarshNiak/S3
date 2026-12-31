// The whole game state and its one step: boat, sailor, crane, cargo and the salvage job. No graphics, no clock, no DOM.
import { newBoat, STEP, stepBoat, type Boat, type Input, type Trim } from './boat';
import { GOODS, HEAVY, LIGHT, worth, type Load } from './cargo';
import { CRANE, DECK, ENGINE_SPOT, HELM_SPOT, keepOnDeck, LAMP_SPOT, overDeck, toBoat, toWorld, WINCH_SPOT } from './deck';
import { heightAt } from './waves';
import { QUAY, ROCKS, SITES, WRECK_R, type Rock, type Spot } from './world';

export type Post = 'helm' | 'walk' | 'winch' | 'engine' | 'lamp';
export type Station = Exclude<Post, 'walk'>;
/** What the big button would do now. */
export type Action = 'walk' | 'steer' | 'crane' | 'lower' | 'raise' | 'engine' | 'lamp' | 'stoke' | null;
/** A button press: an action, letting go of the crane or engine, or asking for the next job. */
export type Press = Exclude<Action, null> | 'leave' | 'next';
/** What one player is doing during one step. */
export interface Order { steer: Input; move: { x: number; y: number }; press?: Press }
export type Orders = Record<string, Order | undefined>;
export type GameEvent =
  | { is: 'hit' | 'splash' | 'thud'; force: number } | { is: 'grab' | 'aboard' | 'lost' | 'home'; load: number }
  | { is: 'bottle' | 'found'; bottle: number } | { is: 'stoke' | 'steam' | 'miss' | 'done' };

export interface Sailor { id: string; name: string; /** which raincoat */ coat: number; post: Post; x: number; z: number; face: number; speed: number }
export interface Crane {
  /** where the tip of the boom is, in boat space */
  x: number; z: number;
  rope: number; moving: 'up' | 'down' | 'no'; load: number;
  /** the hook in the world: it swings under the tip */
  px: number; pz: number; vx: number; vz: number;
}
/** A message in a bottle: hidden until the searchlight finds it, or the boat sails right over it. */
export interface Bottle extends Spot { at: 'hidden' | 'found' | 'taken'; lit: number }
export interface Engine { heat: number; /** seconds of steam left after overheating */ steam: number }
/** The spot of light on the water, in boat space. */
export interface Lamp extends Spot { on: boolean }
export interface Job { seed: number; bottles: Bottle[]; wreck: Spot; loads: Load[]; seconds: number; unload: number; done: boolean }
export interface Game { t: number; boat: Boat; crew: Sailor[]; crane: Crane; engine: Engine; lamp: Lamp; job: Job | null; rocks: Rock[]; events: GameEvent[] }

export const MAX_CREW = 4, LIGHT_R = 8, BOTTLE_PAY = 20;
export const TIP = DECK + 3.15, ROPE_UP = 1.05, REACH = 4.4;
const MIN_REACH = 0.95, SWING = 2.05, WALK = 2.5, SAILOR_R = 0.24, GRIP = 0.36, G = 9.81;
/** Cargo that meets the rail faster than this goes over it (m/s). */
const OVER_RAIL = 2.4;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/** Small repeatable random numbers, so the same seed always makes the same job. */
export function random(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function newJob(seed: number): Job {
  const rnd = random(seed * 7919 + 13), wreck = SITES[Math.floor(rnd() * SITES.length)];
  const light = [...LIGHT];
  const take = () => light.splice(Math.floor(rnd() * light.length), 1)[0];
  const kinds = [HEAVY[Math.floor(rnd() * HEAVY.length)], take(), take()];
  const turn = rnd() * 7;
  // bottles lie to either side of the way from the harbour to the wreck
  const len = Math.hypot(wreck.x, wreck.z), bottles: Bottle[] = [];
  for (let i = 0; i < 4; i++) {
    const f = 0.24 + i * 0.19 + rnd() * 0.08, side = (i % 2 ? 1 : -1) * (12 + rnd() * 20), x = wreck.x * f + (wreck.z / len) * side, z = wreck.z * f - (wreck.x / len) * side;
    if (ROCKS.every(r => Math.hypot(r.x - x, r.z - z) > r.r + 9)) bottles.push({ x, z, at: 'hidden', lit: 0 });
  }
  return {
    seed, bottles, wreck, seconds: 0, unload: 0, done: false,
    loads: kinds.map((kind, i) => {
      const a = turn + (i * Math.PI * 2) / 3 + (rnd() - 0.5) * 0.7, d = 13 + rnd() * 5;
      return { kind, at: 'sunk', x: wreck.x + Math.sin(a) * d, z: wreck.z + Math.cos(a) * d, vx: 0, vz: 0, face: rnd() * 6, knocks: 0 };
    }),
  };
}

export const newSailor = (id: string, name = '', coat = 0, post: Post = 'walk'): Sailor => ({ id, name, coat, post, x: post === 'helm' ? HELM_SPOT.x : coat % 2 ? 0.8 : -0.8, z: post === 'helm' ? HELM_SPOT.z : -2.6 - (coat > 1 ? 0.6 : 0), face: 0, speed: 0 });

export function newGame(id = 'me'): Game {
  const boat = newBoat();
  const g: Game = {
    t: 0, boat, crew: [newSailor(id, '', 0, 'helm')], engine: { heat: 0, steam: 0 }, lamp: { x: 0, z: 26, on: false },
    crane: { x: 0, z: -3.1, rope: ROPE_UP, moving: 'no', load: -1, px: 0, pz: 0, vx: 0, vz: 0 }, job: null, rocks: ROCKS, events: [],
  };
  const tip = toWorld(boat, 0, TIP, -3.1); g.crane.px = tip.x; g.crane.pz = tip.z;
  return g;
}
export function startJob(g: Game, seed: number) {
  setJob(g, newJob(seed));
  g.crane.load = -1; g.crane.moving = 'up';
}
export function setJob(g: Game, job: Job | null) { g.job = job; g.rocks = job ? [...ROCKS, { ...job.wreck, r: WRECK_R }] : ROCKS; }

/** How deep a sunk thing hangs below the surface. */
export const sunkY = (l: Load, t: number) => heightAt(l.x, l.z, t) - 1.0;
const near = (s: Sailor, p: { x: number; z: number }) => Math.hypot(s.x - p.x, s.z - p.z);

export const sailor = (g: Game, id: string) => g.crew.find(s => s.id === id);
export const manned = (g: Game, post: Station) => g.crew.find(s => s.post === post);
const SPOTS: [Station, Action, Spot][] = [['helm', 'steer', HELM_SPOT], ['winch', 'crane', WINCH_SPOT], ['engine', 'engine', ENGINE_SPOT], ['lamp', 'lamp', LAMP_SPOT]];

/** What the big button does for this player; `reach` is how far a station may be. */
export function action(g: Game, id = g.crew[0].id, reach = 0.75): Action {
  const s = sailor(g, id);
  if (!s) return null;
  if (s.post === 'helm' || s.post === 'lamp') return 'walk';
  if (s.post === 'winch') return g.crane.moving === 'down' ? 'raise' : g.crane.moving === 'up' ? null : 'lower';
  if (s.post === 'engine') return g.engine.steam > 0 ? null : 'stoke';
  let best: Action = null, d = reach;
  for (const [post, name, spot] of SPOTS) if (near(s, spot) < d && !manned(g, post)) { best = name; d = near(s, spot); }
  return best;
}
/** Carry out a press if it still makes sense: two players can reach for the same station at once. */
export function act(g: Game, id = g.crew[0].id, press: Press | null = action(g, id)) {
  const s = sailor(g, id);
  if (!s || !press) return;
  if (press === 'next') { if (g.job?.done) startJob(g, g.job.seed + 1); return; }
  if (press === 'leave') { leave(g, s); return; }
  if (action(g, id, 1.3) !== press) return;
  if (press === 'walk') leave(g, s);
  else if (press === 'lower') g.crane.moving = 'down';
  else if (press === 'raise') g.crane.moving = 'up';
  else if (press === 'stoke') {
    g.engine.heat += 0.16; g.events.push({ is: 'stoke' });
    if (g.engine.heat > 1) { g.engine.heat = 0.25; g.engine.steam = 5; g.events.push({ is: 'steam' }); }
  } else {
    const [post, , spot] = SPOTS.find(q => q[1] === press)!;
    s.post = post; s.x = spot.x; s.z = spot.z; s.speed = 0; s.face = post === 'winch' ? -2.2 : post === 'engine' ? Math.PI / 2 : 0;
  }
}
/** Step back from a station and walk. */
export function leave(g: Game, s: Sailor) {
  if (s.post === 'helm') s.face = Math.PI;
  if (s.post === 'winch' && g.crane.moving === 'down') g.crane.moving = 'up';
  s.post = 'walk'; s.speed = 0;
}

/** Where the hook end is in the world. */
export const hookY = (g: Game) => toWorld(g.boat, g.crane.x, TIP, g.crane.z).y - g.crane.rope;

/** The sunk thing the crane is after: the nearest one to its foot. */
export function nearestSunk(g: Game): { i: number; d: number } {
  let i = -1, d = 1e9;
  if (g.job) { const p = toWorld(g.boat, CRANE.x, 0, CRANE.z); g.job.loads.forEach((l, n) => { const q = Math.hypot(l.x - p.x, l.z - p.z); if (l.at === 'sunk' && q < d) { d = q; i = n; } }); }
  return { i, d };
}

/** How hard the engine pushes: a well stoked fire adds up to 70%, steam everywhere costs half. */
export const gain = (g: Game) => (g.engine.steam > 0 ? 0.5 : 1 + 0.7 * g.engine.heat);
const NO_MOVE = { x: 0, y: 0 }, NO_STEER: Input = { throttle: 0, steer: 0 };

/**
 * One step of STEP seconds. Each player's `steer` counts only at the helm; `move` walks, swings the crane or aims the
 * light: x to starboard, y towards the bow, each -1…1.
 */
export function stepGame(g: Game, orders: Orders) {
  for (const s of [...g.crew]) { const p = orders[s.id]?.press; if (p) act(g, s.id, p); }
  const at = (post: Station) => { const s = manned(g, post); return s && orders[s.id]; };
  const dt = STEP, b = g.boat, c = g.crane, loads = g.job?.loads ?? [];
  g.t += dt;

  // --- the boat, leaning under its load
  const trim: Trim = { roll: 0, pitch: 0, sink: 0 };
  const weigh = (m: number, x: number, z: number) => { trim.roll -= m * x * 0.03; trim.pitch += m * z * 0.012; trim.sink += m * 0.03; };
  for (const l of loads) if (l.at === 'deck') weigh(GOODS[l.kind].mass, l.x, l.z);
  if (c.load >= 0) weigh(GOODS[loads[c.load].kind].mass * (hookY(g) < heightAt(c.px, c.pz, g.t) ? 0.45 : 1), c.x, c.z);
  const steer = at('helm')?.steer ?? NO_STEER, e = g.engine;
  e.steam = Math.max(0, e.steam - dt); e.heat = Math.max(0, e.heat - 0.05 * dt);
  // anchored with nobody at the wheel, or while the wheel is left alone so the crane can work
  const u0 = b.u, held = !manned(g, 'helm') || (!!manned(g, 'winch') && !steer.throttle && !steer.steer);
  if (held) { // the way comes off quickly, and the crew hauls the boat alongside anything close by
    const k = Math.exp(-dt * 1.3); b.u *= k; b.v *= k; b.yaw *= k;
    const n = nearestSunk(g);
    if (n.i >= 0 && n.d < 10 && Math.abs(b.u) < 1.2 && c.load < 0 && c.moving === 'no') {
      const l = loads[n.i], q = toBoat(b, l.x, b.y, l.z), side = q.x < 0 ? -1 : 1;
      const ex = q.x - side * 3.1, ez = q.z + 1.9, off = Math.hypot(ex, ez);
      if (off > 0.25) { const s = Math.min(1.1, off) * dt / off, h = b.heading; b.x += (ex * Math.cos(h) + ez * Math.sin(h)) * s; b.z += (-ex * Math.sin(h) + ez * Math.cos(h)) * s; }
    }
  }
  const hit = stepBoat(b, steer, g.t, g.rocks, trim, gain(g));
  if (hit > 1.2) g.events.push({ is: 'hit', force: hit });

  for (const s of g.crew) stepSailor(g, s, orders[s.id]?.move ?? NO_MOVE);
  stepCrane(g, at('winch')?.move ?? NO_MOVE);
  stepLamp(g, at('lamp')?.move ?? NO_MOVE);

  // --- cargo on deck: friction holds it until the boat leans or turns too hard
  const ax = -G * Math.sin(b.roll) - b.u * b.yaw, az = G * Math.sin(b.pitch) - (hit > 0 ? 0 : (b.u - u0) / dt), pull = Math.hypot(ax, az);
  const deck = loads.filter(l => l.at === 'deck');
  for (const l of deck) {
    if (hit > 2) l.vz += hit * 0.35;
    if (pull > GRIP * G) { const f = (1 - (GRIP * 0.8 * G) / pull) * dt; l.vx += ax * f; l.vz += az * f; }
    else { const v = Math.hypot(l.vx, l.vz), k = v > 0 ? Math.max(0, v - 5 * dt) / v : 0; l.vx *= k; l.vz *= k; }
    l.x += l.vx * dt; l.z += l.vz * dt;
  }
  for (const [i, p] of deck.entries()) for (const q of deck.slice(i + 1)) {
    const dx = q.x - p.x, dz = q.z - p.z || 1e-4, d = Math.hypot(dx, dz), min = GOODS[p.kind].r + GOODS[q.kind].r;
    if (d >= min) continue;
    const s = (min - d) / d / 2; p.x -= dx * s; p.z -= dz * s; q.x += dx * s; q.z += dz * s;
    const vx = (p.vx + q.vx) / 2, vz = (p.vz + q.vz) / 2; p.vx = q.vx = vx; p.vz = q.vz = vz;
  }
  for (const l of deck) {
    const px = l.x, pz = l.z, rail = keepOnDeck(l, GOODS[l.kind].r), nx = l.x - px, nz = l.z - pz, d = Math.hypot(nx, nz);
    if (d < 1e-5) continue;
    const into = -(l.vx * nx + l.vz * nz) / d;
    if (into <= 0) continue;
    if (rail && into > OVER_RAIL) { // over the side it goes
      const w = toWorld(b, l.x + Math.sign(l.vx) * 2.4, 0, l.z - (l.vz < 0 && l.z < -3 ? 1.5 : 0));
      Object.assign(l, { at: 'sunk', x: w.x, z: w.z, vx: 0, vz: 0 }); l.knocks++;
      g.events.push({ is: 'splash', force: 3 }, { is: 'lost', load: loads.indexOf(l) });
      continue;
    }
    if (into > 1.1) { l.knocks++; g.events.push({ is: 'thud', force: into }); }
    l.vx += (nx / d) * into; l.vz += (nz / d) * into;
  }
  if (g.job && !g.job.done) stepJob(g, g.job);
}

/** Swing the light over the water and see what it finds. */
function stepLamp(g: Game, move: { x: number; y: number }) {
  const l = g.lamp; l.on = !!manned(g, 'lamp');
  if (l.on) {
    l.x -= move.x * 30 * STEP; l.z += move.y * 30 * STEP;
    const a = clamp(Math.atan2(l.x, l.z), -2.2, 2.2), r = clamp(Math.hypot(l.x, l.z), 12, 62); l.x = Math.sin(a) * r; l.z = Math.cos(a) * r;
  }
  const b = g.boat, s = Math.sin(b.heading), c = Math.cos(b.heading), x = b.x + l.x * c + l.z * s, z = b.z - l.x * s + l.z * c;
  for (const [i, q] of (g.job?.bottles ?? []).entries()) {
    if (q.at === 'taken') continue;
    if (Math.hypot(q.x - b.x, q.z - b.z) < 5) { q.at = 'taken'; g.events.push({ is: 'bottle', bottle: i }); continue; }
    if (q.at !== 'hidden') continue;
    q.lit = l.on && Math.hypot(q.x - x, q.z - z) < LIGHT_R ? q.lit + STEP : 0;
    if (q.lit > 0.4) { q.at = 'found'; g.events.push({ is: 'found', bottle: i }); }
  }
}

function stepSailor(g: Game, s: Sailor, move: { x: number; y: number }) {
  if (s.post !== 'walk') { s.speed = 0; return; }
  const len = Math.min(1, Math.hypot(move.x, move.y));
  s.speed += (len * WALK - s.speed) * (1 - Math.exp(-STEP * 12));
  if (len > 0.05) {
    const want = Math.atan2(-move.x, move.y), d = Math.atan2(Math.sin(want - s.face), Math.cos(want - s.face));
    s.face += d * (1 - Math.exp(-STEP * 14));
    s.x -= (move.x / Math.hypot(move.x, move.y)) * s.speed * STEP; s.z += (move.y / Math.hypot(move.x, move.y)) * s.speed * STEP;
  }
  for (const l of g.job?.loads ?? []) if (l.at === 'deck') {
    const dx = s.x - l.x, dz = s.z - l.z, d = Math.hypot(dx, dz) || 1e-6, min = GOODS[l.kind].r * 0.85 + SAILOR_R;
    if (d < min) { // lean on it: it gives way a little, so cargo can never wall you in
      const push = min - d; s.x += (dx / d) * push * 0.6; s.z += (dz / d) * push * 0.6; l.x -= (dx / d) * push * 0.4; l.z -= (dz / d) * push * 0.4;
    }
  }
  keepOnDeck(s, SAILOR_R);
}

function stepCrane(g: Game, move: { x: number; y: number }) {
  const dt = STEP, b = g.boat, c = g.crane, loads = g.job?.loads ?? [], held = c.load >= 0 ? loads[c.load] : null;
  const goods = held && GOODS[held.kind];
  // the boom moves only with the hook up, like a claw machine
  const worked = !!manned(g, 'winch');
  if (worked && c.moving === 'no') {
    const v = (held ? 1.7 : 2.4) * dt; c.x -= move.x * v; c.z += move.y * v;
  } else if (!worked && !held && c.moving === 'no') { // stow it over the stern
    c.x += (0 - c.x) * dt * 1.5; c.z += (-3.1 - c.z) * dt * 1.5;
  }
  const dx = c.x - CRANE.x, dz = c.z - CRANE.z, r = clamp(Math.hypot(dx, dz), MIN_REACH, REACH), a = clamp(Math.atan2(dx, -dz), -SWING, SWING);
  c.x = CRANE.x + Math.sin(a) * r; c.z = CRANE.z - Math.cos(a) * r;

  // the hook swings under the tip
  const tip = toWorld(b, c.x, TIP, c.z), L = Math.max(1.2, c.rope), k = G / L;
  const inWater = tip.y - c.rope < heightAt(c.px, c.pz, g.t);
  c.vx += (-(c.px - tip.x) * k - c.vx * (inWater ? 3.5 : 1.3)) * dt; c.vz += (-(c.pz - tip.z) * k - c.vz * (inWater ? 3.5 : 1.3)) * dt;
  c.px += c.vx * dt; c.pz += c.vz * dt;
  const sx = c.px - tip.x, sz = c.pz - tip.z, s = Math.hypot(sx, sz), most = Math.min(c.rope * 0.7, 1.6);
  if (s > most) { c.px = tip.x + (sx / s) * most; c.pz = tip.z + (sz / s) * most; c.vx = (b.u * Math.sin(b.heading)); c.vz = (b.u * Math.cos(b.heading)); }

  if (c.moving === 'up') {
    c.rope -= (1.9 / (1 + 0.3 * (goods?.mass ?? 0))) * dt;
    if (c.rope <= ROPE_UP) { c.rope = ROPE_UP; c.moving = 'no'; }
    return;
  }
  if (c.moving !== 'down') return;
  const was = tip.y - c.rope; c.rope += 2.1 * dt;
  const y = tip.y - c.rope, sea = heightAt(c.px, c.pz, g.t), at = toBoat(b, c.px, y, c.pz);
  if (was > sea && y <= sea && !overDeck(at.x, at.z)) g.events.push({ is: 'splash', force: held ? 2 : 0.7 });

  if (held && goods) {
    if (overDeck(at.x, at.z)) {
      if (at.y - goods.h > DECK) return;
      Object.assign(held, { at: 'deck', x: at.x, z: at.z, vx: 0, vz: 0, face: held.face - b.heading });
      keepOnDeck(held, goods.r); c.load = -1; c.moving = 'up';
      g.events.push({ is: 'thud', force: 1 + goods.mass }, { is: 'aboard', load: loads.indexOf(held) });
    } else if (y < sea - 1.0) { Object.assign(held, { at: 'sunk', x: c.px, z: c.pz }); c.load = -1; c.moving = 'up'; }
    return;
  }
  for (const [i, l] of loads.entries()) {
    if (l.at !== 'sunk' && l.at !== 'deck') continue;
    const q = l.at === 'sunk' ? { x: l.x, y: sunkY(l, g.t), z: l.z } : toWorld(b, l.x, DECK + GOODS[l.kind].h, l.z);
    const gx = q.x - c.px, gz = q.z - c.pz, d = Math.hypot(gx, gz), catchR = GOODS[l.kind].r + 0.5;
    if (d < catchR + 0.4 && y - q.y < 2) { c.px += gx * dt * 4; c.pz += gz * dt * 4; } // a friendly magnet
    if (d < catchR && y <= q.y + 0.1) {
      if (l.at === 'deck') l.face += b.heading;
      l.at = 'hook'; c.load = i; c.moving = 'up'; g.events.push({ is: 'grab', load: i });
      return;
    }
  }
  if (overDeck(at.x, at.z) ? at.y <= DECK + 0.1 : y < sea - 2.6) { c.moving = 'up'; g.events.push({ is: 'miss' }); }
}

function stepJob(g: Game, j: Job) {
  j.seconds += STEP;
  const b = g.boat;
  j.unload = Math.max(0, j.unload - STEP);
  const aboard = j.loads.findIndex(l => l.at === 'deck');
  if (aboard >= 0 && Math.hypot(b.x - QUAY.x, b.z - QUAY.z) < QUAY.r && Math.abs(b.u) < 1.5) {
    if (!j.unload) { j.loads[aboard].at = 'home'; j.unload = 0.75; g.events.push({ is: 'home', load: aboard }); }
  }
  if (j.loads.every(l => l.at === 'home') && !j.unload) { j.done = true; g.events.push({ is: 'done' }); }
}

export const pay = (j: Job) => j.loads.reduce((s, l) => s + (l.at === 'home' ? worth(l) : 0), 0) + bonus(j);
export const bonus = (j: Job) => j.bottles.filter(b => b.at === 'taken').length * BOTTLE_PAY;

export interface Guide { text: string; to: Spot | null }
/** What this player could do next, in a few words, and where. */
export function guide(g: Game, id = g.crew[0].id): Guide {
  const j = g.job, b = g.boat, me = sailor(g, id)?.post ?? 'walk', helm = manned(g, 'helm'), winch = manned(g, 'winch');
  if (!j || j.done) return { text: 'No job. Sail as you like', to: null };
  const left = j.loads.filter(l => l.at === 'sunk').length, aboard = j.loads.filter(l => l.at === 'deck').length;
  const n = nearestSunk(g), glow = n.i >= 0 ? { x: j.loads[n.i].x, z: j.loads[n.i].z } : null;
  const homeward = !left && aboard > 0 && g.crane.load < 0, to = homeward ? QUAY : glow;
  if (me === 'engine') return { text: g.engine.steam > 0 ? 'Too hot! Let it cool' : g.engine.heat > 0.72 ? 'Careful, nearly too hot' : 'Stoke, but mind the red', to };
  if (me === 'lamp') return { text: j.bottles.some(q => q.at === 'found') ? 'Point the way to the bottle' : j.bottles.some(q => q.at === 'hidden') ? 'Sweep the sea for bottles' : 'Bottles found. Light the way', to };
  if (g.crane.load >= 0) return { text: me === 'winch' ? 'Swing it over the deck, then lower' : winch ? 'Hold still, the crane is lifting' : 'Something is still on the hook', to: null };
  if (homeward) {
    if (me !== 'helm') return { text: helm ? 'All aboard! Heading home' : 'All aboard! Back to the wheel', to: null };
    return Math.hypot(b.x - QUAY.x, b.z - QUAY.z) < 40 ? { text: 'Stop at the quay to unload', to } : { text: 'Take it home. Turn gently', to };
  }
  if (me === 'winch') return { text: n.d < 7 ? 'Hook over the glow, then lower' : helm ? 'Wait for a glow to come close' : 'Too far. Sail closer to a glow', to };
  if (n.d < 11) {
    if (me === 'walk') return { text: winch ? 'Tap the sea to point the way' : 'Walk to the crane', to: null };
    return { text: Math.abs(b.u) > 2 ? 'Slow down beside the glow' : winch ? 'Hold still for the crane' : g.crew.length > 1 ? 'Hold here for the crane' : 'Leave the wheel and go to the crane', to };
  }
  return me === 'walk' ? { text: helm ? 'Stoke, or take the light' : 'Go to the wheel to sail', to } : { text: n.d > 60 ? 'Sail to the wreck' : 'Stop beside a glow', to };
}
