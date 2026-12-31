import { describe, expect, it } from 'vitest';
import { ALL, newCareer, ODDS, owns, rankOf, RANKS, readCareer, reward, roll, wearOf } from '../src/career';
import { pack, unpack } from '../src/net/pack';
import { Session } from '../src/net/session';
import { MemoryHub } from '../src/net/transport';
import { act, action, darkNear, flawless, GREEN, guide, heading, needle, newGame, newJob, newSailor, pay, random, startJob, stepGame, type Game, type JobKind, type Order } from '../src/sim/game';
import { BUOYS, ISLES, PLACES, ROCKS, SITES, TOWERS } from '../src/sim/world';

const run = (g: Game, s: number, o: Partial<Order> = {}) => { for (let i = 0; i < s * 60; i++) stepGame(g, { me: { steer: { throttle: 0, steer: 0 }, move: { x: 0, y: 0 }, ...o } }); };
const put = (g: Game, x: number, z: number) => Object.assign(g.boat, { x, z, u: 0, v: 0, yaw: 0 });
const played = (kind: JobKind, seed = 1) => { const j = newJob(seed, kind); j.loads.forEach(l => { l.at = 'home'; }); j.lamps.forEach(l => { l.fix = 1; }); j.clean = j.lamps.length * 6; j.done = true; return j; };

describe('the sea chart', () => {
  it('keeps islands clear of wrecks, buoys, the lighthouse and each other', () => {
    ISLES.forEach((a, i) => { for (const p of [...SITES, ...BUOYS, ...TOWERS, ...ISLES.slice(i + 1)]) expect(Math.hypot(a.x - p.x, a.z - p.z)).toBeGreaterThan(a.r + 30); expect(Math.hypot(a.x, a.z)).toBeGreaterThan(80); });
    for (const b of BUOYS) for (const r of ROCKS) expect(Math.hypot(b.x - r.x, b.z - r.z)).toBeGreaterThan(r.r + 6);
  });
});

describe('post round', () => {
  for (const seed of [1, 2, 3, 4]) it(`loads, visits three places and pays (${seed})`, () => {
    const g = newGame(); startJob(g, seed, 'courier'); expect(new Set(g.job!.loads.map(l => l.to)).size).toBe(3);
    run(g, 4); expect(g.job!.loads.map(l => l.at)).toEqual(['deck', 'deck', 'deck']); expect(guide(g).text).toMatch(/Next stop/);
    for (let n = 0; n < 3; n++) { const to = heading(g)!, p = PLACES.find(p => p.dock === to)!; put(g, to.x, to.z - p.dock.r + 3); run(g, 1.2); expect(g.job!.loads.filter(l => l.at === 'home').length).toBe(n + 1); }
    run(g, 1); expect(g.job!.done).toBe(true); expect(pay(g.job!)).toBeGreaterThan(100); expect(flawless(g.job!)).toBe(true);
  });
  it('starts from the nearest place, and a lost parcel can be fetched again', () => {
    const g = newGame(); put(g, PLACES[2].dock.x + 60, PLACES[2].dock.z); startJob(g, 5, 'courier'); expect(g.job!.from).toBe(2); expect(g.job!.loads.every(l => l.to !== 2)).toBe(true);
    expect(guide(g).text).toMatch(/Kettle Island/); g.job!.loads.forEach((l, i) => Object.assign(l, i ? { at: 'home' } : { at: 'sunk', x: 0, z: 90 })); put(g, 0, 60);
    expect(heading(g)).toEqual({ x: 0, z: 90 }); expect(guide(g).text).toMatch(/glow/);
  });
});

describe('buoy repair', () => {
  const mend = (when: (n: number) => boolean) => {
    const g = newGame(); startJob(g, 2, 'repair'); let t = 0;
    for (let n = 0; n < 3; n++) {
      const l = heading(g)!; put(g, l.x + 4, l.z); expect(action(g)).toBe('mend'); act(g); expect(g.crew[0].post).toBe('mend');
      for (; g.crew[0].post === 'mend' && t < 6000; t++) { if (action(g) === 'strike' && when(needle(g.t))) act(g); run(g, 1 / 60); }
      expect(g.crew[0].post).toBe('helm'); expect(g.job!.lamps.filter(q => q.fix === 1).length).toBe(n + 1);
    }
    run(g, 0.2); expect(g.job!.done).toBe(true); return { g, t };
  };
  it('goes faster and pays more with clean hits, yet careless ones get there too', () => {
    const good = mend(n => n > GREEN[0] + 0.03 && n < GREEN[1] - 0.03), wild = mend(() => true);
    expect(good.t / 60).toBeLessThan(25); expect(wild.t).toBeGreaterThan(good.t * 1.2); expect(pay(good.g.job!)).toBeGreaterThanOrEqual(pay(wild.g.job!)); expect(flawless(good.g.job!)).toBe(true);
  });
  it('needs a slow boat close by', () => { const g = newGame(); startJob(g, 2, 'repair'); const l = heading(g)!; put(g, l.x + 4, l.z); g.boat.u = 6; expect(darkNear(g)).toBe(-1); expect(action(g)).toBe('walk'); });
});

describe('choosing a job', () => {
  const press = (g: Game, id: string, p: string) => act(g, id, p as Order['press']);
  it('is free alone, and for a crew once the last job is done; nonsense does nothing', () => {
    const g = newGame(); startJob(g, 1); press(g, 'me', 'job:repair:7'); expect(g.job!.kind).toBe('repair');
    g.crew.push(newSailor('b', 'Bo', 1)); press(g, 'b', 'job:courier:8'); expect(g.job!.kind).toBe('repair');
    g.job!.done = true; press(g, 'b', 'job:bigwreck:8'); expect(g.job!.kind).toBe('bigwreck'); expect(g.job!.loads.length).toBe(4);
    g.job!.done = true; for (const bad of ['job:tea:1', 'job:courier:x', 'job:courier:1e99', 'job:']) press(g, 'b', bad); expect(g.job!.kind).toBe('bigwreck');
  });
});

describe('career', () => {
  it('reaches the first promotion within the first few jobs and unlocks its cap', () => {
    const c = newCareer(), rnd = random(3); let n = 0; while (rankOf(c.xp) < 1) { reward(c, played(n % 2 ? 'repair' : 'courier', n), rnd); n++; }
    expect(n).toBeGreaterThan(2); expect(n).toBeLessThan(8); expect(c.has).toContain('hat4'); expect(c.coins).toBeGreaterThan(300); expect(RANKS[1].xp).toBe(200);
  });
  it('gives finds by the odds shown, never twice while some are missing, and a rare one by the tenth job', () => {
    expect(ODDS.reduce((s, o) => s + o[1], 0)).toBeCloseTo(1);
    const rnd = random(9), n = { common: 0, uncommon: 0, rare: 0, legendary: 0 } as Record<string, number>; for (let i = 0; i < 40000; i++) n[roll(newCareer(), rnd).find.rarity]++;
    for (const [r, p] of ODDS) expect(n[r] / 40000).toBeCloseTo(p, 1.9);
    for (let k = 0; k < 60; k++) { const c = newCareer(), rnd = random(k); let dry = 0; for (let i = 0; i < 60; i++) { const r = reward(c, played('courier'), rnd); dry = /rare|legendary/.test(r.find.rarity) ? 0 : dry + 1; expect(dry).toBeLessThan(10); if (r.again) expect(ALL.filter(f => f.rarity === r.find.rarity).every(f => owns(c, f))).toBe(true); } expect(new Set(c.has).size).toBe(c.has.length); }
  });
  it('survives being saved, and saved nonsense', () => {
    const c = newCareer(); reward(c, played('salvage'), random(1)); expect(readCareer(JSON.stringify(c))).toEqual(c);
    for (const bad of [null, '', '{', 'null', '7', '[]']) expect(readCareer(bad)).toEqual(newCareer());
    const odd = readCareer(JSON.stringify({ coins: -5, xp: '9', has: ['hat1', 'crown', 4, 'hat1'], wear: { hat: 1, paint: 3, pet: 99 }, tips: [1, 'winch'] }));
    expect(odd).toEqual({ ...newCareer(), has: ['hat1'], wear: { ...newCareer().wear, hat: 1 }, tips: ['winch'] }); expect(wearOf([99, 'x', 1])).toEqual({ ...newCareer().wear, hat: 1 });
  });
  it('every kind of job fits in a message and comes back the same', () => {
    for (const k of ['courier', 'repair', 'salvage', 'bigwreck', 'relight'] as const) for (const lit of [0, 5, 15]) { const g = newGame('a'); g.lit = lit; if (g.job?.mirrors[0]) g.job.mirrors[0].a = 0.4; g.crew[0].name = 'Asha'; startJob(g, 77, k); if (g.job!.lamps[0]) g.job!.lamps[0].fix = 0.51; const h = newGame('b'), wire = JSON.stringify(pack(g)); unpack(h, JSON.parse(wire)); expect(pack(h)).toEqual(pack(g)); expect(wire.length).toBeLessThan(1050); }
  });
  it('a whole crew hears of the pay once each, and sees what friends wear', () => {
    const hub = new MemoryHub(() => 8), all = ['a', 'b', 'c'].map((id, i) => { const g = newGame(id); startJob(g, 4, 'courier'); const s = new Session(hub.join(id), g, id, !i); s.bring({ wear: { ...newCareer().wear, hat: i }, skill: [i, 0, 1], town: i, hull: i, rank: i + 2, home: `Bay ${i}` }); return s; }), seen = [0, 0, 0];
    const go = (n: number) => { for (let i = 0; i < n; i++) { all.forEach((s, k) => { s.step({ steer: { throttle: 0, steer: 0 }, move: { x: 0, y: 0 } }); seen[k] += s.events.splice(0).filter(e => e.is === 'done').length; }); hub.tick(); } };
    go(400); expect(all.map(s => s.g.crew.length)).toEqual([3, 3, 3]); expect(all[0].kits.get('c')!.wear.hat).toBe(2); expect(all[2].kits.get('b')).toEqual({ wear: { ...newCareer().wear, hat: 1 }, skill: [1, 0, 1], town: 1, hull: 1, rank: 3, home: 'Bay 1' }); for (const s of all) expect(s.g.crew.find(q => q.id === 'c')!.skill).toEqual([2, 0, 1]); expect(all.map(s => Math.max(...s.g.crew.map(q => q.hull)))).toEqual([2, 2, 2]);
    const g = all[0].g; g.job!.loads.forEach(l => { l.at = 'home'; }); go(120); expect(seen).toEqual([1, 1, 1]); expect(all.every(s => s.g.job!.done)).toBe(true);
    all[1].step({ steer: { throttle: 0, steer: 0 }, move: { x: 0, y: 0 }, press: 'job:repair:12' }); go(120); expect(all.map(s => s.g.job!.kind)).toEqual(['repair', 'repair', 'repair']);
  });
});
