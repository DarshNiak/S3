// What stands in the sea: the home harbour, a dark lighthouse, buoys, and the places a wreck can lie.
export interface Rock { x: number; z: number; r: number }
export interface Spot { x: number; z: number }

export const LIGHTHOUSE: Rock = { x: -70, z: 330, r: 25 };
export const HARBOUR: Rock = { x: 0, z: -36, r: 23 };
/** The pier, on the boat's left as it lies at home. */
export const PIER = { x: 6.2, z0: -15, z1: 5 };
const pier: Rock[] = Array.from({ length: 9 }, (_, i) => ({ x: PIER.x, z: PIER.z0 + i * 2.5, r: 1.3 }));
export const ROCKS: Rock[] = [LIGHTHOUSE, HARBOUR, ...pier];
/** Stop here to unload. */
export const QUAY = { x: 0, z: 0, r: 10 };
export const SITES: Spot[] = [{ x: -165, z: 120 }, { x: 175, z: 130 }, { x: 70, z: 285 }, { x: -230, z: -20 }, { x: 215, z: -40 }];
export const WRECK_R = 5;
export const BUOYS: Spot[] = [{ x: 14, z: 60 }, { x: -22, z: 130 }, { x: 12, z: 205 }, { x: -90, z: 60 }, { x: 95, z: 100 }];
/** Past this distance from the middle a current brings the boat back. */
export const EDGE = 1500;
