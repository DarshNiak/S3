// One crew sailing together. Everyone runs the full rules. The host's result is the truth; the others run a moment
// ahead with their own buttons, so their hands feel no delay, and quietly correct themselves ten times a second.
import { STEP } from '../sim/boat';
import { leave, MAX_CREW, newSailor, sailor, stepGame, type Game, type GameEvent, type Order, type Orders, type Press } from '../sim/game';
import { cleanName, pack, unpack, type Packed } from './pack';
import { kitList, kitOf, type Kit } from '../career';
import type { Link, Transport } from './transport';

/** Raise when messages or rules change, so different versions never sail together by mistake. */
export const PROTOCOL = 5;
const SNAP_EVERY = 6, SEND_EVERY = 4, SILENT = 3, ASLEEP = 4, HISTORY = 120, MAX_LEAD = 100;
const still = (): Order => ({ steer: { throttle: 0, steer: 0 }, move: { x: 0, y: 0 } });
type Nums = [number, number, number, number];
const flat = (o: Order): Nums => [o.steer.throttle, o.steer.steer, o.move.x, o.move.y].map(n => Math.round(n * 1000) / 1000) as Nums;
const limit = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) ? Math.min(1, Math.max(-1, n)) : 0);
const open = (o: unknown): Order => { const [a, b, c, d] = Array.isArray(o) ? o.map(limit) : []; return { steer: { throttle: a ?? 0, steer: b ?? 0 }, move: { x: c ?? 0, y: d ?? 0 } }; };

interface Friend { name: string; order: Order; presses: { n: number; press: Press }[]; n: number; heard: number }
type Msg =
  | { k: 'hi'; name: string; net: number; host: boolean; w: (number | string)[] } | { k: 'wear'; w: (number | string)[] } | { k: 'full' } | { k: 'away' }
  | { k: 'i'; n: number; o: Nums; p: [number, Press][] }
  | { k: 's'; term: number; g: Packed; ack: Record<string, number>; o: Nums; ev: GameEvent[] }
  | { k: 'ping'; x: number; z: number } | { k: 'emote'; e: number };

/** How far what is drawn still is from the truth; fades to nothing. */
export interface Offset { boat: Record<'x' | 'z' | 'y' | 'heading' | 'pitch' | 'roll', number>; hook: { x: number; z: number }; crew: Record<string, { x: number; z: number }> }
const noOffset = (): Offset => ({ boat: { x: 0, z: 0, y: 0, heading: 0, pitch: 0, roll: 0 }, hook: { x: 0, z: 0 }, crew: {} });

export class Session {
  readonly me: string;
  role: 'finding' | 'host' | 'guest';
  host = '';
  offset = noOffset();
  /** what each friend wears and knows; the boat and the harbour are the leader's */
  kits = new Map<string, Kit>(); private mine = kitOf([]);
  /** Things that happened, for sounds and messages. */
  events: GameEvent[] = [];
  onSay: (text: string) => void = () => {};
  onPing: (id: string, x: number, z: number) => void = () => {};
  onEmote: (id: string, e: number) => void = () => {};
  onRefused: (why: 'full' | 'version') => void = () => {};
  private friends = new Map<string, Friend>();
  private n = 0; private past: { n: number; o: Order }[] = []; private unsent: [number, Press][] = [];
  private clock = 0; private lastSnap = 0; private outbox: GameEvent[] = []; private lead = -1; private hostOrder = still(); private hostGone = false; private greeted = -9; private refused = false; private metHost = false; private linked = new Set<string>();

  constructor(private net: Transport, readonly g: Game, private name: string, start: boolean, /** -1 after a reload: a crew that sailed on meanwhile wins */ private term = 0) {
    this.me = net.selfId; this.name = cleanName(name); this.role = start ? 'host' : 'finding';
    const mine = g.crew[0]; g.crew = [Object.assign(mine, { id: this.me, name: this.name })];
    if (start) this.host = this.me;
    net.onJoin = id => { this.linked.add(id); this.hello(id); };
    net.onLeave = id => { this.linked.delete(id); this.gone(id); };
    net.onMessage = (m, from) => { try { this.read(m, from); } catch (e) { console.warn('crew message ignored', e); } };
  }
  /** seconds spent looking for the crew */
  get waited() { return this.role === 'finding' ? this.clock : 0; }
  get link(): Link | null { return this.net.link?.() ?? null; }
  /** Nobody leads (the friend's page was reloaded, or never opened): lead with this boat and take the others aboard. */
  takeLead() {
    if (this.role !== 'finding') return;
    this.role = 'host'; this.host = this.me; this.term = 0;
    for (const [id, f] of [...this.friends]) this.board(id, f.name);
  }
  /** Tell the others what this player wears and knows now. */
  bring(kit: Kit) { this.mine = kit; this.trained(this.me, kit); this.send({ k: 'wear', w: kitList(kit) }); }
  private trained(id: string, kit: Kit) { const s = sailor(this.g, id); if (s) { s.skill = [...kit.skill]; s.hull = kit.hull; } }
  private send(m: Msg, to?: string) { this.net.send(m, to); }
  private hello(id: string) { this.send({ k: 'hi', name: this.name, net: PROTOCOL, host: this.role === 'host', w: kitList(this.mine) }, id); }
  private isAwake(id: string) { const f = this.friends.get(id); return !!f && this.clock - f.heard < 2.5; }

  /** One game step with this player's own order. */
  step(order: Order) {
    const g = this.g; this.n++; this.clock += STEP; if (this.n % 600 === 0) this.bring(this.mine);
    this.past.push({ n: this.n, o: order }); if (this.past.length > HISTORY) this.past.shift();
    if (order.press) this.unsent.push([this.n, order.press]);
    if (this.role === 'finding') { stepGame(g, { [this.me]: order }); this.events.push(...g.events.splice(0)); if (this.n % 60 === 0) this.seek(); return; }
    if (this.role === 'host') {
      const orders: Orders = { [this.me]: order };
      for (const [id, f] of this.friends) {
        const s = sailor(g, id); if (!s) continue;
        if (this.clock - f.heard > ASLEEP) { f.order = still(); if (s.post !== 'walk') leave(g, s); } // phone locked: free the station
        orders[id] = { ...f.order, press: f.presses.shift()?.press };
      }
      stepGame(g, orders);
      const ev = g.events.splice(0); this.events.push(...ev); this.outbox.push(...ev); this.unsent = [];
      if (this.n % SNAP_EVERY === 0 || ev.length) this.snapshot(order);
      if (this.n % 60 === 0) for (const id of this.linked) if (!sailor(g, id)) this.hello(id);
      return;
    }
    stepGame(g, this.orders(order)); g.events = []; // the host tells what really happened
    if (this.n % SEND_EVERY === 0 || order.press) { this.send({ k: 'i', n: this.n, o: flat(order), p: this.unsent }); this.unsent = []; }
    if (!sailor(g, this.me) && this.clock - this.greeted > 1) { this.greeted = this.clock; this.hello(this.host); }
    if (this.hostGone || this.clock - this.lastSnap > SILENT) this.succeed();
  }
  private orders(mine: Order): Orders {
    const o: Orders = {}; for (const [id, f] of this.friends) o[id] = f.order;
    o[this.host] = this.hostOrder; o[this.me] = mine; return o;
  }
  private snapshot(order: Order) {
    const ack: Record<string, number> = {}; for (const [id, f] of this.friends) ack[id] = f.presses.length ? f.presses[0].n - 1 : f.n;
    this.send({ k: 's', term: this.term, g: pack(this.g), ack, o: flat(order), ev: this.outbox }); this.outbox = [];
  }

  /** Looking, and met only others who are looking too: after a while the first of them leads. */
  private seek() {
    for (const id of this.linked) this.hello(id); // again and again: the first one can get lost
    if (this.clock > 5 && !this.metHost && this.friends.size && [...this.friends.keys()].every(id => this.me < id)) this.takeLead();
  }
  private board(from: string, name: string) {
    if (sailor(this.g, from)) return;
    if (this.g.crew.length >= MAX_CREW) { this.friends.delete(from); this.send({ k: 'full' }, from); return; }
    const coat = [0, 1, 2, 3].find(c => !this.g.crew.some(s => s.coat === c)) ?? 0;
    this.g.crew.push(newSailor(from, name, coat)); const kit = this.kits.get(from); if (kit) this.trained(from, kit); this.onSay(`${name} came aboard!`);
    this.snapshot(this.past.at(-1)?.o ?? still());
  }

  /** The host has gone quiet: the first of the crew who is awake takes over, and the trip goes on. */
  private succeed() {
    const next = this.g.crew.map(s => s.id).filter(id => id !== this.host).find(id => id === this.me || this.isAwake(id));
    if (next !== this.me) { if (next || !this.hostGone) return; }
    const old = this.host, left = this.hostGone, was = sailor(this.g, old)?.name;
    this.role = 'host'; this.host = this.me; this.term++; this.hostGone = false; this.outbox = [];
    if (left) this.drop(old);
    else if (!this.friends.has(old)) this.friends.set(old, { name: was ?? '', order: still(), presses: [], n: 0, heard: this.clock });
    for (const f of this.friends.values()) f.presses = [];
    if (was) this.onSay(left ? `${was} went ashore. The trip goes on` : `${was} is away. The trip goes on`);
  }
  private drop(id: string) {
    const s = sailor(this.g, id); this.friends.delete(id); delete this.offset.crew[id];
    if (s) { leave(this.g, s); this.g.crew = this.g.crew.filter(q => q !== s); }
  }
  private gone(id: string) {
    const name = sailor(this.g, id)?.name;
    if (this.role === 'finding') this.metHost = false;
    if (this.role === 'guest' && id === this.host) { this.hostGone = true; this.friends.delete(id); return; }
    if (this.role === 'host') { this.drop(id); if (name) this.onSay(`${name} went ashore`); } else this.friends.delete(id);
  }

  private read(m: Msg, from: string) {
    if (!m || typeof m !== 'object') return;
    const f = this.friends.get(from); if (f) f.heard = this.clock;
    if (m.k === 'hi') {
      if (m.net !== PROTOCOL) { if (this.role === 'finding') this.refuse('version'); else this.onSay('A friend has another version. Reload on both devices'); this.hello(from); return; }
      const name = cleanName(m.name); this.kits.set(from, kitOf(m.w));
      if (f) f.name = name; else this.friends.set(from, { name, order: still(), presses: [], n: 0, heard: this.clock });
      if (m.host) this.metHost = true;
      if (this.role === 'host') this.board(from, name);
    } else if (m.k === 'full') { if (this.role === 'finding') this.refuse('full'); }
    else if (m.k === 'away') { if (this.role === 'guest' && from === this.host) this.lastSnap = -99; else if (f) f.heard = -99; }
    else if (m.k === 'i') {
      if (!f || !Number.isFinite(m.n)) return;
      f.order = open(m.o); f.n = m.n;
      if (this.role === 'host' && Array.isArray(m.p)) for (const [n, press] of m.p.slice(0, 20)) f.presses.push({ n, press });
    } else if (m.k === 's') this.correct(m, from);
    else if (m.k === 'ping') { if (sailor(this.g, from) && Number.isFinite(m.x) && Number.isFinite(m.z)) this.onPing(from, m.x, m.z); }
    else if (m.k === 'wear') { const kit = kitOf(m.w); this.kits.set(from, kit); this.trained(from, kit); }
    else if (m.k === 'emote') { if (sailor(this.g, from) && Number.isInteger(m.e)) this.onEmote(from, m.e); }
  }
  private refuse(why: 'full' | 'version') { if (!this.refused) { this.refused = true; this.onRefused(why); } }

  /** Take over the host's state, then replay what this player did since the host last heard from them. */
  private correct(m: Extract<Msg, { k: 's' }>, from: string) {
    const newer = m.term > this.term || (m.term === this.term && from !== this.host && from < this.host);
    if (this.role === 'finding') { if (!m.g.m.some(s => s[0] === this.me)) return; }
    else if (!newer && (from !== this.host || m.term !== this.term)) return;
    const g = this.g, fresh = this.role !== 'guest' || from !== this.host;
    const was = { t: Math.round(g.t * 60), boat: { ...g.boat }, hook: { x: g.crane.px, z: g.crane.pz }, crew: g.crew.map(s => ({ id: s.id, x: s.x, z: s.z })) };
    unpack(g, m.g); // throws before it changes anything
    if (this.role === 'host') this.onSay(`${sailor(g, from)?.name ?? 'A friend'} is leading now`);
    if (this.role === 'finding') this.onSay('You are aboard!');
    this.role = 'guest'; this.host = from; this.term = m.term; this.lastSnap = this.clock; this.hostGone = false; this.hostOrder = open(m.o);
    const ack = m.ack?.[this.me] ?? this.n;
    // how far ahead to run: as long as a message takes there and back, changed one step at a time so the sea never jumps
    const want = Math.min(MAX_LEAD, Math.max(0, this.n - ack)); this.lead = fresh || this.lead < 0 ? want : this.lead + (want - this.lead) * 0.1;
    let run = was.t - m.g.t;
    if (fresh || Math.abs(run - this.lead) > 30) run = Math.round(this.lead); else if (run < this.lead - 2) run++; else if (run > this.lead + 2) run--;
    run = Math.min(MAX_LEAD, Math.max(0, run));
    const late = this.past.filter(p => p.n > ack && p.n <= this.n - run && p.o.press).map(p => p.o.press!);
    for (let i = 0; i < run; i++) {
      const p = this.past.find(q => q.n === this.n - run + 1 + i), o = p?.o ?? still(), press = p && p.n > ack ? o.press : undefined;
      if (press) late.push(press);
      stepGame(g, this.orders({ ...o, press: late.shift() }));
    }
    g.events = []; if (Array.isArray(m.ev)) this.events.push(...m.ev);
    // draw on from where things were, and let the difference fade
    const off = this.offset; if (fresh) { this.offset = noOffset(); return; }
    for (const k of Object.keys(off.boat) as (keyof Offset['boat'])[]) off.boat[k] += was.boat[k] - g.boat[k];
    off.hook.x += was.hook.x - g.crane.px; off.hook.z += was.hook.z - g.crane.pz;
    for (const s of g.crew) { const w = was.crew.find(q => q.id === s.id); if (!w) continue; const o = (off.crew[s.id] ??= { x: 0, z: 0 }); o.x += w.x - s.x; o.z += w.z - s.z; if (Math.hypot(o.x, o.z) > 2) o.x = o.z = 0; }
    if (Math.hypot(off.boat.x, off.boat.z) > 12) this.offset = noOffset();
  }
  /** Once a frame: let the drawn picture settle onto the truth. */
  settle(dt: number) {
    const k = Math.exp(-dt * 7), o = this.offset;
    for (const p of [o.boat, o.hook, ...Object.values(o.crew)]) for (const key in p) (p as Record<string, number>)[key] *= k;
  }
  ping(x: number, z: number) { this.send({ k: 'ping', x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10 }); this.onPing(this.me, x, z); }
  emote(e: number) { this.send({ k: 'emote', e }); this.onEmote(this.me, e); }
  /** The page is hidden: a phone stops the game then, so let someone else lead at once. */
  away() { this.send({ k: 'away' }); }
  /** Leave, and keep the boat and job for oneself. */
  leave() { this.net.leave(); this.g.crew = this.g.crew.filter(s => s.id === this.me); if (!this.g.crew.length) this.g.crew = [newSailor(this.me, this.name, 0, 'helm')]; this.friends.clear(); }
}
