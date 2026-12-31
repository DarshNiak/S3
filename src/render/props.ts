// Everything the salvage job puts in the scene: crane, rope, sailor, cargo, the wreck, glowing markers and splashes.
import * as THREE from 'three';
import { GOODS } from '../sim/cargo';
import { DECK, LAMP, overDeck, toBoat, toWorld } from '../sim/deck';
import { heading, LIGHT_R, sailor, sunkY, TIP, type Game, type Job, type Sailor } from '../sim/game';
import { heightAt } from '../sim/waves';
import { PIER, PLACES } from '../sim/world';
import type { Wear } from '../career';
import type { Boat } from '../sim/boat';
import { Stranded } from './regions';
import { COATS, glow, makePump, makeBottle, makeCrane, makeGoods, makeSailor, makeSearchlight, makeWhale, makeWreck, shelf, type SailorModel } from './models';
import { CHIMNEY, galleryAt, stairAt } from './shore';
import { isBuilt } from '../career';

const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false } as const;
/** A soft upright beam that marks a place from far off. */
function beam(color: string, width: number, height: number) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(width, width, height, 16, 1, true).translate(0, height / 2, 0), new THREE.ShaderMaterial({
    ...additive, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(color) }, h: { value: height }, a: { value: 0.2 } },
    vertexShader: 'varying float y; uniform float h; void main() { y = position.y / h; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying float y; uniform vec3 c; uniform float a; void main() { gl_FragColor = vec4(c * a * pow(1.0 - y, 1.8), 1.0); }',
  }));
  m.renderOrder = 3; return m;
}

/** What is drawn this frame: positions between two steps, so nothing shakes against the deck. */
export interface Look { boat: Boat; hook: { x: number; z: number }; crew: { s: Sailor; x: number; z: number }[]; /** what the boat and each sailor wear */ ship: Wear; hats: Record<string, number>; /** harbour buildings that stand */ town: number; /** the crew's best boat */ hull: number }
/** Where cargo stands on the pier or an island. */
function spotAt(place: number, i: number) { if (!place) return { x: PIER.x, y: 1.62, z: PIER.z1 - 2.6 - i * 1.7 }; const tower = PLACES[place].tower; if (tower !== undefined) { const p = stairAt(tower, 0.02 + i * 0.012); return { x: p.x + Math.cos(p.face) * 1.7, y: 1.75, z: p.z - Math.sin(p.face) * 1.7 }; } const s = shelf(PLACES[place].isle!); return { x: s.x + (i - 1) * 0.9, y: s.y, z: s.z + (i - 1) * 0.5 }; }

interface Bit { x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number }
/** Drops and sparkles. */
class Bits {
  readonly points: THREE.Points; private bits: Bit[] = []; private pos = new Float32Array(120 * 3);
  constructor(color: string, size: number, private weight: number, map: THREE.Texture) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.points = new THREE.Points(g, new THREE.PointsMaterial({ color, size, map, transparent: true, depthWrite: false, fog: false }));
    this.points.frustumCulled = false; this.points.renderOrder = 4;
  }
  burst(x: number, y: number, z: number, n: number, speed: number) {
    for (let i = 0; i < n && this.bits.length < 120; i++) { const a = Math.random() * 6.3, s = speed * (0.3 + Math.random() * 0.7); this.bits.push({ x, y, z, vx: Math.sin(a) * s * 0.6, vz: Math.cos(a) * s * 0.6, vy: s * (0.8 + Math.random()), life: 0.6 + Math.random() * 0.6 }); }
  }
  update(dt: number) {
    this.bits = this.bits.filter(b => (b.life -= dt) > 0);
    this.bits.forEach((b, i) => { b.vy -= this.weight * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; this.pos[i * 3] = b.x; this.pos[i * 3 + 1] = b.y; this.pos[i * 3 + 2] = b.z; });
    this.points.geometry.setDrawRange(0, this.bits.length); this.points.geometry.attributes.position.needsUpdate = true;
    this.points.visible = this.bits.length > 0;
  }
}

export class Props {
  private crane = makeCrane(); private sailors = new Map<string, SailorModel & { coat: string }>(); private wreck = makeWreck();
  private cargo: { mesh: THREE.Mesh; mark: THREE.Mesh; ring: THREE.Mesh; home: number }[] = [];
  private job: Job | null = null;
  private goal = beam('#ffc268', 3.2, 60);
  private whale = makeWhale(); private swim = { x: 0, z: 0, face: 0, spout: 4 };
  private light = makeSearchlight(); private ray: THREE.Mesh; private pool: THREE.Mesh;
  private fire = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.42).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff8a3c' }));
  private bottles: { mesh: THREE.Mesh; mark: THREE.Mesh; blink: number }[] = [];
  private lost = new Stranded(); private pump = makePump(); private stroke = 0;
  private pings: { mesh: THREE.Mesh; ring: THREE.Mesh; left: number }[] = [];
  private smoke: Bits; private puff = 0; private stack = 0; clear = false; private town = 0;
  private aimRing: THREE.Mesh; private aimLine: THREE.Mesh;
  private drops: Bits; private sparks: Bits;
  private v = new THREE.Vector3(); private q = new THREE.Quaternion(); private up = new THREE.Vector3(0, 1, 0);

  constructor(private scene: THREE.Scene, private boat: THREE.Group) {
    const dot = glow();
    this.drops = new Bits('#dff3f6', 0.42, 9, dot); this.sparks = new Bits('#ffe08a', 0.55, 3, dot); this.smoke = new Bits('#cfc6c0', 1.1, -0.6, dot);
    this.ray = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 1, 1, 20, 1, true).translate(0, -0.5, 0), new THREE.ShaderMaterial({ ...additive, side: THREE.DoubleSide,
      vertexShader: 'varying float y; void main() { y = -position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying float y; void main() { gl_FragColor = vec4(vec3(1.0, 0.86, 0.55) * 0.24 * (1.0 - y), 1.0); }' }));
    this.pool = new THREE.Mesh(new THREE.PlaneGeometry(LIGHT_R * 2.6, LIGHT_R * 2.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: dot, color: '#ffdf9c', ...additive }));
    this.ray.renderOrder = this.pool.renderOrder = 3; this.fire.position.set(-0.99, DECK + 0.48, 0.35);
    this.aimRing = this.ring('#ffffff', 0.5); this.aimLine = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 4), new THREE.MeshBasicMaterial({ color: '#fff3dc', transparent: true, opacity: 0.45, fog: false }));
    this.pump.group.position.set(1.32, DECK, 1.25); this.pump.group.rotation.y = Math.PI; scene.add(this.lost.group, this.lost.line); boat.add(this.pump.group, this.crane.group, this.light.head, this.fire);
    this.wreck.visible = this.goal.visible = false;
    scene.add(this.whale, this.crane.rope, this.crane.hook, this.wreck, this.goal, this.aimRing, this.aimLine, this.drops.points, this.sparks.points, this.smoke.points, this.ray, this.pool);
  }
  private ring(color: string, r: number) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 6, 28).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthTest: false, fog: false }));
    m.renderOrder = 5; return m;
  }

  splash(x: number, z: number, t: number, force: number) { this.drops.burst(x, heightAt(x, z, t), z, 14 + force * 8, 2 + force); }
  sparkle(x: number, y: number, z: number) { this.sparks.burst(x, y, z, 26, 3.2); }
  steam(b: Boat) { const p = toWorld(b, 0.5, DECK + 3, 0.1); this.smoke.burst(p.x, p.y, p.z, 60, 4); }
  bottleAt(i: number) { return this.bottles[i].mesh.position; }
  /** Someone points at a place on the sea. */
  ping(x: number, z: number, coat: number) {
    const c = COATS[coat] ?? COATS[0], mesh = beam(c, 0.6, 22), ring = this.ring(c, 1.8); (mesh.material as THREE.ShaderMaterial).uniforms.a.value = 0.45;
    mesh.position.set(x, 0, z); ring.position.set(x, 0, z); this.scene.add(mesh, ring); this.pings.push({ mesh, ring, left: 5 });
    if (this.pings.length > 8) this.pings[0].left = 0;
  }
  private drop(m: THREE.Mesh) { this.scene.remove(m); m.geometry.dispose(); (m.material as THREE.Material).dispose(); }
  /** Sparks from a hammer. */
  clink(x: number, y: number, z: number, good: boolean) { this.sparks.burst(x, y, z, good ? 12 : 3, good ? 2.4 : 1); }
  at(i: number) { return this.cargo[i].mesh.position; }

  private people(look: Look, g: Game, dt: number) {
    for (const [id, m] of this.sailors) if (!look.crew.some(c => c.s.id === id)) { m.group.removeFromParent(); this.sailors.delete(id); }
    for (const { s, x, z } of look.crew) {
      let m = this.sailors.get(s.id); const hat = look.hats[s.id] ?? 0, coat = `${s.coat}|${hat}`;
      if (m && m.coat !== coat) { m.group.removeFromParent(); m = undefined; }
      if (!m) { m = { ...makeSailor(COATS[s.coat], hat), coat }; this.sailors.set(s.id, m); this.boat.add(m.group); }
      const up = (s.post === 'climb' || s.post === 'lens') && g.job && g.job.tower >= 0 ? (s.post === 'climb' ? stairAt(g.job.tower, z) : galleryAt(g.job.tower, s.x)) : null, home = up ? this.scene : this.boat;
      if (m.group.parent !== home) home.add(m.group);
      m.group.visible = s.post !== 'helm';
      if (up) { m.group.position.set(up.x, up.y, up.z); m.group.rotation.y = up.face; m.pose(g.t, s.speed, s.post === 'lens' ? 0.7 : 0); continue; }
      m.group.position.set(x, DECK, z);
      const turn = s.face - m.group.rotation.y; m.group.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 18));
      m.pose(g.t, s.speed, s.post === 'winch' ? (g.crane.moving !== 'no' ? 1 : 0.45) : s.post === 'engine' ? 0.8 : s.post === 'pump' ? (s.busy > 0 ? 1.1 : 0.5) : s.post === 'mend' ? (s.busy > 0 ? 1.2 : 0.5) : s.post === 'lamp' ? 0.5 : 0);
    }
  }
  /** Where someone stands in the world; null on deck. */
  ashore(id: string) { const m = this.sailors.get(id); return m && m.group.parent === this.scene ? m.group.position : null; }
  private lights(g: Game, b: Boat, dt: number) {
    const l = g.lamp, e = g.engine, head = this.light.head; this.ray.visible = this.pool.visible = l.on;
    head.rotation.y = Math.atan2(l.x, l.z); head.rotation.x = Math.atan2(LAMP.y, Math.hypot(l.x, l.z)); head.rotation.order = 'YXZ';
    (this.light.glass.material as THREE.MeshBasicMaterial).color.set(l.on ? '#fff6d8' : '#59616a');
    if (l.on) {
      const from = toWorld(b, LAMP.x, LAMP.y, LAMP.z), s = Math.sin(b.heading), c = Math.cos(b.heading), x = b.x + l.x * c + l.z * s, z = b.z - l.x * s + l.z * c, y = heightAt(x, z, g.t);
      const d = new THREE.Vector3(from.x - x, from.y - y, from.z - z), len = d.length();
      this.ray.position.set(from.x, from.y, from.z); this.ray.scale.set(LIGHT_R * 0.8, len, LIGHT_R * 0.8); this.ray.quaternion.setFromUnitVectors(this.up, d.normalize());
      this.pool.position.set(x, y + 0.7, z);
    }
    (this.fire.material as THREE.MeshBasicMaterial).color.setRGB(0.35 + e.heat * 1.2, 0.1 + e.heat * 0.45, 0.04 + e.heat * 0.08).multiplyScalar(e.steam > 0 ? 0.3 : 1 + Math.sin(g.t * 13) * 0.08);
    this.puff += dt * (e.steam > 0 ? 24 : 1.5 + Math.abs(b.power) * 3 + e.heat * 7);
    while (this.puff > 1) { this.puff--; const p = toWorld(b, 0.5, DECK + 3, 0.1); this.smoke.burst(p.x, p.y, p.z, 1, e.steam > 0 ? 2.2 : 0.9); }
    if (isBuilt(this.town, 2) && Math.hypot(b.x, b.z) < 260 && (this.stack += dt) > 0.5) { this.stack = 0; this.smoke.burst(CHIMNEY.x, CHIMNEY.y, CHIMNEY.z, 1, 1.2); }
    g.job?.bottles.forEach((q, i) => {
      const m = this.bottles[i], y = heightAt(q.x, q.z, g.t), far = Math.hypot(q.x - b.x, q.z - b.z); m.mesh.visible = m.mark.visible = q.at === 'found';
      m.mesh.position.set(q.x, y + 0.35, q.z); m.mesh.rotation.set(0.5 + Math.sin(g.t * 1.7 + i) * 0.25, i, Math.cos(g.t * 1.3) * 0.25); m.mark.position.set(q.x, y, q.z);
      // a glint now and then, so a sharp eye knows where to sweep
      if (q.at === 'hidden' && far < 110 && (m.blink -= dt) < 0) { m.blink = 2.5 + Math.random() * 2; this.sparks.burst(q.x, y + 0.4, q.z, 3, 1.4); }
    });
    for (const p of this.pings) { p.left -= dt; const y = heightAt(p.ring.position.x, p.ring.position.z, g.t); p.ring.position.y = y + 0.2; p.ring.scale.setScalar(1 + (p.left % 1) * 0.6); (p.mesh.material as THREE.ShaderMaterial).uniforms.a.value = Math.min(0.45, p.left); if (p.left <= 0) { this.drop(p.mesh); this.drop(p.ring); } }
    this.pings = this.pings.filter(p => p.left > 0);
  }

  private load(job: Job | null) {
    for (const q of this.bottles) { this.drop(q.mesh); this.drop(q.mark); }
    this.bottles = (job?.bottles ?? []).map((_, i) => { const q = { mesh: makeBottle(), mark: beam('#ffd97a', 0.8, 14), blink: i }; q.mesh.scale.setScalar(1.8); (q.mark.material as THREE.ShaderMaterial).uniforms.a.value = 0.35; this.scene.add(q.mesh, q.mark); return q; });
    this.job = job;
    for (const c of this.cargo) { this.scene.remove(c.mesh, c.mark, c.ring); for (const m of [c.mesh, c.mark, c.ring]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }
    this.cargo = (job?.loads ?? []).map(l => { const c = { mesh: makeGoods(l.kind), mark: beam('#7ff0d8', 0.75, 9), ring: this.ring('#7ff0d8', GOODS[l.kind].r + 0.35), home: 0 }; this.scene.add(c.mesh, c.mark, c.ring); return c; });
    this.wreck.visible = !!job?.wreck; if (job?.wreck) this.wreck.position.set(job.wreck.x, 0, job.wreck.z);
  }

  /** Swims ahead of the bow, where it is seen, dives now and then, and blows when it comes up. */
  private follow(b: Boat, t: number, dt: number, here: boolean) {
    const w = this.whale, s = this.swim; if (!here) { w.visible = false; return; }
    const tx = b.x + Math.cos(b.heading) * 6.5 + Math.sin(b.heading) * 13, tz = b.z - Math.sin(b.heading) * 6.5 + Math.cos(b.heading) * 13;
    if (!w.visible || Math.hypot(tx - s.x, tz - s.z) > 90) { s.x = tx; s.z = tz; s.face = b.heading; w.visible = true; }
    const k = 1 - Math.exp(-dt * 1.4), dx = (tx - s.x) * k, dz = (tz - s.z) * k; s.x += dx; s.z += dz;
    const want = Math.hypot(dx, dz) > dt * 0.8 ? Math.atan2(dx, dz) : b.heading; s.face += Math.atan2(Math.sin(want - s.face), Math.cos(want - s.face)) * (1 - Math.exp(-dt * 1.5));
    const dive = Math.sin(t * 0.55), y = heightAt(s.x, s.z, t) - 0.35 + dive * 0.75; w.position.set(s.x, y, s.z); w.rotation.set(-Math.cos(t * 0.55) * 0.16, s.face, Math.sin(t * 0.9) * 0.06, 'YXZ');
    if (dive > 0.9 && (s.spout -= dt) < 0) { s.spout = 9; this.drops.burst(s.x + Math.sin(s.face) * 1.3, y + 1.1, s.z + Math.cos(s.face) * 1.3, 26, 4); } else if (dive < 0) s.spout = Math.min(s.spout, 0.1);
  }

  update(g: Game, me: string, look: Look, dt: number) {
    const { boat: b, hook } = look, post = sailor(g, me)?.post;
    if (g.job !== this.job) this.load(g.job);
    const t = g.t, c = g.crane; this.town = look.town;
    this.people(look, g, dt); this.lights(g, b, dt); this.smoke.update(dt); this.follow(b, t, dt, look.ship.pet === 2);
    this.lost.update(g, toWorld(b, 0, DECK + 0.55, -3.7), t); const pumper = g.crew.find(s => s.post === 'pump'); this.pump.group.visible = g.job?.kind === 'storm'; this.stroke += ((pumper && pumper.busy > 0 ? 1 : 0) - this.stroke) * (1 - Math.exp(-dt * 16)); this.pump.arm.rotation.x = -0.35 + this.stroke * 0.8;

    this.crane.aim(c.x, c.z);
    const tip = toWorld(b, c.x, TIP, c.z), end = { x: hook.x, y: tip.y - c.rope, z: hook.z };
    this.v.set(tip.x - end.x, tip.y - end.y, tip.z - end.z); const len = this.v.length();
    this.crane.rope.position.set((tip.x + end.x) / 2, (tip.y + end.y) / 2, (tip.z + end.z) / 2); this.crane.rope.scale.y = len;
    this.q.setFromUnitVectors(this.up, this.v.normalize()); this.crane.rope.quaternion.copy(this.q);
    this.crane.hook.position.set(end.x, end.y, end.z); this.crane.hook.quaternion.copy(this.q);

    let ready = false;
    this.cargo.forEach((k, i) => {
      const l = g.job!.loads[i], m = k.mesh, h = GOODS[l.kind].h, sunk = l.at === 'sunk';
      k.mark.visible = k.ring.visible = sunk;
      if (l.at === 'hook') { m.position.set(end.x, end.y, end.z).addScaledVector(this.v, -h); m.quaternion.copy(this.q); m.rotateY(l.face); }
      else if (l.at === 'deck') { const w = toWorld(b, l.x, DECK, l.z); m.position.set(w.x, w.y, w.z); m.quaternion.copy(this.boat.quaternion); m.rotateY(l.face); }
      else if (sunk) {
        const y = sunkY(l, t), sea = heightAt(l.x, l.z, t);
        m.position.set(l.x, y - h + 0.35, l.z); m.rotation.set(Math.sin(t * 1.1 + i) * 0.12, l.face, Math.cos(t * 0.9 + i) * 0.12);
        k.mark.position.set(l.x, sea, l.z); k.ring.position.set(l.x, sea + 0.12, l.z); k.ring.scale.setScalar(1 + Math.sin(t * 3 + i) * 0.08);
        if (Math.hypot(l.x - end.x, l.z - end.z) < GOODS[l.kind].r + 0.75) ready = true;
      } else if (l.at === 'quay') { const p = spotAt(g.job!.from, i); m.position.set(p.x, p.y, p.z); m.rotation.set(0, l.face, 0); }
      else { // hop from the boat to its place
        const to = spotAt(l.to, i);
        if (!k.home) { k.home = 1e-3; }
        k.home = Math.min(1, k.home + dt / 0.6);
        const f = k.home, e = f * f * (3 - 2 * f), from = (m.userData.from ??= m.position.clone()) as THREE.Vector3;
        m.position.set(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e + Math.sin(f * Math.PI) * 2.6, from.z + (to.z - from.z) * e); m.rotation.set(0, l.face + e * 6.28, 0);
      }
    });

    // where the hook will come down
    const aiming = post === 'winch' && c.moving === 'no'; this.aimRing.visible = this.aimLine.visible = aiming;
    if (aiming) {
      const at = toBoat(b, end.x, end.y, end.z), deck = overDeck(at.x, at.z), y = deck ? toWorld(b, at.x, DECK, at.z).y + 0.06 : heightAt(end.x, end.z, t) + 0.1, y0 = end.y - (c.load >= 0 ? GOODS[g.job!.loads[c.load].kind].h : 0);
      this.aimRing.position.set(end.x, y, end.z); this.aimLine.position.set(end.x, (y + y0) / 2, end.z); this.aimLine.scale.y = Math.max(0.01, y0 - y);
      (this.aimRing.material as THREE.MeshBasicMaterial).color.set((c.load >= 0 ? deck : ready) ? (this.clear ? '#ff9d2e' : '#7dff9a') : '#ffffff');
    }

    const to = heading(g), place = PLACES.find(p => p.dock === to), far = to ? Math.hypot(b.x - to.x, b.z - to.z) : 0; this.goal.visible = !!to && !g.job?.shining && far > (place?.dock.r ?? 12);
    if (to) this.goal.position.set(to.x, 0, to.z);
    // strong from far off, faint once you are there
    (this.goal.material as THREE.ShaderMaterial).uniforms.a.value = 0.06 + 0.4 * Math.min(1, Math.max(0, (Math.hypot(b.x - this.goal.position.x, b.z - this.goal.position.z) - 25) / 90));
    this.drops.update(dt); this.sparks.update(dt);
  }
}
