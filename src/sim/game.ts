// The whole game state and its one step: boat, sailor, crane, cargo and the salvage job. No graphics, no clock, no DOM.
import { newBoat, STEP, stepBoat, type Boat, type Input, type Trim } from './boat';
import { AID, DEEP, GOODS, HEAVY, LIGHT, worth, type Load } from './cargo';
import { CRANE, DECK, ENGINE_SPOT, HELM_SPOT, keepOnDeck, LAMP_SPOT, overDeck, PUMP_SPOT, toBoat, toWorld, WINCH_SPOT } from './deck';
import { HULLS } from './hulls';
import { random } from './random';
import { heightAt, roughAt, setSea } from './waves';
import { BUOYS, chart, EDGE, iceAt, isOpen, LIGHTS, PLACES, QUAY, regionOf, REGIONS, ROCKS, seaWord, SITES, towerPlace, TOWERS, WRECK_R, type Rock, type Spot } from './world';
export { random };

export type Post = 'helm' | 'walk' | 'winch' | 'engine' | 'lamp' | 'mend' | 'climb' | 'lens' | 'pump';
export type Station = Exclude<Post, 'walk' | 'mend' | 'climb' | 'lens'>;
export const KINDS = ['courier', 'repair', 'salvage', 'bigwreck', 'relight', 'rescue', 'deep', 'storm', 'double'] as const;
export type JobKind = (typeof KINDS)[number];
/** What the big button would do now. */
export type Action = 'walk' | 'steer' | 'crane' | 'lower' | 'raise' | 'engine' | 'lamp' | 'stoke' | 'mend' | 'strike' | 'climb' | 'tune' | 'lock' | 'ignite' | 'tow' | 'bail' | 'pump' | null;
/** A button press: an action, letting go of the crane or engine, choosing a job by kind and number, or drawing the uncharted sea from a word. */
export type Press = Exclude<Action, null> | 'leave' | `job:${JobKind}:${number}` | `sea:${string}`;
/** What one player is doing during one step. */
export interface Order { steer: Input; move: { x: number; y: number }; press?: Press }
export type Orders = Record<string, Order | undefined>;
export type GameEvent =
  | { is: 'hit' | 'splash' | 'thud'; force: number } | { is: 'grab' | 'aboard' | 'lost' | 'home' | 'stowed'; load: number }
  | { is: 'bottle' | 'found'; bottle: number } | { is: 'stoke' | 'steam' | 'miss' | 'done' | 'job' } | { is: 'strike'; lamp: number; good: boolean } | { is: 'mended'; lamp: number }
  | { is: 'lock'; mirror: number; good: boolean } | { is: 'dim' } | { is: 'light'; tower: number }
  | { is: 'tow' | 'snap' | 'weather' | 'pump' | 'dry' | 'swamped' | 'sea' };

export interface Sailor { id: string; name: string; /** which raincoat */ coat: number; post: Post; x: number; z: number; face: number; speed: number; /** levels in Helm, Deck and Engine */ skill: number[]; /** seconds until the hammer is up again */ busy: number; /** the boat they own: see HULLS */ hull: number }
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
/** A buoy whose lamp is out; fix runs from 0 to 1. */
export interface Dark extends Spot { buoy: number; fix: number }
/** One of the three mirrors round a lighthouse lens: turned to a, it should be at want. */
export interface Mirror { a: number; want: number; set: boolean }
/** A boat in trouble. early: the line was made fast before the weather turned. */
export interface Tow extends Spot { face: number; on: boolean; /** the line hangs loose */ slack: boolean; snaps: number; early: boolean; /** when the weather turns, in seconds of the job */ due: number }
export interface Job { kind: JobKind; seed: number; /** the place the post starts from */ from: number; bottles: Bottle[]; wreck: Spot | null; loads: Load[]; lamps: Dark[]; /** the lighthouse to relight, or -1 */ tower: number; mirrors: Mirror[]; shining: boolean; /** lighthouses lit when it was given out */ waters: number; /** clean hammer strokes and mirrors set just right */ clean: number; seconds: number; unload: number; done: boolean; tow: Tow | null; /** water in our own hull, 0…1: only a storm run brings any */ water: number }
export interface Game { t: number; boat: Boat; crew: Sailor[]; crane: Crane; engine: Engine; lamp: Lamp; job: Job | null; /** lighthouses that shine, one bit each, and one more for the uncharted sea */ lit: number; /** 0 fair … 1 storm */ storm: number; rocks: Rock[]; events: GameEvent[] }

export const MAX_CREW = 4, LIGHT_R = 8, BOTTLE_PAY = 20;
export const TIP = DECK + 3.15, ROPE_UP = 1.05, REACH = 4.4;
const MIN_REACH = 0.95, SWING = 2.05, WALK = 2.5, SAILOR_R = 0.24, GRIP = 0.36, G = 9.81;
/** Cargo that meets the rail faster than this goes over it (m/s). */
const OVER_RAIL = 2.4;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

export function newJob(seed: number, kind: JobKind = 'salvage', from = 0, waters = 0): Job {
  const rnd = random(seed * 7919 + 13);
  if (kind === 'courier' || kind === 'repair') return shortJob(seed, kind, from, waters, rnd);
  if (kind === 'double') return double(seed, from, waters, rnd);
  if (kind === 'storm') return stormRun(seed, from, waters, rnd);
  if (kind === 'relight') return relight(seed, from, waters, rnd);
  const region = regionOf(PLACES[from]), sites = SITES.filter(s => isOpen(s, waters) && regionOf(s) === region); if (!sites.length) throw new Error('nothing to find here');
  if (kind === 'rescue') return rescue(seed, from, waters, sites, rnd);
  const wreck = sites[Math.floor(rnd() * sites.length)];
  const light = [...LIGHT];
  const take = () => light.splice(Math.floor(rnd() * light.length), 1)[0];
  const kinds = kind === 'deep' ? [...DEEP] : [HEAVY[Math.floor(rnd() * HEAVY.length)], take(), take()];
  if (kind === 'bigwreck') kinds.push(HEAVY.filter(k => k !== kinds[0])[Math.floor(rnd() * 2)]);
  const turn = rnd() * 7;
  const bottles = strewn(wreck, rnd, from);
  return {
    kind, seed, from, bottles, wreck, lamps: [], ...NEW, waters,
    loads: kinds.map((kind, i) => {
      const a = turn + (i * Math.PI * 2) / kinds.length + (rnd() - 0.5) * 0.7, d = 13 + rnd() * 5;
      return { kind, at: 'sunk', to: from, x: wreck.x + Math.sin(a) * d, z: wreck.z + Math.cos(a) * d, vx: 0, vz: 0, face: rnd() * 6, knocks: 0 };
    }),
  };
}

const NEW = { tower: -1, mirrors: [] as Mirror[], shining: false, clean: 0, seconds: 0, unload: 0, done: false, tow: null, water: 0 };
/** Bottles to either side of the way there. */
function strewn(goal: Spot, rnd: () => number, from: number): Bottle[] {
  const { x: x0, z: z0 } = PLACES[from].dock, to = { x: goal.x - x0, z: goal.z - z0 }, len = Math.hypot(to.x, to.z) || 1, bottles: Bottle[] = [];
  for (let i = 0; i < 4; i++) {
    const f = 0.24 + i * 0.19 + rnd() * 0.08, side = (i % 2 ? 1 : -1) * (12 + rnd() * 20), x = x0 + to.x * f + (to.z / len) * side, z = z0 + to.z * f - (to.x / len) * side;
    if (ROCKS.every(r => Math.hypot(r.x - x, r.z - z) > r.r + 9)) bottles.push({ x, z, at: 'hidden', lit: 0 });
  }
  return bottles;
}
/** Take new parts to a dark lighthouse, climb it, set its mirrors and light it. The number also says which lighthouse. */
function relight(seed: number, from: number, waters: number, rnd: () => number): Job {
  const tower = towerOf(seed), to = towerPlace(tower);
  return {
    ...NEW, kind: 'relight', seed, from, bottles: strewn(TOWERS[tower], rnd, from), wreck: null, lamps: [], tower, waters,
    loads: (['lens', 'oil', 'gear'] as const).map(kind => ({ kind, at: 'quay', to, x: 0, z: 0, vx: 0, vz: 0, face: rnd() * 6, knocks: 0 })),
    mirrors: [0, 1, 2].map(() => ({ a: 0, want: (rnd() < 0.5 ? -1 : 1) * (0.3 + rnd() * 0.6), set: false })),
  };
}
/** Numbers below a million come from the time when the sea had four lighthouses. */
export const towerOf = (seed: number) => (Math.abs(seed) < FAR ? Math.abs(seed) % 4 : (Math.abs(seed) - FAR) % LIGHTS);
const FAR = 1e6;
/** A job number that means this lighthouse. */
export const relightSeed = (tower: number, n: number) => FAR + (n % 40000) * LIGHTS + tower;

/** A small boat has run aground. Reach it before the weather turns, then tow it to the harbour. */
function rescue(seed: number, from: number, waters: number, sites: Spot[], rnd: () => number): Job {
  const home = PLACES[from].dock, away = (s: Spot) => Math.hypot(s.x - home.x, s.z - home.z); let at = [...sites].sort((a, b) => away(b) - away(a))[0];
  for (let i = 0; i < 60; i++) { // out in the open, clear of rocks and dark fog
    const a = rnd() * Math.PI * 2, d = 650 + rnd() * 300, x = Math.round(home.x + Math.sin(a) * d), z = Math.round(home.z + Math.cos(a) * d);
    if (Math.hypot(x, z) < EDGE - 150 && ROCKS.every(r => Math.hypot(r.x - x, r.z - z) > r.r + 25) && TOWERS.every((t, n) => (waters >> n) & 1 || Math.hypot(t.fog.x - x, t.fog.z - z) > t.fog.r + 20)) { at = { x, z }; break; }
  }
  return { ...NEW, kind: 'rescue', seed, from, bottles: strewn(at, rnd, from), wreck: null, loads: [], lamps: [], waters, tow: { x: at.x, z: at.z, face: rnd() * 6, on: false, slack: true, snaps: 0, early: false, due: Math.round(away(at) / 6 + 45) } };
}
/** Help for three far places while a storm blows. */
function stormRun(seed: number, from: number, waters: number, rnd: () => number): Job {
  const home = PLACES[from].dock, away = (i: number) => Math.hypot(PLACES[i].dock.x - home.x, PLACES[i].dock.z - home.z);
  // one of the far places, then one on the other side of the sea, and one on the way
  const all = PLACES.map((_, i) => i).filter(i => i !== from && PLACES[i].tower === undefined && isOpen(PLACES[i], waters) && away(i) < 2100).sort((a, b) => away(b) - away(a)), first = all[Math.floor(rnd() * Math.max(1, Math.floor(all.length / 2)))], p = PLACES[first].dock;
  const from1 = (i: number) => Math.hypot(PLACES[i].dock.x - p.x, PLACES[i].dock.z - p.z), rest = all.filter(i => i !== first).sort((a, b) => from1(b) - from1(a)), across = rest.find(i => from1(i) < 2300) ?? rest[0], to = [first, across, rest.filter(i => i !== across).sort((a, b) => away(a) - away(b))[0]];
  return { ...NEW, kind: 'storm', seed, from, bottles: [], wreck: null, lamps: [], waters, loads: AID.map((kind, i) => ({ kind, at: 'quay', to: to[i], x: 0, z: 0, vx: 0, vz: 0, face: rnd() * 6, knocks: 0 })) };
}
/** Two jobs in one trip: the post and the buoys. */
function double(seed: number, from: number, waters: number, rnd: () => number): Job {
  const post = shortJob(seed, 'courier', from, waters, rnd), buoys = shortJob(seed, 'repair', from, waters, rnd);
  return { ...post, kind: 'double', lamps: buoys.lamps, bottles: [...post.bottles, ...buoys.bottles].slice(0, 5) };
}

/** A post round to three places, or three dark buoys to mend. */
function shortJob(seed: number, kind: 'courier' | 'repair', from: number, waters: number, rnd: () => number): Job {
  const region = regionOf(PLACES[from]), home = PLACES[from].dock, pick = <T>(all: T[]) => all.splice(Math.floor(rnd() * all.length), 1)[0], goods = [...LIGHT], places = PLACES.map((_, i) => i).filter(i => i !== from && PLACES[i].tower === undefined && regionOf(PLACES[i]) === region && isOpen(PLACES[i], waters)), buoys = BUOYS.map((_, i) => i).filter(i => regionOf(BUOYS[i]) === region && isOpen(BUOYS[i], waters));
  if ((kind === 'courier' ? places : buoys).length < 3) throw new Error('too few places here');
  // once the world has grown, the later stops are among those nearest to the one before, so a short job stays short
  let last: Spot | null = null;
  const next = (all: number[], at: (i: number) => Spot) => {
    if (waters && last) { const p = last; all.sort((a, b) => Math.hypot(at(a).x - p.x, at(a).z - p.z) - Math.hypot(at(b).x - p.x, at(b).z - p.z)); }
    const i = all.splice(Math.floor(rnd() * (waters && last ? Math.min(3, all.length) : all.length)), 1)[0]; last = at(i); return i;
  };
  const post = kind === 'courier', three = [0, 1, 2];
  const loads: Load[] = post ? three.map(() => ({ kind: pick(goods), at: 'quay', to: next(places, i => PLACES[i].dock), x: 0, z: 0, vx: 0, vz: 0, face: rnd() * 6, knocks: 0 })) : [];
  const lamps: Dark[] = post ? [] : three.map(() => next(buoys, i => BUOYS[i])).sort((a, b) => Math.hypot(BUOYS[a].x - home.x, BUOYS[a].z - home.z) - Math.hypot(BUOYS[b].x - home.x, BUOYS[b].z - home.z)).map(buoy => ({ ...BUOYS[buoy], buoy, fix: 0 }));
  const stops: Spot[] = [PLACES[from].dock, ...(post ? loads.map(l => PLACES[l.to].dock) : lamps)], bottles: Bottle[] = [];
  for (let i = 0; i + 1 < stops.length; i++) {
    const a = stops[i], b = stops[i + 1], f = 0.35 + rnd() * 0.3, x = a.x + (b.x - a.x) * f + (rnd() - 0.5) * 30, z = a.z + (b.z - a.z) * f + (rnd() - 0.5) * 30;
    if (ROCKS.every(r => Math.hypot(r.x - x, r.z - z) > r.r + 9)) bottles.push({ x, z, at: 'hidden', lit: 0 });
  }
  return { ...NEW, kind, seed, from, bottles, wreck: null, loads, lamps, waters };
}
/** The place whose quay or shore is nearest. */
export const nearestPlace = (p: Spot, waters = 0) => PLACES.reduce((best, q, i) => (q.tower === undefined && isOpen(q, waters) && isOpen(PLACES[REGIONS[regionOf(q)].port], waters) && Math.hypot(q.dock.x - p.x, q.dock.z - p.z) < Math.hypot(PLACES[best].dock.x - p.x, PLACES[best].dock.z - p.z) ? i : best), 0);
/** The harbour that hands out jobs here: the nearest one that is open. */
export const nearestPort = (p: Spot, waters = 0) => REGIONS.map(r => r.port).filter(i => isOpen(PLACES[i], waters)).reduce((a, i) => (Math.hypot(PLACES[i].dock.x - p.x, PLACES[i].dock.z - p.z) < Math.hypot(PLACES[a].dock.x - p.x, PLACES[a].dock.z - p.z) ? i : a), 0);
const docked = (b: Boat, place: number) => { const d = PLACES[place].dock; return Math.hypot(b.x - d.x, b.z - d.z) < d.r && Math.abs(b.u) < 1.5; };

export const newSailor = (id: string, name = '', coat = 0, post: Post = 'walk'): Sailor => ({ id, name, coat, post, x: post === 'helm' ? HELM_SPOT.x : coat % 2 ? 0.8 : -0.8, z: post === 'helm' ? HELM_SPOT.z : -2.6 - (coat > 1 ? 0.6 : 0), face: 0, speed: 0, skill: [0, 0, 0], busy: 0, hull: 0 });

export function newGame(id = 'me'): Game {
  const boat = newBoat();
  const g: Game = {
    t: 0, boat, crew: [newSailor(id, '', 0, 'helm')], engine: { heat: 0, steam: 0 }, lamp: { x: 0, z: 26, on: false },
    crane: { x: 0, z: -3.1, rope: ROPE_UP, moving: 'no', load: -1, px: 0, pz: 0, vx: 0, vz: 0 }, job: null, lit: 0, storm: 0, rocks: ROCKS, events: [],
  };
  const tip = toWorld(boat, 0, TIP, -3.1); g.crane.px = tip.x; g.crane.pz = tip.z;
  return g;
}
export function startJob(g: Game, seed: number, kind: JobKind = 'salvage') {
  for (const s of g.crew) if (s.post === 'mend') leave(g, s); else if (s.post === 'climb' || s.post === 'lens') comeAboard(s);
  setJob(g, newJob(seed, kind, kind === 'courier' ? nearestPlace(g.boat, g.lit) : nearestPort(g.boat, g.lit), g.lit));
  g.crane.load = -1; g.crane.moving = 'up';
}
export function setJob(g: Game, job: Job | null) { g.job = job; g.rocks = job?.wreck ? [...ROCKS, { ...job.wreck, r: WRECK_R }] : ROCKS; }

/** How deep a sunk thing hangs below the surface. */
export const sunkY = (l: Load, t: number) => heightAt(l.x, l.z, t) - (GOODS[l.kind].deep ?? 1);
const near = (s: Sailor, p: { x: number; z: number }) => Math.hypot(s.x - p.x, s.z - p.z);

export const sailor = (g: Game, id: string) => g.crew.find(s => s.id === id);
/** The dark buoy close enough to work on, if the boat lies still enough. */
export const darkNear = (g: Game) => (g.job && !g.job.done && Math.abs(g.boat.u) < 2 ? g.job.lamps.findIndex(l => l.fix < 1 && Math.hypot(l.x - g.boat.x, l.z - g.boat.z) < 9) : -1);
/** The hammer's needle, 0…1 and back. */
export const needle = (t: number) => { const p = (t / 1.7) % 1; return p < 0.5 ? p * 2 : 2 - p * 2; };
export const GREEN = [0.36, 0.64] as const;
/** In each trade the best of the crew counts, whoever stands there. */
const best = (g: Game, trade: number) => Math.max(0, ...g.crew.map(s => s.skill[trade] ?? 0));
export const greenOf = (g: Game) => (best(g, 1) >= 3 ? [0.29, 0.71] : GREEN);
/** Everything is ashore and the boat lies at the lighthouse. */
export const atTower = (g: Game) => !!g.job && g.job.tower >= 0 && !g.job.done && g.job.loads.every(l => l.at === 'home') && docked(g.boat, towerPlace(g.job.tower));
/** How brightly a mirror throws the light, 0…1. */
export const bright = (m: Mirror) => { const d = Math.abs(m.a - m.want); return 0.5 * (1 - d / 2) + 0.5 * Math.exp(-((d / 0.12) ** 2)); };
export const BRIGHT = 0.64, PERFECT = 0.9;
const freeMirror = (g: Game) => g.job!.mirrors.findIndex((m, i) => !m.set && !g.crew.some(s => s.post === 'lens' && s.x === i));
/** The best boat of the crew is everyone's boat. */
export const hullOf = (g: Game) => Math.max(0, ...g.crew.map(s => s.hull));
/** The boat in trouble is close enough to throw it a line. */
export const canTow = (g: Game) => { const w = g.job?.tow; return !!w && !w.on && !g.job!.done && Math.abs(g.boat.u) < 2.5 && Math.hypot(w.x - g.boat.x, w.z - g.boat.z) < 15; };
const CLIMB = 1 / 24;
const MENDERS = [-2.4, -3.1, -1.7, 2.3];
export const manned = (g: Game, post: Station) => g.crew.find(s => s.post === post);
const SPOTS: [Station, Action, Spot][] = [['helm', 'steer', HELM_SPOT], ['winch', 'crane', WINCH_SPOT], ['engine', 'engine', ENGINE_SPOT], ['lamp', 'lamp', LAMP_SPOT], ['pump', 'bail', PUMP_SPOT]];

/** What the big button does for this player; `reach` is how far a station may be. */
export function action(g: Game, id = g.crew[0].id, reach = 0.75): Action {
  const s = sailor(g, id);
  if (!s) return null;
  if (s.post === 'helm') return canTow(g) ? 'tow' : darkNear(g) >= 0 ? 'mend' : atTower(g) && !g.job!.shining ? 'climb' : 'walk';
  if (s.post === 'climb') return s.z < 1 || !g.job || g.job.shining ? null : g.job.mirrors.every(m => m.set) ? 'ignite' : freeMirror(g) >= 0 ? 'tune' : null;
  if (s.post === 'lens') return 'lock';
  if (s.post === 'lamp') return 'walk';
  if (s.post === 'pump') return s.busy > 0 || !g.job || g.job.done || g.job.water < 0.01 ? null : 'pump';
  if (s.post === 'mend') return s.busy > 0 || darkNear(g) < 0 ? null : 'strike';
  if (s.post === 'winch') return g.crane.moving === 'down' ? 'raise' : g.crane.moving === 'up' ? null : 'lower';
  if (s.post === 'engine') return g.engine.steam > 0 ? null : 'stoke';
  let best: Action = null, d = reach;
  for (const [post, name, spot] of SPOTS) if ((post !== 'pump' || g.job?.kind === 'storm') && near(s, spot) < d && !manned(g, post)) { best = name; d = near(s, spot); }
  return best ?? (canTow(g) ? 'tow' : darkNear(g) >= 0 ? 'mend' : atTower(g) && !g.job!.shining ? 'climb' : null);
}
/** Carry out a press if it still makes sense: two players can reach for the same station at once. */
export function act(g: Game, id = g.crew[0].id, press: Press | null = action(g, id)) {
  const s = sailor(g, id);
  if (!s || !press) return;
  if (press.startsWith('job:')) { // the first to choose decides; a job under way is changed only by someone alone
    const [, kind, n] = press.split(':'), seed = Number(n);
    if (KINDS.includes(kind as JobKind) && Number.isSafeInteger(seed) && !(kind === 'relight' && (g.lit >> towerOf(seed)) & 1) && (!g.job || g.job.done || g.crew.length === 1)) { startJob(g, seed, kind as JobKind); g.events.push({ is: 'job' }); }
    return;
  }
  if (press.startsWith('sea:')) { // new islands: not while a crew is at work, and a job among the old ones ends
    if (g.job && !g.job.done && g.crew.length > 1) return;
    const old = seaWord(); chart(press.slice(4)); if (seaWord() === old) return;
    if (g.job && [g.job.from, ...g.job.loads.map(l => l.to)].some(i => PLACES[i].water === LIGHTS)) setJob(g, null); else setJob(g, g.job);
    g.events.push({ is: 'sea' }); return;
  }
  if (press === 'leave') { leave(g, s); return; }
  if (action(g, id, 1.3) !== press) return;
  if (press === 'walk') leave(g, s);
  else if (press === 'tow') { const w = g.job!.tow!; w.on = w.slack = true; if (g.storm < 0.05 && g.job!.seconds < w.due) w.early = true; g.events.push({ is: 'tow' }); }
  else if (press === 'pump') { const j = g.job!; j.water = Math.max(0, j.water - (best(g, 1) >= 5 ? 0.075 : 0.05)); s.busy = 0.22; g.events.push({ is: j.water < 0.01 ? 'dry' : 'pump' }); }
  else if (press === 'lower') g.crane.moving = 'down';
  else if (press === 'raise') g.crane.moving = 'up';
  else if (press === 'stoke') {
    g.engine.heat += 0.16; g.events.push({ is: 'stoke' });
    if (g.engine.heat > 1 && best(g, 2) >= 6) g.engine.heat = 1;
    if (g.engine.heat > 1) { g.engine.heat = 0.25; g.engine.steam = best(g, 2) >= 5 ? 1 : best(g, 2) >= 2 ? 2.5 : 5; g.events.push({ is: 'steam' }); }
  } else if (press === 'mend') {
    const l = g.job!.lamps[darkNear(g)], side = toBoat(g.boat, l.x, g.boat.y, l.z).x < 0 ? -1 : 1;
    s.post = 'mend'; s.x = side * 1.15; s.z = MENDERS[s.coat % 4]; s.speed = 0; s.busy = 0; s.face = (side * Math.PI) / 2;
  } else if (press === 'strike') {
    const i = darkNear(g), l = g.job!.lamps[i], n = needle(g.t), green = greenOf(g), good = n > green[0] && n < green[1];
    l.fix = Math.min(1, l.fix + (good ? 0.17 : 0.06)); if (l.fix > 0.995) l.fix = 1; s.busy = good ? 0.35 : 0.8; if (good) g.job!.clean++;
    g.events.push({ is: 'strike', lamp: i, good });
    if (l.fix === 1) { // done here: straight back to the wheel, if nobody has it
      g.events.push({ is: 'mended', lamp: i });
      for (const q of g.crew) if (q.post === 'mend') { q.post = 'walk'; if (q === s && !manned(g, 'helm')) Object.assign(q, { post: 'helm', ...HELM_SPOT, face: 0 }); }
    }
  } else if (press === 'climb') Object.assign(s, { post: 'climb', x: 0, z: 0, speed: 0 });
  else if (press === 'tune') Object.assign(s, { post: 'lens', x: freeMirror(g), z: 1, speed: 0 });
  else if (press === 'lock') {
    const j = g.job!, m = j.mirrors[s.x], b = bright(m), good = b >= PERFECT;
    if (b < BRIGHT) { g.events.push({ is: 'dim' }); return; }
    m.set = true; if (good) j.clean++; Object.assign(s, { post: 'climb', x: 0, z: 1 }); g.events.push({ is: 'lock', mirror: j.mirrors.indexOf(m), good });
  } else if (press === 'ignite') {
    const j = g.job!; j.shining = true; j.unload = SHOW; g.lit |= 1 << j.tower; g.events.push({ is: 'light', tower: j.tower });
  } else {
    const [post, , spot] = SPOTS.find(q => q[1] === press)!;
    s.post = post; s.x = spot.x; s.z = spot.z; s.speed = 0; s.face = post === 'winch' ? -2.2 : post === 'engine' ? Math.PI / 2 : 0;
  }
}
/** Seconds to watch the light before the pay. */
export const SHOW = 8;
/** From the lighthouse straight back to the deck. */
function comeAboard(s: Sailor) { const { x, z } = newSailor('', '', s.coat); Object.assign(s, { post: 'walk', x, z, speed: 0 }); }
/** Step back from a station and walk. */
export function leave(g: Game, s: Sailor) {
  if (s.post === 'lens') { Object.assign(s, { post: 'climb', x: 0, z: 1 }); return; }
  if (s.post === 'climb') { comeAboard(s); return; }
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

/** How hard the engine pushes: a well stoked fire adds up to 70% (90% with skill), steam everywhere costs half. */
const fire = (g: Game) => (g.engine.steam > 0 ? 0.5 : 1 + (best(g, 2) >= 4 ? 1.1 : best(g, 2) >= 3 ? 0.9 : 0.7) * g.engine.heat);
/** What the water does to that: a boat too small for the swell slows, and so do ice, a tow and water in the hull. */
export function gain(g: Game) {
  const h = HULLS[hullOf(g)], b = g.boat, over = Math.min(1, Math.max(0, roughAt(b.x, b.z) - h.sea - (best(g, 0) >= 5 ? 0.3 : 0))), ice = iceAt(b);
  return fire(g) * h.push * (best(g, 0) >= 4 ? 1.12 : 1) * (1 - 0.45 * over) * (1 - ice * (1 - h.ice) * 0.95) * (g.job?.tow?.on ? h.tow : 1) * (1 - 0.6 * Math.max(0, (g.job?.water ?? 0) - 0.35));
}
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
  const w = g.job && !g.job.done ? (g.job.kind === 'storm' ? 1 : g.job.tow && g.job.seconds > g.job.tow.due ? 0.6 : 0) : 0;
  if (w > 0.5 && !g.storm) g.events.push({ is: 'weather' });
  g.storm = w > g.storm ? Math.min(w, g.storm + dt / 40) : Math.max(w, g.storm - dt / 15); setSea(g.lit, g.storm);

  // --- the boat, leaning under its load
  const trim: Trim = { roll: 0, pitch: 0, sink: 0 };
  const weigh = (m: number, x: number, z: number) => { trim.roll -= m * x * 0.03; trim.pitch += m * z * 0.012; trim.sink += m * 0.03; };
  for (const l of loads) if (l.at === 'deck') weigh(GOODS[l.kind].mass, l.x, l.z);
  if (g.job) trim.sink += g.job.water * 0.22;
  if (c.load >= 0) weigh(GOODS[loads[c.load].kind].mass * (hookY(g) < heightAt(c.px, c.pz, g.t) ? 0.45 : 1), c.x, c.z);
  const steer = at('helm')?.steer ?? NO_STEER, e = g.engine;
  e.steam = Math.max(0, e.steam - dt); e.heat = Math.max(0, e.heat - (best(g, 2) >= 1 ? 0.033 : 0.05) * dt);
  // anchored with nobody at the wheel, or while the wheel is left alone so the crane can work
  const u0 = b.u, held = !manned(g, 'helm') || (!!manned(g, 'winch') && !steer.throttle && !steer.steer);
  if (held) { // the way comes off quickly, and the crew hauls the boat alongside anything close by
    const k = Math.exp(-dt * 1.3); b.u *= k; b.v *= k; b.yaw *= k;
    const n = nearestSunk(g), dark = darkNear(g), l = dark >= 0 ? g.job!.lamps[dark] : n.d < 10 ? loads[n.i] : null;
    if (l && Math.abs(b.u) < 1.2 && c.load < 0 && c.moving === 'no') {
      const q = toBoat(b, l.x, b.y, l.z), side = q.x < 0 ? -1 : 1;
      const ex = q.x - side * 3.1, ez = q.z + 1.9, off = Math.hypot(ex, ez);
      if (off > 0.25) { const s = Math.min(1.1, off) * dt / off, h = b.heading; b.x += (ex * Math.cos(h) + ez * Math.sin(h)) * s; b.z += (-ex * Math.sin(h) + ez * Math.cos(h)) * s; }
    }
  }
  const hit = stepBoat(b, steer, g.t, g.rocks, trim, gain(g), { turn: best(g, 0) >= 1 ? 1.18 : 1, brake: best(g, 0) >= 2 ? 1.6 : 1 });
  if (hit > 1.2) g.events.push({ is: 'hit', force: hit });
  if (g.job && !g.job.done) { if (g.job.tow) stepTow(g, g.job.tow); if (g.job.kind === 'storm') stepBilge(g, g.job); }

  for (const s of g.crew) stepSailor(g, s, orders[s.id]?.move ?? NO_MOVE);
  stepCrane(g, at('winch')?.move ?? NO_MOVE);
  stepLamp(g, at('lamp')?.move ?? NO_MOVE);

  // --- cargo on deck: friction holds it until the boat leans or turns too hard
  const ax = -G * Math.sin(b.roll) - b.u * b.yaw, az = G * Math.sin(b.pitch) - (hit > 0 ? 0 : (b.u - u0) / dt), pull = Math.hypot(ax, az);
  const deck = loads.filter(l => l.at === 'deck'), hold = GRIP * (best(g, 0) >= 3 ? 1.25 : 1) * (g.job?.kind === 'storm' ? 1.7 : 1); // lashed down for a storm
  for (const l of deck) {
    if (hit > 2) l.vz += hit * 0.35;
    if (pull > hold * G) { const f = (1 - (hold * 0.8 * G) / pull) * dt; l.vx += ax * f; l.vz += az * f; }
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
    if (rail && into > OVER_RAIL * (g.job?.kind === 'storm' ? 1.6 : 1)) { // over the side it goes
      const w = toWorld(b, l.x + Math.sign(l.vx) * 2.4, 0, l.z - (l.vz < 0 && l.z < -3 ? 1.5 : 0));
      Object.assign(l, { at: 'sunk', x: w.x, z: w.z, vx: 0, vz: 0 }); l.knocks++;
      g.events.push({ is: 'splash', force: 3 }, { is: 'lost', load: loads.indexOf(l) });
      continue;
    }
    if (into > (best(g, 1) >= 6 ? 1.8 : 1.1)) { l.knocks++; g.events.push({ is: 'thud', force: into }); }
    l.vx += (nx / d) * into; l.vz += (nz / d) * into;
  }
  if (g.job && !g.job.done) stepJob(g, g.job);
}

/** Length of the line, and how hard a jerk it takes (m/s). */
export const LINE = 13, JERK = 3.4;
/** The towed boat hangs on the line. Set off gently: a slack line that comes taut with a jerk breaks. */
function stepTow(g: Game, w: Tow) {
  const b = g.boat; if (!w.on) return;
  const sx = b.x - Math.sin(b.heading) * 4, sz = b.z - Math.cos(b.heading) * 4, dx = sx - w.x, dz = sz - w.z, d = Math.hypot(dx, dz) || 1e-6;
  if (d > LINE) {
    const pull = d - LINE, v = pull / STEP, nx = dx / d, nz = dz / d;
    // slack until now, and the boat already fast
    if (w.slack && v > JERK * (best(g, 0) >= 6 ? 2 : 1)) { w.on = false; w.snaps++; b.u *= 0.6; g.events.push({ is: 'snap' }); return; }
    w.slack = false; w.x += nx * pull; w.z += nz * pull;
    const want = Math.atan2(nx, nz), turn = Math.atan2(Math.sin(want - w.face), Math.cos(want - w.face)); w.face += turn * Math.min(1, pull * 0.35);
  } else if (d < LINE - 1.2) w.slack = true;
  for (const r of g.rocks) { const ex = w.x - r.x, ez = w.z - r.z, e = Math.hypot(ex, ez) || 1e-6; if (e < r.r + 2) { w.x = r.x + (ex / e) * (r.r + 2); w.z = r.z + (ez / e) * (r.r + 2); } }
}
/** Seas come aboard, more so at speed. The boat never sinks, but it crawls until someone pumps. */
function stepBilge(g: Game, j: Job) {
  const was = j.water, rough = roughAt(g.boat.x, g.boat.z);
  j.water = Math.min(1, j.water + STEP * Math.min(1.4, rough) * (0.0025 + 0.0035 * Math.min(1, Math.abs(g.boat.u) / 11)));
  if (was < 0.7 && j.water >= 0.7) g.events.push({ is: 'swamped' });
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
  s.busy = Math.max(0, s.busy - STEP);
  if (s.post === 'pump' && (g.job?.kind !== 'storm' || g.job.done)) leave(g, s); // nothing left to pump
  if (s.post === 'climb') { s.speed = Math.abs(move.y) * 2; s.z = clamp(s.z + move.y * CLIMB * STEP, 0, 1); if (s.z > 0.9995) s.z = 1; return; }
  if (s.post === 'lens') { const m = g.job?.mirrors[s.x]; if (m && !m.set) m.a = clamp(m.a + move.x * 0.5 * STEP, -1, 1); s.speed = 0; return; }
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
    const v = (held ? 1.7 : 2.4) * (best(g, 1) >= 1 ? 1.25 : 1) * dt; c.x -= move.x * v; c.z += move.y * v;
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
    c.rope -= ((best(g, 1) >= 1 ? 2.4 : 1.9) / (1 + (best(g, 1) >= 4 ? 0.1 : 0.3) * (goods?.mass ?? 0))) * dt;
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
  let deep = 1;
  for (const [i, l] of loads.entries()) {
    if (l.at !== 'sunk' && l.at !== 'deck') continue;
    const q = l.at === 'sunk' ? { x: l.x, y: sunkY(l, g.t), z: l.z } : toWorld(b, l.x, DECK + GOODS[l.kind].h, l.z);
    const gx = q.x - c.px, gz = q.z - c.pz, d = Math.hypot(gx, gz), catchR = GOODS[l.kind].r + (best(g, 1) >= 2 ? 0.8 : 0.5);
    if (d < catchR + 0.4 && y - q.y < (l.at === 'sunk' ? 1 + (GOODS[l.kind].deep ?? 1) : 2)) { deep = Math.max(deep, GOODS[l.kind].deep ?? 1); c.px += gx * dt * 4; c.pz += gz * dt * 4; } // a friendly magnet
    if (d < catchR && y <= q.y + 0.1) {
      if (l.at === 'deck') l.face += b.heading;
      l.at = 'hook'; c.load = i; c.moving = 'up'; g.events.push({ is: 'grab', load: i });
      return;
    }
  }
  if (overDeck(at.x, at.z) ? at.y <= DECK + 0.1 : y < sea - 1.6 - deep) { c.moving = 'up'; g.events.push({ is: 'miss' }); }
}

/** The towed boat is inside the harbour and we have stopped. */
const atHome = (g: Game, j: Job, w: Tow) => { const d = PLACES[j.from].dock; return w.on && Math.abs(g.boat.u) < 2 && Math.hypot(w.x - d.x, w.z - d.z) < d.r + 18; };
const STOW = [[-0.75, -2.9], [0.75, -2.9], [-0.95, -1.6]];
function stepJob(g: Game, j: Job) {
  j.seconds += STEP;
  const b = g.boat;
  j.unload = Math.max(0, j.unload - STEP);
  const wait = j.loads.findIndex(l => l.at === 'quay'), aboard = j.loads.findIndex(l => l.at === 'deck' && docked(b, l.to));
  if (!j.unload && wait >= 0 && docked(b, j.from)) {
    const l = j.loads[wait], [x, z] = STOW[wait]; Object.assign(l, { at: 'deck', x, z, vx: 0, vz: 0 }); keepOnDeck(l, GOODS[l.kind].r); j.unload = 0.75; g.events.push({ is: 'stowed', load: wait });
  } else if (!j.unload && aboard >= 0) { j.loads[aboard].at = 'home'; j.unload = 0.75; g.events.push({ is: 'home', load: aboard }); }
  if (j.loads.every(l => l.at === 'home') && j.lamps.every(l => l.fix === 1) && (j.tower < 0 || j.shining) && (!j.tow || atHome(g, j, j.tow)) && !j.unload) {
    j.done = true;
    for (const s of g.crew) if (s.post === 'climb' || s.post === 'lens') { comeAboard(s); if (!manned(g, 'helm')) Object.assign(s, { post: 'helm', ...HELM_SPOT, face: 0 }); }
    g.events.push({ is: 'done' }); }
}

/** What a load pays: carrying the post is quicker work than raising it. */
export const fee = (j: Job, l: Load) => Math.round(worth(l) * (j.kind === 'courier' || j.kind === 'double' ? 0.6 : j.kind === 'storm' ? 1.5 : 1));
export const LAMP_PAY = 40, CLEAN_PAY = 3, LIGHT_PAY = 300, MIRROR_PAY = 20, RESCUE_PAY = 260, EARLY_PAY = 60, LINE_PAY = 40;
export interface Line { name: string; note: string; coins: number }
/** The pay slip, line by line. */
export function slip(j: Job): Line[] {
  const all: Line[] = j.loads.filter(l => l.at === 'home').map(l => ({ name: GOODS[l.kind].name, note: l.knocks ? `${l.knocks} ${l.knocks > 1 ? 'knocks' : 'knock'}` : 'Perfect condition', coins: fee(j, l) }));
  const lit = j.lamps.filter(l => l.fix === 1).length;
  if (lit) all.push({ name: 'Buoys lit again', note: `${lit} of ${j.lamps.length}`, coins: lit * LAMP_PAY });
  if (j.tow && j.done) {
    all.push({ name: 'Boat and crew saved', note: `Home to ${PLACES[j.from].name}`, coins: RESCUE_PAY });
    if (j.tow.early) all.push({ name: 'Before the weather turned', note: 'Line made fast in time', coins: EARLY_PAY });
    if (!j.tow.snaps) all.push({ name: 'A steady hand', note: 'The line never broke', coins: LINE_PAY });
  }
  if (j.shining) all.push({ name: `The light of ${TOWERS[j.tower].name}`, note: 'It shines for good', coins: LIGHT_PAY });
  if (j.clean && j.tower >= 0) all.push({ name: 'Perfect mirrors', note: `${j.clean} of 3`, coins: j.clean * MIRROR_PAY });
  else if (j.clean) all.push({ name: 'Clean hits', note: `${j.clean} in the green`, coins: j.clean * CLEAN_PAY });
  if (bonus(j)) all.push({ name: 'Messages in bottles', note: 'Found at sea', coins: bonus(j) });
  return all;
}
export const pay = (j: Job) => slip(j).reduce((s, l) => s + l.coins, 0);
/** Not one knock, or nearly every hit clean. */
export const flawless = (j: Job) => (j.tow ? !j.tow.snaps && j.tow.early : j.lamps.length ? j.clean >= j.lamps.length * 5 : j.clean >= j.mirrors.length && j.loads.every(l => !l.knocks));
/** Where the whole crew should head next: what the tall beam marks. */
export function heading(g: Game): Spot | null {
  const j = g.job, b = g.boat; if (!j || j.done) return null;
  if (j.tow) return j.tow.on ? PLACES[j.from].dock : j.tow;
  const nearest = (all: Spot[]) => all.reduce<Spot | null>((a, q) => (!a || Math.hypot(q.x - b.x, q.z - b.z) < Math.hypot(a.x - b.x, a.z - b.z) ? q : a), null);
  if (j.loads.some(l => l.at === 'quay')) return PLACES[j.from].dock;
  if (j.lamps.some(l => l.fix < 1)) return nearest([...j.lamps.filter(l => l.fix < 1), ...j.loads.filter(l => l.at === 'deck').map(l => PLACES[l.to].dock)]);
  if (j.tower >= 0 && j.loads.every(l => l.at === 'home')) return PLACES[towerPlace(j.tower)].dock;
  const n = nearestSunk(g); if (n.i >= 0) return j.wreck && Math.hypot(b.x - j.wreck.x, b.z - j.wreck.z) > 45 && n.d > 45 ? j.wreck : { x: j.loads[n.i].x, z: j.loads[n.i].z };
  return nearest(j.loads.filter(l => l.at === 'deck').map(l => PLACES[l.to].dock));
}
export const bonus = (j: Job) => j.bottles.filter(b => b.at === 'taken').length * BOTTLE_PAY;

export interface Guide { text: string; to: Spot | null }
/** What this player could do next, in a few words, and where. */
export function guide(g: Game, id = g.crew[0].id): Guide {
  const j = g.job, b = g.boat, me = sailor(g, id)?.post ?? 'walk', helm = manned(g, 'helm'), winch = manned(g, 'winch');
  if (!j || j.done) return { text: 'No job. Sail as you like', to: null };
  const goal = heading(g);
  if (me === 'mend') return { text: 'Hit when the needle is in the green', to: null };
  if (me === 'climb' || me === 'lens') {
    const s = sailor(g, id)!, left = j.mirrors.filter(m => !m.set).length;
    if (me === 'lens') return { text: bright(j.mirrors[s.x]) >= BRIGHT ? 'Bright! Lock it' : 'Turn left or right until it is bright', to: null };
    return { text: j.shining ? 'It shines again!' : s.z < 1 ? 'Push up to climb' : !left ? 'All set. Light it!' : freeMirror(g) >= 0 ? `Set the mirrors: ${left} to go` : 'Your friends set the mirrors', to: null };
  }
  if (j.tower >= 0 && j.loads.every(l => l.at === 'home') && me !== 'engine' && me !== 'lamp') {
    if (j.shining) return { text: 'It shines again!', to: null };
    return atTower(g) ? { text: me === 'helm' ? 'Tap Climb to go up the tower' : 'Step away from the stations, then Climb', to: null } : { text: `Stop close to ${TOWERS[j.tower].name}`, to: goal };
  }
  if (me === 'pump') return { text: j.water > 0.7 ? 'Quick! Pump it out' : j.water < 0.01 ? 'Dry! Back to the wheel' : 'Tap to pump the water out', to: goal };
  if (j.kind === 'storm' && j.water > 0.55 && me !== 'engine' && me !== 'lamp' && !manned(g, 'pump')) return { text: me === 'helm' && g.crew.length > 1 ? 'Water in the boat! Someone to the pump' : me === 'helm' ? 'Water in the boat! Walk to the pump' : 'Go to the pump, beside the wheelhouse', to: goal };
  if (j.tow && me !== 'engine' && me !== 'lamp') {
    const w = j.tow, d = Math.hypot(w.x - b.x, w.z - b.z);
    if (w.on) { const p = PLACES[j.from].dock; return { text: me !== 'helm' ? (helm ? 'Keep an eye on the line' : 'Go to the wheel to sail') : Math.hypot(b.x - p.x, b.z - p.z) < p.r + 40 ? 'Slow down and stop at the harbour' : w.slack ? 'Gently now, until the line is tight' : `Tow it to ${PLACES[j.from].name}`, to: goal }; }
    if (canTow(g)) return { text: me === 'helm' ? 'Tap Tow to throw the line' : 'Step away from the stations, then Tow', to: goal };
    return { text: me !== 'helm' && !helm ? 'Go to the wheel to sail' : d < 40 ? 'Stop beside the boat' : j.seconds < w.due ? 'Hurry, before the weather turns' : 'They still wait for you. Go on', to: goal };
  }
  if (j.lamps.some(l => l === goal) && me !== 'engine' && me !== 'lamp') {
    const d = goal ? Math.hypot(goal.x - b.x, goal.z - b.z) : 0;
    if (darkNear(g) >= 0) return { text: me === 'helm' ? 'Tap Repair to fix the lamp' : 'Step away from the stations, then Repair', to: goal };
    return { text: me !== 'helm' ? (helm ? 'Stoke, or take the light' : 'Go to the wheel to sail') : d < 25 ? 'Stop beside the dark buoy' : 'Sail to the dark buoy', to: goal };
  }
  if (j.loads.some(l => l.at === 'quay') && me !== 'engine' && me !== 'lamp') return { text: docked(b, j.from) ? 'Hold still, it is coming aboard' : `Fetch ${j.tower >= 0 ? 'the parts' : 'the post'} at ${PLACES[j.from].name}`, to: docked(b, j.from) ? null : goal };
  const left = j.loads.filter(l => l.at === 'sunk').length, aboard = j.loads.filter(l => l.at === 'deck').length;
  const n = nearestSunk(g), glow = n.i >= 0 ? { x: j.loads[n.i].x, z: j.loads[n.i].z } : null;
  const homeward = !left && aboard > 0 && g.crane.load < 0, to = homeward || !glow ? goal : glow, stop = PLACES.find(p => p.dock === to);
  if (me === 'engine') return { text: g.engine.steam > 0 ? 'Too hot! Let it cool' : g.engine.heat > 0.72 ? 'Careful, nearly too hot' : 'Stoke, but mind the red', to };
  if (me === 'lamp') return { text: j.bottles.some(q => q.at === 'found') ? 'Point the way to the bottle' : j.bottles.some(q => q.at === 'hidden') ? 'Sweep the sea for bottles' : 'Bottles found. Light the way', to };
  if (g.crane.load >= 0) return { text: me === 'winch' ? 'Swing it over the deck, then lower' : winch ? 'Hold still, the crane is lifting' : 'Something is still on the hook', to: null };
  if (homeward) {
    if (me !== 'helm') return { text: helm ? 'All aboard! Under way' : 'All aboard! Back to the wheel', to: null };
    const near = !!to && Math.hypot(b.x - to.x, b.z - to.z) < (stop?.dock.r ?? 0) + 25;
    if (to !== QUAY || j.kind === 'courier' || j.kind === 'double') return { text: near ? (to === QUAY ? 'Stop at the quay' : 'Stop close to the shore') : `Next stop: ${stop?.name}`, to };
    return near ? { text: 'Stop at the quay to unload', to } : { text: 'Take it home. Turn gently', to };
  }
  if (me === 'winch') return { text: n.d < 7 ? 'Hook over the glow, then lower' : helm ? 'Wait for a glow to come close' : 'Too far. Sail closer to a glow', to };
  if (n.d < 11) {
    if (me === 'walk') return { text: winch ? 'Tap the sea to point the way' : 'Walk to the crane', to: null };
    return { text: Math.abs(b.u) > 2 ? 'Slow down beside the glow' : winch ? 'Hold still for the crane' : g.crew.length > 1 ? 'Hold here for the crane' : 'Leave the wheel and go to the crane', to };
  }
  return me === 'walk' ? { text: helm ? 'Stoke, or take the light' : 'Go to the wheel to sail', to } : { text: n.d > 60 && j.wreck ? 'Sail to the wreck' : 'Stop beside a glow', to };
}
