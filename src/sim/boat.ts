// The boat: pure maths, no graphics. Heading 0 faces +z; forward is (sin h, cos h), and
// starboard (right) is (-cos h, sin h), so a right turn makes the heading smaller.
import { heightAt } from './waves';
import { EDGE, ROCKS, type Rock } from './world';

export interface Input { /** -1 astern … 1 full ahead */ throttle: number; /** -1 left … 1 right */ steer: number }
export interface Boat {
  x: number; z: number; heading: number;
  /** speed ahead, slip to starboard (m/s), and turn rate (rad/s) */
  u: number; v: number; yaw: number;
  /** engine power now, -1…1: follows the throttle with a little lag */
  power: number;
  y: number; vy: number; pitch: number; vpitch: number; roll: number; vroll: number;
}

/** How the load aboard leans the boat (rad) and pushes it down (m). */
export interface Trim { roll: number; pitch: number; sink: number }
const EMPTY: Trim = { roll: 0, pitch: 0, sink: 0 };

export const STEP = 1 / 60;
export const TOP_SPEED = 11;
const REVERSE = 0.4, ACCEL = 3.2, TURN = 0.62, HULL = 3.2;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

export function newBoat(x = 0, z = 0, heading = 0): Boat {
  return { x, z, heading, u: 0, v: 0, yaw: 0, power: 0, y: heightAt(x, z, 0), vy: 0, pitch: 0, vpitch: 0, roll: 0, vroll: 0 };
}

/** One step of STEP seconds at sea time t; `gain` is how well the engine is stoked (1 = plain). Returns how hard the boat hit something (m/s; 0 = nothing). */
export function stepBoat(b: Boat, input: Input, t: number, rocks: Rock[] = ROCKS, trim: Trim = EMPTY, gain = 1, /** a skilled hand at the wheel */ hand = { turn: 1, brake: 1 }): number {
  const dt = STEP;
  const throttle = clamp(input.throttle, -1, 1), steer = clamp(input.steer, -1, 1);
  b.power += (throttle - b.power) * (1 - Math.exp(-dt * 3));

  // engine against drag: full power settles at TOP_SPEED
  // (pulling back brakes hard while still moving ahead, then goes astern gently)
  const push = (b.power < 0 ? (b.u < 0.5 ? REVERSE : hand.brake) : 1) * b.power * ACCEL * gain;
  b.u += (push - ACCEL * (0.35 * b.u / TOP_SPEED + 0.65 * b.u * Math.abs(b.u) / (TOP_SPEED * TOP_SPEED))) * dt;

  // the rudder bites on moving water, plus the propeller's wash when setting off
  const bite = clamp(b.u / 5, -1, 1) + 0.3 * Math.max(0, b.power) * (1 - clamp(Math.abs(b.u) / 5, 0, 1));
  b.yaw += (-steer * TURN * hand.turn * bite - b.yaw) * (1 - Math.exp(-dt * 2.6));
  // the hull slips outwards in a turn, then the keel catches it
  b.v += (b.yaw * b.u * 0.55 - b.v * 1.6) * dt;
  b.heading += b.yaw * dt;

  const s = Math.sin(b.heading), c = Math.cos(b.heading);
  let vx = b.u * s - b.v * c, vz = b.u * c + b.v * s;

  let hit = 0;
  for (const r of rocks) {
    const dx = b.x - r.x, dz = b.z - r.z; if (dx > 40 || dx < -40 || dz > 40 || dz < -40) continue;
    const d = Math.hypot(dx, dz) || 1e-6, min = r.r + HULL;
    if (d >= min) continue;
    const nx = dx / d, nz = dz / d, into = -(vx * nx + vz * nz);
    b.x = r.x + nx * min; b.z = r.z + nz * min;
    if (into > 0) {
      hit = Math.max(hit, into);
      vx += nx * into * 1.35; vz += nz * into * 1.35;
      b.u = vx * s + vz * c; b.v = -vx * c + vz * s;
    }
  }
  b.x += vx * dt; b.z += vz * dt;

  const out = Math.hypot(b.x, b.z);
  if (out > EDGE) { // a current that grows until no engine can beat it
    const pull = Math.min(1, (out - EDGE) / 60) * (TOP_SPEED + 4) * dt;
    b.x -= (b.x / out) * pull; b.z -= (b.z / out) * pull;
  }

  // ride the water: springs towards the surface under bow, stern, port and starboard
  const L = 3.2, W = 1.5;
  const bow = heightAt(b.x + s * L, b.z + c * L, t), stern = heightAt(b.x - s * L, b.z - c * L, t);
  const port = heightAt(b.x + c * W, b.z - s * W, t), star = heightAt(b.x - c * W, b.z + s * W, t);
  const wantY = (bow + stern + port + star) / 4 - trim.sink;
  const wantPitch = -Math.atan((bow - stern) / (2 * L)) - 0.055 * clamp(b.u / TOP_SPEED, 0, 1) - 0.05 * (b.power - b.u / TOP_SPEED) + trim.pitch;
  const wantRoll = Math.atan((port - star) / (2 * W)) + b.yaw * b.u * 0.028 + trim.roll;
  b.vy += ((wantY - b.y) * 40 - b.vy * 8) * dt; b.y += b.vy * dt;
  b.vpitch += ((wantPitch - b.pitch) * 22 - b.vpitch * 5.5) * dt; b.pitch += b.vpitch * dt;
  b.vroll += ((wantRoll - b.roll) * 18 - b.vroll * 3.6) * dt; b.roll += b.vroll * dt;
  return hit;
}

export const isAdrift = (b: Boat) => Math.hypot(b.x, b.z) > EDGE;
export const knots = (b: Boat) => Math.abs(b.u) * 1.944;
/** 'N' is +z, the way a new boat faces; 'E' is to its right. */
export function compass(heading: number): string {
  const n = Math.round((-heading / (2 * Math.PI)) * 8);
  return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][((n % 8) + 8) % 8];
}
