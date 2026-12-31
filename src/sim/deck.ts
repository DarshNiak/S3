// The boat's shape as the crew and cargo feel it. Boat space: +x is port (left), +z is the bow, y is up.
import type { Boat } from './boat';

export interface P3 { x: number; y: number; z: number }
/** along the boat: z, half width, how high the side stands */
export const RIBS: [number, number, number][] = [[-4.0, 1.28, 1.12], [-3.2, 1.5, 1.08], [-1.4, 1.64, 1.08], [0.6, 1.62, 1.14], [2.2, 1.34, 1.32], [3.4, 0.82, 1.6], [4.25, 0.26, 1.88], [4.55, 0.03, 2.0]];
/** Height of the deck in boat space. */
export const DECK = 0.62;
export const AFT = -3.86, FORE = 3.5;
/** The wheelhouse, and the crane's foot with its winch. */
const HOUSE = { x: 0.86, z0: -0.22, z1: 1.72 };
export const CRANE = { x: 0, z: -1.5, r: 0.42 };
/** Where you stand to work. */
export const HELM_SPOT = { x: 0, z: -0.5 }, WINCH_SPOT = { x: 0.85, z: -1.5 }, ENGINE_SPOT = { x: -1.2, z: 0.35 }, LAMP_SPOT = { x: 0, z: 2.4 }, PUMP_SPOT = { x: 1.2, z: 0.6 };
/** Where the searchlight stands. */
export const LAMP = { x: 0, y: DECK + 1.15, z: 3.0 };

export function halfWidth(z: number): number {
  for (let i = 0; i + 1 < RIBS.length; i++) {
    const [a, wa] = RIBS[i], [b, wb] = RIBS[i + 1];
    if (z <= b) return wa + (wb - wa) * Math.max(0, (z - a) / (b - a));
  }
  return 0;
}
/** Is this point of boat space above the deck (rail included)? */
export const overDeck = (x: number, z: number) => z > -4.1 && z < 4.4 && Math.abs(x) < halfWidth(z) + 0.08;

/** Keep a round thing of radius r on deck and out of the wheelhouse and crane. Changes p; true if the rail held it back. */
export function keepOnDeck(p: { x: number; z: number }, r: number): boolean {
  const dx = p.x - CRANE.x, dz = p.z - CRANE.z, d = Math.hypot(dx, dz) || 1e-6, min = CRANE.r + r;
  if (d < min) { p.x = CRANE.x + (dx / d) * min; p.z = CRANE.z + (dz / d) * min; }
  const X = HOUSE.x + r, Z0 = HOUSE.z0 - r, Z1 = HOUSE.z1 + r;
  if (Math.abs(p.x) < X && p.z > Z0 && p.z < Z1) { // out by the nearest wall
    const side = X - Math.abs(p.x), back = p.z - Z0, front = Z1 - p.z;
    if (back <= side && back <= front) p.z = Z0; else if (front <= side) p.z = Z1; else p.x = Math.sign(p.x || 1) * X;
  }
  let rail = false;
  if (p.z < AFT + r) { p.z = AFT + r; rail = true; }
  if (p.z > FORE - r) { p.z = FORE - r; rail = true; }
  const w = Math.max(0, halfWidth(p.z) - 0.03 - r);
  if (Math.abs(p.x) > w) { p.x = Math.sign(p.x) * w; rail = true; }
  return rail;
}

export function toWorld(b: Boat, x: number, y: number, z: number): P3 {
  const cr = Math.cos(b.roll), sr = Math.sin(b.roll), cp = Math.cos(b.pitch), sp = Math.sin(b.pitch), ch = Math.cos(b.heading), sh = Math.sin(b.heading);
  const x1 = x * cr - y * sr, y1 = x * sr + y * cr, y2 = y1 * cp - z * sp, z2 = y1 * sp + z * cp;
  return { x: b.x + x1 * ch + z2 * sh, y: b.y + y2, z: b.z - x1 * sh + z2 * ch };
}
export function toBoat(b: Boat, x: number, y: number, z: number): P3 {
  const cr = Math.cos(b.roll), sr = Math.sin(b.roll), cp = Math.cos(b.pitch), sp = Math.sin(b.pitch), ch = Math.cos(b.heading), sh = Math.sin(b.heading);
  const dx = x - b.x, dy = y - b.y, dz = z - b.z, x1 = dx * ch - dz * sh, z2 = dx * sh + dz * ch, y1 = dy * cp + z2 * sp, z0 = -dy * sp + z2 * cp;
  return { x: x1 * cr + y1 * sr, y: -x1 * sr + y1 * cr, z: z0 };
}
