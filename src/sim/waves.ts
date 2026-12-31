// The sea: a sum of sine waves. One table drives both the boat (heightAt, here) and the
// picture (WAVES_GLSL, generated from it), so the boat always sits on the water you see.
// How high they stand depends on the place: each region has its own swell, its lit lighthouses calm it, and a storm adds to it.
import { litIn, REGIONS } from './world';

const G = 9.81;
/** [direction in degrees, wavelength in m, amplitude in m, how much of the roughness it takes on] */
const TABLE: [number, number, number, number][] = [
  [20, 62, 0.50, 1],
  [58, 35, 0.27, 0.85],
  [-28, 19, 0.14, 0.6],
  [83, 11, 0.07, 0.35],
  [-64, 6.5, 0.035, 0.2],
];

export interface Wave { kx: number; kz: number; w: number; amp: number; len: number; grow: number }
export const WAVES: Wave[] = TABLE.map(([deg, len, amp, grow]) => {
  const k = (2 * Math.PI) / len, a = (deg * Math.PI) / 180;
  return { kx: Math.sin(a) * k, kz: Math.cos(a) * k, w: Math.sqrt(G * k), amp, len, grow };
});
/** A full storm adds this much to the swell. */
export const STORM = 0.9;
const MOST = 1.5, SHELF = 260;
/** No wave can ever stand higher than this. */
export const MAX_HEIGHT = WAVES.reduce((s, w) => s + w.amp * (1 + w.grow * MOST), 0);

/** The swell of each region with its lights as they are, and the storm (0…1). The picture reads the same numbers. */
export const SEA = { swell: REGIONS.map(r => r.rough), storm: 0 };
let known = 0;
export function setSea(lit: number, storm: number) {
  SEA.storm = storm; if (lit === known) return;
  known = lit; REGIONS.forEach((r, i) => { SEA.swell[i] = r.rough * (1 - (r.lights.length ? (0.8 * litIn(i, lit)) / r.lights.length : 0)); });
}
/** How much rougher than the home waters it is here: 0 there, about 1 at its worst, more in a storm. */
export function roughAt(x: number, z: number): number {
  let s = SEA.storm * STORM;
  for (let i = 1; i < REGIONS.length; i++) {
    const r = REGIONS[i], dx = x - r.x, dz = z - r.z, d = dx * dx + dz * dz, far = r.r + SHELF; if (d > far * far) continue;
    const k = Math.min(1, (far - Math.sqrt(d)) / SHELF); s += SEA.swell[i] * k * k * (3 - 2 * k);
  }
  return Math.min(MOST, s);
}

/** Height of the water at a place and time (m; calm level is 0). */
export function heightAt(x: number, z: number, t: number): number {
  const rough = roughAt(x, z); let h = 0;
  for (const w of WAVES) h += w.amp * (1 + w.grow * rough) * Math.sin(w.kx * x + w.kz * z - w.w * t);
  return h;
}

const f = (n: number) => n.toFixed(6), N = REGIONS.length;
/** Shader copy: roughAt() as above; waveAt() returns (height, slope x, slope z). Short waves fade out with distance `d`,
 *  where the mesh is too coarse to draw them. uSwell: x, z, inner radius and swell of each region. */
export const WAVES_GLSL = `
uniform vec4 uSwell[${N}]; uniform float uStorm;
float roughAt(vec2 p) {
  float s = uStorm * ${f(STORM)};
  for (int i = 1; i < ${N}; i++) { float k = clamp((uSwell[i].z + ${f(SHELF)} - distance(p, uSwell[i].xy)) / ${f(SHELF)}, 0.0, 1.0); s += uSwell[i].w * k * k * (3.0 - 2.0 * k); }
  return min(${f(MOST)}, s);
}
vec3 waveAt(vec2 p, float t, float d, float rough) {
  vec3 r = vec3(0.0); float ph, a;
${WAVES.map(w => `  ph = ${f(w.kx)} * p.x + ${f(w.kz)} * p.y - ${f(w.w)} * t; a = ${f(w.amp)} * (1.0 + ${f(w.grow)} * rough) * (1.0 - smoothstep(${f(w.len * 6)}, ${f(w.len * 18)}, d));
  r += a * vec3(sin(ph), ${f(w.kx)} * cos(ph), ${f(w.kz)} * cos(ph));`).join('\n')}
  return r;
}`;
