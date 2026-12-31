// Everything solid is built in code from simple shapes with painted corners: no downloaded art.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BUOYS, LIGHTHOUSE } from '../sim/world';

type V3 = [number, number, number];
/** One painted part, ready to be merged with others into a single draw call. */
function part(geo: THREE.BufferGeometry, color: string, at: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scale)));
  const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(a, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  g.computeVertexNormals();
  return g;
}
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const tube = (r1: number, r2: number, h: number, s = 10) => new THREE.CylinderGeometry(r1, r2, h, s);
const paint = (rough = 0.65) => new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: rough, side: THREE.DoubleSide });
function solid(parts: THREE.BufferGeometry[], shadow = true): THREE.Mesh {
  const m = new THREE.Mesh(mergeGeometries(parts), paint());
  m.castShadow = m.receiveShadow = shadow;
  return m;
}

// ---------------------------------------------------------------- hull
/** along the boat: z, half width, how high the side stands */
const RIBS: V3[] = [[-4.0, 1.28, 1.12], [-3.2, 1.5, 1.08], [-1.4, 1.64, 1.08], [0.6, 1.62, 1.14], [2.2, 1.34, 1.32], [3.4, 0.82, 1.6], [4.25, 0.26, 1.88], [4.55, 0.03, 2.0]];
const DECK = 0.62;
function hull(): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  // rows from keel to rail: share of the width, height, colour of the strip above it
  const row = (r: V3, k: number): V3 => {
    const bow = Math.max(0, r[0] - 1.5) * 0.12;
    return ([[0, -0.75 + bow, r[0]], [r[1] * 0.72, -0.45 + bow, r[0]], [r[1] * 0.93, 0.1, r[0]], [r[1] * 0.99, r[2] - 0.34, r[0]], [r[1] * 1.03, r[2] - 0.2, r[0]], [r[1], r[2], r[0]]] as V3[])[k];
  };
  const colors = ['#7c2f2a', '#8d3630', '#1f5673', '#f1e2c3', '#1f5673'];
  colors.forEach((color, k) => {
    const p: number[] = [];
    for (let i = 0; i + 1 < RIBS.length; i++) for (const side of [1, -1]) {
      const [a, b, c, d] = [row(RIBS[i], k), row(RIBS[i + 1], k), row(RIBS[i + 1], k + 1), row(RIBS[i], k + 1)].map(v => [v[0] * side, v[1], v[2]]);
      p.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
    const s = row(RIBS[0], k), t = row(RIBS[0], k + 1); // transom
    p.push(s[0], s[1], s[2], t[0], t[1], t[2], -t[0], t[1], t[2], s[0], s[1], s[2], -t[0], t[1], t[2], -s[0], s[1], s[2]);
    out.push(part(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), color));
  });
  const deck: number[] = [], rail: number[] = [];
  for (let i = 0; i + 1 < RIBS.length; i++) {
    const [z0, w0, h0] = RIBS[i], [z1, w1, h1] = RIBS[i + 1], a = w0 * 0.97, b = w1 * 0.97;
    deck.push(a, DECK, z0, -a, DECK, z0, b, DECK, z1, -a, DECK, z0, -b, DECK, z1, b, DECK, z1);
    for (const s of [1, -1]) { // wooden cap along the rail
      const o0 = (w0 + 0.05) * s, i0 = Math.max(0, w0 - 0.13) * s, o1 = (w1 + 0.05) * s, i1 = Math.max(0, w1 - 0.13) * s;
      rail.push(o0, h0 + 0.03, z0, i0, h0 + 0.03, z0, o1, h1 + 0.03, z1, i0, h0 + 0.03, z0, i1, h1 + 0.03, z1, o1, h1 + 0.03, z1);
    }
  }
  const tri = (p: number[], c: string) => part(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), c);
  out.push(tri(deck, '#b98a58'), tri(rail, '#8a5a34'), part(box(2.6, 0.07, 0.2), '#8a5a34', [0, 1.14, -3.98]));
  return out;
}

export interface BoatModel { group: THREE.Group; lamp: THREE.Sprite; flag: THREE.Object3D }
export function makeBoat(): BoatModel {
  const cream = '#f3e6cc', red = '#c8452f', dark = '#2b2f36', steel = '#8c98a3', wood = '#8a5a34';
  const p = hull();
  // wheelhouse, a little ahead of the middle
  p.push(
    part(box(1.75, 0.95, 1.9), cream, [0, DECK + 0.47, 0.75]),
    part(box(1.62, 0.78, 1.72), '#23394a', [0, DECK + 1.3, 0.75]),
    part(box(2.05, 0.14, 2.3), red, [0, DECK + 1.75, 0.72]),
    part(box(1.8, 0.1, 2.0), '#a63626', [0, DECK + 1.86, 0.72]),
  );
  for (const x of [-0.8, 0.8]) for (const z of [-0.1, 0.75, 1.6]) p.push(part(box(0.12, 0.8, 0.12), cream, [x, DECK + 1.3, z]));
  p.push(part(box(0.1, 0.8, 0.12), cream, [0, DECK + 1.3, 1.62]), part(box(0.62, 1.35, 0.06), wood, [0, DECK + 0.7, -0.22]), part(new THREE.SphereGeometry(0.05, 6, 5), '#e8c15a', [0.2, DECK + 0.7, -0.27]));
  // funnel and mast
  p.push(
    part(tube(0.2, 0.24, 1.0), red, [0.5, DECK + 2.3, 0.1]), part(tube(0.21, 0.21, 0.22), cream, [0.5, DECK + 2.5, 0.1]), part(tube(0.23, 0.23, 0.12), dark, [0.5, DECK + 2.84, 0.1]),
    part(tube(0.05, 0.07, 1.9, 6), wood, [0, DECK + 2.8, 0.95]), part(box(0.9, 0.05, 0.05), wood, [0, DECK + 3.2, 0.95]),
    part(tube(0.12, 0.15, 0.08, 8), dark, [0, DECK + 3.78, 0.95]), part(new THREE.ConeGeometry(0.16, 0.14, 8), dark, [0, DECK + 4.1, 0.95]),
  );
  // salvage crane on the after deck, stowed
  p.push(
    part(tube(0.24, 0.32, 0.35), steel, [0, DECK + 0.17, -1.35]), part(tube(0.12, 0.14, 1.3, 8), '#e0a13a', [0, DECK + 0.9, -1.35]),
    part(box(0.14, 0.16, 2.3), '#e0a13a', [0, DECK + 1.75, -2.35], [0.22, 0, 0]), part(tube(0.015, 0.015, 0.9, 4), dark, [0, DECK + 1.5, -3.4]),
    part(new THREE.TorusGeometry(0.09, 0.03, 5, 8, 4.6), steel, [0, DECK + 0.98, -3.4]),
    part(tube(0.17, 0.17, 0.6, 10), steel, [0, DECK + 0.45, -1.8], [0, 0, Math.PI / 2]), part(tube(0.24, 0.24, 0.05, 10), dark, [0.3, DECK + 0.45, -1.8], [0, 0, Math.PI / 2]), part(tube(0.24, 0.24, 0.05, 10), dark, [-0.3, DECK + 0.45, -1.8], [0, 0, Math.PI / 2]),
  );
  // tyres, lifebuoys, crates, a coil of rope and an anchor
  for (const s of [-1, 1]) {
    for (const z of [-2.4, -0.7, 1.0]) p.push(part(new THREE.TorusGeometry(0.26, 0.11, 7, 12), '#23262b', [s * 1.72, 0.5, z], [0, Math.PI / 2, 0]));
    p.push(part(new THREE.TorusGeometry(0.23, 0.07, 7, 12), '#f0643c', [s * 0.92, DECK + 0.55, 0.45], [0, Math.PI / 2, 0]));
  }
  p.push(
    part(box(0.62, 0.5, 0.62), '#a8713f', [-0.85, DECK + 0.25, -3.0], [0, 0.2, 0]), part(box(0.44, 0.38, 0.44), '#c08a52', [-0.9, DECK + 0.69, -3.0], [0, -0.3, 0]),
    part(new THREE.TorusGeometry(0.26, 0.08, 6, 12), '#d9c08c', [0.85, DECK + 0.08, -2.9], [Math.PI / 2, 0, 0]), part(new THREE.TorusGeometry(0.22, 0.07, 6, 12), '#cdb27c', [0.85, DECK + 0.2, -2.9], [Math.PI / 2, 0, 0]),
    part(tube(0.12, 0.12, 0.34, 8), steel, [0, DECK + 0.3, 3.0]), part(box(0.6, 0.1, 0.1), steel, [0, DECK + 0.46, 3.0]),
  );
  const group = new THREE.Group();
  group.add(solid(p));

  // warm windows
  const w: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) for (const z of [0.33, 1.18]) w.push(part(box(0.02, 0.5, 0.62), '#ffffff', [s * 0.82, DECK + 1.32, z]));
  for (const x of [-0.38, 0.38]) { w.push(part(box(0.56, 0.5, 0.02), '#ffffff', [x, DECK + 1.32, 1.62])); w.push(part(box(0.5, 0.4, 0.02), '#ffffff', [x * 1.25, DECK + 1.36, -0.12])); }
  group.add(new THREE.Mesh(mergeGeometries(w), new THREE.MeshBasicMaterial({ color: '#ffc873' })));

  // mast lamp
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff0c4' }));
  bulb.position.set(0, DECK + 3.92, 0.95);
  const lamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow(), color: '#ffc878', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  lamp.position.copy(bulb.position); lamp.scale.setScalar(2.2);
  group.add(bulb, lamp);

  const flag = new THREE.Group();
  const cloth = solid([part(box(0.02, 0.34, 0.26), red, [0, 0, -0.15]), part(box(0.02, 0.34, 0.26), cream, [0, 0, -0.41])], false);
  flag.add(cloth); flag.position.set(0, DECK + 3.45, 0.88);
  group.add(flag);
  return { group, lamp, flag };
}

function glow(): THREE.Texture {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.25, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// ---------------------------------------------------------------- things in the sea
export function makeBuoys(): THREE.Object3D[] {
  return BUOYS.map((_, i) => {
    const c = i % 2 ? '#3f9a5f' : '#d8472f';
    return solid([
      part(tube(0.85, 0.65, 0.7, 12), c, [0, 0.1, 0]), part(tube(0.86, 0.86, 0.16, 12), '#f3e6cc', [0, 0.3, 0]),
      part(tube(0.16, 0.6, 1.5, 6), c, [0, 1.2, 0]), part(tube(0.2, 0.2, 0.1, 8), '#2b2f36', [0, 2.0, 0]), part(new THREE.SphereGeometry(0.17, 8, 6), '#ffe2a0', [0, 2.18, 0]),
    ], false);
  });
}

export function makeLighthouse(): THREE.Object3D {
  const rock = (r: number, seed: number) => {
    const g = new THREE.IcosahedronGeometry(r, 2), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i), y = a.getY(i), z = a.getZ(i);
      const n = 1 + 0.16 * Math.sin(x * 0.45 + seed) * Math.cos(z * 0.5 + seed * 2) + 0.09 * Math.sin(y * 0.9 + x * 0.7 + seed);
      a.setXYZ(i, x * n, y * n, z * n);
    }
    return g;
  };
  const p = [
    part(rock(23, 1), '#4d4a55', [0, -6, 0], [0, 0, 0], [1, 0.62, 1]), part(rock(15, 4), '#5b5761', [-3, 1, 2], [0, 1, 0], [1, 0.6, 0.9]),
    part(rock(8, 7), '#454250', [13, 0, -9]), part(rock(6, 2), '#514d59', [-15, 0, -10]), part(rock(11, 9), '#5f7a4d', [-3, 5.6, 2], [0, 2, 0], [1, 0.42, 0.9]),
  ];
  const y0 = 8, H = 24;
  for (let i = 0; i < 6; i++) {
    const a = 3.5 - i * 0.24;
    p.push(part(tube(a - 0.24, a, H / 6, 14), i % 2 ? '#a9433a' : '#d8cfc0', [-3, y0 + H / 12 + (i * H) / 6, 2]));
  }
  p.push(
    part(tube(3.1, 2.6, 0.7, 14), '#33363e', [-3, y0 + H + 0.35, 2]), part(tube(1.5, 1.5, 2.8, 10), '#20262f', [-3, y0 + H + 2.1, 2]),
    part(new THREE.ConeGeometry(2.3, 2.2, 10), '#7d342e', [-3, y0 + H + 4.6, 2]), part(box(1.4, 2.6, 0.5), '#3a2a22', [-3, y0 + 1.4, -1.4]),
    part(box(6, 3.4, 5), '#c9c0b2', [6, y0 + 0.6, 3]), part(new THREE.ConeGeometry(4.6, 2.6, 4), '#6d3a33', [6, y0 + 3.6, 3], [0, Math.PI / 4, 0]),
  );
  const m = solid(p, false);
  m.position.set(LIGHTHOUSE.x, 0, LIGHTHOUSE.z);
  return m;
}
