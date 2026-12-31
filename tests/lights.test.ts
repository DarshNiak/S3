import { describe, expect, it } from 'vitest';
import { build, isBuilt, newCareer, nextTower, OIL, points, POINT_XP, RANKS, readCareer, reward, spent, TOWN, TOWER_RANK, TRADES, train } from '../src/career';
import { pack, unpack } from '../src/net/pack';
import { Session } from '../src/net/session';
import { MemoryHub } from '../src/net/transport';
import { CHOICES, readLimit, Rest, USUAL } from '../src/rest';
import { act, action, atTower, bright, BRIGHT, flawless, gain, GREEN, greenOf, guide, heading, KINDS, newGame, newJob, newSailor, pay, PERFECT, random, SHOW, startJob, stepGame, towerOf, type Game, type JobKind, type Order, type Orders, type Post } from '../src/sim/game';
import { ALL_LIT, BUOYS, isOpen, PLACES, ROCKS, SITES, SKERRIES, towerPlace, TOWERS } from '../src/sim/world';

const idle = (): Order => ({ steer: { throttle: 0, steer: 0 }, move: { x: 0, y: 0 } });
const run = (g: Game, s: number, o: Orders = {}) => { for (let i = 0; i < Math.round(s * 60); i++) stepGame(g, o); };
const put = (g: Game, x: number, z: number) => Object.assign(g.boat, { x, z, u: 0, v: 0, yaw: 0 });
/** From the harbour to the foot of the tower, with all parts ashore. */
const arrive = (g: Game) => { run(g, 4); const t = TOWERS[g.job!.tower], d = Math.hypot(t.x, t.z); put(g, t.x * (1 - 25 / d), t.z * (1 - 25 / d)); run(g, 4); expect(atTower(g)).toBe(true); };
/** One player's hands on the tower: climb, turn a mirror to the brightest, lock it, light the lamp. */
function hands(g: Game, id: string, reach = 0.02): Order {
  const s = g.crew.find(q => q.id === id)!, o = idle(), a = action(g, id);
  if (a === 'climb' || a === 'tune' || a === 'ignite') o.press = a;
  if (s.post === 'climb') o.move.y = 1;
  if (s.post === 'lens') { const m = g.job!.mirrors[s.x], d = m.want - m.a; if (Math.abs(d) < reach) o.press = 'lock'; else o.move.x = Math.sign(d); }
  return o;
}

describe('the wider sea', () => {
  it('has room round every lighthouse, wreck and buoy', () => {
    for (const [i, t] of TOWERS.entries()) { expect(Math.hypot(t.x - t.fog.x, t.z - t.fog.z)).toBeLessThan(t.fog.r); for (const r of ROCKS) if (r !== t) expect(Math.hypot(r.x - t.x, r.z - t.z)).toBeGreaterThan(t.r + r.r + 10); expect(PLACES[towerPlace(i)].tower).toBe(i); }
    for (const p of SITES) for (const r of ROCKS) expect(Math.hypot(p.x - r.x, p.z - r.z)).toBeGreaterThan(r.r + 27);
    for (const p of BUOYS) for (const r of ROCKS) expect(Math.hypot(p.x - r.x, p.z - r.z)).toBeGreaterThan(r.r + 6);
  });
  it('puts everything new inside its own fog, and nothing old in any', () => {
    const inFog = (p: { x: number; z: number }, i: number) => Math.hypot(p.x - TOWERS[i].fog.x, p.z - TOWERS[i].fog.z) < TOWERS[i].fog.r;
    for (const p of [...SITES, ...BUOYS, ...PLACES.filter(q => q.tower === undefined).map(q => ({ ...q.dock, water: q.water, region: q.region }))]) if (!(p as { region?: number }).region) TOWERS.forEach((_, i) => expect(inFog(p, i)).toBe(p.water === i));
    SKERRIES.slice(0, 16).forEach((p, i) => expect(inFog(p, Math.floor(i / 4))).toBe(true));
  });
  it('sends no job into the fog, and uses every place once it is gone', () => {
    const goals = (lit: number) => { const seen = new Set<string>(); for (let s = 0; s < 300; s++) for (const k of ['courier', 'repair', 'salvage', 'bigwreck'] as const) { const j = newJob(s, k, 0, lit); for (const l of j.loads) if (k === 'courier') { expect(isOpen(PLACES[l.to], lit)).toBe(true); expect(PLACES[l.to].tower).toBeUndefined(); seen.add(`p${l.to}`); } for (const l of j.lamps) { expect(isOpen(BUOYS[l.buoy], lit)).toBe(true); seen.add(`b${l.buoy}`); } if (j.wreck) seen.add(`w${SITES.findIndex(q => q.x === j.wreck!.x)}`); } return seen.size; };
    expect(goals(0)).toBe(4 + 8 + 5); expect(goals(ALL_LIT)).toBe(8 + 16 + 9);
  });
  it('keeps short jobs short in the wide sea', () => {
    const far: number[] = []; for (let s = 0; s < 200; s++) for (const k of ['courier', 'repair'] as const) { const j = newJob(s, k, 0, ALL_LIT); let p = { x: 0, z: 0 }, d = 0; for (const q of j.loads.length ? j.loads.map(l => PLACES[l.to].dock) : j.lamps) { d += Math.hypot(q.x - p.x, q.z - p.z); p = q; } far.push(d); }
    expect(Math.max(...far) / 10).toBeLessThan(240); // seconds under way
  });
});

describe('relighting a lighthouse', () => {
  for (const tower of [0, 1, 2, 3]) it(`can be done alone (${TOWERS[tower].name})`, () => {
    const g = newGame(), seed = 40 + tower; expect(towerOf(seed)).toBe(tower); startJob(g, seed, 'relight'); expect(guide(g).text).toMatch(/coming aboard/);
    run(g, 4); expect(g.job!.loads.every(l => l.at === 'deck')).toBe(true); expect(guide(g).text).toContain(TOWERS[tower].name); expect(action(g)).toBe('walk');
    arrive(g); expect(action(g)).toBe('climb'); let t = 0;
    for (; !g.job!.shining && t < 100 * 60; t++) stepGame(g, { me: hands(g, 'me') });
    expect(g.job!.shining).toBe(true); expect(t / 60).toBeGreaterThan(20); expect(t / 60).toBeLessThan(60); expect(g.lit).toBe(1 << tower); expect(g.job!.done).toBe(false);
    run(g, SHOW + 0.5); expect(g.job!.done).toBe(true); expect(g.crew[0].post).toBe('helm'); expect(flawless(g.job!)).toBe(true); expect(pay(g.job!)).toBeGreaterThan(500);
  });
  it('goes faster with four, each at a mirror of their own', () => {
    const time = (n: number) => { const g = newGame('p0'); for (let i = 1; i < n; i++) g.crew.push(newSailor(`p${i}`, '', i)); startJob(g, 41, 'relight'); arrive(g); let t = 0, most = 0; for (; !g.job!.shining && t < 6000; t++) { stepGame(g, Object.fromEntries(g.crew.map(s => [s.id, hands(g, s.id)]))); const at = g.crew.filter(s => s.post === 'lens').map(s => s.x); expect(new Set(at).size).toBe(at.length); most = Math.max(most, at.length); } expect(g.job!.shining).toBe(true); return { t, most }; };
    const one = time(1), four = time(4); expect(four.most).toBe(3); expect(four.t).toBeLessThan(one.t);
  });
  it('locks only a bright mirror, and only a perfect one pays more', () => {
    const g = newGame(); startJob(g, 40, 'relight'); arrive(g); act(g); g.crew[0].z = 1; act(g); expect(g.crew[0].post).toBe('lens'); const m = g.job!.mirrors[0];
    act(g); expect(m.set).toBe(false); m.a = m.want + 0.09; expect(bright(m)).toBeGreaterThan(BRIGHT); expect(bright(m)).toBeLessThan(PERFECT); act(g); expect(m.set).toBe(true); expect(g.job!.clean).toBe(0); expect(g.crew[0].post).toBe('climb');
    expect(action(g)).toBe('tune'); act(g, 'me', 'ignite'); expect(g.job!.shining).toBe(false);
  });
  it('lets you go down, or straight back to the deck, and never strands anyone', () => {
    const g = newGame(); startJob(g, 40, 'relight'); arrive(g); act(g); run(g, 5, { me: { ...idle(), move: { x: 0, y: 1 } } }); const up = g.crew[0].z; expect(up).toBeGreaterThan(0.15); run(g, 1, { me: { ...idle(), move: { x: 0, y: -1 } } }); expect(g.crew[0].z).toBeLessThan(up);
    act(g, 'me', 'leave'); expect(g.crew[0].post).toBe('walk'); act(g); expect(action(g)).toBeNull();
    startJob(g, 3, 'courier'); expect(g.crew[0].post).toBe('walk'); expect(Math.abs(g.crew[0].x)).toBeLessThan(1.5);
  });
  it('cannot be chosen for a light that shines already', () => { const g = newGame(); g.lit = 1; act(g, 'me', 'job:relight:40'); expect(g.job).toBeNull(); act(g, 'me', 'job:relight:41'); expect(g.job!.tower).toBe(1); });
  it('can be found again after sailing off', () => { const g = newGame(); startJob(g, 40, 'relight'); arrive(g); put(g, 0, 60); expect(heading(g)).toBe(PLACES[towerPlace(0)].dock); expect(guide(g).text).toMatch(/Candle Rock/); });
  it('works over the network: friends climb, all see it shine, all are paid once', () => {
    const hub = new MemoryHub(() => 6), all = ['a', 'b', 'c', 'd'].map((id, i) => { const g = newGame(id); if (!i) startJob(g, 42, 'relight'); return new Session(hub.join(id), g, id, !i); }), done = [0, 0, 0, 0], lit = [0, 0, 0, 0];
    const go = (n: number, play = false) => { for (let i = 0; i < n; i++) { all.forEach((s, k) => { s.step(play && s.g.crew.some(q => q.id === s.me) ? hands(s.g, s.me) : idle()); for (const e of s.events.splice(0)) { if (e.is === 'done') done[k]++; if (e.is === 'light') lit[k]++; } }); hub.tick(); } };
    go(500); expect(all.map(s => s.g.crew.length)).toEqual([4, 4, 4, 4]); const t = TOWERS[2], d = Math.hypot(t.x, t.z); put(all[0].g, t.x * (1 - 25 / d), t.z * (1 - 25 / d)); go(300);
    let n = 0; while (!all[0].g.job!.shining && n++ < 60) go(60, true);
    expect(all[0].g.job!.shining).toBe(true); go(30); expect(all.map(s => s.g.lit)).toEqual([4, 4, 4, 4]); go(SHOW * 60 + 60); expect(done).toEqual([1, 1, 1, 1]); expect(lit).toEqual([1, 1, 1, 1]); for (const s of all) for (const q of s.g.crew) expect(['walk', 'helm']).toContain(q.post);
  });
});

describe('career up to Skipper', () => {
  const lamp = (tower: number) => { const j = newJob(40 + tower, 'relight'); j.loads.forEach(l => { l.at = 'home'; }); j.mirrors.forEach(m => { m.set = true; }); j.shining = j.done = true; j.clean = 3; return j; };
  const short = () => { const j = newJob(1, 'courier'); j.loads.forEach(l => { l.at = 'home'; }); j.done = true; return j; };
  it('needs oil from other jobs, and keeps the light for good', () => {
    const c = newCareer(); for (let i = 1; i <= 4; i++) { reward(c, short()); expect(c.oil).toBe(Math.min(OIL, i)); }
    expect(nextTower(c.lit)).toBe(0); const r = reward(c, lamp(0)); expect(r.light).toBe(0); expect(c).toMatchObject({ lit: 1, oil: 0 }); expect(nextTower(c.lit)).toBe(1); expect(nextTower(ALL_LIT)).toBe(-1);
  });
  it('gives a helping friend the light as well, and never takes oil for one they have', () => { const c = { ...newCareer(), lit: 1, oil: 2 }; expect(reward(c, lamp(0)).light).toBe(-1); expect(c.oil).toBe(2); expect(reward(c, lamp(2)).light).toBe(2); expect(c.lit).toBe(5); });
  it('reaches Skipper in about the hours the plan says, with all lights in reach', () => {
    const c = newCareer(), rnd = random(5); let minutes = 0, jobs = 0;
    while (nextTower(c.lit) < 4) { const t = nextTower(c.lit), rank = RANKS.reduce((r, q, i) => (c.xp >= q.xp ? i : r), 0); if (c.oil >= OIL && rank >= TOWER_RANK[t]) { reward(c, lamp(t), rnd); minutes += 8; } else { reward(c, short(), rnd); minutes += 4; } if (++jobs > 500) break; }
    expect(c.lit).toBe(15); expect(c.xp).toBeGreaterThanOrEqual(2700); expect(c.has).toContain('hat6'); expect(minutes / 60).toBeGreaterThan(3); expect(minutes / 60).toBeLessThan(8); expect(points(c)).toBeGreaterThanOrEqual(5);
  });
  it('gives a skill point per 500 XP, moved freely, never more than earned', () => {
    const c = { ...newCareer(), xp: POINT_XP * 2 + 10, skill: [0, 0, 0] }; train(c, 0, 1); train(c, 1, 1); train(c, 1, 1); expect(c.skill).toEqual([1, 1, 0]); expect(points(c)).toBe(0); train(c, 0, -1); train(c, 0, -1); train(c, 1, 1); expect(c.skill).toEqual([0, 2, 0]);
    const cheat = readCareer(JSON.stringify({ ...c, skill: [3, 3, 99] })); expect(spent(cheat)).toBeLessThanOrEqual(2); c.xp = 1e5; for (let i = 0; i < 9; i++) train(c, 2, 1); expect(c.skill[2]).toBe(TRADES[2].levels.length);
  });
  it('rebuilds the harbour with coins, each thing once', () => { const c = { ...newCareer(), coins: 1000 }; expect(build(c, 1)).toBe(true); expect(c.coins).toBe(200); expect(build(c, 1)).toBe(false); expect(build(c, 0)).toBe(false); expect(build(c, 9)).toBe(false); expect(isBuilt(c.town, 1)).toBe(true); expect(TOWN.length).toBe(7); expect(build({ ...c, coins: 1e6 }, 6)).toBe(false); expect(readCareer(JSON.stringify(c))).toEqual(c); });
  it('takes over a career from before the lighthouses', () => { const old = { v: 1, coins: 500, xp: 950, jobs: 20, dry: 2, has: ['hat4', 'hat5'], wear: { paint: 0, flag: 0, hat: 5, horn: 0, pet: 0 }, tips: ['winch'] }; expect(readCareer(JSON.stringify(old))).toEqual({ ...old, skill: [0, 0, 0], lit: 0, town: 0, oil: 0, hull: 0, home: '', sea: '' }); });
});

describe('skills at work', () => {
  const with_ = (skill: number[], post: Post = 'helm') => { const g = newGame(); g.crew[0].skill = skill; g.crew[0].post = post; return g; };
  it('turn tighter, brake harder, stoke hotter, reach further into the green', () => {
    const turn = (s: number[]) => { const g = with_(s); run(g, 6, { me: { ...idle(), steer: { throttle: 1, steer: 1 } } }); return Math.abs(g.boat.heading); }, stop = (s: number[]) => { const g = with_(s); g.boat.u = 10; let t = 0; while (g.boat.u > 0.5 && t < 900) { stepGame(g, { me: { ...idle(), steer: { throttle: -1, steer: 0 } } }); t++; } return t; };
    expect(turn([1, 0, 0])).toBeGreaterThan(turn([0, 0, 0]) * 1.08); expect(stop([2, 0, 0])).toBeLessThan(stop([0, 0, 0]) * 0.9);
    const a = with_([0, 0, 0]), b = with_([0, 0, 3]); a.engine.heat = b.engine.heat = 0.8; expect(gain(b)).toBeGreaterThan(gain(a)); run(a, 5); run(b, 5); expect(b.engine.heat).toBeGreaterThan(a.engine.heat + 0.05);
    expect(greenOf(with_([0, 3, 0]))[0]).toBeLessThan(GREEN[0]); expect(greenOf(a)).toBe(GREEN);
  });
  it('count for the whole crew', () => { const g = newGame(); g.crew.push({ ...newSailor('b', 'Bo', 1), skill: [0, 0, 3] }); g.engine.heat = 1; expect(gain(g)).toBeCloseTo(1.9); });
});

describe('healthy limits', () => {
  it('the bell rings after 90 minutes, once, and again only after as long', () => { const r = new Rest(); let now = 1e12, rings = 0; for (let m = 0; m < 200 * 60; m++) { now += 1000; if (r.tick(1, now)) rings++; if (m === 89 * 60) expect(rings).toBe(0); if (m === 91 * 60) expect(rings).toBe(1); } expect(rings).toBe(2); expect(USUAL).toBe(90); });
  it('a real pause starts the count anew, a reload does not', () => { const r = new Rest(); r.tick(3000, 1e12); const again = new Rest(90, r.save()); again.tick(1, 1e12 + 60000); expect(again.minutes).toBeGreaterThan(50); again.tick(1, 1e12 + 12 * 60000); expect(again.minutes).toBeLessThan(1); });
  it('can be changed or switched off, and nonsense means the usual time', () => { const r = new Rest(0); expect(r.tick(1e6, 1)).toBe(false); expect(CHOICES).toContain(0); expect(readLimit('0')).toBe(0); expect(readLimit('60')).toBe(60); for (const bad of [null, 'x', '7']) expect(readLimit(bad)).toBe(90); expect(new Rest(90, '{oops').minutes).toBe(0); });
  it('nothing is lost by being away: a career says nothing about time', () => { const c = newCareer(); reward(c, newJob(1, 'courier')); expect(Object.keys(c).some(k => /date|time|day|streak|last/i.test(k))).toBe(false); });
  it('no job begins by itself', () => { const g = newGame(); startJob(g, 1, 'courier'); g.job!.loads.forEach(l => { l.at = 'home'; }); run(g, 60); expect(g.job!.done).toBe(true); expect(g.job!.seed).toBe(1); });
});

describe('saved trips', () => {
  it('from before the lighthouses still load', () => { for (const k of KINDS.filter(k => k !== 'relight') as JobKind[]) { const g = newGame(); startJob(g, 9, k); const p = JSON.parse(JSON.stringify(pack(g))); delete p.w; delete p.j.w; p.m = p.m.map((m: unknown[]) => m.slice(0, 8)); const h = newGame(); unpack(h, p); expect(pack(h).j).toEqual(pack(g).j); expect(h.crew[0].skill).toEqual([0, 0, 0]); } });
  it('keep a climb and its mirrors', () => { const g = newGame(); startJob(g, 43, 'relight'); arrive(g); act(g); g.crew[0].z = 0.5; g.job!.mirrors[1] = { ...g.job!.mirrors[1], a: 0.3, set: true }; const h = newGame(); unpack(h, JSON.parse(JSON.stringify(pack(g)))); expect(h.crew[0]).toMatchObject({ post: 'climb', z: 0.5 }); expect(h.job!.mirrors).toEqual(g.job!.mirrors); });
});
