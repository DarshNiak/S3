import { describe, expect, it } from 'vitest';
import { buyHull, cleanHome, newCareer, nextTower, OIL, points, POINT_XP, PRICE, RANKS, rankOf, readCareer, REGION_RANK, reward, seaOf, spent, teaches, TOP, TOWER_RANK, train, TRADES } from '../src/career';
import { merge } from '../src/sync';
import { pack, unpack } from '../src/net/pack';
import { Session } from '../src/net/session';
import { MemoryHub } from '../src/net/transport';
import { act, action, canTow, flawless, gain, guide, heading, hullOf, KINDS, manned, nearestPort, newGame, newJob, newSailor, pay, relightSeed, SHOW, startJob, stepGame, towerOf, type Game, type JobKind, type Order } from '../src/sim/game';
import { HULLS } from '../src/sim/hulls';
import { heightAt, MAX_HEIGHT, roughAt, setSea } from '../src/sim/waves';
import { ALL_LIT, BUOYS, chart, cleanSea, EDGE, ICE, iceAt, ISLES, isOpen, litIn, OPEN_SEA, PLACES, QUAY, REGIONS, regionAt, regionOf, ROCKS, seaWord, SITES, SKERRIES, towerPlace, TOWERS, WILD } from '../src/sim/world';

const idle = (): Order => ({ steer: { throttle: 0, steer: 0 }, move: { x: 0, y: 0 } });
const far = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);
const put = (g: Game, x: number, z: number) => Object.assign(g.boat, { x, z, u: 0, v: 0, yaw: 0 });
/** A careful pilot: heads for the goal, keeps clear of rocks, slows down near the end. */
function pilot(g: Game, to: { x: number; z: number }, stop: number, top = 1): Order['steer'] {
  const b = g.boat, d = far(b, to) || 1; let ax = (to.x - b.x) / d, az = (to.z - b.z) / d, near = 1e9; const ux = ax, uz = az;
  for (const r of g.rocks.map(q => (q.x === 0 && q.z === -36 ? { ...q, r: 33 } : q))) { // the harbour and its pier count as one; the first rock on the way: aim past its nearer side
    const dx = r.x - b.x, dz = r.z - b.z, on = dx * ux + dz * uz, off = dx * uz - dz * ux; if (on < -r.r || on > Math.min(d, 70) + r.r || Math.abs(off) > r.r + 8 || on - r.r > near || far(r, to) < r.r + 1) continue;
    near = on - r.r; const side = off > 0 ? -1 : 1, x = r.x + uz * side * (r.r + 13) - b.x, z = r.z - ux * side * (r.r + 13) - b.z, e = Math.hypot(x, z); ax = x / e; az = z / e;
  }
  const want = Math.atan2(ax, az), turn = Math.atan2(Math.sin(want - b.heading), Math.cos(want - b.heading)), steer = Math.max(-1, Math.min(1, -turn * 1.8));
  return { throttle: d < stop ? (b.u > 0.5 ? -1 : 0) : d < stop + 30 ? 0.3 : top * (Math.abs(turn) > 1.2 ? 0.5 : 1), steer };
}
/** One person's hands for the whole of a job without a crane. */
function alone(g: Game): Order {
  const o = idle(), me = g.crew[0], j = g.job!, a = action(g); let to: { x: number; z: number } | null = heading(g);
  if (j.kind === 'storm') {
    if (me.post === 'pump') { if (j.water < 0.03) o.press = 'leave'; else if (a === 'pump') o.press = 'pump'; return o; }
    if (me.post === 'walk') { if (j.water > 0.5) { if (a === 'bail') o.press = a; else o.move = { x: me.z > -0.35 ? -1 : -1, y: me.x > 1.15 ? 1 : 0 }; } else if (a === 'steer') o.press = a; else o.move = me.x > 0.3 && me.z > -0.4 ? { x: 0, y: -1 } : { x: 1, y: 0 }; return o; }
    if (j.water > 0.6) { o.press = 'walk'; return o; }
  }
  if (a === 'tow' || a === 'mend' || a === 'strike') { o.press = a; if (a === 'strike') { const n = Math.abs((((g.t / 1.7) % 1) * 2) - 1); if (Math.abs(1 - n - 0.5) > 0.12) o.press = undefined; } return o; }
  if (me.post !== 'helm' || !to) return o;
  if (to && to.z < 10 && Math.hypot(to.x, to.z) > 30 && Math.hypot(g.boat.x, g.boat.z) < 17) { o.steer = pilot(g, { x: Math.sign(to.x || 1) * 50, z: 45 }, 1); return o; } // out of the harbour first
  const p = PLACES.find(q => q.dock === to); o.steer = pilot(g, to, j.tow && !j.tow.on ? 9 : p ? p.dock.r - 4 : 5, j.tow?.on && j.tow.slack ? 0.22 : 1);
  return o;
}
const finish = (g: Game, limit = 1500) => { let t = 0; const seen: string[] = []; for (; !g.job!.done && t < limit * 60; t++) { stepGame(g, { [g.crew[0].id]: alone(g) }); for (const e of g.events.splice(0)) seen.push(e.is); } return { minutes: t / 3600, seen }; };

describe('the full sea', () => {
  it('has six charted parts, 24 lighthouses and a harbour in each part', () => {
    expect(TOWERS.length).toBe(24); expect(REGIONS.length).toBe(7); expect(new Set(PLACES.map(p => p.name)).size).toBe(PLACES.length); expect(TOWER_RANK.length).toBe(24); expect(TOWER_RANK).toEqual([...TOWER_RANK].sort((a, b) => a - b));
    REGIONS.slice(0, 6).forEach((r, i) => { expect(r.lights).toEqual([0, 1, 2, 3].map(k => i * 4 + k)); expect(regionOf(PLACES[r.port])).toBe(i); }); TOWERS.forEach((_, i) => expect(PLACES[towerPlace(i)].tower).toBe(i));
    for (const p of [...PLACES.map(q => q.dock), ...SITES, ...BUOYS]) expect(Math.hypot(p.x, p.z)).toBeLessThan(EDGE - 120); expect(REGION_RANK).toEqual([0, 3, 4, 5, 5, 6, 7]);
  });
  const crowded = () => { const bad: string[] = []; for (const r of ROCKS) { for (const p of SITES) if (far(p, r) <= r.r + 27) bad.push('wreck'); for (const p of BUOYS) if (far(p, r) <= r.r + 6) bad.push('buoy'); }
    ISLES.forEach((a, i) => { for (const p of [...TOWERS, ...ISLES.slice(i + 1)]) if (far(a, p) < a.r + p.r + 25) bad.push('isle'); for (const s of SKERRIES) if (far(a, s) < a.r + s.r + 8) bad.push('skerry'); }); return bad; };
  it('leaves room round everything, for any word of the uncharted sea', () => { for (let i = 0; i < 150; i++) { chart(`WORD${i}`); expect(crowded()).toEqual([]); } chart('HARBOUR'); });
  it('opens a part with its first light, and hides nothing else in fog', () => {
    for (const p of PLACES) if (p.region && p.region !== WILD && p.tower === undefined) TOWERS.forEach((t, i) => expect(far(p.dock, t.fog) < t.fog.r).toBe(p.water === i && i !== REGIONS[p.region!].lights[0]));
    for (let r = 1; r < WILD; r++) { const lit = 15 | (1 << REGIONS[r].lights[0]); expect(nearestPort(REGIONS[r], 15)).not.toBe(REGIONS[r].port); expect(nearestPort(REGIONS[r], lit)).toBe(REGIONS[r].port); }
    // a friend's light only: that part stays closed, and no job breaks
    const g = newGame(); g.lit = 1 << (REGIONS[2].lights[0] + 1); put(g, REGIONS[2].x, REGIONS[2].z); for (const k of KINDS) for (let s = 0; s < 8; s++) { startJob(g, s, k); expect(regionOf(PLACES[g.job!.from])).toBe(0); }
  });
  it('gives out every kind of job from every harbour, all within reach', () => {
    for (const r of REGIONS) for (const k of KINDS) for (let s = 0; s < 40; s++) {
      const lit = ALL_LIT | OPEN_SEA, j = newJob(s, k, r.port, lit), home = PLACES[r.port].dock, stops = [...j.loads.filter(l => k !== 'deep').map(l => (l.at === 'sunk' ? l : PLACES[l.to].dock)), ...j.lamps, ...(j.tow ? [j.tow] : [])];
      expect(j.from).toBe(r.port); expect(j.bottles.every(q => ROCKS.every(x => far(q, x) > x.r + 8))).toBe(true);
      if (k !== 'relight') for (const q of stops) expect(far(q, home)).toBeLessThan(k === 'storm' ? 2100 : k === 'rescue' ? 960 : r.port ? 800 : 1500); if (k === 'storm') expect(new Set(j.loads.map(l => l.to)).size).toBe(3);
    }
  });
  it('is rougher further out, and each light calms its part', () => {
    setSea(0, 0); const calm = roughAt(0, 0); expect(calm).toBe(0); const wild = REGIONS.map(r => roughAt(r.x, r.z)); expect(wild[4]).toBeGreaterThan(wild[1]); setSea(ALL_LIT, 0); REGIONS.forEach((r, i) => { if (i && i !== WILD) expect(roughAt(r.x, r.z)).toBeLessThan(wild[i] * 0.3); });
    setSea(0, 1); let top = 0; for (let i = 0; i < 4000; i++) top = Math.max(top, Math.abs(heightAt(i * 3.1 - 1400, i * -1.7, i * 0.3))); expect(top).toBeLessThanOrEqual(MAX_HEIGHT); expect(top).toBeGreaterThan(1.3); setSea(0, 0);
  });
  it('all 24 lighthouses can be relit in one world, in order, by one person', () => {
    const g = newGame(), c = { ...newCareer(), xp: 45000 }; const m = (s: number) => { for (let i = 0; i < s * 60; i++) stepGame(g, { me: idle() }); };
    for (let n = 0; n < 24; n++) {
      const t = nextTower(c.lit); expect(t).toBe(n); const from = nearestPort(g.boat, g.lit); act(g, 'me', `job:relight:${relightSeed(t, n)}`); expect(g.job!.tower).toBe(t); expect(g.job!.from).toBe(from); put(g, PLACES[from].dock.x + (from ? PLACES[from].dock.r - 3 : 0), PLACES[from].dock.z); m(4);
      const q = TOWERS[t], d = Math.hypot(q.x, q.z); put(g, q.x * (1 - 25 / d), q.z * (1 - 25 / d)); m(4); act(g); expect(g.crew[0].post).toBe('climb'); g.crew[0].z = 1;
      for (let i = 0; i < 3; i++) { act(g, 'me', 'tune'); const mi = g.job!.mirrors[g.crew[0].x]; mi.a = mi.want; act(g, 'me', 'lock'); } act(g, 'me', 'ignite'); m(SHOW + 1); expect(g.job!.done).toBe(true); reward(c, g.job!); expect(c.lit).toBe(g.lit);
    }
    expect(g.lit).toBe(ALL_LIT); expect(nextTower(c.lit)).toBe(-1); expect(REGIONS.slice(0, 6).map((_, i) => litIn(i, c.lit))).toEqual([4, 4, 4, 4, 4, 4]); expect(readCareer(JSON.stringify(c)).lit).toBe(ALL_LIT);
  });
  it('keeps the numbers of old lighthouse jobs', () => { expect([40, 41, 42, 43].map(towerOf)).toEqual([0, 1, 2, 3]); for (let t = 0; t < 24; t++) expect(towerOf(relightSeed(t, 987654))).toBe(t); });
});

describe('rescue', () => {
  it('can be done alone, in the time the board says', () => {
    for (const [s, lit, r] of [[1, 15, 0], [2, 15, 0], [3, ALL_LIT, 1], [4, ALL_LIT, 4]] as const) { const g = newGame(); g.lit = lit; put(g, PLACES[REGIONS[r].port].dock.x, PLACES[REGIONS[r].port].dock.z - (r ? 20 : 0)); startJob(g, s, 'rescue'); expect(g.job!.from).toBe(REGIONS[r].port); const { minutes, seen } = finish(g); process.env.TELL && process.stderr.write(`rescue ${s} ${minutes.toFixed(1)} snaps ${g.job!.tow!.snaps} early ${g.job!.tow!.early} pay ${pay(g.job!)}\n`); expect(g.job!.done).toBe(true); expect(seen).toContain('tow'); expect(minutes).toBeGreaterThan(0.8); expect(minutes).toBeLessThan(9); expect(pay(g.job!)).toBeGreaterThan(200); if (!g.job!.tow!.snaps && g.job!.tow!.early) expect(flawless(g.job!)).toBe(true); }
  });
  const tied = () => { const g = newGame(); startJob(g, 1, 'rescue'); const w = g.job!.tow!; put(g, w.x + 8, w.z); expect(canTow(g)).toBe(true); act(g); expect(w.on).toBe(true); return { g, w }; };
  it('breaks the line on a hard start from slack, holds on a gentle one, and can be tied again', () => {
    const go = (thr: number) => { const { g, w } = tied(); for (let i = 0; i < 60 * 25; i++) stepGame(g, { me: { ...idle(), steer: { throttle: thr, steer: 0 } } }); return { g, w }; };
    const hard = go(1); expect(hard.w.snaps).toBe(1); expect(hard.w.on).toBe(false); const soft = go(0.2); expect(soft.w.snaps).toBe(0); expect(soft.w.on).toBe(true); expect(far(soft.g.boat, soft.w)).toBeLessThan(18);
    put(hard.g, hard.w.x + 9, hard.w.z); act(hard.g); expect(hard.w.on).toBe(true);
  });
  it('the weather turns when it is late, and still nothing is lost', () => { const g = newGame(); startJob(g, 1, 'rescue'); const seen: string[] = []; for (let i = 0; i < 60 * (g.job!.tow!.due + 45); i++) { stepGame(g, { me: idle() }); seen.push(...g.events.splice(0).map(e => e.is)); } expect(seen.filter(e => e === 'weather').length).toBe(1); expect(g.storm).toBeCloseTo(0.6, 1); const { minutes } = finish(g); expect(g.job!.done).toBe(true); expect(minutes).toBeLessThan(12); expect(g.job!.tow!.early).toBe(false); });
});

describe('storm run', () => {
  it('can be done alone, by leaving the wheel to pump', () => {
    for (const [s, lit] of [[1, 15], [2, 0xff], [3, 0xfff]] as const) { const g = newGame(); g.lit = lit; g.crew[0].hull = 1; startJob(g, s, 'storm'); const { minutes, seen } = finish(g, 1800); process.env.TELL && process.stderr.write(`storm ${s} ${minutes.toFixed(1)} lost ${seen.filter(e => e === 'lost').length} thuds ${seen.filter(e => e === 'thud').length} pumped ${seen.filter(e => e === 'pump').length} pay ${pay(g.job!)}\n`); expect(g.job!.done, `seed ${s}: ${JSON.stringify([g.boat.x | 0, g.boat.z | 0, g.crew[0].post, g.job!.water])}`).toBe(true); expect(seen).toContain('weather'); expect(minutes).toBeGreaterThan(1.5); expect(minutes).toBeLessThan(15); }
  });
  it('goes faster when someone pumps and someone stokes', () => {
    const time = (n: number) => { const g = newGame('a'); g.lit = 0xff; for (let i = 1; i < n; i++) g.crew.push(newSailor('abcd'[i], '', i)); startJob(g, 2, 'storm'); if (n > 1) { Object.assign(g.crew[1], { post: 'pump' }); Object.assign(g.crew[2], { post: 'engine' }); } let t = 0; for (; !g.job!.done && t < 60 * 1800; t++) stepGame(g, n < 2 ? { a: alone(g) } : { a: g.job!.water > 0.6 ? { ...alone({ ...g, job: { ...g.job!, water: 0 } } as Game) } : alone(g), b: { ...idle(), press: action(g, 'b') ?? undefined }, c: { ...idle(), press: g.engine.heat < 0.8 && !g.engine.steam ? 'stoke' : undefined } }); return t; };
    const one = time(1), three = time(3); expect(three).toBeLessThan(one * 0.85);
  });
  it('slows a boat full of water, never sinks it, and pumping helps', () => { const g = newGame(); startJob(g, 1, 'storm'); const dry = gain(g); for (let i = 0; i < 60 * 600; i++) stepGame(g, { me: idle() }); expect(g.job!.water).toBe(1); expect(gain(g)).toBeLessThan(dry * 0.75); expect(g.boat.y).toBeGreaterThan(-4); g.crew[0].post = 'pump'; let n = 0; while (g.job!.water > 0.02 && n < 6000) { stepGame(g, { me: { ...idle(), press: action(g) ?? undefined } }); n++; } expect(n / 60).toBeLessThan(12); });
  it('has a pump only then', () => { const g = newGame(); Object.assign(g.crew[0], { post: 'walk', x: 1.2, z: 0.6 }); startJob(g, 1, 'courier'); expect(action(g)).not.toBe('bail'); startJob(g, 1, 'storm'); expect(action(g)).toBe('bail'); });
});

describe('deep wrecks and two jobs in one', () => {
  it('lets the hook down to things far below', () => {
    const g = newGame(); startJob(g, 5, 'deep'); expect(g.job!.loads.map(l => l.kind)).toEqual(['chest', 'statue', 'cannon']);
    for (const [i, l] of g.job!.loads.entries()) { put(g, l.x - 3, l.z); g.boat.heading = 0; Object.assign(g.crew[0], { post: 'winch' }); let n = 0; for (; l.at !== 'deck' && n < 60 * 90; n++) { const c = g.crane, up = c.moving === 'no', dx = l.x - c.px, dz = l.z - c.pz, held = c.load >= 0, o = idle(); if (up) { const tx = held ? [-0.75, 0.75, 0.95][i] : c.x + (dx * Math.cos(g.boat.heading) - dz * Math.sin(g.boat.heading)), tz = held ? [-2.9, -2.9, -1.4][i] : c.z + (dx * Math.sin(g.boat.heading) + dz * Math.cos(g.boat.heading)), ex = tx - c.x, ez = tz - c.z; if (Math.hypot(ex, ez) < 0.25) o.press = 'lower'; else o.move = { x: Math.max(-1, Math.min(1, -ex * 2)), y: Math.max(-1, Math.min(1, ez * 2)) }; } stepGame(g, { me: o }); } expect(l.at, l.kind).toBe('deck'); expect(n / 60).toBeLessThan(80); }
    put(g, QUAY.x, QUAY.z); for (let i = 0; i < 400; i++) stepGame(g, { me: idle() }); expect(g.job!.done).toBe(true); expect(pay(g.job!)).toBeGreaterThan(500);
  });
  it('brings post and mends buoys on one trip, alone', () => { const g = newGame(); g.lit = 15; startJob(g, 3, 'double'); expect([g.job!.loads.length, g.job!.lamps.length]).toEqual([3, 3]); const { minutes } = finish(g); expect(g.job!.done).toBe(true); expect(minutes).toBeGreaterThan(2); expect(minutes).toBeLessThan(12); expect(pay(g.job!)).toBeGreaterThan(200); });
});

describe('boats and ice', () => {
  const speed = (hull: number, x: number, z: number, lit = 0) => { const g = newGame(); g.lit = lit; g.crew[0].hull = hull; g.rocks = []; put(g, x, z); let best = 0; for (let i = 0; i < 60 * 14; i++) { stepGame(g, { me: { ...idle(), steer: { throttle: 1, steer: 0.25 } } }); g.rocks = []; } best = g.boat.u; return best; };
  it('each is better than the last, in fair water and foul', () => { const fair = HULLS.map((_, i) => speed(i, 0, 60)), foul = HULLS.map((_, i) => speed(i, REGIONS[4].x, REGIONS[4].z)); for (let i = 1; i < 4; i++) { expect(fair[i]).toBeGreaterThan(fair[i - 1]); expect(foul[i]).toBeGreaterThan(foul[i - 1]); } expect(foul[0]).toBeLessThan(fair[0] * 0.85); expect(foul[0]).toBeGreaterThan(5); expect(foul[3]).toBeGreaterThan(fair[3] * 0.97); expect(fair[3]).toBeLessThan(17); });
  it('only the icebreaker keeps its way among the floes, and the others still get through', () => { const f = ICE[1]; expect(iceAt(f)).toBe(1); expect(speed(0, f.x, f.z)).toBeGreaterThan(2); expect(iceAt({ x: 0, z: 0 })).toBe(0); const at = (h: number) => { const g = newGame(); g.crew[0].hull = h; put(g, f.x, f.z); return gain(g); }; expect(at(3)).toBeGreaterThan(at(0) * 3); });
  it('the best boat of the crew is everyone’s', () => { const g = newGame(); g.crew.push({ ...newSailor('b', 'Bo', 1), hull: 2 }); expect(hullOf(g)).toBe(2); });
  it('are bought once with coins, by rank, and older ones may be skipped', () => { const c = { ...newCareer(), coins: 50000, xp: 2700 }; expect(buyHull(c, 2)).toBe(false); expect(buyHull(c, 1)).toBe(true); expect(buyHull(c, 1)).toBe(false); expect(c).toMatchObject({ coins: 46000, hull: 1 }); c.xp = 27000; expect(buyHull(c, 3)).toBe(true); expect(buyHull(c, 2)).toBe(false); expect(readCareer(JSON.stringify(c)).hull).toBe(3); });
});

describe('uncharted waters', () => {
  const map = () => JSON.stringify([ISLES, SITES, BUOYS, SKERRIES].map(a => a.filter(p => p.region === WILD)));
  it('the same word gives the same islands, another word others', () => { chart('MANGO'); const a = map(); chart('OTTER'); const b = map(); expect(b).not.toBe(a); chart(' man-go!'); expect(map()).toBe(a); expect(seaWord()).toBe('MANGO'); chart('HARBOUR'); });
  it('never moves anything of the charted sea', () => { const fixed = () => JSON.stringify([PLACES, SITES, BUOYS].map(a => (a as { region?: number }[]).map((p, i) => (p.region === WILD ? i : p)))); const a = fixed(); chart('X1'); expect(fixed()).toBe(a); chart('HARBOUR'); });
  it('cleans what people type', () => { expect(cleanSea('  blue whale 7 ')).toBe('BLUEWHALE7'); expect(cleanSea('<b>')).toBe('B'); expect(cleanSea('')).toBe('HARBOUR'); });
  it('two crews in different games meet the same jobs there', () => { const job = () => { chart('PICKLE'); const g = newGame(); g.lit = OPEN_SEA; put(g, REGIONS[WILD].x, REGIONS[WILD].z); startJob(g, 77, 'courier'); return JSON.stringify(g.job); }; const a = job(); chart('OTHER'); expect(job()).toBe(a); chart('HARBOUR'); });
  it('opens for a Harbourmaster only', () => { expect(seaOf({ ...newCareer(), xp: 44999 })).toBe(0); expect(seaOf({ ...newCareer(), xp: 45000 })).toBe(OPEN_SEA); });
  it('a new word ends a job among the old islands, but never one of a crew at work', () => { const g = newGame(); g.lit = OPEN_SEA; put(g, REGIONS[WILD].x, REGIONS[WILD].z); startJob(g, 1, 'courier'); g.crew.push(newSailor('b', 'Bo', 1)); act(g, 'me', 'sea:NEW'); expect(seaWord()).toBe('HARBOUR'); g.crew.pop(); act(g, 'me', 'sea:NEW'); expect(seaWord()).toBe('NEW'); expect(g.job).toBeNull(); startJob(g, 1, 'salvage'); expect(g.rocks.length).toBe(ROCKS.length + 1); chart('HARBOUR'); });
  it('friends see the islands of the leader', () => { chart('HOSTSEA'); const g = newGame('a'); g.lit = OPEN_SEA; const p = JSON.parse(JSON.stringify(pack(g))); chart('MINE'); const h = newGame('b'); unpack(h, p); expect(seaWord()).toBe('HOSTSEA'); expect(isOpen(PLACES[REGIONS[WILD].port], h.lit)).toBe(true); chart('KEEP'); expect(() => unpack(h, { ...p, b: [] })).toThrow(); expect(seaWord()).toBe('KEEP'); chart('HARBOUR'); });
});

describe('over the network and after a reload', () => {
  it('every new job survives being saved half way', () => { for (const k of ['rescue', 'deep', 'storm', 'double', 'relight'] as JobKind[]) { const g = newGame(); g.lit = 15; startJob(g, k === 'relight' ? relightSeed(4, 3) : 3, k); g.crew[0].name = 'Bo'; g.crew[0].hull = 2; g.crew[0].skill = [6, 5, 4]; for (let i = 0; i < 60 * 50; i++) stepGame(g, { me: alone(g) }); const h = newGame(); unpack(h, JSON.parse(JSON.stringify(pack(g)))); expect(JSON.parse(JSON.stringify(pack(h)))).toEqual(JSON.parse(JSON.stringify(pack(g)))); expect(h.crew[0].hull).toBe(2); expect(h.crew[0].skill).toEqual([6, 5, 4]); expect(h.storm).toBeCloseTo(g.storm, 3); expect(JSON.stringify(pack(g)).length).toBeLessThan(1050); } });
  it('refuses nonsense about the tow', () => { const g = newGame(); startJob(g, 1, 'rescue'); const p = JSON.parse(JSON.stringify(pack(g))); expect(() => unpack(newGame(), { ...p, j: { ...p.j, o: undefined } })).toThrow(); expect(() => unpack(newGame(), { ...p, j: { ...p.j, o: [1, 2, null, 0, 0, 0, 0] } })).toThrow(); });
  it('four sail a rescue together: all see the line, the storm and the pay', () => {
    const hub = new MemoryHub(() => 6), all = ['a', 'b', 'c', 'd'].map((id, i) => { const g = newGame(id); if (!i) startJob(g, 1, 'rescue'); return new Session(hub.join(id), g, id, !i); }), done = [0, 0, 0, 0];
    const go = (n: number, play = false) => { for (let i = 0; i < n; i++) { all.forEach((s, k) => { s.step(play && !k ? alone(s.g) : idle()); for (const e of s.events.splice(0)) if (e.is === 'done') done[k]++; }); hub.tick(); } };
    go(400); expect(all.map(s => s.g.crew.length)).toEqual([4, 4, 4, 4]); const w = all[0].g.job!.tow!; put(all[0].g, w.x + 8, w.z); go(60, true); expect(all.map(s => s.g.job!.tow!.on)).toEqual([true, true, true, true]);
    let n = 0; while (!all[0].g.job!.done && n++ < 200) go(120, true); go(60); expect(done).toEqual([1, 1, 1, 1]); for (const s of all) expect(far(s.g.job!.tow!, all[0].g.job!.tow!)).toBeLessThan(3);
  });
});

describe('a career up to Harbourmaster', () => {
  it('has eight ranks, as far apart as the plan says', () => { expect(RANKS.map(r => r.xp)).toEqual([0, 200, 900, 2700, 6750, 13500, 27000, 45000]); const c = { ...newCareer(), xp: 44990 }; const r = reward(c, newJob(1, 'courier'), () => 0.5); expect(r.rank).toBe(TOP); expect(c.has).toContain('hat10'); });
  it('uses exactly the points of a Harbourmaster for all levels', () => { expect(3 * PRICE.reduce((a, b) => a + b)).toBe(45000 / POINT_XP); const c = { ...newCareer(), xp: 45000 }; for (let i = 0; i < 3; i++) for (let k = 0; k < 9; k++) train(c, i, 1); expect(c.skill).toEqual([6, 6, 6]); expect(points(c)).toBe(0); expect(spent(c)).toBe(90); TRADES.forEach(t => expect(t.levels.length).toBe(PRICE.length)); expect(readCareer(JSON.stringify(c)).skill).toEqual([6, 6, 6]); });
  it('pays a teacher and a newcomer a fifth more, once', () => { expect(teaches([7, 0])).toBe(true); expect(teaches([7, 5])).toBe(false); expect(teaches([6, 0])).toBe(false); const c = newCareer(); expect(reward(c, newJob(1, 'courier'), () => 0.5, true).xp).toBe(Math.round(30 * 1.2 * (flawless(newJob(1, 'courier')) ? 1.2 : 1))); });
  it('keeps the harbour’s name to letters and a few signs', () => { expect(cleanHome('  Bo’s <b>Bay</b>  ')).toBe('Bo’s b Bay b'); expect(cleanHome('x'.repeat(40)).length).toBe(18); expect(cleanHome(7)).toBe('7'); });
  it('merges boats and names from two devices, and pays a boat bought twice back', () => { const base = { ...newCareer(), coins: 9000, xp: 3000 }, a = { ...base, coins: 5000, hull: 1, home: 'Cosy Bay' }, b = { ...base, coins: 5000, hull: 1, sea: 'MANGO' }, m = merge(base, a, b); expect(m).toMatchObject({ hull: 1, home: 'Cosy Bay', sea: 'MANGO', coins: 5000 }); });
  it('is a long road: about a hundred hours of mixed jobs to the top', () => { const c = newCareer(), mins: Partial<Record<JobKind, number>> = { courier: 4, repair: 4, salvage: 10, bigwreck: 13, rescue: 7, deep: 14, storm: 10, double: 8 }; let t = 0, i = 0; const need: Record<string, number> = { courier: 0, repair: 0, salvage: 0, bigwreck: 1, rescue: 3, deep: 4, storm: 4, double: 5 }; while (rankOf(c.xp) < TOP) { const open = (Object.keys(mins) as JobKind[]).filter(k => need[k] <= rankOf(c.xp)), k = open[i++ % open.length], tower = nextTower(c.lit); if (c.oil >= OIL && tower >= 0 && TOWER_RANK[tower] <= rankOf(c.xp)) { const j = newJob(relightSeed(tower, 1), 'relight', 0, 0); j.shining = true; reward(c, j); t += 9; } else { reward(c, newJob(1, k)); t += mins[k]!; } } expect(t / 60).toBeGreaterThan(65); expect(t / 60).toBeLessThan(110); });
  it('guide has words for every new moment', () => { const g = newGame(); startJob(g, 1, 'rescue'); expect(guide(g).text).toMatch(/weather/); startJob(g, 1, 'storm'); g.job!.water = 0.8; expect(guide(g).text).toMatch(/pump/); expect(manned(g, 'pump')).toBeUndefined(); });
});
