// What stands in the sea: the home harbour, islands, buoys, the places a wreck can lie, and four dark lighthouses.
// Each lighthouse guards its own waters: fog lies there until it shines again, and only then do jobs lead there.
export interface Rock { x: number; z: number; r: number }
export interface Spot { x: number; z: number }
/** The waters something lies in: a lighthouse's number, or none for the home waters. */
export interface Far { water?: number }

export interface Tower extends Rock { name: string; /** its fog bank */ fog: Rock }
export const TOWERS: Tower[] = [
  { name: 'Candle Rock', x: -70, z: 330, r: 18, fog: { x: -70, z: 430, r: 150 } }, { name: 'Owl Tower', x: 470, z: 90, r: 18, fog: { x: 480, z: 90, r: 170 } },
  { name: 'Whistle Point', x: -520, z: -60, r: 18, fog: { x: -520, z: -60, r: 180 } }, { name: 'Moon Skerry', x: 90, z: -620, r: 18, fog: { x: 90, z: -610, r: 200 } },
];
export const LIGHTHOUSE: Rock = TOWERS[0];
export const ALL_LIT = (1 << TOWERS.length) - 1;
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
export interface Place extends Far { name: string; dock: Rock; /** the lighthouse that stands here */ tower?: number }
export const PLACES: Place[] = [
  { name: 'the harbour', dock: QUAY }, ...ISLES.map(i => ({ name: i.name, dock: { x: i.x, z: i.z, r: i.r + 12 }, water: i.water })),
  ...TOWERS.map((t, i) => ({ name: t.name, dock: { x: t.x, z: t.z, r: t.r + 12 }, water: i, tower: i })),
];
/** Where a lighthouse stands among the places. */
export const towerPlace = (tower: number) => 1 + ISLES.length + tower;
/** Bare rocks in the fog: someone at the bow should call them out. */
export const SKERRIES: Rock[] = [
  { x: -118, z: 300, r: 4 }, { x: -20, z: 300, r: 3.5 }, { x: -130, z: 400, r: 4 }, { x: 40, z: 400, r: 4 }, { x: 430, z: 50, r: 4 }, { x: 440, z: 140, r: 4.5 }, { x: 520, z: 110, r: 4 }, { x: 500, z: 40, r: 4 },
  { x: -470, z: -90, r: 4.5 }, { x: -480, z: -10, r: 4 }, { x: -560, z: -20, r: 4 }, { x: -540, z: -120, r: 4 }, { x: 50, z: -570, r: 4.5 }, { x: 130, z: -560, r: 4 }, { x: 60, z: -670, r: 4 }, { x: 150, z: -640, r: 4 },
];
export const ROCKS: Rock[] = [...TOWERS, HARBOUR, ...pier, ...ISLES, ...SKERRIES];
export const SITES: (Spot & Far)[] = [{ x: -165, z: 120 }, { x: 175, z: 130 }, { x: 70, z: 285 }, { x: -230, z: -20 }, { x: 215, z: -40 }, { x: 20, z: 470, water: 0 }, { x: 400, z: 170, water: 1 }, { x: -440, z: -150, water: 2 }, { x: -20, z: -540, water: 3 }];
export const WRECK_R = 5;
export const BUOYS: (Spot & Far)[] = [{ x: 14, z: 60 }, { x: -22, z: 130 }, { x: 12, z: 205 }, { x: -90, z: 60 }, { x: 95, z: 100 }, { x: 120, z: 30 }, { x: -60, z: 215 }, { x: -120, z: 25 },
  { x: -70, z: 395, water: 0 }, { x: 0, z: 400, water: 0 }, { x: 470, z: 20, water: 1 }, { x: 540, z: 150, water: 1 }, { x: -450, z: -20, water: 2 }, { x: -590, z: -120, water: 2 }, { x: 90, z: -520, water: 3 }, { x: 170, z: -570, water: 3 }];
/** Past this distance from the middle a current brings the boat back. */
export const EDGE = 1500;
