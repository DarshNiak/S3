// The water: a round mesh that follows the boat (fine near it, coarse far off), and the boat's wake.
import * as THREE from 'three';
import { SEA, WAVES_GLSL } from '../sim/waves';
import { REGIONS } from '../sim/world';
import { heightAt } from '../sim/waves';
import type { Boat } from '../sim/boat';
import { AIR, SKY_GLSL } from './sky';

export const SEA_R = 1900;
function disc(segments: number): THREE.BufferGeometry {
  const rings = [0]; let r = 0, step = 0.9;
  while (r < SEA_R) { r += step; if (r > 36) step *= 1.085; rings.push(Math.min(r, SEA_R)); }
  const pos: number[] = [], idx: number[] = [];
  for (const q of rings) for (let s = 0; s < segments; s++) { const a = (s / segments) * Math.PI * 2; pos.push(Math.sin(a) * q, 0, Math.cos(a) * q); }
  for (let i = 0; i + 1 < rings.length; i++) for (let s = 0; s < segments; s++) {
    const n = (s + 1) % segments, a = i * segments + s, b = i * segments + n, c = a + segments, d = b + segments;
    if (i > 0) idx.push(a, d, b);
    idx.push(a, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

const NOISE = `
float hash(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 37.0); }
vec3 noised(vec2 p) { // value and slope
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f), du = 6.0 * f * (1.0 - f);
  float a = hash(i), b = hash(i + vec2(1, 0)), c = hash(i + vec2(0, 1)), d = hash(i + vec2(1, 1));
  return vec3(a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y, du * (vec2(b - a, c - a) + (a - b - c + d) * u.yx));
}`;

export class Sea {
  readonly group = new THREE.Group();
  private uniforms = { uTime: { value: 0 }, uMid: { value: new THREE.Vector2() }, uBoat: { value: new THREE.Vector4() }, uSwell: { value: REGIONS.map(r => new THREE.Vector4(r.x, r.z, r.r, 0)) }, uStorm: { value: 0 }, ...AIR };
  private mesh: THREE.Mesh;
  private wake = new Wake(this.uniforms);

  constructor() {
    const mat = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: `uniform float uTime; uniform vec2 uMid; varying vec3 vPos; varying float vFar, vRough; ${WAVES_GLSL}
        void main() {
          vec2 p = position.xz + uMid; vFar = length(position.xz); vRough = roughAt(p);
          vPos = vec3(p.x, waveAt(p, uTime, vFar, vRough).x, p.y);
          gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
        }`,
      fragmentShader: `uniform float uTime, uMist, uSee; uniform vec3 uGrey; uniform vec4 uBoat; varying vec3 vPos; varying float vFar, vRough;
        ${WAVES_GLSL} ${SKY_GLSL} ${NOISE}
        void main() {
          // the boat's own outline: no water inside the hull, a lace of foam around it
          vec2 q = vPos.xz - uBoat.xy;
          vec2 l = vec2(q.x * uBoat.w - q.y * uBoat.z, q.x * uBoat.z + q.y * uBoat.w);
          float hull = length(l / vec2(1.55, 4.1));
          if (hull < 0.8) discard;

          vec3 w = waveAt(vPos.xz, uTime, vFar, vRough);
          float near = exp(-vFar / 130.0);
          vec3 r1 = noised(vPos.xz * 0.55 + vec2(uTime * 0.5, uTime * 0.35)), r2 = noised(vPos.xz * 1.7 - vec2(uTime * 0.7, -uTime * 0.5));
          vec2 slope = w.yz + r1.yz * 0.16 * (0.25 + 0.75 * near) + r2.yz * 0.13 * near;
          vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));
          vec3 eye = normalize(cameraPosition - vPos);
          float fres = 0.03 + 0.97 * pow(1.0 - max(dot(n, eye), 0.0), 5.0);
          fres = min(fres, 0.72);
          vec3 r = reflect(-eye, n); r.y = abs(r.y) + 0.02;

          float lift = smoothstep(-0.8, 0.95, w.x / (1.0 + 0.6 * vRough));
          vec3 body = mix(vec3(0.004, 0.040, 0.072), vec3(0.010, 0.170, 0.190), lift);
          body += vec3(0.02, 0.16, 0.13) * pow(max(dot(-eye, SUN) , 0.0), 3.0) * lift * lift; // light through the crests
          vec3 c = mix(body, skyAt(normalize(r)), fres);
          float glint = pow(max(dot(normalize(r), SUN), 0.0), 220.0);
          c += vec3(1.0, 0.62, 0.32) * glint * 2.6 * (1.0 - uDark);

          float lace = r1.x * 0.6 + r2.x * 0.4;
          // thin, broken threads on the crests only
          float thread = 1.0 - abs(noised(vPos.xz * 3.1 + r1.yz * 0.5).x - 0.5) * 2.0;
          float foam = smoothstep(0.62, 0.92, w.x / (1.0 + 0.35 * vRough) + (r1.x - 0.5) * 0.5) * smoothstep(0.62, 0.9, thread * 0.7 + r2.x * 0.42) * (0.6 + 0.3 * min(1.0, vRough)) * near;
          foam = max(foam, (1.0 - smoothstep(0.98, 1.34, hull + (lace - 0.5) * 0.35)) * 0.85);
          c = mix(c, vec3(dot(c, vec3(0.3, 0.5, 0.2))) * vec3(0.62, 0.8, 0.92), uDark * 0.72);
    c = mix(c, vec3(0.80, 0.86, 0.86) * (1.0 - 0.35 * uDark), foam);

          vec3 away = normalize(vec3(-eye.x, 0.004, -eye.z));
          c = mix(c, skyAt(away), smoothstep(150.0, 1500.0, vFar));
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          gl_FragColor.rgb = mix(gl_FragColor.rgb, uGrey, uMist * smoothstep(8.0, uSee, vFar));
        }`,
    });
    this.mesh = new THREE.Mesh(disc(128), mat);
    this.mesh.frustumCulled = false;
    this.group.add(this.mesh, this.wake.mesh);
  }

  update(b: Boat, t: number, dt: number) {
    this.uniforms.uTime.value = t; this.uniforms.uStorm.value = SEA.storm; this.uniforms.uSwell.value.forEach((v, i) => { v.w = i ? SEA.swell[i] : 0; });
    this.uniforms.uMid.value.set(b.x, b.z);
    this.uniforms.uBoat.value.set(b.x, b.z, Math.sin(b.heading), Math.cos(b.heading));
    this.wake.update(b, dt);
  }
}

const POINTS = 56, EVERY = 0.2, LIFE = POINTS * EVERY;
interface Mark { x: number; z: number; nx: number; nz: number; age: number; power: number }

/** A ribbon of foam laid on the water behind the propeller. */
class Wake {
  readonly mesh: THREE.Mesh;
  private marks: Mark[] = [];
  private since = 0;
  private pos = new Float32Array(POINTS * 2 * 3);
  private info = new Float32Array(POINTS * 2 * 3); // side, age 0…1, strength
  private geo = new THREE.BufferGeometry();

  constructor(uniforms: Record<string, THREE.IUniform>) {
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('info', new THREE.BufferAttribute(this.info, 3).setUsage(THREE.DynamicDrawUsage));
    const idx: number[] = [];
    for (let i = 0; i + 1 < POINTS; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
    this.geo.setIndex(idx);
    this.mesh = new THREE.Mesh(this.geo, new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `uniform float uTime; attribute vec3 info; varying vec3 vInfo; varying vec2 vP; ${WAVES_GLSL}
        void main() { vInfo = info; vP = position.xz;
          gl_Position = projectionMatrix * viewMatrix * vec4(position.x, waveAt(position.xz, uTime, 0.0, roughAt(position.xz)).x + 0.09, position.z, 1.0); }`,
      fragmentShader: `uniform float uTime; varying vec3 vInfo; varying vec2 vP; ${NOISE}
        void main() {
          float side = abs(vInfo.x), age = vInfo.y;
          float lace = noised(vP * 1.5).x * 0.6 + noised(vP * 3.7 + uTime * 0.2).x * 0.4;
          float core = (1.0 - smoothstep(0.0, 0.55, side)) * (1.0 - smoothstep(0.0, 0.55, age));
          float arms = smoothstep(0.55, 0.82, side) * (1.0 - smoothstep(0.86, 1.0, side)) * (1.0 - age);
          float a = max(core, arms * 0.75) * vInfo.z;
          a *= smoothstep(age * 0.55, age * 0.55 + 0.35, lace + 0.18);
          gl_FragColor = vec4(vec3(0.80, 0.87, 0.88), a * 0.85);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 2;
  }

  private mark(b: Boat): Mark {
    const s = Math.sin(b.heading), c = Math.cos(b.heading);
    return { x: b.x - s * 3.7, z: b.z - c * 3.7, nx: c, nz: -s, age: 0, power: Math.min(1, Math.max(0, Math.abs(b.u) / 7 + Math.abs(b.power) * 0.2 - 0.08)) };
  }

  update(b: Boat, dt: number) {
    for (const m of this.marks) m.age += dt;
    this.since += dt;
    if (this.since >= EVERY || !this.marks.length) { this.since %= EVERY; this.marks.unshift(this.mark(b)); this.marks.length = Math.min(this.marks.length, POINTS - 1); }
    const line = [this.mark(b), ...this.marks];
    for (let i = 0; i < POINTS; i++) {
      const m = line[Math.min(i, line.length - 1)], wide = 1.1 + m.age * 0.95;
      for (let k = 0; k < 2; k++) {
        const side = k ? 1 : -1, j = (i * 2 + k) * 3;
        this.pos[j] = m.x + m.nx * wide * side; this.pos[j + 2] = m.z + m.nz * wide * side;
        this.info[j] = side; this.info[j + 1] = Math.min(1, m.age / LIFE); this.info[j + 2] = m.power;
      }
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.info.needsUpdate = true;
  }
}

/** Bob something on the water: height and a little lean. */
export function floatOn(o: THREE.Object3D, x: number, z: number, t: number, lean = 1) {
  const h = heightAt(x, z, t);
  o.position.set(x, h, z);
  o.rotation.x = -(heightAt(x, z + 1, t) - h) * lean; o.rotation.z = (heightAt(x + 1, z, t) - h) * lean;
}
