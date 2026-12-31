// One career on several devices. Each device remembers the career as it last stood in the cloud; what was earned since then is
// added to whatever the cloud holds now. So two devices may both be played offline, and nothing is lost or counted twice.
import { HULLS } from './sim/hulls';
import { AGAIN_PAY, FINDS, newCareer, OIL, rankOf, readCareer, SLOTS, TOWN, type Career } from './career';
import { SignedOut, type Answer, type Cloud, type Shelf } from './net/cloud';

/** The other career plus everything that happened between base and mine. */
export function merge(base: Career, mine: Career, other: Career): Career {
  const plus = (k: 'coins' | 'xp' | 'jobs') => Math.max(0, other[k] + mine[k] - base[k]), pick = <T>(b: T, m: T, o: T) => (m === b ? o : m), bits = (k: 'lit' | 'town') => (other[k] & ~(base[k] & ~mine[k])) | (mine[k] & ~base[k]);
  const list = (b: string[], m: string[], o: string[]) => [...new Set([...o.filter(x => m.includes(x) || !b.includes(x)), ...m.filter(x => !b.includes(x))])];
  const c: Career = { ...other, coins: plus('coins'), xp: plus('xp'), jobs: plus('jobs'), lit: bits('lit'), town: bits('town'), has: list(base.has, mine.has, other.has), tips: list(base.tips, mine.tips, other.tips),
    oil: Math.min(OIL, Math.max(0, other.oil + mine.oil - base.oil)),
    // jobs since the last rare find: starts anew if either device found one
    dry: mine.dry < base.dry + (mine.jobs - base.jobs) ? mine.dry : other.dry + (mine.jobs - base.jobs),
    skill: mine.skill.every((n, i) => n === base.skill[i]) ? [...other.skill] : [...mine.skill], wear: { ...other.wear }, hull: Math.max(mine.hull, other.hull), home: pick(base.home, mine.home, other.home), sea: pick(base.sea, mine.sea, other.sea) };
  for (const s of SLOTS) c.wear[s] = pick(base.wear[s], mine.wear[s], other.wear[s]);
  // paid for on both devices: one of them is paid back
  if (mine.hull > base.hull && other.hull > base.hull) c.coins += HULLS[Math.min(mine.hull, other.hull)].cost;
  TOWN.forEach((t, i) => { if (((mine.town & other.town & ~base.town) >> i) & 1) c.coins += t.cost; });
  c.coins += AGAIN_PAY * mine.has.filter(x => !base.has.includes(x) && other.has.includes(x) && FINDS.hat.find(h => h.id === x)?.rarity !== 'rank').length;
  for (let i = 1; i <= rankOf(c.xp); i++) if (!c.has.includes(`hat${i + 3}`)) c.has.push(`hat${i + 3}`);
  return readCareer(JSON.stringify(c));
}
const same = (a: Career, b: Career) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
const sorted = (c: Career) => ({ ...c, has: [...c.has].sort(), tips: [...c.tips].sort() });

interface Sent { n: number; mine: Career; merged: Career }
/** What a device remembers about an account. `sent`: writes whose answer never came; the mark in the cloud tells if one landed. */
interface Book { uid: string; device: string; n: number; base: Career; sent: Sent[] }
export type State = 'off' | 'saving' | 'saved' | 'waiting' | 'update';
const V = 2;

export class Sync {
  state: State = 'off'; /** something here is not in the cloud yet */ dirty = false; at = 0;
  onState: () => void = () => {};
  private book: Book | null; private busy: Promise<void> | null = null; private again = false;
  constructor(readonly cloud: Cloud, private shelf: Shelf, private load: () => Career, private store: (c: Career) => void, private now = () => Date.now()) {
    this.book = this.open(shelf.get('sync')); if (cloud.login) { this.state = 'waiting'; this.dirty = true; }
  }
  private open(text: string | null): Book | null {
    try { const b = JSON.parse(text ?? 'null'), c = (x: unknown) => readCareer(JSON.stringify(x)); return b?.uid && b.device ? { uid: b.uid, device: b.device, n: Number(b.n) || 0, base: c(b.base), sent: (Array.isArray(b.sent) ? b.sent : []).map((s: Sent) => ({ n: s.n, mine: c(s.mine), merged: c(s.merged) })) } : null; } catch { return null; }
  }
  private keep(career?: Career) { if (career) this.store(career); this.shelf.set('sync', this.book && JSON.stringify(this.book)); }
  private set(s: State) { this.state = s; this.onState(); }

  async enter(name: string, password: string, fresh: boolean): Promise<Answer> {
    const a = await this.cloud.enter(name, password, fresh); if (a !== 'ok') return a;
    const uid = this.cloud.login!.uid;
    if (this.book && this.book.uid !== uid) { // someone else's career is on this device: put it aside whole, never mix the two
      this.shelf.set(`aside.${this.book.uid}`, JSON.stringify({ book: this.book, career: this.load() })); this.book = null;
      let was: any = null; try { was = JSON.parse(this.shelf.get(`aside.${uid}`) ?? 'null'); } catch { /* none */ }
      this.book = was && this.open(JSON.stringify(was.book)); this.shelf.set(`aside.${uid}`, null);
      this.book ??= this.empty(uid); this.keep(was ? readCareer(JSON.stringify(was.career)) : newCareer());
    }
    this.book ??= this.empty(uid); this.keep(); this.dirty = true; await this.run(); return 'ok';
  }
  private empty = (uid: string): Book => ({ uid, device: Math.random().toString(36).slice(2, 10), n: 0, base: newCareer(), sent: [] });
  /** The career stays on this device and goes on belonging to the account. */
  leave() { this.cloud.leave(); this.set('off'); }
  async erase(password: string): Promise<Answer> { await this.busy; const a = await this.cloud.erase(password); if (a === 'ok') { this.book = null; this.keep(); this.set('off'); } return a; }

  /** Brings this device and the cloud together. Calls during a run are answered by one more run after it. */
  run(): Promise<void> {
    if (!this.cloud.login) return Promise.resolve();
    if (this.busy) { this.again = true; return this.busy; }
    const work = async () => {
      do { this.again = false; await this.locked(); } while (this.again && this.state === 'saved');
    };
    return (this.busy = work().finally(() => { this.busy = null; }));
  }
  /** Two tabs of the game share one memory, so they take turns. */
  private locked(): Promise<void> { const l = globalThis.navigator?.locks; return l ? l.request('harbour-lights.sync', async () => { await this.once(); }).then(() => {}) : this.once(); }
  private async once(): Promise<void> {
    this.set('saving');
    try {
      const uid = this.cloud.login?.uid; if (!uid) return this.set('off');
      const text = this.open(this.shelf.get('sync')); if (text?.uid === uid) this.book = text; // the other tab may have been here
      this.book ??= this.empty(uid);
      for (let tries = 0; tries < 6; tries++) {
        const doc = await this.cloud.read(), b = this.book!; let far: any = null;
        if (this.cloud.login?.uid !== uid) return this.set(this.cloud.login ? 'waiting' : 'off');
        if (doc) { try { far = JSON.parse(doc.data); } catch { far = null; } if (far?.v > V) return this.set('update'); }
        const landed = b.sent.find(s => s.n === far?.marks?.[b.device]);
        if (landed) { b.base = landed.merged; b.sent = []; this.keep(merge(landed.mine, this.load(), landed.merged)); }
        const mine = this.load(), there = far && readCareer(JSON.stringify(far.career)), merged = there ? merge(b.base, mine, there) : mine;
        if (there && same(merged, there)) { b.base = there; b.sent = []; this.dirty = false; this.keep(merged); this.at = this.now(); return this.set('saved'); }
        const n = ++b.n, marks = Object.fromEntries([...Object.entries(far?.marks ?? {}).filter(([k]) => k !== b.device).slice(-40), [b.device, n]]);
        b.sent = [...b.sent.slice(-7), { n, mine, merged }]; this.keep();
        if (!await this.cloud.write(JSON.stringify({ v: V, career: merged, marks }), doc?.at ?? null)) continue; // another device was quicker
        const now = this.load(); b.base = merged; b.sent = []; this.dirty = !same(now, mine); this.keep(merge(mine, now, merged)); this.at = this.now(); return this.set('saved');
      }
      this.set('waiting');
    } catch (e) { this.dirty = true; if (e instanceof SignedOut) return this.set('off'); this.set('waiting'); }
  }
}
