// What stands in the sea: the home harbour, islands, buoys, the places a wreck can lie, and 24 dark lighthouses in six regions.
// Each lighthouse guards its own waters: fog lies there until it shines again, and only then do jobs lead there.
// The home waters are drawn by hand. The five regions round them grow from fixed numbers, and the uncharted waters from a word that
// friends can share. Things are only ever added at the end of these lists: saved trips and messages count on their places.
import { random, seedOf } from './random';

export interface Rock { x: number; z: number; r: number }
export interface Spot { x: number; z: number }
/** The waters something lies in: a lighthouse's number, or none for the home waters. */
export interface Far { water?: number; /** which part of the sea: none for the home waters */ region?: number }

export interface Tower extends Rock { name: string; /** its fog bank */ fog: Rock }
export const TOWERS: (Tower & Far)[] = [
  { name: 'Candle Rock', x: -70, z: 330, r: 18, fog: { x: -70, z: 430, r: 150 } }, { name: 'Owl Tower', x: 470, z: 90, r: 18, fog: { x: 480, z: 90, r: 170 } },
  { name: 'Whistle Point', x: -520, z: -60, r: 18, fog: { x: -520, z: -60, r: 180 } }, { name: 'Moon Skerry', x: 90, z: -620, r: 18, fog: { x: 90, z: -610, r: 200 } },
];
export const LIGHTHOUSE: Rock = TOWERS[0];
export const LIGHTS = 24, ALL_LIT = (1 << LIGHTS) - 1;
/** The `water` of the uncharted sea: one more bit after the lighthouses, set when the leader may go there. */
export const UNCHARTED = LIGHTS, OPEN_SEA = 1 << UNCHARTED;
export const regionOf = (p: Far) => p.region ?? 0;
/** Can jobs lead there, with these lighthouses lit (one bit each)? */
export const isOpen = (p: Far, lit: number) => p.water === undefined || !!((lit >> p.water) & 1);
export const HARBOUR: Rock = { x: 0, z: -36, r: 23 };
/** The pier, on the boat's left as it lies at home. */
export const PIER = { x: 6.2, z0: -15, z1: 5 };
const pier: Rock[] = Array.from({ length: 9 }, (_, i) => ({ x: PIER.x, z: PIER.z0 + i * 2.5, r: 1.3 }));
/** Stop here to unload. */
export const QUAY = { x: 0, z: 0, r: 10 };
/** Small islands with a hut: the post goes there. Anywhere close to the shore will do to stop. */
export const ISLES: (Rock & Far & { name: string })[] = [
  { name: 'Puffin Isle', x: 132, z: 215, r: 11 }, { name: 'Kettle Island', x: -118, z: -62, r: 12 }, { name: 'Goat Rock', x: 112, z: -112, r: 10 }, { name: 'Far Biscuit', x: -205, z: 215, r: 12 },
  { name: 'Lost Sock Isle', x: -150, z: 480, r: 11, water: 0 }, { name: 'Lemon Key', x: 560, z: 30, r: 11, water: 1 }, { name: 'Turnip Island', x: -600, z: 20, r: 12, water: 2 }, { name: 'Quiet Isle', x: 190, z: -680, r: 11, water: 3 },
];
export interface Place extends Far { name: string; dock: Rock; /** the lighthouse that stands here */ tower?: number; /** the island, counted in ISLES */ isle?: number }
export const PLACES: Place[] = [
  { name: 'the harbour', dock: QUAY }, ...ISLES.map((i, n) => ({ name: i.name, dock: { x: i.x, z: i.z, r: i.r + 12 }, water: i.water, isle: n })),
  ...TOWERS.map((t, i) => ({ name: t.name, dock: { x: t.x, z: t.z, r: t.r + 12 }, water: i, tower: i })),
];
/** Where a lighthouse stands among the places. */
export const towerPlace = (tower: number) => PLACES.findIndex(p => p.tower === tower);
/** Bare rocks in the fog: someone at the bow should call them out. */
export const SKERRIES: (Rock & Far)[] = [
  { x: -118, z: 300, r: 4 }, { x: -20, z: 300, r: 3.5 }, { x: -130, z: 400, r: 4 }, { x: 40, z: 400, r: 4 }, { x: 430, z: 50, r: 4 }, { x: 440, z: 140, r: 4.5 }, { x: 520, z: 110, r: 4 }, { x: 500, z: 40, r: 4 },
  { x: -470, z: -90, r: 4.5 }, { x: -480, z: -10, r: 4 }, { x: -560, z: -20, r: 4 }, { x: -540, z: -120, r: 4 }, { x: 50, z: -570, r: 4.5 }, { x: 130, z: -560, r: 4 }, { x: 60, z: -670, r: 4 }, { x: 150, z: -640, r: 4 },
];
export const ROCKS: Rock[] = [...TOWERS, HARBOUR, ...pier, ...ISLES, ...SKERRIES];
export const SITES: (Spot & Far)[] = [{ x: -165, z: 120 }, { x: 175, z: 130 }, { x: 70, z: 285 }, { x: -230, z: -20 }, { x: 215, z: -40 }, { x: 20, z: 470, water: 0 }, { x: 400, z: 170, water: 1 }, { x: -440, z: -150, water: 2 }, { x: -20, z: -540, water: 3 }];
export const WRECK_R = 5;
export const BUOYS: (Spot & Far)[] = [{ x: 14, z: 60 }, { x: -22, z: 130 }, { x: 12, z: 205 }, { x: -90, z: 60 }, { x: 95, z: 100 }, { x: 120, z: 30 }, { x: -60, z: 215 }, { x: -120, z: 25 },
  { x: -70, z: 395, water: 0 }, { x: 0, z: 400, water: 0 }, { x: 470, z: 20, water: 1 }, { x: 540, z: 150, water: 1 }, { x: -450, z: -20, water: 2 }, { x: -590, z: -120, water: 2 }, { x: 90, z: -520, water: 3 }, { x: 170, z: -570, water: 3 }];
/** Past this distance from the middle a current brings the boat back. */
export const EDGE = 2050;

// ---------------------------------------------------------------- the wider sea
export interface Region extends Rock { name: string; /** how much higher its waves stand while all its lights are dark */ rough: number; /** the harbour jobs start from: a number in PLACES */ port: number; /** its lighthouses, by number */ lights: number[]; ice?: boolean }
const AWAY = 1400, WIDE = 370;
const at = (deg: number) => ({ x: Math.round(Math.sin((deg * Math.PI) / 180) * AWAY), z: Math.round(Math.cos((deg * Math.PI) / 180) * AWAY), r: WIDE });
export const REGIONS: Region[] = [
  { name: 'Home waters', x: 0, z: 0, r: 800, rough: 0, port: 0, lights: [0, 1, 2, 3] },
  { name: 'Amber Reach', ...at(60), rough: 0.3, port: 0, lights: [] }, { name: 'Slate Teeth', ...at(300), rough: 0.5, port: 0, lights: [] }, { name: 'Whale Deep', ...at(120), rough: 0.75, port: 0, lights: [] },
  { name: 'Thunder Shelf', ...at(240), rough: 1, port: 0, lights: [] }, { name: 'Frozen North', ...at(0), rough: 0.15, port: 0, lights: [], ice: true }, { name: 'Uncharted waters', ...at(180), rough: 0.5, port: 0, lights: [] },
];
export const WILD = REGIONS.length - 1;
/** Fields of floes: only an icebreaker keeps its speed there. */
export const ICE: Rock[] = [];

/** Something to place: r is its body, air the free water it wants around it. */
interface Body extends Rock { air: number }
interface Sketch { towers: Tower[]; isles: Rock[]; sites: Rock[]; buoys: Rock[]; skerries: Rock[]; /** the lighthouse of its region (0…3) each thing belongs to; those in open water to the first */ of: Record<'isles' | 'sites' | 'buoys' | 'skerries', number[]> }
/** Lays out one region. Its first lighthouse stands on the side that faces home, and a harbour in the middle. */
function sketch(c: Rock, seed: number, towers: number, want: { isles: number; sites: number; buoys: number; skerries: number }): Sketch {
  const rnd = random(seed), all: Body[] = [], out: Sketch = { towers: [], isles: [], sites: [], buoys: [], skerries: [], of: { isles: [], sites: [], buoys: [], skerries: [] } }, home = Math.atan2(-c.x, -c.z);
  for (let k = 0; k < towers; k++) {
    const a = home + [0, 1, 3, 2][k] * (Math.PI / 2) + (rnd() - 0.5) * 0.22, d = 228 + rnd() * 20, x = Math.round(c.x + Math.sin(a) * d), z = Math.round(c.z + Math.cos(a) * d), f = { x: Math.round(x + (rnd() - 0.5) * 30), z: Math.round(z + (rnd() - 0.5) * 30), r: 124 };
    out.towers.push({ name: '', x, z, r: 18, fog: f }); all.push({ x, z, r: 18, air: 16 });
  }
  /** The best of many tries: free water round it, and either inside one fog bank or outside all of them. */
  const put = (r: number, air: number, fog: number, within: Rock): Body => {
    let best: Body | null = null, most = -1e9;
    for (let n = 0; n < 240 && most < 0; n++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * within.r, x = Math.round(within.x + Math.sin(a) * d), z = Math.round(within.z + Math.cos(a) * d);
      let free = 0; for (const q of all) free = Math.min(free, Math.hypot(q.x - x, q.z - z) - q.r - r - Math.max(q.air, air));
      out.towers.forEach((t, i) => { const e = Math.hypot(t.fog.x - x, t.fog.z - z) - t.fog.r; free = Math.min(free, i === fog ? -e - 10 : e - 6); });
      if (free > most) { most = free; best = { x, z, r, air }; }
    }
    all.push(best!); return best!;
  };
  const add = (what: 'isles' | 'sites' | 'buoys' | 'skerries', r: number, air: number, fog: number, within: Rock) => { const b = put(r, air, fog, within); out[what].push({ x: b.x, z: b.z, r }); out.of[what].push(Math.max(0, fog)); };
  add('isles', 12, 36, -1, { ...c, r: 40 });
  const inFog = (i: number, of: number, open: number) => (towers && i >= open ? (i - open) % of + (4 - of) : -1), where = (f: number) => (f < 0 ? c : out.towers[f].fog);
  for (let i = 1; i < want.isles; i++) { const f = inFog(i, 3, 4); add('isles', 10 + Math.floor(rnd() * 3), 36, f, where(f)); }
  for (let i = 0; i < want.sites; i++) { const f = inFog(i, 3, 3); add('sites', WRECK_R, 30, f, where(f)); }
  for (let i = 0; i < want.buoys; i++) { const f = inFog(i, 3, 5); add('buoys', 1, 9, f, where(f)); }
  for (let i = 0; i < want.skerries; i++) { const f = inFog(i, 4, 6); add('skerries', 3.5 + Math.round(rnd() * 3) / 2, 11, f, where(f)); }
  return out;
}

const NAMES: { lights: string[]; isles: string[]; seed: number }[] = [
  { seed: 11, lights: ['Honey Light', 'Marigold Tower', 'Copper Point', 'Old Toffee'], isles: ['Amberport', 'Peach Isle', 'Sandal Key', 'Custard Bank', 'Pancake Isle', 'Lizard Rock', 'Drum Island'] },
  { seed: 12, lights: ['Raven Light', 'Splinter Rock', 'Grey Molar', 'Crooked Candle'], isles: ['Flint Haven', 'Thimble Isle', 'Crow’s Table', 'Button Rock', 'Chimney Isle', 'Old Anvil', 'Pocket Island'] },
  { seed: 13, lights: ['Humpback Light', 'Blue Lantern', 'Barnacle Tower', 'Echo Point'], isles: ['Whale’s Rest', 'Bubble Isle', 'Harp Island', 'Spout Rock', 'Mussel Key', 'Teapot Isle', 'Long Nap'] },
  { seed: 14, lights: ['Drumbeat Light', 'Fork Tower', 'Rumble Point', 'Stormglass'], isles: ['Port Umbrella', 'Soggy Boot', 'Kite Island', 'Weathercock', 'Tin Roof', 'Puddle Isle', 'Loud Rock'] },
  { seed: 15, lights: ['Icicle Light', 'Bear Tower', 'Snowglobe', 'Last Lantern'], isles: ['Mitten Harbour', 'Walrus Rock', 'Sleigh Isle', 'Marshmallow', 'Cold Toe', 'Scarf Island', 'Igloo Isle'] },
];
const FULL = { isles: 7, sites: 6, buoys: 11, skerries: 14 }, FREE = { isles: 8, sites: 7, buoys: 11, skerries: 10 };
NAMES.forEach((n, k) => {
  const region = k + 1, q = REGIONS[region], first = TOWERS.length, s = sketch(q, n.seed, 4, FULL), water = (of: number) => first + of;
  s.isles.forEach((p, i) => { const isle = ISLES.length, far = { water: water(s.of.isles[i]), region }; ISLES.push({ name: n.isles[i], ...p, ...far }); if (!i) q.port = PLACES.length; PLACES.push({ name: n.isles[i], dock: { x: p.x, z: p.z, r: p.r + 12 }, ...far, isle }); });
  s.towers.forEach((t, i) => { const far = { water: first + i, region }; q.lights.push(first + i); TOWERS.push({ ...t, name: n.lights[i], ...far }); PLACES.push({ name: n.lights[i], dock: { x: t.x, z: t.z, r: t.r + 12 }, ...far, tower: first + i }); });
  s.sites.forEach((p, i) => SITES.push({ x: p.x, z: p.z, water: water(s.of.sites[i]), region })); s.buoys.forEach((p, i) => BUOYS.push({ x: p.x, z: p.z, water: water(s.of.buoys[i]), region })); s.skerries.forEach(p => SKERRIES.push({ ...p, region }));
  if (q.ice) { const rnd = random(77); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + rnd() * 0.4, d = i % 2 ? 330 + rnd() * 40 : 130 + rnd() * 40; ICE.push({ x: Math.round(q.x + Math.sin(a) * d), z: Math.round(q.z + Math.cos(a) * d), r: 48 + Math.round(rnd() * 22) }); } }
});

// ---------------------------------------------------------------- uncharted waters
const isles0 = ISLES.length, places0 = PLACES.length, sites0 = SITES.length, buoys0 = BUOYS.length, skerries0 = SKERRIES.length;
const HOW = ['Hidden', 'Sleepy', 'Lucky', 'Whistling', 'Velvet', 'Wobbly', 'Golden', 'Forgotten', 'Singing', 'Upside', 'Midnight', 'Marble', 'Tangled', 'Polite', 'Silver', 'Hungry'], WHAT = ['Parrot', 'Kettle', 'Turtle', 'Slipper', 'Cactus', 'Fiddle', 'Mango', 'Lantern', 'Badger', 'Pebble', 'Comet', 'Pickle', 'Trumpet', 'Otter', 'Compass', 'Muffin'];
/** A word for the uncharted sea as people type it: capitals and digits, at most ten. */
export const cleanSea = (s: unknown) => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'HARBOUR';
let drawn = '';
/** The word the uncharted waters are drawn from now. */
export const seaWord = () => drawn;
/** Draws the uncharted waters anew. The same word gives everyone the same islands. */
export function chart(word: string) {
  const w = cleanSea(word); if (w === drawn) return;
  const first = !drawn; drawn = w;
  const seed = seedOf(w), rnd = random(seed ^ 0x5ea), s = sketch(REGIONS[WILD], seed, 0, FREE), far = { water: UNCHARTED, region: WILD }, how = [...HOW], what = [...WHAT], pick = (a: string[]) => a.splice(Math.floor(rnd() * a.length), 1)[0];
  const set = <T>(all: T[], i: number, v: T) => { if (first) all.push(v); else all[i] = v; };
  s.isles.forEach((p, i) => { const name = `${pick(how)} ${pick(what)}`; set(ISLES, isles0 + i, { name, ...p, ...far }); set(PLACES, places0 + i, { name, dock: { x: p.x, z: p.z, r: p.r + 12 }, ...far, isle: isles0 + i }); });
  s.sites.forEach((p, i) => set(SITES, sites0 + i, { x: p.x, z: p.z, ...far })); s.buoys.forEach((p, i) => set(BUOYS, buoys0 + i, { x: p.x, z: p.z, ...far })); s.skerries.forEach((p, i) => set(SKERRIES, skerries0 + i, { ...p, ...far }));
  REGIONS[WILD].port = places0; ROCKS.splice(0, ROCKS.length, ...TOWERS, HARBOUR, ...pier, ...ISLES, ...SKERRIES);
}
chart('HARBOUR');

/** The region something at sea is in, or -1 between them. */
export const regionAt = (p: Spot) => REGIONS.findIndex(q => Math.hypot(p.x - q.x, p.z - q.z) < q.r + (q === REGIONS[0] ? 0 : 60));
export const litIn = (region: number, lit: number) => REGIONS[region].lights.filter(i => (lit >> i) & 1).length;
/** How deep in a field of floes, 0…1. */
export const iceAt = (p: Spot) => ICE.reduce((m, q) => Math.max(m, Math.min(1, Math.max(0, (q.r - Math.hypot(p.x - q.x, p.z - q.z)) / 14))), 0);
