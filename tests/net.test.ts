import { describe, expect, it } from 'vitest';
import { pack, unpack } from '../src/net/pack';
import { Session } from '../src/net/session';
import { cleanCode, MemoryHub, newCode } from '../src/net/transport';
import { newGame, sailor, startJob, stepGame, type Order } from '../src/sim/game';

type Move = (n: number, s: Session) => Partial<Order>;
const order = (o: Partial<Order> = {}): Order => ({ steer: { throttle: 0, steer: 0 }, move: { x: 0, y: 0 }, ...o });
/** A few devices with a slow, uneven link: delay in ticks each way. */
function crew(n: number, delay: () => number) {
  const hub = new MemoryHub(delay), all: Session[] = [];
  const add = (start = false) => { const id = 'abcdef'[all.length], g = newGame(id); startJob(g, 3); const s = new Session(hub.join(id), g, `P${id}`, start); all.push(s); return s; };
  add(true); for (let i = 1; i < n; i++) add();
  let k = 0; const asleep = new Set<Session>();
  const run = (ticks: number, move: Record<string, Move> = {}) => { for (let i = 0; i < ticks; i++) { k++; for (const s of all) if (!asleep.has(s)) { s.step(order(move[s.me]?.(k, s))); s.settle(1 / 60); } hub.tick(); } };
  return { all, run, add, asleep };
}
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const poor = () => 6 + Math.floor(rnd() * 8); // 100–230 ms each way
const steer: Move = n => ({ steer: { throttle: 0.9, steer: Math.sin(n / 90) * 0.7 } });

describe('messages', () => {
  it('carry the whole game', () => {
    const g = newGame('a'); g.crew[0].name = 'Asha'; startJob(g, 9); for (let i = 0; i < 400; i++) stepGame(g, { a: order({ steer: { throttle: 1, steer: 0.3 } }) });
    Object.assign(g.job!.loads[1], { at: 'deck', x: 0.5, z: -3, knocks: 2 }); g.job!.bottles[0].at = 'taken';
    const h = newGame('x'), wire = JSON.stringify(pack(g)); unpack(h, JSON.parse(wire));
    expect(pack(h)).toEqual(pack(g)); expect(h.rocks).toEqual(g.rocks); expect(wire.length).toBeLessThan(900);
  });
  it('that make no sense change nothing', () => {
    const g = newGame('a'); startJob(g, 2); const was = JSON.stringify(g), bad = pack(g); bad.b[0] = NaN;
    expect(() => unpack(g, JSON.parse(JSON.stringify(bad)))).toThrow(); expect(JSON.stringify(g)).toBe(was);
  });
  it('codes are easy to read and type', () => { for (let i = 0; i < 200; i++) expect(newCode()).toMatch(/^[A-HJKMNP-Z2-9]{5}$/); expect(cleanCode(' ab-c 23x')).toBe('ABC23'); });
});

describe('a crew on a poor link', () => {
  it('lands everyone on one boat with their own coat, and refuses a fifth', () => {
    const c = crew(4, poor); c.run(200);
    for (const s of c.all) { expect(s.g.crew.map(q => q.id).sort()).toEqual(['a', 'b', 'c', 'd']); expect(new Set(s.g.crew.map(q => q.coat)).size).toBe(4); }
    const e = c.add(); let why = ''; e.onRefused = w => { why = w; }; c.run(120); expect(why).toBe('full'); expect(e.role).toBe('finding');
  });
  it('the friend at the wheel feels no delay, and all see the same trip', () => {
    const c = crew(2, poor), [a, b] = c.all; c.run(150);
    c.run(1, { a: () => ({ press: 'walk' }) }); c.run(60);
    Object.assign(sailor(a.g, 'b')!, { x: 0, z: -0.6 }); c.run(60);
    c.run(1, { b: () => ({ press: 'steer' }) }); expect(sailor(b.g, 'b')!.post).toBe('helm'); // at once, before the host knows
    expect(sailor(a.g, 'b')!.post).toBe('walk'); c.run(60); expect(sailor(a.g, 'b')!.post).toBe('helm'); expect(sailor(b.g, 'b')!.post).toBe('helm');
    // compare the same moment of sea time on both devices
    const seen = new Map<number, [number, number]>(); let worst = 0, jump = 0, last = NaN, count = 0;
    c.run(900, { b: (n, s) => {
      seen.set(Math.round(a.g.t * 60), [a.g.boat.x, a.g.boat.z]);
      const drawn = s.g.boat.x + s.offset.boat.x; if (!Number.isNaN(last)) jump = Math.max(jump, Math.abs(drawn - last)); last = drawn; count++;
      return steer(n, s);
    } });
    const then = b.g, t = Math.round(then.t * 60), pos: [number, number] = [then.boat.x, then.boat.z];
    c.run(60, { b: () => { seen.set(Math.round(a.g.t * 60), [a.g.boat.x, a.g.boat.z]); return {}; } });
    worst = Math.hypot(seen.get(t)![0] - pos[0], seen.get(t)![1] - pos[1]);
    expect(count).toBe(900); expect(worst).toBeLessThan(0.6); expect(jump).toBeLessThan(0.45); expect(a.g.boat.u).toBeGreaterThan(3);
  });
  it('each press counts exactly once', () => {
    const c = crew(2, poor), [a] = c.all; c.run(150); Object.assign(sailor(a.g, 'b')!, { x: -1.2, z: 0.35 }); c.run(80);
    c.run(1, { b: () => ({ press: 'engine' }) }); c.run(80);
    let stoked = 0; const count = () => { for (const s of c.all) if (s !== a) stoked += s.events.splice(0).filter(e => e.is === 'stoke').length; }; count(); stoked = 0;
    for (let i = 0; i < 4; i++) { c.run(1, { b: () => ({ press: 'stoke' }) }); c.run(7); } c.run(80); count();
    expect(stoked).toBe(4); expect(a.events.filter(e => e.is === 'stoke').length).toBe(4);
  });
  it('sails on when the host leaves, loses signal or locks the phone, and takes them back', () => {
    const c = crew(3, poor), a = c.all[0]; c.run(200, { a: steer });
    const [b, d] = a.g.crew.slice(1).map(q => c.all.find(s => s.me === q.id)!); // in the order they came aboard
    const z = b.g.boat.z;
    c.asleep.add(a); c.run(400); expect([b.role, d.role]).toEqual(['host', 'guest']); expect(d.host).toBe(b.me); expect(Math.abs(b.g.boat.z - z)).toBeLessThan(60);
    expect(sailor(b.g, 'a')!.post).toBe('walk'); expect(b.g.job!.seed).toBe(3);
    c.asleep.delete(a); c.run(120); expect(a.role).toBe('guest'); expect(a.host).toBe(b.me); expect(b.g.crew.length).toBe(3);
    c.asleep.add(b); b.leave(); c.run(200); const [h, guest] = a.role === 'host' ? [a, d] : [d, a]; expect(h.role).toBe('host'); expect(guest.role).toBe('guest'); expect(guest.host).toBe(h.me);
    expect(h.g.crew.map(s => s.id).sort()).toEqual(['a', d.me].sort());
  });
  it('two who are both looking find each other, and one alone can lead', () => {
    const hub = new MemoryHub(poor), all = ['x', 'y'].map(id => new Session(hub.join(id), newGame(id), id, false));
    for (let i = 0; i < 600; i++) { for (const s of all) s.step(order()); hub.tick(); }
    expect(all.map(s => s.role)).toEqual(['host', 'guest']); expect(all[1].g.crew.map(s => s.id)).toEqual(['x', 'y']);
    const one = new Session(new MemoryHub().join('z'), newGame('z'), 'z', false); for (let i = 0; i < 900; i++) one.step(order()); expect(one.role).toBe('finding'); one.takeLead(); expect(one.role).toBe('host');
  });
  it('joins even when the first greetings are lost', () => {
    const hub = new MemoryHub(poor), make = (id: string, start: boolean) => { const t = hub.join(id), send = t.send.bind(t); let lose = 2; t.send = (m, to) => { if ((m as { k: string }).k === 'hi' && lose-- > 0) return; send(m, to); }; return new Session(t, newGame(id), id, start); };
    const all = [make('h', true), make('g', false)]; for (let i = 0; i < 400; i++) { for (const s of all) s.step(order()); hub.tick(); }
    expect(all.map(s => s.role)).toEqual(['host', 'guest']);
  });
  it('a player alone after everyone left keeps the boat', () => { const c = crew(2, poor), [a, b] = c.all; c.run(150); c.asleep.add(a); a.leave(); c.run(60); expect(b.role).toBe('host'); expect(b.g.crew.map(s => s.id)).toEqual(['b']); });
  it('stays in step through long rough play by four', () => {
    const c = crew(4, poor); c.run(200); const press = ['walk', 'steer', 'crane', 'lower', 'engine', 'stoke', 'lamp', 'leave'] as const;
    const wild: Move = (n, s) => ({ steer: { throttle: Math.sin(n / 200), steer: Math.sin(n / 97) }, move: { x: Math.sin(n / 60 + s.me.charCodeAt(0)), y: Math.cos(n / 80) }, press: rnd() < 0.02 ? press[Math.floor(rnd() * 8)] : undefined });
    c.run(6000, { a: wild, b: wild, c: wild, d: wild }); c.run(150);
    const at = c.all.map(s => s.g); for (const g of at) { expect(g.crew.map(s => s.post)).toEqual(at[0].crew.map(s => s.post)); expect(Math.hypot(g.boat.x - at[0].boat.x, g.boat.z - at[0].boat.z)).toBeLessThan(1.5); expect(g.job!.loads.map(l => l.at)).toEqual(at[0].job!.loads.map(l => l.at)); }
  });
});
