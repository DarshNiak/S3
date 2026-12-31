// The lighthouses with their stairs, lenses and fog banks, and what the coins rebuild at home.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bright, random, type Game } from '../sim/game';
import { HARBOUR, regionOf, TOWERS } from '../sim/world';
import { landOf } from './regions';
import { isBuilt } from '../career';
import { box, glow, part, solid, tube } from './models';
import { MIST } from './sky';

const FOOT = 3.2, H = 26, TOP = FOOT + H, TURNS = 2.6, SHORE = 0.13, wide = (y: number) => 3.7 - ((y - FOOT) / H) * 1.5;
const home = TOWERS.map(t => Math.atan2(-t.x, -t.z));
/** Where someone stands on the way up: s runs from the shore (0) to the gallery (1). */
export function stairAt(i: number, s: number): { x: number; y: number; z: number; face: number } {
  const t = TOWERS[i], q = Math.min(1, Math.max(0, s)), ramp = Math.min(1, q / SHORE), up = Math.max(0, (q - SHORE) / (1 - SHORE)), a = home[i] + up * TURNS * Math.PI * 2;
  const y = up > 0 ? FOOT + up * H : 1.75 + (FOOT - 1.75) * Math.min(1, ramp * 1.6), d = up > 0 ? wide(y) + 0.85 : 15 + (wide(FOOT) + 0.85 - 15) * ramp;
  return { x: t.x + Math.sin(a) * d, y: y + (up > 0 ? 0.1 : 0), z: t.z + Math.cos(a) * d, face: up > 0 ? a + Math.PI / 2 : a + Math.PI };
}
const LAST = TURNS * Math.PI * 2, mirrorAngle = (i: number, k: number) => home[i] + LAST + (k - 1) * 1.15;
/** Where someone stands to turn mirror k. */
export function galleryAt(i: number, k: number) { const t = TOWERS[i], a = mirrorAngle(i, k); return { x: t.x + Math.sin(a) * 3.05, y: TOP + 0.1, z: t.z + Math.cos(a) * 3.05, face: a + Math.PI }; }
export const lensAt = (i: number) => ({ x: TOWERS[i].x, y: TOP + 1.7, z: TOWERS[i].z });

interface TowerModel { mirrors: { pane: THREE.Object3D; face: THREE.MeshBasicMaterial; from: number }[]; core: THREE.MeshBasicMaterial; group: THREE.Group; beam: THREE.Object3D; ray: THREE.ShaderMaterial; bank: THREE.Mesh; puffs: THREE.ShaderMaterial }

function makeTower(i: number): Omit<TowerModel, 'bank' | 'puffs'> {
  const t = TOWERS[i], land = landOf(t), region = regionOf(t), [c1, c2] = land.stripes[i % 4], turn = home[i], p: THREE.BufferGeometry[] = [], at = (a: number, d: number): [number, number] => [Math.sin(turn + a) * d, Math.cos(turn + a) * d];
  p.push(part(tube(t.r * 0.92, t.r * 1.06, 4, 15), region ? land.rock : '#5d5863', [0, -0.4, 0], [0, i, 0]), part(tube(t.r * 0.86, t.r * 0.93, 0.5, 15), region ? land.shore : '#8b867f', [0, 1.5, 0], [0, i, 0]), part(tube(7.4, 11, 1.5, 12), region ? land.grass : '#66804f', [0, 2.45, 0], [0, i * 2, 0]));
  for (const [a, d, s] of [[2.2, 12, 3.4], [3.3, 13, 4.2], [4.3, 11.5, 2.8]]) { const [x, z] = at(a, d); p.push(part(new THREE.IcosahedronGeometry(s, 1), region ? land.rock : '#4f4b57', [x, 1.6, z], [a, s, 0], [1, 0.8, 1])); }
  for (let k = 0; k < 6; k++) { const y0 = FOOT + (k * H) / 6, y1 = FOOT + ((k + 1) * H) / 6; p.push(part(tube(wide(y1), wide(y0), H / 6, 16), k % 2 ? c2 : c1, [0, (y0 + y1) / 2, 0])); }
  { const [x, z] = at(2.6, 5.4); p.push(part(box(4.6, 3, 3.6), c2, [x, FOOT + 1.3, z], [0, turn + 2.6, 0]), part(new THREE.ConeGeometry(3.6, 2, 4), c1, [x, FOOT + 3.8, z], [0, turn + 2.6 + Math.PI / 4, 0])); }
  { const [x, z] = at(0, 15.5); p.push(part(box(2.6, 0.2, 6), '#94683f', [x, 1.5, z], [0, turn, 0])); }
  // the stair winds outside, with a post now and then
  for (let k = 0, n = 78; k <= n; k++) {
    const s = stairAt(i, SHORE + ((1 - SHORE) * k) / n), a = turn + (k / n) * LAST, x = s.x - t.x, z = s.z - t.z, y = s.y - 0.12;
    p.push(part(box(1.5, 0.14, 0.86), k % 2 ? '#8a6a48' : '#9c7a54', [x, y, z], [0, a, 0]));
    if (k % 3 === 0) p.push(part(tube(0.04, 0.04, 0.95, 5), '#2b2f36', [x + Math.sin(a) * 0.68, y + 0.5, z + Math.cos(a) * 0.68]));
  }
  p.push(part(tube(3.7, 3, 0.5, 18), '#33363e', [0, TOP - 0.2, 0]), part(new THREE.TorusGeometry(3.6, 0.05, 5, 26), '#2b2f36', [0, TOP + 1, 0], [Math.PI / 2, 0, 0]));
  for (let k = 0; k < 12; k++) p.push(part(tube(0.04, 0.04, 1, 5), '#2b2f36', [Math.sin(k * 0.5236) * 3.6, TOP + 0.5, Math.cos(k * 0.5236) * 3.6]));
  for (let k = 0; k < 6; k++) p.push(part(tube(0.07, 0.07, 3.2, 5), '#20262f', [Math.sin(turn + LAST + 0.575 + k * 1.047) * 1.9, TOP + 1.6, Math.cos(turn + LAST + 0.575 + k * 1.047) * 1.9]));
  p.push(part(tube(0.9, 1.1, 0.7, 12), '#20262f', [0, TOP + 0.4, 0]), part(new THREE.ConeGeometry(2.6, 2, 12), c1, [0, TOP + 4.2, 0]), part(new THREE.SphereGeometry(0.3, 8, 6), '#e8b84a', [0, TOP + 5.4, 0]));
  if (i === 1) for (const s of [-1, 1]) { // an owl looks out over the eastern sea
    const [x, z] = at(s * 0.42, 2.75), y = FOOT + H * 0.86; p.push(part(tube(0.72, 0.72, 0.2, 14), '#fff6dc', [x, y, z], [Math.PI / 2, 0, -(turn + s * 0.42)]), part(tube(0.34, 0.34, 0.3, 12), '#22262c', [x * 1.03, y, z * 1.03], [Math.PI / 2, 0, -(turn + s * 0.42)]), part(new THREE.ConeGeometry(0.5, 1.3, 5), c1, [at(s * 0.7, 2)[0], TOP + 4.7, at(s * 0.7, 2)[1]]));
  }
  if (i === 3) p.push(part(new THREE.TorusGeometry(0.9, 0.2, 7, 16, 4.2), '#ffe9a8', [0, TOP + 6.6, 0], [0, turn, 1.1]));
  if (region) { // its own sign on the roof: a sun, a tooth, a wave, a bolt, a star of ice
    const y = TOP + 6.5; if (region === 1) p.push(part(new THREE.SphereGeometry(0.6, 10, 8), '#ffd23f', [0, y, 0]), ...[0, 1, 2, 3, 4, 5, 6, 7].map(k => part(new THREE.ConeGeometry(0.14, 0.7, 4), '#f0a030', [Math.sin(k * 0.785) * 0.95 * Math.cos(turn), y + Math.cos(k * 0.785) * 0.95, -Math.sin(k * 0.785) * 0.95 * Math.sin(turn)], [0, turn, -k * 0.785])));
    if (region === 2) p.push(...[-0.55, 0, 0.55].map((q, k) => part(new THREE.ConeGeometry(0.35, k === 1 ? 2.2 : 1.4, 5), '#cfd6dc', [q * Math.cos(turn), y + (k === 1 ? 0.2 : -0.2), -q * Math.sin(turn)])));
    if (region === 3) p.push(part(new THREE.SphereGeometry(0.75, 11, 8), '#3b7fb0', [0, y - 0.1, 0], [0, turn, 0], [0.8, 0.7, 1.4]), ...[-1, 1].map(q => part(new THREE.ConeGeometry(0.35, 0.9, 4), '#3b7fb0', [-Math.sin(turn) * 1.25 + q * 0.4 * Math.cos(turn), y + 0.5, -Math.cos(turn) * 1.25 - q * 0.4 * Math.sin(turn)], [0, turn, -q * 0.7], [1, 1, 0.35])));
    if (region === 4) p.push(part(box(0.35, 1.3, 0.2), '#ffd23f', [0.22 * Math.cos(turn), y + 0.6, -0.22 * Math.sin(turn)], [0, turn, -0.45]), part(box(0.9, 0.28, 0.2), '#ffd23f', [0, y, 0], [0, turn, 0.2]), part(box(0.3, 1.3, 0.2), '#ffd23f', [-0.2 * Math.cos(turn), y - 0.6, 0.2 * Math.sin(turn)], [0, turn, -0.45]));
    if (region === 5) p.push(...[0, 1, 2].map(k => part(box(0.18, 2.1, 0.18), '#dff3ff', [0, y + 0.3, 0], [0, turn, k * 1.047])), part(tube(8, 10.5, 0.5, 12), '#ffffff', [0, 3.15, 0]));
  }
  const group = new THREE.Group(); group.position.set(t.x, 0, t.z); group.add(solid(p, false));
  const core = new THREE.MeshBasicMaterial({ color: '#4a5058' }), bulb = new THREE.Mesh(tube(0.42, 0.42, 1.3, 12), core);
  bulb.position.y = TOP + 1.7;
  const mirrors = [0, 1, 2].map(k => {
    const a = mirrorAngle(i, k), pane = new THREE.Group(), face = new THREE.MeshBasicMaterial({ color: '#66727d' }), glass = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.06, 18).rotateX(Math.PI / 2), face);
    glass.scale.y = 1.35; pane.add(glass, solid([part(new THREE.TorusGeometry(0.52, 0.06, 6, 20), '#e8b84a', [0, 0, 0], [0, 0, 0], [1, 1.35, 1]), part(tube(0.05, 0.05, 0.9, 6), '#8a6a2e', [0, -1.05, 0])], false));
    pane.position.set(Math.sin(a) * 1.35, TOP + 1.85, Math.cos(a) * 1.35); pane.rotation.y = a; group.add(pane); return { pane, face, from: a };
  });
  const cone = (s: number) => new THREE.CylinderGeometry(0.7, 15, 460, 18, 1, true).translate(0, -230, 0).rotateX(s * Math.PI / 2);
  const ray = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { a: { value: 0 } },
    vertexShader: 'varying float d; void main() { d = length(position.xz) / 460.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying float d; uniform float a; void main() { gl_FragColor = vec4(vec3(1.0, 0.85, 0.55) * a * 0.2 * pow(max(0.0, 1.0 - d), 1.6), 1.0); }' });
  const beam = new THREE.Mesh(mergeGeometries([cone(1), cone(-1)]), ray); beam.position.y = TOP + 1.7; beam.rotation.order = 'YXZ'; beam.visible = false; beam.renderOrder = 3; beam.frustumCulled = false;
  group.add(bulb, beam);
  return { group, mirrors, core, beam, ray };
}

/** A bank of soft puffs that always face the camera. They thin out close by, where the air itself is grey. */
function makeBank(i: number): { bank: THREE.Mesh; puffs: THREE.ShaderMaterial } {
  const f = TOWERS[i].fog, rnd = random(i + 5), mid: number[] = [], corner: number[] = [], idx: number[] = [], N = 44;
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2 * 3.0 + rnd(), d = f.r * (k % 3 ? 0.8 + rnd() * 0.18 : 0.25 + rnd() * 0.5), s = 34 + rnd() * 26, y = 4 + rnd() * 14;
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { mid.push(Math.sin(a) * d, y, Math.cos(a) * d); corner.push(u, v, s); }
    idx.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(mid, 3)); g.setAttribute('corner', new THREE.Float32BufferAttribute(corner, 3)); g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), f.r * 1.8);
  const puffs = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: 1 }, c: { value: MIST } },
    vertexShader: `attribute vec3 corner; uniform float a; varying vec2 q; varying float k;
      void main() { vec4 p = modelViewMatrix * vec4(position * vec3(1.0 + (1.0 - a) * 0.7, 1.0, 1.0 + (1.0 - a) * 0.7), 1.0); float d = length(p.xyz);
        q = corner.xy; k = a * 0.62 * smoothstep(55.0, 150.0, d) * (1.0 - smoothstep(900.0, 1500.0, d));
        p.xy += corner.xy * vec2(1.35, 0.72) * corner.z * (k > 0.0 ? 1.0 : 0.0); gl_Position = projectionMatrix * p; }`,
    fragmentShader: 'uniform vec3 c; varying vec2 q; varying float k; void main() { float r = max(0.0, 1.0 - dot(q, q)); gl_FragColor = vec4(c, k * r * r); }' });
  const bank = new THREE.Mesh(g, puffs); bank.position.set(f.x, 0, f.z); bank.renderOrder = 6; return { bank, puffs };
}

// ---------------------------------------------------------------- the harbour the coins rebuild
interface House { stone: THREE.MeshStandardMaterial; lights: THREE.Mesh; spin?: THREE.Object3D }
function makeTown(): { group: THREE.Group; houses: House[] } {
  const group = new THREE.Group(); group.position.set(HARBOUR.x, 2.2, HARBOUR.z);
  const put = (stone: THREE.BufferGeometry[], light: THREE.BufferGeometry[], spin?: THREE.Object3D, parent: THREE.Object3D = group): House => { const m = solid(stone, false), l = new THREE.Mesh(mergeGeometries(light), new THREE.MeshBasicMaterial({ color: '#ffd08a' })); parent.add(m, l); return { stone: m.material as THREE.MeshStandardMaterial, lights: l, spin }; };
  const lamp = (x: number, y: number, z: number, r = 0.22) => part(new THREE.SphereGeometry(r, 8, 6), '#ffffff', [x, y, z]);
  const posts = Array.from({ length: 9 }, (_, i) => { const a = -1.05 + i * 0.26; return [Math.sin(a) * 20.4, Math.cos(a) * 20.4]; }).filter(([x]) => Math.abs(x - 6) > 1.6);
  const houses = [
    put(posts.map(([x, z]) => part(tube(0.07, 0.1, 2.6, 6), '#2b2f36', [x, 1.3, z])), posts.map(([x, z]) => lamp(x, 2.75, z, 0.28))),
    // café with parasols
    put([part(box(4.6, 2.8, 3.4), '#f3c9a8', [14.6, 1.4, 5]), part(box(5.2, 0.3, 4), '#a63f34', [14.6, 2.95, 5]), part(box(4.8, 0.12, 1.6), '#fff3dc', [14.6, 2.4, 7.4], [0.25, 0, 0]), ...[[12.4, 9.6, '#e8694c'], [15, 9.9, '#f2d14a']].flatMap(([x, z, c]) => [part(tube(0.05, 0.05, 2.2, 5), '#fff3dc', [x as number, 1.1, z as number]), part(new THREE.ConeGeometry(1.2, 0.6, 8), c as string, [x as number, 2.3, z as number]), part(tube(0.5, 0.5, 0.08, 10), '#8a6a48', [x as number, 0.8, z as number])])],
      [part(box(1.2, 1.1, 0.1), '#ffffff', [13.4, 1.4, 6.72]), part(box(1.2, 1.1, 0.1), '#ffffff', [15.6, 1.4, 6.72]), lamp(12.4, 1, 9.6, 0.12), lamp(15, 1, 9.9, 0.12)]),
    // workshop with a tall chimney and a big cog
    put([part(box(5.4, 3.6, 4.4), '#8c5a44', [-16, 1.8, 3.6], [0, 0.55, 0]), part(tube(2.75, 2.75, 5.5, 3), '#4d5f74', [-16, 4.3, 3.6], [Math.PI / 2, 0, 0.55], [1, 1, 0.55]), part(tube(0.45, 0.6, 5, 9), '#6b4630', [-17.6, 5, 2.6]), part(new THREE.TorusGeometry(0.75, 0.22, 6, 10), '#e8b84a', [-14.75, 3.4, 5.65], [0, 0.55, 0])],
      [part(box(1.6, 1.5, 0.1), '#ffffff', [-15.6, 1.3, 5.75], [0, 0.55, 0]), part(tube(0.4, 0.4, 0.1, 9), '#ffffff', [-17.6, 7.55, 2.6])]),
    // music hall: a dome on pillars
    put([part(tube(4.2, 4.4, 1, 18), '#d9cdb8', [-8, 3.4, -3]), ...Array.from({ length: 8 }, (_, i) => part(tube(0.28, 0.32, 3.6, 8), '#f6eedd', [-8 + Math.sin(i * 0.785) * 3.6, 5.6, -3 + Math.cos(i * 0.785) * 3.6])), part(tube(2.6, 2.6, 3.6, 14), '#e3b7a2', [-8, 5.6, -3]), part(tube(4.2, 4.2, 0.5, 18), '#f6eedd', [-8, 7.6, -3]), part(new THREE.SphereGeometry(3.7, 16, 8, 0, 7, 0, 1.57), '#3f8f86', [-8, 7.8, -3]), part(tube(0.06, 0.06, 1.6, 5), '#e8b84a', [-8, 12.2, -3]), part(new THREE.SphereGeometry(0.4, 8, 6), '#e8b84a', [-8.3, 11.9, -3])],
      Array.from({ length: 4 }, (_, i) => part(box(0.9, 2, 0.1), '#ffffff', [-8 + Math.sin(i * 0.785 - 1.18) * 2.62, 5.4, -3 + Math.cos(i * 0.785 - 1.18) * 2.62], [0, i * 0.785 - 1.18, 0]))),
  ];
  const wheel = new THREE.Group(), R = 8, colors = ['#e8694c', '#f2d14a', '#7fce8c', '#4fa3c7']; wheel.position.set(9.5, 12.4, -7);
  const legs = solid([-1, 1].flatMap(s => [-1, 1].map(q => part(tube(0.18, 0.24, 11.4, 6), '#f6eedd', [9.5 + s * 2.6, 6.6, -7 + q * 1.1], [0, 0, s * 0.46]))), false); group.add(wheel, legs);
  const big = put([...[-0.7, 0.7].map(z => part(new THREE.TorusGeometry(R, 0.13, 5, 36), '#f6eedd', [0, 0, z])), ...Array.from({ length: 8 }, (_, i) => part(tube(0.07, 0.07, R * 2, 5), '#d9cdb8', [0, 0, i % 2 ? 0.7 : -0.7], [0, 0, (i * Math.PI) / 8])), part(tube(0.4, 0.4, 2, 10), '#e8b84a', [0, 0, 0], [Math.PI / 2, 0, 0]), ...Array.from({ length: 12 }, (_, i) => part(new THREE.SphereGeometry(0.85, 9, 7), colors[i % 4], [Math.sin(i * 0.5236) * R, Math.cos(i * 0.5236) * R, 0], [0, 0, 0], [1, 1, 0.8]))],
    Array.from({ length: 24 }, (_, i) => lamp(Math.sin(i * 0.2618 + 0.13) * R, Math.cos(i * 0.2618 + 0.13) * R, 0.85, 0.16)), wheel, wheel);
  houses.push(big,
    // a slipway with a new boat on it
    put([part(box(3.4, 0.4, 9), '#94683f', [-17.6, -0.6, 11.5], [0.22, -0.5, 0]), part(new THREE.SphereGeometry(1, 12, 6, 0, 7, Math.PI / 2, Math.PI / 2), '#3f8f86', [-16.6, 2.3, 9.4], [0.22, -0.5, 0], [1.2, 1.5, 3]), ...[-1, 1].flatMap(s => [0, 1, 2].map(k => part(tube(0.09, 0.09, 3.6, 5), '#c99860', [-16.6 + s * 1.7 + (k - 1) * -0.9, 1.6, 9.4 + s * 0.8 + (k - 1) * 1.7]))), part(tube(0.2, 0.25, 6.5, 7), '#e0a13a', [-19.4, 3.2, 7.6]), part(box(0.25, 0.25, 5), '#e0a13a', [-18.2, 6.4, 9.4], [0, 0.55, 0])], [lamp(-19.4, 6.8, 7.6, 0.24), lamp(-17.1, 6.1, 11.4, 0.18)]),
    // the house on the hill: two gables, a balcony, a flag
    put([part(box(6.4, 4.4, 4.6), '#f3e6cc', [-1.5, 4.8, -12.5]), part(tube(2.95, 2.95, 7, 3), '#7a2f3a', [-1.5, 7.9, -12.5], [0, 0, Math.PI / 2], [1, 1, 1]), part(tube(1.5, 1.7, 7.5, 9), '#e9d9bd', [3, 6, -12]), part(new THREE.ConeGeometry(2, 2.8, 9), '#7a2f3a', [3, 11.1, -12]), part(box(4, 0.2, 1.4), '#8a5a34', [-2, 5, -9.6]), part(tube(0.07, 0.07, 3.4, 5), '#f6eedd', [3, 14, -12]), part(box(1.9, 1, 0.06), '#e8b84a', [4, 15, -12])], [...[-3.4, -1.5, 0.4].flatMap(x => [part(box(0.9, 1.1, 0.1), '#ffffff', [x, 3.9, -10.17]), part(box(0.9, 1.1, 0.1), '#ffffff', [x, 5.9, -10.17])]), part(box(0.8, 1.2, 0.1), '#ffffff', [3, 8.2, -10.42])]));
  (big as House & { legs?: THREE.Mesh }).legs = legs;
  return { group, houses };
}

export class Shore {
  readonly group = new THREE.Group(); private towers: (TowerModel | null)[] = TOWERS.map(() => null); /** 1 = thick fog, 0 = gone */ private thick = TOWERS.map(() => 1); private halos: THREE.Sprite[]; private town = makeTown(); private shown = -1; private ready = false; private pale = new THREE.Color();
  constructor() {
    const map = glow();
    // a lit lamp can be seen from anywhere, so its glow is always there; the tower itself is built when the boat comes near
    this.halos = TOWERS.map(t => { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: '#ffe0a0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); h.position.set(t.x, TOP + 1.7, t.z); h.visible = false; return h; });
    this.group.add(...this.halos, this.town.group);
  }
  /** How thick the air is at a place, 0…1. */
  mistAt(x: number, z: number) { return this.thick.reduce((m, thick, i) => { const f = TOWERS[i].fog, k = Math.min(1, Math.max(0, (f.r + 15 - Math.hypot(x - f.x, z - f.z)) / 55)); return Math.max(m, thick * k * k * (3 - 2 * k)); }, 0); }
  update(g: Game, town: number, t: number, dt: number) {
    const j = g.job, b = g.boat; let built = false;
    TOWERS.forEach((p, i) => {
      const lit = !!((g.lit >> i) & 1), here = j && j.tower === i && !j.done ? j : null;
      this.thick[i] = this.ready ? Math.max(0, Math.min(1, this.thick[i] + (lit ? -dt / 6 : dt / 2))) : lit ? 0 : 1;
      const thick = this.thick[i], halo = this.halos[i], far = Math.hypot(p.x - b.x, p.z - b.z), near = far < 1500; halo.visible = lit; halo.scale.setScalar((20 + Math.min(1, (1 - thick) * 3) * 14 + Math.sin(t * 2.1) * 1.2) * (1 + Math.max(0, far - 700) / 900));
      if (near && !this.towers[i] && (!built || far < 300)) { built = true; const made = { ...makeTower(i), ...makeBank(i) }; this.towers[i] = made; this.group.add(made.group, made.bank); } // one a frame, so nothing stutters
      const m = this.towers[i]; if (!m) return; m.group.visible = near;
      const on = 1 - thick; m.bank.visible = near && thick > 0.01; m.puffs.uniforms.a.value = thick; if (!near) return;
      m.beam.visible = lit; m.beam.rotation.y = t * 0.42 + i * 1.4; m.ray.uniforms.a.value = Math.min(1, on * 2 + 0.15); m.core.color.set(lit ? '#fff3cf' : '#4a5058');
      m.mirrors.forEach((q, k) => { const s = here?.mirrors[k], b = lit || s?.set ? 1 : s ? bright(s) : 0.1; q.face.color.set('#4d5862').lerp(this.pale.set('#fff1c4'), b * b); q.pane.rotation.y = q.from + (s && !s.set ? (s.a - s.want) * 1.2 : 0); });
    });
    if (town !== this.shown) { // not built yet: a grey shape that shows what could be
      this.shown = town; this.town.houses.forEach((h, i) => { const on = isBuilt(town, i); h.lights.visible = on; for (const m of [h.stone, (h as { legs?: THREE.Mesh }).legs?.material as THREE.MeshStandardMaterial | undefined]) m?.color.set(on ? '#ffffff' : '#8d96a1'); });
    }
    this.town.houses.forEach((h, i) => { if (h.spin && isBuilt(town, i)) h.spin.rotation.z = -t * 0.16; });
    this.ready = true;
  }
}
/** The workshop's chimney, for its smoke. */
export const CHIMNEY = { x: HARBOUR.x - 17.6, y: 10, z: HARBOUR.z + 2.6 };
