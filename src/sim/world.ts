// What stands in the sea: the home harbour, a dark lighthouse, buoys, and the places a wreck can lie.
export interface Rock { x: number; z: number; r: number }
export interface Spot { x: number; z: number }

export const LIGHTHOUSE: Rock = { x: -70, z: 330, r: 25 };
export const HARBOUR: Rock = { x: 0, z: -36, r: 23 };
/** The pier, on the boat's left as it lies at home. */
export const PIER = { x: 6.2, z0: -15, z1: 5 };
const pier: Rock[] = Array.from({ length: 9 }, (_, i) => ({ x: PIER.x, z: PIER.z0 + i * 2.5, r: 1.3 }));
/** Stop here to unload. */
export const QUAY = { x: 0, z: 0, r: 10 };
/** Small islands with a hut: the post goes there. Anywhere close to the shore will do to stop. */
export const ISLES: (Rock & { name: string })[] = [{ name: 'Puffin Isle', x: 132, z: 215, r: 11 }, { name: 'Kettle Island', x: -118, z: -62, r: 12 }, { name: 'Goat Rock', x: 112, z: -112, r: 10 }, { name: 'Far Biscuit', x: -205, z: 215, r: 12 }];
export interface Place { name: string; dock: Rock }
export const PLACES: Place[] = [{ name: 'the harbour', dock: QUAY }, ...ISLES.map(i => ({ name: i.name, dock: { x: i.x, z: i.z, r: i.r + 12 } }))];
export const ROCKS: Rock[] = [LIGHTHOUSE, HARBOUR, ...pier, ...ISLES];
export const SITES: Spot[] = [{ x: -165, z: 120 }, { x: 175, z: 130 }, { x: 70, z: 285 }, { x: -230, z: -20 }, { x: 215, z: -40 }];
export const WRECK_R = 5;
export const BUOYS: Spot[] = [{ x: 14, z: 60 }, { x: -22, z: 130 }, { x: 12, z: 205 }, { x: -90, z: 60 }, { x: 95, z: 100 }, { x: 120, z: 30 }, { x: -60, z: 215 }, { x: -120, z: 25 }];
/** Past this distance from the middle a current brings the boat back. */
export const EDGE = 1500;
