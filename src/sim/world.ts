// What stands in the sea. Milestone 0 has one dark lighthouse and a few buoys to steer by.
export interface Rock { x: number; z: number; r: number }
export interface Spot { x: number; z: number }

export const LIGHTHOUSE: Rock = { x: -70, z: 330, r: 25 };
export const ROCKS: Rock[] = [LIGHTHOUSE];
export const BUOYS: Spot[] = [{ x: 14, z: 60 }, { x: -22, z: 130 }, { x: 12, z: 205 }, { x: -90, z: 60 }, { x: 95, z: 150 }];
/** Past this distance from the middle a current brings the boat back. */
export const EDGE = 1500;
