// The sea: a sum of sine waves. One table drives both the boat (heightAt, here) and the
// picture (WAVES_GLSL, generated from it), so the boat always sits on the water you see.

const G = 9.81;
/** [direction in degrees, wavelength in m, amplitude in m] */
const TABLE: [number, number, number][] = [
  [20, 62, 0.50],
  [58, 35, 0.27],
  [-28, 19, 0.14],
  [83, 11, 0.07],
  [-64, 6.5, 0.035],
];

export interface Wave { kx: number; kz: number; w: number; amp: number; len: number }
export const WAVES: Wave[] = TABLE.map(([deg, len, amp]) => {
  const k = (2 * Math.PI) / len, a = (deg * Math.PI) / 180;
  return { kx: Math.sin(a) * k, kz: Math.cos(a) * k, w: Math.sqrt(G * k), amp, len };
});
/** No wave can ever stand higher than this. */
export const MAX_HEIGHT = WAVES.reduce((s, w) => s + w.amp, 0);

/** Height of the water at a place and time (m; calm level is 0). */
export function heightAt(x: number, z: number, t: number): number {
  let h = 0;
  for (const w of WAVES) h += w.amp * Math.sin(w.kx * x + w.kz * z - w.w * t);
  return h;
}

const f = (n: number) => n.toFixed(6);
/** Shader copy: waveAt() returns (height, slope x, slope z). Short waves fade out with distance `d`,
 *  where the mesh is too coarse to draw them. */
export const WAVES_GLSL = `
vec3 waveAt(vec2 p, float t, float d) {
  vec3 r = vec3(0.0); float ph, a;
${WAVES.map(w => `  ph = ${f(w.kx)} * p.x + ${f(w.kz)} * p.y - ${f(w.w)} * t; a = ${f(w.amp)} * (1.0 - smoothstep(${f(w.len * 6)}, ${f(w.len * 18)}, d));
  r += a * vec3(sin(ph), ${f(w.kx)} * cos(ph), ${f(w.kz)} * cos(ph));`).join('\n')}
  return r;
}`;
