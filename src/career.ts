// One player's career: coins, experience, ranks and finds. Nothing here decays, and finds never make anyone stronger.
import { flawless, pay, type Job, type JobKind } from './sim/game';
import { TOWERS } from './sim/world';

export interface Rank { name: string; xp: number; /** what it brings */ opens: string }
/** The later ranks of the plan come with the wider sea. */
export const RANKS: Rank[] = [
  { name: 'Deckhand', xp: 0, opens: 'Post rounds, buoy repairs and wrecks' },
  { name: 'Bosun’s Mate', xp: 200, opens: 'Big wrecks, and a mate’s cap' },
  { name: 'Bosun', xp: 900, opens: 'The dark lighthouses, and a bosun’s hat' },
  { name: 'Skipper', xp: 2700, opens: 'Moon Skerry, the last light, and a skipper’s hat' },
];
export const XP: Record<JobKind, number> = { courier: 30, repair: 30, salvage: 70, bigwreck: 110, relight: 200 };
/** The rank that may choose a job. Friends of any rank can come along. */
export const NEEDS: Record<JobKind, number> = { courier: 0, repair: 0, salvage: 0, bigwreck: 1, relight: 2 };
export const rankOf = (xp: number) => RANKS.reduce((r, q, i) => (xp >= q.xp ? i : r), 0);


// --- lighthouses: one after the other, each needs oil, and every other job done brings a can
export const OIL = 3;
/** The rank each lighthouse asks for. */
export const TOWER_RANK = [2, 2, 2, 3];
/** The lighthouse whose turn it is, or -1 when all of them shine. */
export const nextTower = (lit: number) => TOWERS.findIndex((_, i) => !((lit >> i) & 1));

// --- skills: a point for every 500 XP, moved freely at any time. In a crew the best hand in each trade counts.
export const POINT_XP = 500;
export interface Trade { name: string; levels: string[] }
export const TRADES: Trade[] = [
  { name: 'Helm', levels: ['The boat turns tighter', 'The brake bites harder', 'Cargo holds better on deck'] },
  { name: 'Deck', levels: ['The crane works faster', 'The hook grabs from further away', 'A wider green when mending'] },
  { name: 'Engine', levels: ['The fire burns longer', 'Too hot? Steam is back twice as soon', 'A full fire pushes harder'] },
];
export const spent = (c: Career) => c.skill.reduce((a, b) => a + b, 0);
export const points = (c: Career) => Math.floor(c.xp / POINT_XP) - spent(c);
/** Put a point in (+1) or take one back (-1). */
export function train(c: Career, trade: number, by: 1 | -1) { const n = c.skill[trade] + by; if (n >= 0 && n <= TRADES[trade].levels.length && (by < 0 || points(c) > 0)) c.skill[trade] = n; }

// --- the harbour: what the coins rebuild, one bit each. It brings people home and makes nobody stronger.
export const TOWN = [
  { name: 'Quay lanterns', cost: 300, note: 'Warm lights along the water' }, { name: 'Café', cost: 800, note: 'Parasols and warm windows on the quay' }, { name: 'Workshop', cost: 1600, note: 'Smoke from the chimney again' },
  { name: 'Music hall', cost: 3000, note: 'A little tune when you are near' }, { name: 'Big wheel', cost: 5000, note: 'You will see it from far away' },
];
export const isBuilt = (town: number, i: number) => !!((town >> i) & 1);
export function build(c: Career, i: number) { if (!TOWN[i] || isBuilt(c.town, i) || c.coins < TOWN[i].cost) return false; c.coins -= TOWN[i].cost; c.town |= 1 << i; return true; }

export const SLOTS = ['paint', 'flag', 'hat', 'horn', 'pet'] as const;
export type Slot = (typeof SLOTS)[number];
export type Rarity = 'common' | 'uncommon' | 'rare' | 'legendary' | 'rank' | 'start';
export interface Find { id: string; slot: Slot; n: number; name: string; rarity: Rarity; colors?: string[] }
const list = (slot: Slot, all: [string, Rarity, string[]?][]): Find[] => all.map(([name, rarity, colors], n) => ({ id: slot + n, slot, n, name, rarity, colors }));
// paint: the hull from keel to rail · flag: its stripes
export const FINDS: Record<Slot, Find[]> = {
  paint: list('paint', [
    ['Harbour blue', 'start', ['#7c2f2a', '#8d3630', '#1f5673', '#f1e2c3', '#1f5673']], ['Tomato red', 'common', ['#2f3a44', '#3a4752', '#c8452f', '#f1e2c3', '#c8452f']],
    ['Moss green', 'common', ['#5b3a26', '#6b4630', '#4f7a4a', '#f1e2c3', '#3f6540']], ['Sunflower', 'common', ['#26415a', '#2f4d69', '#e9b23a', '#fff3dc', '#26415a']],
    ['Raspberry', 'common', ['#3b2a44', '#4a3555', '#b83e72', '#ffe3ea', '#8d2d58']], ['Black and gold', 'rare', ['#5a3a1a', '#7a4f22', '#1c2026', '#e8b84a', '#1c2026']],
    ['Firefly glow', 'legendary', ['#1a6f6a', '#22908a', '#3fd6c2', '#d8fff2', '#3fd6c2']]]),
  flag: list('flag', [['Harbour red', 'start', ['#c8452f', '#f3e6cc']], ['Sea stripes', 'common', ['#2f6f9f', '#f3f6f8', '#2f6f9f']], ['Lemon and mint', 'common', ['#f2d14a', '#7fce8c']], ['Black and white', 'common', ['#22262c', '#f3f6f8', '#22262c']], ['Sunset', 'common', ['#7a3f8a', '#e8694c', '#ffc873']]]),
  hat: list('hat', [['Rain hood', 'start'], ['Straw hat', 'uncommon'], ['Bobble hat', 'uncommon'], ['Cook’s hat', 'uncommon'], ['Mate’s cap', 'rank'], ['Bosun’s hat', 'rank'], ['Skipper’s hat', 'rank']]),
  horn: list('horn', [['Harbour horn', 'start'], ['Goose honk', 'uncommon'], ['Grand liner', 'uncommon']]),
  pet: list('pet', [['No pet', 'start'], ['Ship’s cat', 'rare'], ['Friendly whale', 'legendary']]),
};
export const ALL = SLOTS.flatMap(s => FINDS[s]), findOf = (id: string) => ALL.find(f => f.id === id);
export const ODDS: [Rarity, number][] = [['legendary', 0.01], ['rare', 0.07], ['uncommon', 0.22], ['common', 0.7]];
/** Rare or better by this many jobs at the latest. */
export const SURE_BY = 10;
export const AGAIN_PAY = 25;
/** Which one of each slot is worn. */
export type Wear = Record<Slot, number>;
export const plain = (): Wear => ({ paint: 0, flag: 0, hat: 0, horn: 0, pet: 0 });
export const wearOf = (a: unknown): Wear => { const w = plain(); if (Array.isArray(a)) SLOTS.forEach((s, i) => { if (FINDS[s][a[i]]) w[s] = a[i]; }); return w; };
export const wearList = (w: Wear) => SLOTS.map(s => w[s]);

/** What friends need to know of someone: looks, skills and their harbour. */
export interface Kit { wear: Wear; skill: number[]; town: number }
export const kitOf = (a: unknown): Kit => { const n = (i: number, max: number) => { const v = Array.isArray(a) ? a[i] : 0; return Number.isInteger(v) && v >= 0 && v <= max ? (v as number) : 0; }; return { wear: wearOf(a), skill: [n(5, 3), n(6, 3), n(7, 3)], town: n(8, (1 << TOWN.length) - 1) }; };
export const kitList = (k: Kit) => [...wearList(k.wear), ...k.skill, k.town];

export interface Career { v: 1; coins: number; xp: number; jobs: number; /** jobs since the last rare find */ dry: number; has: string[]; wear: Wear; tips: string[]; skill: number[]; /** lighthouses and harbour buildings, one bit each */ lit: number; town: number; /** cans for the next lighthouse */ oil: number }
export const newCareer = (): Career => ({ v: 1, coins: 0, xp: 0, jobs: 0, dry: 0, has: [], wear: plain(), tips: [], skill: [0, 0, 0], lit: 0, town: 0, oil: 0 });
const count = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
/** Reads a saved career; whatever makes no sense is left out rather than losing the rest. */
export function readCareer(text: string | null): Career {
  let o: any; try { o = JSON.parse(text ?? ''); } catch { return newCareer(); }
  if (!o || typeof o !== 'object') return newCareer();
  const c: Career = { v: 1, coins: count(o.coins), xp: count(o.xp), jobs: count(o.jobs), dry: count(o.dry), has: [], wear: plain(), tips: Array.isArray(o.tips) ? o.tips.filter((t: unknown) => typeof t === 'string') : [],
    skill: [0, 0, 0], lit: count(o.lit) & ((1 << TOWERS.length) - 1), town: count(o.town) & ((1 << TOWN.length) - 1), oil: Math.min(OIL, count(o.oil)) };
  if (Array.isArray(o.skill)) o.skill.slice(0, 3).forEach((n: unknown, i: number) => { for (let k = Math.min(count(n), 9); k > 0; k--) train(c, i, 1); });
  if (Array.isArray(o.has)) c.has = [...new Set<string>(o.has.filter((id: unknown) => typeof id === 'string' && findOf(id)))];
  for (const s of SLOTS) { const f = FINDS[s][o.wear?.[s]]; if (f && owns(c, f)) c.wear[s] = f.n; }
  return c;
}
export const owns = (c: Career, f: Find) => f.rarity === 'start' || c.has.includes(f.id);

/** One find for a job done. A rarity gives nothing twice until all of it is collected; after that a double is worth coins. */
export function roll(c: Career, rnd: () => number): { find: Find; again: boolean } {
  const sum = c.dry >= SURE_BY - 1 ? 0.08 : 1; let r = rnd() * sum, rarity: Rarity = 'common';
  for (const [name, share] of ODDS) { if (r < share) { rarity = name; break; } r -= share; }
  const all = ALL.filter(f => f.rarity === rarity), fresh = all.filter(f => !owns(c, f)), from = fresh.length ? fresh : all;
  return { find: from[Math.min(from.length - 1, Math.floor(rnd() * from.length))], again: !fresh.length };
}
export interface Reward { coins: number; xp: number; clean: boolean; was: number; rank: number; find: Find; again: boolean; /** skill points gained */ points: number; /** a light now shines in this player's own world, too */ light: number }
/** Pays a finished job into the career. */
export function reward(c: Career, j: Job, rnd: () => number = Math.random): Reward {
  const had = Math.floor(c.xp / POINT_XP), was = rankOf(c.xp), clean = flawless(j), xp = Math.round(XP[j.kind] * (clean ? 1.2 : 1)), { find, again } = roll(c, rnd), coins = pay(j);
  c.coins += coins + (again ? AGAIN_PAY : 0); c.xp += xp; c.jobs++;
  c.dry = find.rarity === 'rare' || find.rarity === 'legendary' ? 0 : c.dry + 1;
  if (!again) c.has.push(find.id);
  // a friend who helps keeps their own oil unless the light is new to them as well
  const light = j.shining && !((c.lit >> j.tower) & 1) ? j.tower : -1;
  if (light >= 0) { c.lit |= 1 << light; c.oil = 0; } else if (j.tower < 0) c.oil = Math.min(OIL, c.oil + 1);
  const rank = rankOf(c.xp);
  for (let i = was + 1; i <= rank; i++) { const id = `hat${i + 3}`; if (!c.has.includes(id)) c.has.push(id); }
  return { coins, xp, clean, was, rank, find, again, points: Math.floor(c.xp / POINT_XP) - had, light };
}
