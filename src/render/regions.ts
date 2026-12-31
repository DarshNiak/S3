// What tells the parts of the sea apart: their colours and trees, their harbours, the ice, the rain, and a boat in trouble.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { random } from '../sim/random';
import { heightAt } from '../sim/waves';
import { ICE, iceAt, ISLES, regionOf, REGIONS, SKERRIES, WILD } from '../sim/world';
import type { Game } from '../sim/game';
import type { Boat } from '../sim/boat';
import { box, glow, isleQuirk, part, shelf, solid, tube } from './models';

export interface Land { rock: string; shore: string; grass: string; tree: [string, string]; kind: 'pine' | 'palm' | 'bare' | 'mushroom'; stripes: [string, string][]; roofs: string[]; walls: string[] }
const HOME: Land = { rock: '#6d6761', shore: '#e2cf9f', grass: '#6f8f54', tree: ['#4f7a4a', '#5f8a55'], kind: 'pine', stripes: [['#b8453a', '#efe4d0'], ['#3c5f86', '#e9dcc0'], ['#3f7d62', '#f0ead8'], ['#6a4f8c', '#ece6f2']], roofs: ['#c8452f', '#3f4f63', '#8d2d58', '#4f7a4a'], walls: ['#f0e6d0', '#e9c98c', '#b9d3d6', '#f3d9cf'] };
export const LANDS: Land[] = [HOME,
  { rock: '#a0714a', shore: '#f3d08a', grass: '#a9a24e', tree: ['#5f9a4a', '#79ab4f'], kind: 'palm', stripes: [['#d98a2b', '#fbeecb'], ['#c96a2e', '#f7dfae'], ['#b8703c', '#f3e3c2'], ['#e0a838', '#8a4b2a']], roofs: ['#d9692f', '#b8452f', '#e0a838', '#8a4b2a'], walls: ['#fff0cf', '#f7d9a0', '#f3c9a8', '#fbe6c4'] },
  { rock: '#4d525c', shore: '#7d838c', grass: '#5c6a5a', tree: ['#39463f', '#46564b'], kind: 'pine', stripes: [['#39414d', '#cfd6dc'], ['#7a3f3a', '#c9ced3'], ['#55606d', '#e6e9ec'], ['#2f3a44', '#e3b34a']], roofs: ['#39414d', '#5a3f4a', '#2f4a55', '#6b4630'], walls: ['#b9c0c6', '#9aa5ad', '#d3cfc4', '#a8b3a8'] },
  { rock: '#44627a', shore: '#b9d3d6', grass: '#4f8f86', tree: ['#2f7a72', '#46938a'], kind: 'pine', stripes: [['#1f6f8a', '#e3f1f2'], ['#2c4f9a', '#dbe6f5'], ['#3f9a90', '#f3f6ee'], ['#274a6b', '#8ed0d8']], roofs: ['#1f6f8a', '#e0765a', '#274a6b', '#3f9a90'], walls: ['#eaf3f2', '#cfe3e6', '#f3e6cc', '#d9ecdf'] },
  { rock: '#4f4660', shore: '#8b7f97', grass: '#6b6f52', tree: ['#5a4a45', '#6b5a50'], kind: 'bare', stripes: [['#e3b52f', '#3a3248'], ['#5a3f7d', '#e9e0f2'], ['#c9503a', '#3a3248'], ['#3f3a5c', '#e3b52f']], roofs: ['#5a3f7d', '#c9503a', '#3a3248', '#e3b52f'], walls: ['#d9cfe3', '#c2b6cf', '#e9dcc0', '#b9b0c2'] },
  { rock: '#7d92a6', shore: '#dfeaf2', grass: '#f4f8fb', tree: ['#cfe0ea', '#ffffff'], kind: 'pine', stripes: [['#c8452f', '#ffffff'], ['#3b7fb0', '#ffffff'], ['#7fb6cf', '#f4f8fb'], ['#2f4a6b', '#dfeaf2']], roofs: ['#f4f8fb', '#ffffff', '#eaf3f8', '#f4f8fb'], walls: ['#c8584a', '#4a7fa0', '#d9a24a', '#5f8f7a'] },
  { rock: '#6b5470', shore: '#f3d7c4', grass: '#5fa07a', tree: ['#e0708f', '#f3a7b8'], kind: 'mushroom', stripes: [['#a63f7a', '#fdeaf0']], roofs: ['#7d4fa0', '#e0708f', '#3f9a90', '#f2b04a'], walls: ['#fdeaf0', '#e6f3ea', '#efe3fa', '#fff2d6'] },
];
export const landOf = (p: { region?: number }) => LANDS[regionOf(p)];

function tree(k: Land, x: number, z: number, y: number, s: number): THREE.BufferGeometry[] {
  const [a, b] = k.tree, S: [number, number, number] = [s, s, s];
  if (k.kind === 'palm') return [part(tube(0.13, 0.22, 3.6 * s, 6), '#8a6440', [x, y + 1.7 * s, z], [0.12, 0, 0.1]), ...[0, 1, 2, 3, 4].map(i => part(new THREE.ConeGeometry(0.42, 2.3, 4), i % 2 ? a : b, [x + Math.sin(i * 1.257) * 0.95 * s, y + 3.35 * s, z + Math.cos(i * 1.257) * 0.95 * s], [Math.cos(i * 1.257) * 1.95, 0, -Math.sin(i * 1.257) * 1.95], [s, s, 0.35 * s]))];
  if (k.kind === 'bare') return [part(tube(0.1, 0.24, 2.8 * s, 6), a, [x, y + 1.3 * s, z], [0.1, 0, -0.15]), ...[0, 1, 2].map(i => part(tube(0.04, 0.1, 1.5 * s, 5), b, [x + Math.sin(i * 2.1) * 0.5 * s, y + (2 + i * 0.3) * s, z + Math.cos(i * 2.1) * 0.5 * s], [Math.cos(i * 2.1) * 0.8, 0, -Math.sin(i * 2.1) * 0.8]))];
  if (k.kind === 'mushroom') return [part(tube(0.2, 0.32, 1.9 * s, 8), '#fff2e6', [x, y + 0.9 * s, z]), part(new THREE.SphereGeometry(1.2, 11, 6, 0, 7, 0, 1.6), a, [x, y + 1.7 * s, z], [0, 0, 0], S), ...[0, 1, 2, 3].map(i => part(new THREE.SphereGeometry(0.2 * s, 6, 5), '#fff2e6', [x + Math.sin(i * 1.7) * 0.75 * s, y + 2.5 * s, z + Math.cos(i * 1.7) * 0.75 * s]))];
  return [part(tube(0.14, 0.2, 1.6 * s, 6), '#6b4630', [x, y + 0.8 * s, z]), part(new THREE.ConeGeometry(1.2, 3.2, 7), a, [x, y + 2.8 * s, z], [0, 0, 0], S), part(new THREE.ConeGeometry(0.85, 2.2, 7), b, [x, y + 4.1 * s, z], [0, 0, 0], S)];
}

/** All islands of one region, the first of them its harbour, and its bare rocks. */
export function makeLand(region: number): THREE.Object3D {
  const p: THREE.BufferGeometry[] = [], lit: THREE.BufferGeometry[] = [], k = LANDS[region]; let first = true;
  ISLES.forEach((s0, i) => {
    if (regionOf(s0) !== region) return;
    const { x, z, r } = s0, port = region > 0 && first, s = shelf(i), turn = Math.atan2(-x, -z), at = (a: number, d: number): [number, number] => [x + Math.sin(turn + a) * d, z + Math.cos(turn + a) * d], [hx, hz] = at(0.5, r * 0.22), dx = Math.sin(turn), dz = Math.cos(turn); first = false;
    p.push(part(tube(r * 0.92, r * 1.05, 4, 13), k.rock, [x, -0.4, z], [0, i, 0]), part(tube(r * 0.86, r * 0.94, 0.5, 13), k.shore, [x, 1.5, z], [0, i, 0]), part(tube(r * 0.42, r * 0.66, 1.5, 10), k.grass, [at(Math.PI, r * 0.16)[0], 2.4, at(Math.PI, r * 0.16)[1]]));
    const house = (hx: number, hz: number, n: number, y = 2.9, big = 1) => {
      p.push(part(box(3.6 * big, 2.8, 3.2), k.walls[n % 4], [hx, y + 1.4, hz], [0, turn, 0]), part(new THREE.ConeGeometry(3 * big, 1.9, 4), k.roofs[n % 4], [hx, y + 3.7, hz], [0, turn + Math.PI / 4, 0]), part(box(0.8, 1.6, 0.1), '#5b3a26', [hx + dx * 1.63 - dz * 0.7, y + 0.9, hz + dz * 1.63 + dx * 0.7], [0, turn, 0]));
      lit.push(part(box(0.9, 0.9, 0.1), '#ffffff', [hx + dx * 1.63 + dz * 0.8, y + 1.6, hz + dz * 1.63 - dx * 0.8], [0, turn, 0]));
    };
    house(hx, hz, i);
    p.push(part(box(2.6, 0.2, port ? 9 : 5.5), '#94683f', [s.x + dx * (port ? 4.5 : 3), 1.5, s.z + dz * (port ? 4.5 : 3)], [0, turn, 0]));
    if (port) { // a proper harbour: more houses, a crane, lamps along the jetty and a flag
      const [ax, az] = at(-0.95, r * 0.5), [bx, bz] = at(1.75, r * 0.5), [cx, cz] = at(-0.55, r * 0.82), [fx, fz] = at(2.6, r * 0.35); house(ax, az, i + 1, 1.7); house(bx, bz, i + 2, 1.7);
      p.push(part(tube(0.18, 0.26, 5, 7), '#c98a2e', [cx, 4, cz]), part(box(0.2, 0.2, 4), '#c98a2e', [cx + dx * 1.4, 6.4, cz + dz * 1.4], [0, turn, 0]), part(tube(0.03, 0.03, 2, 4), '#2b2f36', [cx + dx * 3.2, 5.4, cz + dz * 3.2]), part(tube(0.08, 0.1, 7, 6), '#f3e6cc', [fx, 5.6, fz]), part(box(0.06, 1.1, 1.8), k.stripes[0][0], [fx, 8.4, fz + 0.9]));
      for (const q of [2.2, 5, 7.8]) for (const e of [-1.2, 1.2]) { const lx = s.x + dx * q + dz * e, lz = s.z + dz * q - dx * e; p.push(part(tube(0.09, 0.12, 3.4, 5), '#5e4029', [lx, 1.4, lz])); if (e > 0) lit.push(part(new THREE.SphereGeometry(0.2, 7, 5), '#ffffff', [lx, 3.3, lz])); }
    }
    for (const a of i === 2 ? [2.4] : port ? [3.2, 4.0] : [2.2, 3.1, 4.0]) { const [tx, tz] = at(a, r * 0.5); p.push(...tree(k, tx, tz, 2.6, region ? 0.85 + ((i * 7 + a * 10) % 4) * 0.1 : 1)); }
    const [ox, oz] = at(-0.9, r * 0.55); if (!port) isleQuirk(p, i, r, at, dx, dz, turn, ox, oz, k.stripes[0][0]);
  });
  const g = new THREE.Group(); g.add(solid(p, false), new THREE.Mesh(mergeGeometries(lit), new THREE.MeshBasicMaterial({ color: '#ffd08a' })));
  g.add(solid(SKERRIES.flatMap((q, i) => (regionOf(q) !== region ? [] : [part(new THREE.IcosahedronGeometry(q.r, 1), region ? k.rock : '#4a4652', [q.x, -0.6, q.z], [i, i * 2, 0], [1, region === 2 ? 1.7 : 0.85, 1]), part(new THREE.IcosahedronGeometry(q.r * 0.55, 1), region === 5 ? '#ffffff' : region ? k.shore : '#5c5763', [q.x + q.r * 0.4, 0.4, q.z - q.r * 0.3], [0, i, 0]), part(new THREE.SphereGeometry(0.5, 7, 5), '#e9e6dc', [q.x, q.r * (region === 2 ? 1.6 : 0.8) - 0.5, q.z], [0, 0, 0], [1, 0.3, 1])])), false));
  return g;
}

/** The islands of each region, built when the boat first comes near and drawn only while it is. */
export class Lands {
  readonly group = new THREE.Group(); private made: (THREE.Object3D | null)[] = REGIONS.map(() => null); private word = '';
  constructor() { this.made[0] = makeLand(0); this.group.add(this.made[0]); }
  update(b: Boat, word: string) {
    if (word !== this.word) { this.word = word; const old = this.made[WILD]; if (old) { old.removeFromParent(); old.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } }); this.made[WILD] = null; } }
    REGIONS.forEach((r, i) => {
      const near = Math.hypot(b.x - r.x, b.z - r.z) < r.r + 1350;
      if (near && !this.made[i]) { this.made[i] = makeLand(i); this.group.add(this.made[i]!); }
      if (this.made[i]) this.made[i]!.visible = near;
    });
  }
}

// ---------------------------------------------------------------- ice
const FLOES = 420;
/** Floes that ride the swell and make way for the bow. */
export class Floes {
  readonly mesh: THREE.InstancedMesh; private all: { x: number; z: number; s: number; a: number; dx: number; dz: number }[] = []; private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private v = new THREE.Vector3(); private k = new THREE.Vector3();
  constructor() {
    const rnd = random(4), top = part(new THREE.CylinderGeometry(1, 0.9, 0.5, 7), '#eef6fb', [0, 0.1, 0]), low = part(new THREE.CylinderGeometry(0.92, 0.7, 0.6, 7), '#7fb6cf', [0, -0.35, 0]);
    const area = ICE.reduce((s, q) => s + q.r * q.r, 0);
    for (const q of ICE) for (let i = 0, n = Math.round((FLOES * 2 * q.r * q.r) / area); i < n; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * q.r, x = q.x + Math.sin(a) * d, z = q.z + Math.cos(a) * d; if (ISLES.some(s => Math.hypot(s.x - x, s.z - z) < s.r + 3)) continue; this.all.push({ x, z, s: 1.3 + rnd() * rnd() * 3.6, a: rnd() * 6, dx: 0, dz: 0 }); }
    this.mesh = new THREE.InstancedMesh(mergeGeometries([top, low]), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.5 }), FLOES); this.mesh.frustumCulled = false; this.mesh.count = 0;
  }
  update(b: Boat, t: number, dt: number) {
    let n = 0; if (Math.hypot(b.x - REGIONS[5].x, b.z - REGIONS[5].z) < 900) for (const f of this.all) {
      const far = Math.hypot(f.x - b.x, f.z - b.z); if (far > 420 || n >= FLOES) continue;
      if (far < 14) { const dx = f.x + f.dx - b.x, dz = f.z + f.dz - b.z, d = Math.hypot(dx, dz) || 1, min = f.s + 2.6; if (d < min) { const s = Math.sin(b.heading), c = Math.cos(b.heading), side = dx * c - dz * s > 0 ? 1 : -1; f.dx += c * side * (min - d) * 0.5; f.dz -= s * side * (min - d) * 0.5; } }
      else { const k = Math.exp(-dt * 0.15); f.dx *= k; f.dz *= k; }
      const x = f.x + f.dx, z = f.z + f.dz, y = heightAt(x, z, t); this.e.set((heightAt(x, z + 1, t) - y) * -0.8, f.a, (heightAt(x + 1, z, t) - y) * 0.8);
      this.m.compose(this.v.set(x, y, z), this.q.setFromEuler(this.e), this.k.set(f.s, Math.min(1.5, 0.6 + f.s * 0.22), f.s)); this.mesh.setMatrixAt(n++, this.m);
    }
    this.mesh.count = n; this.mesh.visible = n > 0; if (n) this.mesh.instanceMatrix.needsUpdate = true;
  }
}
export const inIce = (b: Boat) => iceAt(b) > 0.4;

// ---------------------------------------------------------------- rain
/** Rain round the camera: lines that fall and start again at the top. */
export class Rain {
  readonly lines: THREE.LineSegments; private u = { t: { value: 0 }, a: { value: 0 }, eye: { value: new THREE.Vector3() } };
  constructor() {
    const rnd = random(8), pos: number[] = []; for (let i = 0; i < 700; i++) { const x = rnd() * 50, y = rnd() * 30, z = rnd() * 50; pos.push(x, y, z, x, y, z + 1000); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    this.lines = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u,
      vertexShader: `uniform float t; uniform vec3 eye; varying float k; void main() { bool low = position.z > 500.0; vec3 p = vec3(position.x + t * 7.0, position.y - t * 26.0, position.z - (low ? 1000.0 : 0.0));
        p = mod(p - eye, vec3(50.0, 30.0, 50.0)) - vec3(25.0, 12.0, 25.0); k = low ? 0.0 : smoothstep(2.0, 5.0, length(p)); if (low) p += vec3(-0.22, 0.85, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(p + eye, 1.0); }`,
      fragmentShader: 'uniform float a; varying float k; void main() { gl_FragColor = vec4(0.75, 0.82, 0.88, a * (0.12 + 0.3 * k)); }' }));
    this.lines.frustumCulled = false; this.lines.renderOrder = 7; this.lines.visible = false;
  }
  update(t: number, storm: number, eye: THREE.Vector3) { this.lines.visible = storm > 0.25; this.u.a.value = Math.min(1, (storm - 0.25) * 2); this.u.t.value = t; this.u.eye.value.copy(eye); }
}

// ---------------------------------------------------------------- a boat in trouble
export class Stranded {
  readonly group = new THREE.Group(); readonly line: THREE.Mesh; private flare: THREE.Sprite; private arm: THREE.Object3D; private sag = new THREE.Vector3(); private last = '';
  constructor() {
    const sail = '#f3e6cc', wood = '#8a5a34', hull = new THREE.SphereGeometry(1, 12, 6, 0, 7, Math.PI / 2, Math.PI / 2);
    const boat = solid([part(hull, '#3f8f86', [0, 0.75, 0], [0, 0, 0], [1.25, 1.1, 2.9]), part(tube(1, 1, 0.12, 14), wood, [0, 0.7, 0], [0, 0, 0], [1.2, 1, 2.8]), part(box(0.5, 0.1, 1.9), '#c99860', [0, 0.85, -0.2], [0, Math.PI / 2, 0]), part(tube(0.07, 0.1, 3.1, 6), wood, [0, 2.1, 0.6], [0.12, 0, 0.16]), part(new THREE.ConeGeometry(0.75, 1.7, 3), sail, [-0.35, 2.2, 0.2], [0, 0.5, 0.3], [1, 1, 0.12]), part(tube(0.17, 0.25, 0.55, 9), '#7fb069', [0, 1.15, -1.1]), part(new THREE.SphereGeometry(0.17, 9, 7), '#c98a62', [0, 1.6, -1.1]), part(new THREE.SphereGeometry(0.19, 9, 6, 0, 7, 0, 1.5), '#7fb069', [0, 1.65, -1.1]), part(new THREE.SphereGeometry(0.2, 8, 6), '#ffffff', [0.05, 1.05, 1.3], [0, 0, 0], [1, 1, 1.3]), part(new THREE.SphereGeometry(0.13, 8, 6), '#ffffff', [0.05, 1.32, 1.52])]);
    this.arm = solid([part(tube(0.05, 0.07, 0.6, 6), '#7fb069', [0, 0.3, 0]), part(box(0.5, 0.35, 0.03), '#e8453a', [0.22, 0.62, 0])]); this.arm.position.set(0.2, 1.35, -1.1);
    this.flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow(), color: '#ff6a4a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); this.flare.position.set(0, 4.2, 0.6);
    this.group.add(boat, this.arm, this.flare); this.group.visible = false;
    this.line = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: '#d9c08c', roughness: 0.9 })); this.line.visible = false; this.line.frustumCulled = false;
  }
  update(g: Game, from: { x: number; y: number; z: number }, t: number) {
    const w = g.job?.tow ?? null; this.group.visible = !!w; this.line.visible = !!w?.on && !g.job!.done; if (!w) return;
    const y = heightAt(w.x, w.z, t), s = Math.sin(w.face), c = Math.cos(w.face), bow = heightAt(w.x + s * 2, w.z + c * 2, t), side = heightAt(w.x + c, w.z - s, t);
    this.group.position.set(w.x, y - 0.1, w.z); this.group.rotation.set(-Math.atan((bow - y) / 2), w.face, Math.atan(side - y) + (w.on ? 0 : 0.2 + Math.sin(t * 1.3) * 0.05), 'YXZ');
    this.arm.rotation.z = w.on ? 0.2 : Math.sin(t * 6) * 0.8; const f = 0.75 + 0.25 * Math.sin(t * 2.2); this.flare.visible = !w.on; this.flare.scale.setScalar(5 + 5 * f);
    if (!this.line.visible) return;
    const a = new THREE.Vector3(from.x, from.y, from.z), b = new THREE.Vector3(w.x + s * 2.7, y + 0.7, w.z + c * 2.7), d = a.distanceTo(b); this.sag.addVectors(a, b).multiplyScalar(0.5); this.sag.y -= w.slack ? 1.3 : 0.15;
    const key = `${d.toFixed(2)}|${a.x.toFixed(2)}|${a.y.toFixed(2)}|${b.y.toFixed(2)}`; if (key === this.last) return; this.last = key;
    this.line.geometry.dispose(); this.line.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, this.sag, b), 10, 0.045, 5);
  }
}
