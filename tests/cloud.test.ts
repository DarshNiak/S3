import { describe, expect, it } from 'vitest';
import { newCareer, readCareer, reward, TOWN, type Career } from '../src/career';
import { readComfort } from '../src/comfort';
import { Cloud, type Shelf } from '../src/net/cloud';
import type { CloudConfig } from '../src/net/cloud-config';
import { merge, Sync } from '../src/sync';
import { newJob, random } from '../src/sim/game';

// With EMULATOR=1 the same tests talk to Google's own Firebase emulators, rules and all (npx firebase emulators:start).
const live = !!process.env.EMULATOR, cfg: CloudConfig = live ? { apiKey: 'demo', projectId: 'demo-harbour', auth: 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1', token: 'http://127.0.0.1:9099/securetoken.googleapis.com/v1', store: 'http://127.0.0.1:8080/v1' } : { apiKey: 'k', projectId: 'p' };
/** Just enough of Firebase to play against. */
function fake() {
  const users = new Map<string, { uid: string; pass: string }>(), docs = new Map<string, { data: string; at: string }>(); let clock = 0;
  const say = (status: number, body: unknown) => new Response(JSON.stringify(body), { status }), no = (status: number, message: string) => say(status, { error: { message, status: message } });
  return (async (u: string, i: RequestInit = {}) => {
    const url = new URL(u), body = i.body && String(i.body).startsWith('{') ? JSON.parse(String(i.body)) : null, give = (uid: string) => say(200, { localId: uid, idToken: `id-${uid}`, refreshToken: `re-${uid}`, expiresIn: '3600' });
    if (url.pathname.endsWith(':signUp')) { if (users.has(body.email)) return no(400, 'EMAIL_EXISTS'); const uid = `u${users.size}${Math.random()}`; users.set(body.email, { uid, pass: body.password }); return give(uid); }
    if (url.pathname.endsWith(':signInWithPassword')) { const q = users.get(body.email); return q?.pass === body.password ? give(q!.uid) : no(400, 'INVALID_LOGIN_CREDENTIALS'); }
    if (url.pathname.endsWith(':delete')) { for (const [k, q] of users) if (`id-${q.uid}` === body.idToken) users.delete(k); return say(200, {}); }
    if (url.pathname.endsWith('/token')) { const uid = new URLSearchParams(String(i.body)).get('refresh_token')!.slice(3); return [...users.values()].some(q => q.uid === uid) ? say(200, { id_token: `id-${uid}`, refresh_token: `re-${uid}`, expires_in: '3600' }) : no(400, 'USER_NOT_FOUND'); }
    const w = body?.writes?.[0], uid = (w ? w.update.name : url.pathname).split('/').pop()!, d = docs.get(uid); if ((i.headers as any).authorization !== `Bearer id-${uid}`) return no(403, 'PERMISSION_DENIED');
    if (i.method === 'GET') return d ? say(200, { fields: { data: { stringValue: d.data } }, updateTime: d.at }) : no(404, 'NOT_FOUND');
    if (i.method === 'DELETE') { docs.delete(uid); return say(200, {}); }
    const at = w.currentDocument.updateTime; if (at ? d?.at !== at : d) return no(at ? 400 : 409, at ? 'FAILED_PRECONDITION' : 'ALREADY_EXISTS');
    docs.set(uid, { data: w.update.fields.data.stringValue, at: `t${++clock}` }); return say(200, {});
  }) as typeof fetch;
}
let count = 0; const someone = () => `sailor${Date.now() % 1e6}${count++}`;
/** One phone or laptop: its memory, its career, and a line that can be cut. */
function device(net: typeof fetch) {
  const mem = new Map<string, string>(), d = { mem, line: 'ok' as 'ok' | 'cut' | 'deaf', c: newCareer(), sync: null as unknown as Sync, hook: null as null | (() => void) };
  const shelf: Shelf = { get: k => mem.get(k) ?? null, set: (k, t) => { if (t === null) mem.delete(k); else mem.set(k, t); } };
  const go = (async (u: any, i: any) => { if (d.line === 'cut') throw new TypeError('offline'); const r = await net(u, i); if (d.line === 'deaf' && String(u).endsWith(':commit')) throw new TypeError('the answer got lost'); if (i?.method === 'GET') { const h = d.hook; d.hook = null; h?.(); } return r; }) as typeof fetch;
  const start = () => { d.sync = new Sync(new Cloud(cfg, shelf, go), shelf, () => readCareer(JSON.stringify(d.c)), c => { d.c = c; }); }; start();
  return Object.assign(d, { start, job: (n = 1) => { for (let i = 0; i < n; i++) { const j = newJob(i + 1, 'courier'); j.loads.forEach(l => { l.at = 'home'; }); j.done = true; reward(d.c, j, random(count++)); } } });
}
const net = live ? fetch : fake(), PASS = 'eight-bells';

describe('two careers become one', () => {
  const full = (): Career => { const c = newCareer(); const rnd = random(3); for (let i = 0; i < 40; i++) { const j = newJob(i, 'salvage'); j.loads.forEach(l => { l.at = 'home'; }); j.done = true; reward(c, j, rnd); } c.skill = [1, 2, 0]; c.town = 3; c.lit = 1; c.wear.paint = 1; return readCareer(JSON.stringify(c)); };
  it('changes nothing where only one side moved', () => { const a = newCareer(), b = full(); expect(merge(a, b, a)).toEqual(b); expect(merge(b, b, b)).toEqual(b); expect(merge(a, a, b)).toEqual(b); });
  it('adds what both earned, and pays back what both bought', () => {
    const base = { ...newCareer(), coins: 1000, xp: 100, jobs: 3, oil: 1 }, a = { ...base, coins: 1000 - TOWN[0].cost + 50, town: 1, xp: 160, jobs: 5, oil: 2, has: ['paint1'] }, b = { ...base, coins: 1000 - TOWN[0].cost + 70, town: 1, xp: 230, jobs: 6, oil: 2, has: ['paint1', 'hat4', 'pet1'], dry: 0 };
    const c = merge(base, a, b); expect(c).toMatchObject({ coins: 1000 - TOWN[0].cost + 120 + 25, xp: 290, jobs: 8, town: 1, oil: 3 }); expect([...c.has].sort()).toEqual(['hat4', 'paint1', 'pet1']); expect(merge(base, b, a).coins).toBe(c.coins);
  });
  it('gives the hat of a rank reached only together', () => { const base = { ...newCareer(), xp: 100 }; expect(merge(base, { ...base, xp: 160 }, { ...base, xp: 170 }).has).toContain('hat4'); });
  it('keeps the oil honest when one of them relit a lighthouse', () => { const base = { ...newCareer(), xp: 1000, oil: 3 }; expect(merge(base, { ...base, oil: 0, lit: 1 }, base)).toMatchObject({ oil: 0, lit: 1 }); expect(merge(base, base, { ...base, oil: 0, lit: 1 })).toMatchObject({ oil: 0, lit: 1 }); });
  it('never spends more skill points than there are', () => { const base = { ...newCareer(), xp: 1000 }, c = merge(base, { ...base, skill: [2, 0, 0] }, { ...base, skill: [0, 2, 0] }); expect(c.skill).toEqual([2, 0, 0]); });
  it('lets the tips be shown again', () => { const base = { ...newCareer(), tips: ['winch', 'lamp'] }; expect(merge(base, { ...base, tips: [] }, { ...base, tips: ['winch', 'lamp', 'climb'] }).tips).toEqual(['climb']); });
});

describe(`a career on two devices${live ? ' (Firebase emulator)' : ''}`, () => {
  it('moves from the phone to the laptop and back with nothing lost', async () => {
    const a = device(net), b = device(net), name = someone(); a.job(5); a.c.wear.flag = 0; const was = a.c;
    expect(await a.sync.enter(name, PASS, true)).toBe('ok'); expect(a.sync.state).toBe('saved'); expect(a.c).toEqual(was);
    expect(await b.sync.enter(` ${name.toUpperCase()} `, PASS, false)).toBe('ok'); expect(b.c).toEqual(readCareer(JSON.stringify(was)));
    b.job(2); await b.sync.run(); await a.sync.run(); expect(a.c.jobs).toBe(7); expect(a.c.coins).toBe(b.c.coins);
  });
  it('adds up jobs done on both while offline, each once', async () => {
    const a = device(net), b = device(net), name = someone(); a.job(2); await a.sync.enter(name, PASS, true); await b.sync.enter(name, PASS, false); const from = a.c.xp;
    a.line = b.line = 'cut'; a.job(3); b.job(4); await a.sync.run(); expect(a.sync.state).toBe('waiting'); expect(a.sync.dirty).toBe(true); const sum = a.c.xp + b.c.xp - from;
    a.start(); a.line = b.line = 'ok'; await a.sync.run(); await b.sync.run(); await a.sync.run(); await a.sync.run(); expect([a.c.jobs, b.c.jobs]).toEqual([9, 9]); expect([a.c.xp, b.c.xp]).toEqual([sum, sum]);
  });
  it('joins two careers that were begun apart', async () => { const a = device(net), b = device(net), name = someone(); a.job(3); b.job(2); await a.sync.enter(name, PASS, true); await b.sync.enter(name, PASS, false); await a.sync.run(); expect(a.c.jobs).toBe(5); expect(a.c.xp).toBe(b.c.xp); });
  it('counts nothing twice when the answer to a save gets lost', async () => {
    const a = device(net), b = device(net), name = someone(); a.job(1); await a.sync.enter(name, PASS, true); a.job(2); a.line = 'deaf'; await a.sync.run(); expect(a.sync.state).toBe('waiting'); a.job(1); await a.sync.run(); a.start();
    a.line = 'ok'; await b.sync.enter(name, PASS, false); b.job(1); await b.sync.run(); await a.sync.run(); await b.sync.run(); expect([a.c.jobs, b.c.jobs]).toEqual([5, 5]); expect(a.c.xp).toBe(b.c.xp);
  });
  it('keeps what is earned during a save, and gives way to a quicker device', async () => {
    const a = device(net), b = device(net), name = someone(); await a.sync.enter(name, PASS, true); await b.sync.enter(name, PASS, false); a.job(1); b.job(1);
    let other: Promise<void> | null = null; a.hook = () => { a.job(1); }; await a.sync.run(); expect(a.c.jobs).toBe(2);
    await Promise.all([a.sync.run(), b.sync.run()]); a.job(1); b.job(1); other = Promise.all([a.sync.run(), b.sync.run()]).then(() => {}); await other; await a.sync.run(); await b.sync.run(); await a.sync.run(); expect([a.c.jobs, b.c.jobs]).toEqual([5, 5]);
  });
  it('never mixes two people on one device', async () => {
    const a = device(net), one = someone(), two = someone(); a.job(3); await a.sync.enter(one, PASS, true); a.sync.leave(); expect(a.sync.state).toBe('off'); a.job(1);
    await a.sync.enter(two, PASS, true); expect(a.c.jobs).toBe(0); a.job(1); await a.sync.run(); a.sync.leave(); await a.sync.enter(one, PASS, false); expect(a.c.jobs).toBe(4); a.sync.leave(); await a.sync.enter(two, PASS, false); expect(a.c.jobs).toBe(1);
  });
  it('says what is wrong with a name or password', async () => { const a = device(net), name = someone(); expect(await a.sync.enter(name, PASS, false)).toBe('wrong'); expect(await a.sync.enter(name, PASS, true)).toBe('ok'); const b = device(net); expect(await b.sync.enter(name, PASS, true)).toBe('taken'); expect(await b.sync.enter(name, 'not-this-one', false)).toBe('wrong'); b.line = 'cut'; expect(await b.sync.enter(name, PASS, false)).toBe('offline'); expect(b.sync.cloud.login).toBeNull(); });
  it('is only for its owner', async () => {
    const a = device(net), b = device(net); await a.sync.enter(someone(), PASS, true); await b.sync.enter(someone(), PASS, true); const uid = a.sync.cloud.login!.uid;
    b.sync.cloud.login!.uid = uid; await expect(b.sync.cloud.read()).rejects.toThrow('403'); await expect(b.sync.cloud.write('{}', null)).rejects.toThrow('403');
  });
  it('goes away for good when asked, and the career stays here', async () => {
    const a = device(net), b = device(net), name = someone(); a.job(2); await a.sync.enter(name, PASS, true); await b.sync.enter(name, PASS, false); expect(await a.sync.erase('not-this-one')).toBe('wrong'); expect(await a.sync.erase(PASS)).toBe('ok'); expect(a.c.jobs).toBe(2);
    expect(await a.sync.enter(name, PASS, false)).toBe('wrong'); b.start(); await b.sync.run(); expect(b.sync.state).toBe('off'); expect(b.c.jobs).toBe(2);
    expect(await a.sync.enter(name, PASS, true)).toBe('ok'); expect(a.c.jobs).toBe(2);
  });
  it('does not write over the save of a newer game', async () => { const a = device(net); await a.sync.enter(someone(), PASS, true); const d = (await a.sync.cloud.read())!; const newer = JSON.stringify({ ...JSON.parse(d.data), v: 2 }); await a.sync.cloud.write(newer, d.at); a.job(1); await a.sync.run(); expect(a.sync.state).toBe('update'); expect((await a.sync.cloud.read())!.data).toBe(newer); });
});

describe('comfort settings', () => {
  it('survive a reload, and nonsense means the usual', () => { const c = { text: 2, calm: true, clear: true, hand: 'left' as const, vol: [0.5, 0, 1] as [number, number, number] }; expect(readComfort(JSON.stringify(c))).toEqual(c); const usual = { text: 0, calm: null, clear: false, hand: 'both', vol: [1, 1, 1] }; for (const bad of [null, '{', '7', '{"text":9,"hand":"foot","vol":[2,"x"]}']) expect(readComfort(bad)).toEqual(usual); });
});
