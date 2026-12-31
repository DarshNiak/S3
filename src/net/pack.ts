// The game as a short message: numbers in fixed order, rounded. What a job's seed already tells is not sent.
import type { Boat } from '../sim/boat';
import { KINDS, newJob, newSailor, setJob, type Bottle, type Game, type Post } from '../sim/game';
import type { Load } from '../sim/cargo';
import { ALL_LIT, PLACES } from '../sim/world';

const BOAT: (keyof Boat)[] = ['x', 'z', 'heading', 'u', 'v', 'yaw', 'power', 'y', 'vy', 'pitch', 'vpitch', 'roll', 'vroll'];
const POSTS: Post[] = ['helm', 'walk', 'winch', 'engine', 'lamp', 'mend', 'climb', 'lens'], MOVING = ['up', 'down', 'no'] as const;
const AT: Load['at'][] = ['sunk', 'hook', 'deck', 'home', 'quay'], BOTTLE: Bottle['at'][] = ['hidden', 'found', 'taken'];
const r = (n: number) => Math.round(n * 1000) / 1000;

export interface Packed {
  t: number; b: number[]; m: [string, string, number, number, number, number, number, number, number][]; c: number[]; e: number[]; l: number[]; /** lighthouses that shine */ w?: number;
  j: null | { k: number; f: number; r: number[]; n: number; s: number; t: number; u: number; d: number; l: number[][]; b: number[]; /** lighthouses lit when it was given out, the mirrors, and whether it shines */ w?: number; i?: number[]; h?: number };
}
export function pack(g: Game): Packed {
  const c = g.crane, j = g.job;
  return {
    t: Math.round(g.t * 60), b: BOAT.map(k => r(g.boat[k])),
    m: g.crew.map(s => [s.id, s.name, s.coat, POSTS.indexOf(s.post), r(s.x), r(s.z), r(s.face), r(s.speed), s.skill[0] * 16 + s.skill[1] * 4 + s.skill[2]]),
    c: [r(c.x), r(c.z), r(c.rope), MOVING.indexOf(c.moving), c.load, r(c.px), r(c.pz), r(c.vx), r(c.vz)],
    e: [r(g.engine.heat), r(g.engine.steam)], l: [r(g.lamp.x), r(g.lamp.z)], w: g.lit,
    j: j && { k: KINDS.indexOf(j.kind), f: j.from, r: j.lamps.map(l => r(l.fix)), n: j.clean, s: j.seed, t: r(j.seconds), u: r(j.unload), d: +j.done, l: j.loads.map(l => [AT.indexOf(l.at), r(l.x), r(l.z), r(l.vx), r(l.vz), r(l.face), l.knocks]), b: j.bottles.map(b => BOTTLE.indexOf(b.at)), w: j.waters, ...(j.tower >= 0 && { i: j.mirrors.flatMap(m => [r(m.a), +m.set]), h: +j.shining }) },
  };
}
/** Puts a message into the game, keeping its objects. Throws on nonsense, before anything has changed. */
export function unpack(g: Game, p: Packed) {
  const numbers = [p.t, ...p.b, ...p.m.flatMap(m => m.slice(2) as number[]), ...p.c, ...p.e, ...p.l, p.w ?? 0, ...(p.j ? [p.j.k, p.j.f, p.j.n, ...p.j.r, p.j.s, p.j.t, ...p.j.l.flat(), ...p.j.b, p.j.w ?? 0, ...(p.j.i ?? [])] : [])];
  if (!numbers.every(Number.isFinite) || p.b.length !== BOAT.length || p.m.length > 4) throw new Error('bad state');
  const kind = p.j && KINDS[p.j.k]; if (p.j && (!kind || !PLACES[p.j.f])) throw new Error('unknown job');
  const job = p.j && (g.job?.seed === p.j.s && g.job.kind === kind && g.job.from === p.j.f && g.job.waters === (p.j.w ?? 0) ? g.job : newJob(p.j.s, kind!, p.j.f, p.j.w ?? 0));
  if (job && (p.j!.r.length !== job.lamps.length || p.j!.l.length !== job.loads.length || p.j!.b.length !== job.bottles.length || (p.j!.i ?? []).length !== job.mirrors.length * 2)) throw new Error('bad job');
  g.t = p.t / 60; g.lit = (p.w ?? 0) & ALL_LIT; BOAT.forEach((k, i) => { g.boat[k] = p.b[i]; });
  g.crew = p.m.map(([id, name, coat, post, x, z, face, speed, skill = 0]) => ({ ...newSailor(String(id), cleanName(name), Math.abs(coat | 0) % 4), post: POSTS[post] ?? 'walk', x, z, face, speed, skill: [(skill >> 4) & 3, (skill >> 2) & 3, skill & 3] }));
  for (const s of g.crew) if ((s.post === 'climb' || s.post === 'lens') && !(job && job.mirrors[s.x])) s.post = 'walk';
  const [x, z, rope, moving, load, px, pz, vx, vz] = p.c;
  Object.assign(g.crane, { x, z, rope, moving: MOVING[moving] ?? 'no', load: job?.loads[load] ? load : -1, px, pz, vx, vz });
  [g.engine.heat, g.engine.steam] = p.e; [g.lamp.x, g.lamp.z] = p.l;
  if (job !== g.job) setJob(g, job);
  if (job && p.j) {
    job.seconds = p.j.t; job.unload = p.j.u; job.done = !!p.j.d;
    p.j.l.forEach(([at, x, z, vx, vz, face, knocks], i) => Object.assign(job.loads[i], { at: AT[at] ?? 'sunk', x, z, vx, vz, face, knocks }));
    job.clean = p.j.n; p.j.r.forEach((fix, i) => { job.lamps[i].fix = fix; });
    job.mirrors.forEach((m, i) => { m.a = p.j!.i![i * 2]; m.set = !!p.j!.i![i * 2 + 1]; }); job.shining = !!p.j.h;
    p.j.b.forEach((at, i) => { job.bottles[i].at = BOTTLE[at] ?? 'hidden'; });
  }
}
/** Names come from other people: short, on one line, never empty. */
export const cleanName = (s: unknown) => String(s ?? '').replace(/[\p{C}\s]+/gu, ' ').trim().slice(0, 12) || 'Sailor';
