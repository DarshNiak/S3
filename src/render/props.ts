// Everything the salvage job puts in the scene: crane, rope, sailor, cargo, the wreck, glowing markers and splashes.
import * as THREE from 'three';
import { GOODS } from '../sim/cargo';
import { DECK, overDeck, toBoat, toWorld } from '../sim/deck';
import { sunkY, TIP, type Game, type Job } from '../sim/game';
import { heightAt } from '../sim/waves';
import { PIER, QUAY } from '../sim/world';
import type { Boat } from '../sim/boat';
import { glow, makeCrane, makeGoods, makeSailor, makeWreck } from './models';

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
  private crane = makeCrane(); private sailor = makeSailor(); private wreck = makeWreck();
  private cargo: { mesh: THREE.Mesh; mark: THREE.Mesh; ring: THREE.Mesh; home: number }[] = [];
  private job: Job | null = null;
  private goal = beam('#ffc268', 3.2, 60);
  private aimRing: THREE.Mesh; private aimLine: THREE.Mesh;
  private drops: Bits; private sparks: Bits;
  private v = new THREE.Vector3(); private q = new THREE.Quaternion(); private up = new THREE.Vector3(0, 1, 0);

  constructor(private scene: THREE.Scene, private boat: THREE.Group) {
    const dot = glow();
    this.drops = new Bits('#dff3f6', 0.42, 9, dot); this.sparks = new Bits('#ffe08a', 0.55, 3, dot);
    this.aimRing = this.ring('#ffffff', 0.5); this.aimLine = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 4), new THREE.MeshBasicMaterial({ color: '#fff3dc', transparent: true, opacity: 0.45, fog: false }));
    boat.add(this.crane.group, this.sailor.group);
    this.wreck.visible = this.goal.visible = false;
    scene.add(this.crane.rope, this.crane.hook, this.wreck, this.goal, this.aimRing, this.aimLine, this.drops.points, this.sparks.points);
  }
  private ring(color: string, r: number) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 6, 28).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthTest: false, fog: false }));
    m.renderOrder = 5; return m;
  }

  splash(x: number, z: number, t: number, force: number) { this.drops.burst(x, heightAt(x, z, t), z, 14 + force * 8, 2 + force); }
  sparkle(x: number, y: number, z: number) { this.sparks.burst(x, y, z, 26, 3.2); }
  at(i: number) { return this.cargo[i].mesh.position; }

  private load(job: Job | null) {
    this.job = job;
    for (const c of this.cargo) { this.scene.remove(c.mesh, c.mark, c.ring); for (const m of [c.mesh, c.mark, c.ring]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }
    this.cargo = (job?.loads ?? []).map(l => { const c = { mesh: makeGoods(l.kind), mark: beam('#7ff0d8', 0.75, 9), ring: this.ring('#7ff0d8', GOODS[l.kind].r + 0.35), home: 0 }; this.scene.add(c.mesh, c.mark, c.ring); return c; });
    this.wreck.visible = !!job; if (job) this.wreck.position.set(job.wreck.x, 0, job.wreck.z);
  }

  /** `b` is the boat as drawn (between two steps), so the rope and cargo never shake against the deck. */
  update(g: Game, b: Boat, hook: { x: number; z: number }, dt: number) {
    if (g.job !== this.job) this.load(g.job);
    const t = g.t, c = g.crane, s = g.sailor;
    this.sailor.group.visible = g.post !== 'helm';
    this.sailor.group.position.set(s.x, DECK, s.z); this.sailor.group.rotation.y = s.face;
    this.sailor.pose(t, s.speed, g.post === 'winch' && c.moving !== 'no' ? 1 : g.post === 'winch' ? 0.45 : 0);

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
      } else { // hop from the boat onto the pier
        const to = { x: PIER.x, y: 1.62, z: PIER.z1 - 2.6 - i * 1.7 };
        if (!k.home) { k.home = 1e-3; }
        k.home = Math.min(1, k.home + dt / 0.6);
        const f = k.home, e = f * f * (3 - 2 * f), from = (m.userData.from ??= m.position.clone()) as THREE.Vector3;
        m.position.set(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e + Math.sin(f * Math.PI) * 2.6, from.z + (to.z - from.z) * e); m.rotation.set(0, l.face + e * 6.28, 0);
      }
    });

    // where the hook will come down
    const aiming = g.post === 'winch' && c.moving === 'no'; this.aimRing.visible = this.aimLine.visible = aiming;
    if (aiming) {
      const at = toBoat(b, end.x, end.y, end.z), deck = overDeck(at.x, at.z), y = deck ? toWorld(b, at.x, DECK, at.z).y + 0.06 : heightAt(end.x, end.z, t) + 0.1, y0 = end.y - (c.load >= 0 ? GOODS[g.job!.loads[c.load].kind].h : 0);
      this.aimRing.position.set(end.x, y, end.z); this.aimLine.position.set(end.x, (y + y0) / 2, end.z); this.aimLine.scale.y = Math.max(0.01, y0 - y);
      (this.aimRing.material as THREE.MeshBasicMaterial).color.set((c.load >= 0 ? deck : ready) ? '#7dff9a' : '#ffffff');
    }

    const j = g.job, boats = Math.hypot(b.x, b.z); this.goal.visible = false;
    if (j && !j.done) {
      const left = j.loads.some(l => l.at === 'sunk'), aboard = j.loads.some(l => l.at === 'deck');
      if (left && Math.hypot(b.x - j.wreck.x, b.z - j.wreck.z) > 45) { this.goal.visible = true; this.goal.position.set(j.wreck.x, 0, j.wreck.z); }
      else if (!left && aboard && boats > QUAY.r) { this.goal.visible = true; this.goal.position.set(QUAY.x, 0, QUAY.z); }
    }
    // strong from far off, faint once you are there
    (this.goal.material as THREE.ShaderMaterial).uniforms.a.value = 0.06 + 0.4 * Math.min(1, Math.max(0, (Math.hypot(b.x - this.goal.position.x, b.z - this.goal.position.z) - 25) / 90));
    this.drops.update(dt); this.sparks.update(dt);
  }
}
