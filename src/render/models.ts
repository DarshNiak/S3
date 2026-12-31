// Everything solid is built in code from simple shapes with painted corners: no downloaded art.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Kind } from '../sim/cargo';
import { CRANE, DECK, LAMP, RIBS } from '../sim/deck';
import { TIP } from '../sim/game';
import { BUOYS, HARBOUR, ISLES, PIER } from '../sim/world';
import { FINDS, type Wear } from '../career';

type V3 = [number, number, number];
/** One painted part, ready to be merged with others into a single draw call. */
export function part(geo: THREE.BufferGeometry, color: string, at: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scale)));
  const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(a, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  g.computeVertexNormals();
  return g;
}
export const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const tube = (r1: number, r2: number, h: number, s = 10) => new THREE.CylinderGeometry(r1, r2, h, s);
const paint = (rough = 0.65) => new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: rough, side: THREE.DoubleSide });
export function solid(parts: THREE.BufferGeometry[], shadow = true): THREE.Mesh {
  const m = new THREE.Mesh(mergeGeometries(parts), paint());
  m.castShadow = m.receiveShadow = shadow;
  return m;
}

// ---------------------------------------------------------------- hull
const STRIPS = 5;
function hull(colors = ['#7c2f2a', '#8d3630', '#1f5673', '#f1e2c3', '#1f5673'], planks = '#b98a58'): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  // rows from keel to rail: share of the width, height, colour of the strip above it
  const row = (r: readonly [number, number, number], k: number): V3 => {
    const bow = Math.max(0, r[0] - 1.5) * 0.12;
    return ([[0, -0.75 + bow, r[0]], [r[1] * 0.72, -0.45 + bow, r[0]], [r[1] * 0.93, 0.1, r[0]], [r[1] * 0.99, r[2] - 0.34, r[0]], [r[1] * 1.03, r[2] - 0.2, r[0]], [r[1], r[2], r[0]]] as V3[])[k];
  };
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
  out.push(tri(deck, planks), tri(rail, '#8a5a34'), part(box(2.6, 0.07, 0.2), '#8a5a34', [0, 1.14, -3.98]));
  return out;
}

export interface BoatModel { group: THREE.Group; lamp: THREE.Sprite; flag: THREE.Object3D; wear(w: Wear, hull: number): void }
/** What a better boat has more than the old lugger. The deck stays as it is, so every hand knows its way. */
function fittings(h: number): THREE.BufferGeometry[] {
  const p: THREE.BufferGeometry[] = [], dark = '#23262b', steel = '#8c98a3', cream = '#f3e6cc';
  if (h === 1) { // tugboat: a thick rope fender round the bow, a big funnel, a tow post
    for (let i = 0; i < 9; i++) { const a = -1.1 + i * 0.275; p.push(part(new THREE.TorusGeometry(0.2, 0.12, 6, 10), dark, [Math.sin(a) * 1.0, 1.42 + Math.cos(a) * 0.32, 2.75 + Math.cos(a) * 1.65], [0, a + Math.PI / 2, 0])); }
    p.push(part(tube(0.34, 0.38, 1.5), '#e0a13a', [0.42, DECK + 2.55, 0.05]), part(tube(0.36, 0.36, 0.3), dark, [0.42, DECK + 3.2, 0.05]), part(tube(0.355, 0.36, 0.2), cream, [0.42, DECK + 2.75, 0.05]));
  }
  if (h === 2) { // cutter: a long bowsprit with two sails, brass rail
    p.push(part(tube(0.05, 0.09, 2.6, 7), '#8a5a34', [0, 2.35, 5.2], [Math.PI / 2 - 0.2, 0, 0]), part(tube(0.05, 0.08, 3.4, 7), '#8a5a34', [0, DECK + 4.6, 0.95]));
    const sail = (a: V3, b: V3, c: V3, color: string) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, ...c, ...a], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(18).fill(0.57), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2)); g.setIndex([0, 1, 2]); return part(g, color); };
    p.push(sail([0, DECK + 6.1, 1], [0, 2.7, 6.3], [0.35, 2.75, 3.1], '#fff3dc'), sail([0, DECK + 5.2, 1.05], [0, 2.55, 4.6], [0.3, DECK + 2.4, 1.7], '#f3d9a8'));
    p.push(part(tube(0.2, 0.2, 0.16, 12), '#e8b84a', [0.5, DECK + 2.62, 0.1]));
  }
  if (h === 3) { // icebreaker: a steel bow, a crow's nest and a radar
    for (const s of [-1, 1]) p.push(part(box(0.1, 1.5, 2.5), '#5f707d', [s * 0.52, 0.95, 3.5], [0, -s * 0.46, 0]), part(box(0.12, 0.16, 2.6), '#e0a13a', [s * 0.55, 1.62, 3.5], [0, -s * 0.46, 0]));
    p.push(part(box(0.22, 1.9, 0.3), '#4b5a66', [0, 1.05, 4.6], [-0.25, 0, 0]), part(tube(0.34, 0.26, 0.5, 10), '#c8452f', [0, DECK + 3.3, 0.95]), part(tube(0.36, 0.36, 0.06, 10), cream, [0, DECK + 3.56, 0.95]), part(tube(0.04, 0.05, 1.7, 6), steel, [0, DECK + 4.4, 0.95]), part(box(1.1, 0.12, 0.14), cream, [0, DECK + 5.2, 0.95], [0, 0.5, 0]), part(tube(0.3, 0.34, 1.2), '#c8452f', [0.45, DECK + 2.4, 0.05]), part(tube(0.31, 0.31, 0.22), dark, [0.45, DECK + 2.95, 0.05]));
  }
  return p;
}
export function makeBoat(): BoatModel {
  const cream = '#f3e6cc', red = '#c8452f', dark = '#2b2f36', steel = '#8c98a3', wood = '#8a5a34';
  const p = hull().slice(STRIPS); // the painted strips are a mesh of their own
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
  // the crane's foot and its winch: the moving part is built in makeCrane()
  p.push(
    part(tube(0.3, 0.4, 0.3), steel, [CRANE.x, DECK + 0.15, CRANE.z]),
    part(tube(0.15, 0.15, 0.42, 10), steel, [0.28, DECK + 0.62, CRANE.z], [0, 0, Math.PI / 2]), part(tube(0.24, 0.24, 0.05, 12), '#e0a13a', [0.5, DECK + 0.62, CRANE.z], [0, 0, Math.PI / 2]),
    part(box(0.05, 0.3, 0.05), wood, [0.56, DECK + 0.74, CRANE.z]), part(box(0.18, 0.05, 0.05), dark, [0.62, DECK + 0.88, CRANE.z]),
  );
  // tyres, lifebuoys, a coil of rope and an anchor
  for (const s of [-1, 1]) {
    for (const z of [-2.4, -0.7, 1.0]) p.push(part(new THREE.TorusGeometry(0.26, 0.11, 7, 12), '#23262b', [s * 1.72, 0.5, z], [0, Math.PI / 2, 0]));
    if (s > 0) p.push(part(new THREE.TorusGeometry(0.23, 0.07, 7, 12), '#f0643c', [s * 0.92, DECK + 0.55, 0.45], [0, Math.PI / 2, 0]));
  }
  // the firebox, a heap of coal, and the searchlight's post
  p.push(
    part(box(0.12, 0.78, 0.86), '#4a4f57', [-0.92, DECK + 0.42, 0.35]), part(box(0.05, 0.1, 0.95), '#e0a13a', [-0.96, DECK + 0.84, 0.35]), part(box(0.05, 0.06, 0.6), '#2b2f36', [-0.99, DECK + 0.15, 0.35]),
    ...[[0, 0], [0.16, 0.08], [-0.13, 0.12], [0.05, -0.16], [0.02, 0.05]].map(([x, z], i) => part(new THREE.DodecahedronGeometry(0.13), i % 2 ? '#24262b' : '#30333a', [-1.12 + x * 0.6, DECK + 0.07 + (i === 4 ? 0.12 : 0), 1.15 + z])),
    part(tube(0.05, 0.07, 1.0, 7), steel, [LAMP.x, DECK + 0.5, LAMP.z]),
  );
  p.push(
    part(new THREE.TorusGeometry(0.2, 0.07, 6, 12), '#d9c08c', [0.78, DECK + 0.08, 2.1], [Math.PI / 2, 0, 0]), part(new THREE.TorusGeometry(0.17, 0.06, 6, 12), '#cdb27c', [0.78, DECK + 0.18, 2.1], [Math.PI / 2, 0, 0]),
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
  const cloth = solid([part(box(0.02, 0.34, 0.26), red)], false), sides = solid(hull().slice(0, STRIPS)), cat = makeCat();
  flag.add(cloth); flag.position.set(0, DECK + 3.45, 0.88); cat.position.set(-0.42, DECK + 1.91, 1.2); cat.rotation.y = -0.5; cat.visible = false;
  const extra = solid([part(box(0.01, 0.01, 0.01), red, [0, DECK, 0])]); extra.visible = false; group.add(flag, sides, cat, extra); let hullNow = -1;
  let worn = '';
  const wear = (w: Wear, h: number) => {
    if (h !== hullNow) { hullNow = h; extra.visible = h > 0; if (h) { extra.geometry.dispose(); const f = fittings(h); extra.geometry = mergeGeometries(f); } }
    const now = `${w.paint}|${w.flag}|${w.pet}`; if (now === worn) return; worn = now;
    const paintOf = FINDS.paint[w.paint], stripes = FINDS.flag[w.flag].colors!, size = 0.52 / stripes.length, m = sides.material as THREE.MeshStandardMaterial;
    sides.geometry.dispose(); sides.geometry = mergeGeometries(hull(paintOf.colors).slice(0, STRIPS));
    m.emissive.set(paintOf.rarity === 'legendary' ? '#1fae9c' : '#000000'); m.emissiveIntensity = 0.75;
    cloth.geometry.dispose(); cloth.geometry = mergeGeometries(stripes.map((c, i) => part(box(0.02, 0.34, size), c, [0, 0, -0.02 - size * (i + 0.5)])));
    cat.visible = w.pet === 1;
  };
  wear({ paint: 0, flag: 0, hat: 0, horn: 0, pet: 0 }, 0);
  return { group, lamp, flag, wear };
}

/** The ship's cat keeps watch on the wheelhouse roof. */
function makeCat() {
  const fur = '#e08a3c', pale = '#fbe6c8', dark = '#2b2320';
  const m = solid([
    part(new THREE.SphereGeometry(0.15, 9, 7), fur, [0, 0.15, -0.03], [0, 0, 0], [0.85, 1.1, 1.1]), part(new THREE.SphereGeometry(0.115, 9, 7), fur, [0, 0.36, 0.07]), part(new THREE.SphereGeometry(0.07, 7, 6), pale, [0, 0.16, 0.1]),
    part(new THREE.SphereGeometry(0.045, 7, 5), pale, [0, 0.33, 0.165]), part(new THREE.SphereGeometry(0.014, 5, 4), dark, [0.045, 0.385, 0.17]), part(new THREE.SphereGeometry(0.014, 5, 4), dark, [-0.045, 0.385, 0.17]),
    ...[-1, 1].flatMap(s => [part(new THREE.ConeGeometry(0.042, 0.09, 4), fur, [s * 0.065, 0.485, 0.06]), part(tube(0.032, 0.035, 0.16, 6), pale, [s * 0.06, 0.07, 0.12])]),
    part(new THREE.TorusGeometry(0.13, 0.03, 5, 9, 2.6), fur, [0.1, 0.1, -0.14], [Math.PI / 2, 0, 0.4]),
  ]);
  m.scale.setScalar(1.35); return m;
}
/** A small whale that swims along. */
export function makeWhale() {
  const blue = '#4a7f9f', g = new THREE.Group();
  g.add(solid([
    part(new THREE.SphereGeometry(1.3, 14, 9), blue, [0, 0, 0.4], [0, 0, 0], [0.9, 0.75, 1.7]), part(new THREE.SphereGeometry(1.2, 12, 8), '#dbe9ee', [0, -0.25, 0.6], [0, 0, 0], [0.85, 0.65, 1.6]), part(new THREE.ConeGeometry(0.7, 2.4, 9), blue, [0, 0.12, -2.3], [-Math.PI / 2 - 0.12, 0, 0]),
    ...[-1, 1].flatMap(s => [part(new THREE.SphereGeometry(0.5, 8, 6), blue, [s * 0.55, 0.5, -3.5], [0, s * 0.5, s * 0.15], [1.2, 0.16, 0.7]), part(new THREE.SphereGeometry(0.09, 6, 5), '#14202a', [s * 1.02, 0.05, 1.6]), part(new THREE.SphereGeometry(0.5, 8, 6), blue, [s * 1.3, -0.4, 0.7], [0, 0, -s * 0.5], [1.1, 0.16, 0.55])]),
  ], false));
  g.visible = false; return g;
}

export function glow(): THREE.Texture {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.25, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// ---------------------------------------------------------------- things in the sea
export interface Buoy { group: THREE.Object3D; light(on: boolean, hope: number): void }
export function makeBuoys(): Buoy[] {
  const map = glow();
  return BUOYS.map((_, i) => {
    const c = i % 2 ? '#3f9a5f' : '#d8472f', bulb = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffe2a0' })), halo = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: '#ffc878', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    bulb.position.y = halo.position.y = 2.18; halo.scale.setScalar(3);
    const group = solid([
      part(tube(0.85, 0.65, 0.7, 12), c, [0, 0.1, 0]), part(tube(0.86, 0.86, 0.16, 12), '#f3e6cc', [0, 0.3, 0]),
      part(tube(0.16, 0.6, 1.5, 6), c, [0, 1.2, 0]), part(tube(0.2, 0.2, 0.1, 8), '#2b2f36', [0, 2.0, 0]),
    ], false);
    group.add(bulb, halo);
    // while it is mended the bulb begins to glow
    return { group, light(on, hope) { halo.visible = on; bulb.material.color.set('#3a3f46').lerp(new THREE.Color('#ffe2a0'), on ? 1 : hope * 0.6); } };
  });
}

/** Where delivered post is set down on an island: on the side that faces home. */
export function shelf(i: number) { const s = ISLES[i], d = Math.hypot(s.x, s.z); return { x: s.x - (s.x / d) * (s.r - 3.5), z: s.z - (s.z / d) * (s.r - 3.5), y: 1.75 }; }
/** Something of its own on each island: puffins, a kettle, goats, a biscuit… */
export function isleQuirk(p: THREE.BufferGeometry[], i: number, r: number, at: (a: number, d: number) => [number, number], dx: number, dz: number, turn: number, ox: number, oz: number, color: string) {
  const y = 1.8;
    if (i === 0) for (const k of [0, 1, 2]) { const [a, b] = at(-1.1 + k * 0.35, r * 0.72); p.push(part(new THREE.SphereGeometry(0.34, 8, 6), '#22262c', [a, y + 0.4, b], [0, 0, 0], [0.9, 1.3, 0.9]), part(new THREE.SphereGeometry(0.27, 8, 6), '#f7f3ea', [a + dx * 0.14, y + 0.42, b + dz * 0.14], [0, 0, 0], [0.8, 1.2, 0.8]), part(new THREE.ConeGeometry(0.1, 0.3, 5), '#f08a24', [a + dx * 0.38, y + 0.72, b + dz * 0.38], [Math.PI / 2, 0, -turn])); }
    if (i === 1) p.push(part(new THREE.SphereGeometry(1.2, 12, 9), '#8c98a3', [ox, y + 1, oz], [0, 0, 0], [1, 0.85, 1]), part(tube(0.12, 0.26, 1.2, 7), '#8c98a3', [ox + 1.3, y + 1.3, oz], [0, 0, -0.8]), part(new THREE.TorusGeometry(0.75, 0.1, 6, 14, Math.PI), '#2b2f36', [ox, y + 1.8, oz]), part(new THREE.SphereGeometry(0.2, 7, 6), '#2b2f36', [ox, y + 2.1, oz]));
    if (i === 2) for (const k of [0, 1]) { const [a, b] = at(-1.2 + k * 0.6, r * 0.62); p.push(part(box(0.55, 0.6, 1.1), '#f3eee2', [a, y + 0.8, b], [0, k * 1.4, 0]), part(box(0.34, 0.4, 0.5), '#f3eee2', [a + Math.sin(k * 1.4) * 0.75, y + 1.25, b + Math.cos(k * 1.4) * 0.75], [0, k * 1.4, 0]), part(new THREE.ConeGeometry(0.07, 0.4, 5), '#7b6a58', [a + Math.sin(k * 1.4) * 0.65, y + 1.6, b + Math.cos(k * 1.4) * 0.65]), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([u, v]) => part(box(0.12, 0.55, 0.12), '#d9d0bd', [a + u * 0.2, y + 0.27, b + v * 0.32]))); }
    if (i === 3) { p.push(part(tube(1.5, 1.5, 0.45, 18), '#c98f4e', [ox, y + 1.4, oz], [Math.PI / 2 - 0.25, 0, -turn])); for (let k = 0; k < 6; k++) p.push(part(new THREE.SphereGeometry(0.16, 6, 5), '#5b3a26', [ox + Math.cos(k * 1.05) * 0.85 * dz + dx * 0.24, y + 1.4 + Math.sin(k * 1.05) * 0.85, oz - Math.cos(k * 1.05) * 0.85 * dx + dz * 0.24])); }
    if (i === 4) p.push(part(tube(0.55, 0.55, 2.2, 9), '#c8452f', [ox, y + 1.7, oz]), part(tube(0.57, 0.57, 0.4, 9), '#f6eedd', [ox, y + 2.2, oz]), part(tube(0.62, 0.62, 0.35, 9), '#f6eedd', [ox, y + 2.8, oz]), part(new THREE.SphereGeometry(0.6, 9, 7), '#c8452f', [ox + dx * 0.5, y + 0.55, oz + dz * 0.5], [0, turn, 0], [1, 0.9, 1.9]));
    if (i === 5) p.push(part(new THREE.SphereGeometry(1.2, 12, 9), '#f5d53c', [ox, y + 1.1, oz], [0, 0, 0], [1.3, 1, 1]), part(new THREE.ConeGeometry(0.35, 0.6, 8), '#f5d53c', [ox + 1.65, y + 1.1, oz], [0, 0, -Math.PI / 2]), part(new THREE.SphereGeometry(0.4, 7, 5), '#4f7a4a', [ox - 1.4, y + 1.7, oz], [0, 0, 0.6], [1.5, 0.25, 0.7]));
    if (i === 6) p.push(part(new THREE.SphereGeometry(1.25, 12, 9), '#f3e9ea', [ox, y + 0.8, oz]), part(new THREE.SphereGeometry(1.27, 12, 6, 0, 7, 0, 1.4), '#a8538f', [ox, y + 0.8, oz]), ...[-0.5, 0, 0.5].map(q => part(new THREE.ConeGeometry(0.25, 1.6, 5), '#5f8a55', [ox + q * 0.8, y + 2.7, oz], [0, 0, -q])));
    if (i === 7) p.push(part(box(2, 0.12, 0.6), '#94683f', [ox, y + 0.6, oz], [0, turn, 0]), part(box(2, 0.7, 0.1), '#94683f', [ox - dx * 0.32, y + 1.05, oz - dz * 0.32], [0, turn, 0]), part(new THREE.SphereGeometry(0.4, 9, 7), '#8c98a3', [ox, y + 0.9, oz], [0, turn, 0], [1.5, 0.75, 0.9]));
    if (i < 8) return;
    const n = (i * 5 + 3) % 8, up = Math.atan2(dx, dz);
    if (n === 0) { p.push(part(tube(0.9, 1.4, 4.6, 8), '#f3e6cc', [ox, y + 2.3, oz]), part(new THREE.ConeGeometry(1.15, 1.2, 8), color, [ox, y + 5.2, oz])); for (let k = 0; k < 4; k++) p.push(part(box(0.5, 2.6, 0.08), '#fff8e8', [ox + dx * 1.15 + dz * Math.sin(k * 1.571 + 0.4) * 1.5, y + 4.3 + Math.cos(k * 1.571 + 0.4) * 1.5, oz + dz * 1.15 - dx * Math.sin(k * 1.571 + 0.4) * 1.5], [0, up, -(k * 1.571 + 0.4)])); } // a windmill
    if (n === 1) p.push(part(tube(0.08, 0.08, 3.6, 6), '#fff3dc', [ox, y + 1.8, oz]), part(new THREE.ConeGeometry(2.3, 1.1, 10), color, [ox, y + 3.8, oz]), part(new THREE.SphereGeometry(0.16, 7, 5), '#e8b84a', [ox, y + 4.4, oz]), part(box(0.8, 0.12, 2), '#e9c98c', [ox + 1, y + 0.4, oz], [0.12, up, 0])); // a parasol
    if (n === 2) p.push(part(new THREE.SphereGeometry(1.3, 12, 8), '#e8b84a', [ox, y + 1, oz], [0, 0, 0], [1, 0.85, 1]), part(tube(0.12, 0.3, 1.3, 7), '#e8b84a', [ox + 1.45, y + 1.3, oz], [0, 0, -0.8]), part(new THREE.SphereGeometry(0.22, 7, 6), color, [ox, y + 2.2, oz]), part(new THREE.TorusGeometry(0.6, 0.12, 6, 12, 4), '#c98a2e', [ox - 1.4, y + 1.1, oz], [0, 0, 1.1])); // a teapot
    if (n === 3) p.push(part(new THREE.ConeGeometry(1.7, 2.6, 5), color, [ox, y + 1.3, oz], [0, up, 0]), part(new THREE.ConeGeometry(0.6, 1.7, 3), '#2b2f36', [ox + dx * 1.1, y + 0.8, oz + dz * 1.1], [0, up, 0], [1, 1, 0.5]), ...[0, 1, 2].map(k => part(tube(0.09, 0.09, 1.1, 5), '#6b4630', [ox + dx * 3 , y + 0.25, oz + dz * 3], [1.4, k * 1.05, 0]))); // a tent and a fireplace
    if (n === 4) p.push(part(box(1.5, 2.6, 1.3), '#8b8f97', [ox, y + 1.2, oz], [0, up, 0]), part(box(0.35, 0.9, 0.5), '#7a7e87', [ox + dx * 0.8, y + 1.3, oz + dz * 0.8], [0, up, 0]), part(box(1.7, 0.4, 1.5), '#6a6e77', [ox, y + 2.6, oz], [0, up, 0])); // a big stone face
    if (n === 5) for (const [k, h] of [[0, 0.55], [1.15, 0.55], [0.55, 1.5]]) p.push(part(tube(0.5, 0.5, 1.1, 10), k ? '#a8713f' : '#c8854a', [ox + k * dz, y + h, oz - k * dx], [Math.PI / 2, 0, -up])); // barrels
    if (n === 6) p.push(part(new THREE.SphereGeometry(0.95, 10, 8), '#ffffff', [ox, y + 0.8, oz]), part(new THREE.SphereGeometry(0.65, 10, 8), '#ffffff', [ox, y + 2, oz]), part(new THREE.SphereGeometry(0.45, 10, 8), '#ffffff', [ox, y + 2.9, oz]), part(new THREE.ConeGeometry(0.1, 0.6, 6), '#f08a24', [ox + dx * 0.65, y + 2.9, oz + dz * 0.65], [Math.PI / 2, 0, -up]), part(tube(0.35, 0.35, 0.5, 9), '#22262c', [ox, y + 3.4, oz]), part(tube(0.6, 0.6, 0.07, 9), color, [ox, y + 3.2, oz])); // someone made of snow, or of sand
    if (n === 7) { p.push(part(tube(0.12, 0.15, 3.4, 6), '#6b4630', [ox - 1.2 * dz, y + 1.7, oz + 1.2 * dx]), part(tube(0.12, 0.15, 3.4, 6), '#6b4630', [ox + 1.2 * dz, y + 1.7, oz - 1.2 * dx])); for (let k = 0; k < 5; k++) p.push(part(box(0.42, 0.5, 0.04), [color, '#fff3dc', '#f2d14a', '#4fa3c7', color][k], [ox + (k - 2) * 0.5 * dz, y + 2.7 - (2 - Math.abs(k - 2)) * 0.13, oz - (k - 2) * 0.5 * dx], [0, up, 0])); } // washing on a line
}
export interface CraneModel { group: THREE.Group; aim(x: number, z: number): void; rope: THREE.Mesh; hook: THREE.Object3D }
export function makeCrane(): CraneModel {
  const group = new THREE.Group(), yellow = '#e6a93c', dark = '#2b2f36', H = 1.75;
  const boom = solid([part(box(0.13, 0.15, 1), yellow, [0, 0, 0.5]), part(box(0.18, 0.2, 0.06), dark, [0, 0, 0.02]), part(tube(0.11, 0.11, 0.08, 10), dark, [0, 0, 0.985], [0, 0, Math.PI / 2], [1, 1, 0.35])]);
  const mast = solid([part(tube(0.13, 0.16, H - 0.25, 8), yellow, [0, (H - 0.25) / 2 + 0.25, 0]), part(tube(0.18, 0.18, 0.16, 10), dark, [0, H, 0])]);
  boom.position.y = H; group.add(mast, boom); group.position.set(CRANE.x, DECK, CRANE.z);
  const rope = new THREE.Mesh(tube(0.022, 0.022, 1, 5), new THREE.MeshStandardMaterial({ color: '#3a3430' }));
  const hook = solid([part(tube(0.09, 0.09, 0.16, 8), '#c8452f', [0, 0.16, 0]), part(new THREE.TorusGeometry(0.11, 0.035, 6, 10, 4.7), '#aab4bd', [0, 0, 0], [0, 0, 2.3])]);
  return {
    group, rope, hook,
    aim(x, z) {
      const dx = x - CRANE.x, dz = z - CRANE.z, r = Math.hypot(dx, dz), up = TIP - DECK - H;
      group.rotation.y = Math.atan2(dx, dz);
      boom.rotation.x = -Math.atan2(up, r); boom.scale.z = Math.hypot(r, up);
    },
  };
}

export interface SailorModel { group: THREE.Group; pose(t: number, speed: number, work: number): void }
/** What sits on the head: see FINDS.hat. */
function hat(n: number, coat: string): THREE.BufferGeometry[] {
  const ball = (r: number, c: string, at: V3) => part(new THREE.SphereGeometry(r, 9, 7), c, at), cap = (c: string) => part(new THREE.SphereGeometry(0.185, 10, 6, 0, 7, 0, 1.5), c, [0, 1.12, -0.005]);
  if (n === 1) return [part(tube(0.15, 0.18, 0.13, 12), '#e8c878', [0, 1.25, 0]), part(tube(0.34, 0.36, 0.03, 14), '#dcb964', [0, 1.18, 0]), part(tube(0.183, 0.186, 0.045, 12), '#c8452f', [0, 1.215, 0])];
  if (n === 2) return [cap('#2f6f9f'), part(tube(0.195, 0.195, 0.07, 12), '#f3f6f8', [0, 1.14, 0]), ball(0.075, '#f3f6f8', [0, 1.35, 0])];
  if (n === 3) return [part(tube(0.17, 0.17, 0.16, 12), '#ffffff', [0, 1.22, 0]), ball(0.15, '#ffffff', [0.07, 1.36, 0.02]), ball(0.15, '#ffffff', [-0.08, 1.36, 0.03]), ball(0.15, '#f4f4f4', [0, 1.37, -0.08])];
  if (n === 7) return [part(new THREE.SphereGeometry(0.215, 12, 8), '#c98f4a', [0, 1.12, 0]), part(tube(0.24, 0.27, 0.06, 12), '#a8713f', [0, 0.95, 0]), part(tube(0.11, 0.11, 0.05, 12), '#23394a', [0, 1.11, 0.2], [Math.PI / 2, 0, 0]), part(new THREE.TorusGeometry(0.11, 0.022, 6, 14), '#e8b84a', [0, 1.11, 0.215])];
  if (n === 9) return [part(tube(0.21, 0.21, 0.16, 12), '#6b4630', [0, 1.2, 0]), part(new THREE.SphereGeometry(0.2, 10, 5, 0, 7, 0, 1.5), '#3f5f8a', [0, 1.26, 0]), ball(0.09, '#6b4630', [0.19, 1.03, 0]), ball(0.09, '#6b4630', [-0.19, 1.03, 0]), ball(0.035, '#e8b84a', [0, 1.21, 0.21])];
  if (n === 10) return [part(tube(0.21, 0.185, 0.13, 12), '#e8b84a', [0, 1.21, 0]), ...[0, 1, 2, 3, 4, 5].flatMap(i => [part(new THREE.ConeGeometry(0.05, 0.13, 5), '#e8b84a', [Math.sin(i * 1.047) * 0.185, 1.33, Math.cos(i * 1.047) * 0.185]), ball(0.028, i % 2 ? '#4fa3c7' : '#c8452f', [Math.sin(i * 1.047) * 0.205, 1.215, Math.cos(i * 1.047) * 0.205])]), ball(0.13, '#7a2f3a', [0, 1.27, 0])];
  if (n >= 4) { const top = n === 4 ? '#f7f3ea' : n === 5 ? '#1f3550' : n === 8 ? '#f6f3ec' : '#7a2f3a'; return [part(tube(0.24, 0.19, 0.09, 14), top, [0, 1.25, 0]), part(tube(0.185, 0.185, 0.06, 12), '#1c2026', [0, 1.18, 0]), part(tube(0.17, 0.17, 0.02, 12), '#1c2026', [0, 1.155, 0.1]), ball(0.035, '#e8b84a', [0, 1.21, 0.185]), ...(n > 4 ? [part(tube(0.243, 0.243, 0.025, 14), '#e8b84a', [0, 1.285, 0])] : [])]; }
  return [part(new THREE.SphereGeometry(0.185, 10, 6, 0, 7, 0, 1.45), coat, [0, 1.12, -0.01]), part(tube(0.2, 0.29, 0.05, 12), coat, [0, 1.13, -0.04])];
}
/** A small sailor in a yellow raincoat. */
export function makeSailor(coat = '#f2b632', wears = 0): SailorModel {
  const group = new THREE.Group(), body = new THREE.Group(), skin = '#e3a27a', navy = '#26415a';
  body.add(solid([
    part(tube(0.17, 0.25, 0.52, 10), coat, [0, 0.62, 0]), part(tube(0.255, 0.26, 0.05, 10), '#d99a1e', [0, 0.37, 0]), part(tube(0.12, 0.17, 0.1, 10), navy, [0, 0.91, 0]),
    part(new THREE.SphereGeometry(0.17, 10, 8), skin, [0, 1.07, 0]), part(new THREE.SphereGeometry(0.03, 6, 5), '#d08a62', [0, 1.05, 0.17]),
    part(new THREE.SphereGeometry(0.022, 6, 5), '#2b2320', [0.06, 1.1, 0.155]), part(new THREE.SphereGeometry(0.022, 6, 5), '#2b2320', [-0.06, 1.1, 0.155]),
    ...hat(wears, coat),
    part(box(0.03, 0.03, 0.02), navy, [0, 0.72, 0.21]), part(box(0.03, 0.03, 0.02), navy, [0, 0.58, 0.235]),
  ]));
  const limb = (x: number, y: number, parts: THREE.BufferGeometry[]) => { const g = new THREE.Group(); g.position.set(x, y, 0); g.add(solid(parts)); return g; };
  const leg = () => [part(tube(0.075, 0.075, 0.26, 7), navy, [0, -0.12, 0]), part(box(0.14, 0.14, 0.24), '#c8452f', [0, -0.29, 0.035])];
  const arm = () => [part(tube(0.06, 0.075, 0.34, 7), coat, [0, -0.16, 0]), part(new THREE.SphereGeometry(0.065, 7, 6), skin, [0, -0.36, 0])];
  const L = limb(0.1, 0.36, leg()), R = limb(-0.1, 0.36, leg()), A = limb(0.22, 0.83, arm()), B = limb(-0.22, 0.83, arm());
  body.add(A, B); group.add(body, L, R); group.scale.setScalar(1.12);
  let step = 0, last = 0;
  return {
    group,
    pose(t, speed, work) {
      const dt = Math.min(0.1, Math.max(0, t - last)); last = t; step += dt * speed * 5.2;
      const k = Math.min(1, speed / 2), s = Math.sin(step);
      L.rotation.x = s * 0.85 * k; R.rotation.x = -s * 0.85 * k;
      A.rotation.set(-s * 0.7 * k - work * (1.1 + Math.sin(t * 9) * 0.35), 0, 0.18); B.rotation.set(s * 0.7 * k - work * (1.1 - Math.sin(t * 9) * 0.35), 0, -0.18);
      body.position.y = Math.abs(Math.cos(step)) * 0.05 * k + Math.sin(t * 2.2) * 0.008; body.rotation.z = s * 0.06 * k; body.rotation.x = 0.1 * k + work * 0.18;
    },
  };
}

/** Cargo stands on y = 0 and is as tall as GOODS says. */
export function makeGoods(kind: Kind): THREE.Mesh {
  const wood = '#a8713f', pale = '#c99860', gold = '#e8b84a', dark = '#26282d', p: THREE.BufferGeometry[] = [];
  if (kind === 'piano') {
    p.push(part(box(0.95, 0.22, 0.75), dark, [0, 0.52, 0.02]), part(tube(0.42, 0.42, 0.22, 14), dark, [0.12, 0.52, 0.3]), part(box(0.9, 0.05, 0.2), '#f5efe2', [0, 0.6, -0.44]), part(box(0.95, 0.08, 0.24), dark, [0, 0.54, -0.44]),
      part(box(0.85, 0.03, 0.7), '#33363d', [0.05, 0.8, 0.2], [0, 0, 0.5]), part(box(0.6, 0.2, 0.03), '#33363d', [0, 0.74, -0.3]));
    for (let i = 0; i < 6; i++) p.push(part(box(0.045, 0.03, 0.12), dark, [-0.36 + i * 0.145, 0.635, -0.41]));
    for (const [x, z] of [[-0.38, -0.35], [0.38, -0.35], [0.1, 0.55]]) p.push(part(tube(0.045, 0.06, 0.42, 6), gold, [x, 0.21, z]));
  } else if (kind === 'safe') {
    p.push(part(box(0.78, 0.86, 0.72), '#4b5a66', [0, 0.5, 0]), part(box(0.62, 0.68, 0.05), '#5f707d', [0, 0.5, -0.37]), part(tube(0.12, 0.12, 0.07, 12), gold, [-0.1, 0.55, -0.42], [Math.PI / 2, 0, 0]), part(box(0.05, 0.24, 0.06), gold, [0.2, 0.52, -0.42]));
    for (const x of [-0.3, 0.3]) for (const z of [-0.26, 0.26]) p.push(part(box(0.12, 0.1, 0.12), dark, [x, 0.05, z]));
  } else if (kind === 'bell') {
    p.push(part(tube(0.2, 0.32, 0.4, 14), gold, [0, 0.42, 0]), part(tube(0.32, 0.45, 0.2, 14), gold, [0, 0.13, 0]), part(new THREE.SphereGeometry(0.2, 12, 8, 0, 7, 0, 1.6), gold, [0, 0.62, 0]), part(new THREE.TorusGeometry(0.08, 0.03, 6, 10), '#b98a2e', [0, 0.87, 0]), part(tube(0.335, 0.335, 0.05, 14), '#b98a2e', [0, 0.25, 0]));
  } else if (kind === 'goose') {
    p.push(part(tube(0.34, 0.4, 0.16, 10), '#7b6a58', [0, 0.08, 0]), part(new THREE.SphereGeometry(0.3, 10, 8), gold, [0, 0.42, 0.02], [0, 0, 0], [0.85, 0.8, 1.25]), part(tube(0.07, 0.11, 0.45, 8), gold, [0, 0.74, -0.26], [0.15, 0, 0]),
      part(new THREE.SphereGeometry(0.11, 8, 7), gold, [0, 0.96, -0.3]), part(new THREE.ConeGeometry(0.05, 0.16, 6), '#e06a2c', [0, 0.95, -0.45], [-Math.PI / 2, 0, 0]), part(new THREE.ConeGeometry(0.13, 0.3, 6), gold, [0, 0.52, 0.42], [1.1, 0, 0]));
  } else if (kind === 'tub') {
    p.push(part(tube(0.42, 0.3, 0.45, 14), '#f4f1ea', [0, 0.38, 0], [0, 0, 0], [0.85, 1, 1.35]), part(new THREE.TorusGeometry(0.42, 0.045, 6, 16), '#ffffff', [0, 0.6, 0], [Math.PI / 2, 0, 0], [0.85, 1.35, 1]), part(tube(0.4, 0.4, 0.02, 14), '#8ec9d8', [0, 0.56, 0], [0, 0, 0], [0.85, 1, 1.35]),
      part(new THREE.SphereGeometry(0.09, 8, 6), '#ffd23f', [0.08, 0.62, 0.1]), part(tube(0.03, 0.03, 0.2, 6), gold, [0, 0.68, 0.55]));
    for (const x of [-0.2, 0.2]) for (const z of [-0.3, 0.3]) p.push(part(new THREE.SphereGeometry(0.07, 6, 5), gold, [x, 0.07, z]));
  } else if (kind === 'oranges') {
    p.push(part(box(0.74, 0.5, 0.66), wood, [0, 0.27, 0]));
    for (const y of [0.1, 0.28, 0.46]) p.push(part(box(0.79, 0.09, 0.71), pale, [0, y, 0]));
    for (let i = 0; i < 9; i++) p.push(part(new THREE.SphereGeometry(0.11, 7, 6), i % 2 ? '#f08a24' : '#f7a13a', [((i % 3) - 1) * 0.21, 0.57 + (i === 4 ? 0.06 : 0), (Math.floor(i / 3) - 1) * 0.19]));
  } else if (kind === 'gramophone') {
    p.push(part(box(0.56, 0.3, 0.56), wood, [0, 0.15, 0]), part(box(0.6, 0.05, 0.6), '#6f4526', [0, 0.32, 0]), part(tube(0.2, 0.2, 0.03, 14), dark, [0, 0.36, 0]), part(tube(0.03, 0.03, 0.35, 6), gold, [0, 0.5, 0.2]),
      part(new THREE.ConeGeometry(0.3, 0.45, 10, 1, true), gold, [0, 0.76, 0.0], [1.0, 0, 0]));
  } else if (kind === 'lens') {
    p.push(part(tube(0.36, 0.4, 0.14, 12), wood, [0, 0.07, 0]), part(new THREE.SphereGeometry(0.34, 12, 9), '#cdefff', [0, 0.52, 0], [0, 0, 0], [1, 1.05, 0.75]));
    for (const y of [0.24, 0.52, 0.8]) p.push(part(new THREE.TorusGeometry(y === 0.52 ? 0.37 : 0.27, 0.03, 6, 18), gold, [0, y, 0], [Math.PI / 2, 0, 0], [1, 0.8, 1]));
  } else if (kind === 'oil') {
    p.push(part(tube(0.34, 0.34, 0.7, 14), '#3f7d62', [0, 0.36, 0]), part(tube(0.345, 0.345, 0.2, 14), '#f3e6cc', [0, 0.38, 0]), part(tube(0.12, 0.34, 0.14, 14), '#3f7d62', [0, 0.78, 0]), part(tube(0.07, 0.07, 0.12, 8), dark, [0, 0.89, 0]), part(new THREE.TorusGeometry(0.17, 0.03, 5, 10, Math.PI), dark, [0, 0.76, 0]));
  } else if (kind === 'gear') {
    p.push(part(box(0.8, 0.14, 0.6), wood, [0, 0.07, 0]));
    for (const [x, y, r] of [[-0.12, 0.42, 0.28], [0.26, 0.3, 0.17]]) { p.push(part(tube(r, r, 0.12, 16), gold, [x, y, 0], [Math.PI / 2, 0, 0]), part(tube(r * 0.3, r * 0.3, 0.2, 8), dark, [x, y, 0], [Math.PI / 2, 0, 0])); for (let i = 0; i < 9; i++) p.push(part(box(0.07, 0.09, 0.12), gold, [x + Math.sin(i * 0.698) * (r + 0.03), y + Math.cos(i * 0.698) * (r + 0.03), 0], [0, 0, -i * 0.698])); }
  } else if (kind === 'chest') {
    p.push(part(box(0.95, 0.42, 0.62), '#6b4326', [0, 0.23, 0]), part(tube(0.32, 0.32, 0.95, 12), '#7d5030', [0, 0.44, 0], [0, 0, Math.PI / 2], [0.9, 1, 1]), part(box(0.2, 0.24, 0.07), gold, [0, 0.42, -0.32]));
    for (const x of [-0.34, 0.34]) p.push(part(tube(0.335, 0.335, 0.09, 12), gold, [x, 0.44, 0], [0, 0, Math.PI / 2], [0.9, 1, 1]), part(box(0.09, 0.44, 0.65), gold, [x, 0.23, 0]));
  } else if (kind === 'statue') {
    const m = '#e9ecee'; p.push(part(tube(0.4, 0.44, 0.2, 10), '#b9bfc4', [0, 0.1, 0]), part(new THREE.ConeGeometry(0.3, 0.7, 9), m, [0, 0.5, 0], [Math.PI, 0, 0]), part(tube(0.14, 0.22, 0.42, 9), m, [0, 0.92, 0]), part(new THREE.SphereGeometry(0.15, 10, 8), m, [0, 1.24, 0]), part(new THREE.SphereGeometry(0.19, 9, 7), '#d3d9dd', [0, 1.2, 0.08], [0, 0, 0], [1, 1.5, 0.7]), part(box(0.6, 0.06, 0.3), m, [0.3, 0.32, 0], [0, 0.4, 0.5]), part(tube(0.045, 0.05, 0.42, 6), m, [-0.2, 1.05, -0.08], [0, 0, 0.7]));
  } else if (kind === 'cannon') {
    const bronze = '#b07a3a'; p.push(part(tube(0.15, 0.24, 1.25, 12), bronze, [0, 0.48, -0.05], [-Math.PI / 2 + 0.12, 0, 0]), part(tube(0.19, 0.19, 0.1, 12), '#c98f4a', [0, 0.55, -0.64], [Math.PI / 2, 0, 0]), part(new THREE.SphereGeometry(0.13, 8, 6), bronze, [0, 0.4, 0.62]), part(box(0.5, 0.18, 0.95), wood, [0, 0.25, 0.1]));
    for (const x of [-0.32, 0.32]) for (const z of [-0.22, 0.42]) p.push(part(tube(0.16, 0.16, 0.1, 10), dark, [x, 0.16, z], [0, 0, Math.PI / 2]));
  } else if (kind === 'medicine') {
    p.push(part(box(0.72, 0.6, 0.56), '#f6f3ec', [0, 0.32, 0]), part(box(0.76, 0.07, 0.6), '#d9d3c4', [0, 0.62, 0])); for (const z of [-0.29, 0.29]) p.push(part(box(0.32, 0.1, 0.02), '#2f9a6b', [0, 0.33, z]), part(box(0.1, 0.32, 0.02), '#2f9a6b', [0, 0.33, z]));
  } else if (kind === 'blankets') {
    ['#c8452f', '#f3e6cc', '#4fa3c7', '#e8b84a'].forEach((c, i) => p.push(part(box(0.84 - i * 0.04, 0.15, 0.62 - i * 0.03), c, [(i % 2) * 0.03, 0.09 + i * 0.16, 0], [0, i * 0.08, 0]))); p.push(part(box(0.07, 0.68, 0.66), wood, [0, 0.34, 0]));
  } else if (kind === 'soup') {
    p.push(part(tube(0.38, 0.33, 0.52, 14), '#4b5a66', [0, 0.3, 0]), part(tube(0.4, 0.4, 0.05, 14), '#8c98a3', [0, 0.57, 0]), part(new THREE.SphereGeometry(0.38, 12, 5, 0, 7, 0, 1.2), '#5f707d', [0, 0.48, 0]), part(new THREE.SphereGeometry(0.07, 7, 5), '#c8452f', [0, 0.88, 0])); for (const x of [-0.42, 0.42]) p.push(part(new THREE.TorusGeometry(0.09, 0.03, 5, 9), dark, [x, 0.42, 0]));
  } else {
    p.push(part(tube(0.3, 0.27, 0.45, 12), wood, [0, 0.67, 0], [Math.PI, 0, 0]), part(tube(0.3, 0.27, 0.45, 12), wood, [0, 0.225, 0]), part(tube(0.31, 0.31, 0.05, 12), dark, [0, 0.36, 0]), part(tube(0.31, 0.31, 0.05, 12), dark, [0, 0.55, 0]), part(tube(0.25, 0.25, 0.02, 12), pale, [0, 0.9, 0]));
  }
  return solid(p);
}

export function makeWreck(): THREE.Object3D {
  const g = new THREE.Group(), old = solid(hull(['#3b3530', '#453c35', '#544a41', '#6b5e50', '#4a4038'], '#5b4a3a'), false);
  old.scale.setScalar(2.1); old.rotation.set(-0.5, 0.6, 0.42); old.position.y = -1.6;
  g.add(old, solid([part(tube(0.12, 0.2, 9, 7), '#5b4a3a', [-1, 3.4, 0.5], [0.25, 0, 0.42]), part(tube(0.08, 0.08, 4, 6), '#5b4a3a', [-2.1, 5.4, 1], [1.2, 0.3, 0.2]), part(box(0.05, 1.5, 1.7), '#b9ab94', [-2.2, 5.0, 1.2], [0.2, 0, 0.5])], false));
  return g;
}

export function makeHarbour(): THREE.Object3D {
  const p: THREE.BufferGeometry[] = [], lit: THREE.BufferGeometry[] = [], { x, z: hz } = HARBOUR;
  p.push(part(tube(21.5, 23.5, 5, 24), '#6b6460', [x, -0.4, hz]), part(tube(21.7, 21.7, 0.5, 24), '#8d857c', [x, 2.0, hz]), part(tube(14, 19, 2.2, 14), '#6f8f54', [x - 2, 3.2, hz - 4]), part(new THREE.SphereGeometry(8, 10, 7), '#5f7f49', [x - 6, 3, hz - 9], [0, 0, 0], [1.2, 0.7, 1]));
  // houses round the quay, windows lit
  [[-12, 11, 0.5, '#e9d9bd', '#b8483a'], [-5.5, 14.5, 0.15, '#c86f52', '#3f4f63'], [1.5, 15, -0.05, '#f0e6d0', '#a63f34'], [8.5, 13, -0.4, '#7fa3a8', '#7a3a30'], [-1, 5, 0.1, '#e0c08c', '#4d5f74']].forEach(([hx, dz, turn, wall, roof], i) => {
    const X = x + (hx as number), Z = hz + (dz as number), t = turn as number, y0 = i === 4 ? 4 : 2.2, h = 3.2 + (i % 2) * 1.1, m = new THREE.Matrix4().makeRotationY(t).setPosition(X, y0, Z);
    const put = (g: THREE.BufferGeometry) => { g.applyMatrix4(m); g.computeVertexNormals(); return g; };
    p.push(put(part(box(4.4, h, 3.6), wall as string, [0, h / 2, 0])), put(part(new THREE.ConeGeometry(3.5, 2.1, 4), roof as string, [0, h + 1.05, 0], [0, Math.PI / 4, 0], [1.05, 1, 0.9])), put(part(box(0.5, 1.4, 0.5), '#7b6a5c', [1.2, h + 1.3, 0.4])), put(part(box(0.8, 1.6, 0.1), '#5b3a26', [-1.2, 0.8, 1.82])));
    for (const wx of [0.1, 1.3]) lit.push(put(part(box(0.75, 0.85, 0.1), '#ffffff', [wx, h * 0.5, 1.82])));
  });
  // pier, with posts and a lamp
  const L = PIER.z1 - PIER.z0 + 3, mz = (PIER.z0 + PIER.z1) / 2 - 1;
  p.push(part(box(2.6, 0.22, L), '#94683f', [PIER.x, 1.5, mz]));
  for (let i = 0; i < 9; i++) { p.push(part(box(2.62, 0.05, 0.14), '#7a5431', [PIER.x, 1.62, PIER.z0 + i * 2.5])); for (const s of [-1.15, 1.15]) p.push(part(tube(0.16, 0.18, 4.2, 7), '#5e4029', [PIER.x + s, 0.3, PIER.z0 + i * 2.5])); }
  p.push(part(tube(0.07, 0.09, 3.2, 6), '#2b2f36', [PIER.x + 1, 3.2, PIER.z1 - 0.6])); lit.push(part(new THREE.SphereGeometry(0.22, 8, 6), '#ffffff', [PIER.x + 1, 4.9, PIER.z1 - 0.6]));
  const g = new THREE.Group();
  g.add(solid(p, false), new THREE.Mesh(mergeGeometries(lit), new THREE.MeshBasicMaterial({ color: '#ffd08a' })));
  return g;
}

export const COATS = ['#f2b632', '#e8694c', '#4fa3c7', '#7fb069'];
/** The searchlight's head: turn it with rotation. Its glass faces +z. */
export function makeSearchlight() {
  const g = new THREE.Group(), glass = new THREE.Mesh(new THREE.CircleGeometry(0.19, 16), new THREE.MeshBasicMaterial({ color: '#59616a' }));
  glass.position.z = 0.205; g.add(solid([part(tube(0.22, 0.17, 0.4, 12), '#e6a93c', [0, 0, 0], [Math.PI / 2, 0, 0]), part(tube(0.235, 0.235, 0.05, 14), '#2b2f36', [0, 0, 0.18], [Math.PI / 2, 0, 0]), part(box(0.05, 0.3, 0.05), '#2b2f36', [0, -0.25, 0])]), glass);
  g.position.set(LAMP.x, LAMP.y, LAMP.z); return { head: g, glass };
}
/** The hand pump on deck: its handle goes up and down. */
export function makePump() {
  const g = new THREE.Group(), arm = solid([part(tube(0.035, 0.035, 0.9, 6), '#8a5a34', [0, 0, 0.22], [Math.PI / 2, 0, 0]), part(tube(0.04, 0.04, 0.4, 6), '#e8b84a', [0, 0, 0.66], [0, 0, Math.PI / 2])]);
  g.add(solid([part(tube(0.11, 0.14, 0.75, 9), '#c8452f', [0, 0.38, 0]), part(tube(0.05, 0.06, 0.35, 7), '#8c98a3', [0.17, 0.5, 0], [0, 0, 1.2])]), arm); arm.position.y = 0.82; return { group: g, arm };
}
export function makeBottle() {
  const green = '#4fae7b';
  return solid([part(tube(0.2, 0.2, 0.5, 10), green, [0, 0, 0]), part(tube(0.075, 0.2, 0.2, 10), green, [0, 0.35, 0]), part(tube(0.075, 0.075, 0.2, 8), green, [0, 0.54, 0]), part(tube(0.06, 0.07, 0.12, 8), '#c99860', [0, 0.68, 0]), part(box(0.24, 0.26, 0.42), '#f4e8cc', [0, 0, 0])]);
}
