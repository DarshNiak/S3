// The 3D view: scene, follow camera and a picture size that adapts to keep the frame rate up.
import * as THREE from 'three';
import type { Boat } from '../sim/boat';
import { heightAt } from '../sim/waves';
import { BUOYS } from '../sim/world';
import type { Controls } from '../input';
import { makeBoat, makeBuoys, makeLighthouse } from './models';
import { floatOn, Sea } from './sea';
import { HAZE, makeSky, SUN } from './sky';

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/** Portrait sees a narrow slice, so the camera goes higher and further back, with a taller lens. */
export function framing(w: number, h: number) {
  return h > w ? { dist: 19, pitch: 0.33, fov: 60, lift: 1.4 } : { dist: 15, pitch: 0.29, fov: 48, lift: 2.0 };
}

export class View {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(55, 1, 0.5, 4000);
  private boat = makeBoat();
  private sea = new Sea();
  private sky = makeSky();
  private buoys = makeBuoys();
  private sun = new THREE.DirectionalLight('#ffd2a0', 2.6);
  private back = 0; private orbit = 0; private tilt = 0; private zoom = 1; private idle = 9;
  private frame = framing(1, 1);
  private maxRatio = 1; private ratio = 1; private slow = 0; private fast = 0;
  /** smoothed frame time, ms */
  ms = 16;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.scene.fog = new THREE.Fog(HAZE, 180, 1500);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    const s = this.sun.shadow.camera; s.left = s.bottom = -7; s.right = s.top = 7; s.near = 5; s.far = 60;
    this.sun.shadow.normalBias = 0.05;
    this.scene.add(this.sky, this.sea.group, this.boat.group, makeLighthouse(), ...this.buoys, this.sun, this.sun.target, new THREE.HemisphereLight('#b9cdec', '#5b5148', 1.9));
    const fill = new THREE.DirectionalLight('#a9c4ea', 0.9); fill.position.set(0.5, 0.7, -1); this.scene.add(fill);
  }

  resize(w: number, h: number) {
    this.frame = framing(w, h);
    this.camera.aspect = w / h; this.camera.fov = this.frame.fov;
    this.camera.updateProjectionMatrix();
    this.maxRatio = Math.min(devicePixelRatio || 1, 2);
    this.ratio = Math.min(this.ratio === 1 ? this.maxRatio : this.ratio, this.maxRatio);
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(w, h, false);
  }

  /** Fewer pixels when frames come late, more again when there is plenty of time. */
  private adapt(ms: number) {
    if (ms > 200) return; // back from another tab
    this.ms += (ms - this.ms) * 0.05;
    this.slow = this.ms > 21 ? this.slow + ms : 0; this.fast = this.ms < 17.5 ? this.fast + ms : 0;
    let r = this.ratio;
    if (this.slow > 1200) r = Math.max(Math.min(0.75, this.maxRatio), r * 0.85);
    else if (this.fast > 12000) r = Math.min(this.maxRatio, r * 1.08);
    else return;
    this.slow = this.fast = 0;
    if (Math.abs(r - this.ratio) > 0.01) { this.ratio = r; this.renderer.setPixelRatio(r); }
  }

  draw(b: Boat, t: number, dt: number, c: Controls) {
    this.adapt(dt * 1000);
    // look around with a drag; the camera swings back behind the boat once you sail on
    if (c.drag.x || c.drag.y || c.looking) this.idle = 0; else this.idle += dt;
    this.orbit -= c.drag.x * 0.006; this.tilt = clamp(this.tilt + c.drag.y * 0.004, -0.32, 0.7);
    this.zoom = clamp(this.zoom * c.zoom, 0.6, 2.2);
    c.drag.x = c.drag.y = 0; c.zoom = 1;
    if (this.idle > 2 && Math.abs(b.u) > 1.5) {
      const k = 1 - Math.exp(-dt * 1.6);
      this.orbit = Math.atan2(Math.sin(this.orbit), Math.cos(this.orbit)) * (1 - k); this.tilt *= 1 - k;
    }
    this.back += (b.heading - this.back) * (1 - Math.exp(-dt * 2.4));

    const g = this.boat.group;
    g.position.set(b.x, b.y, b.z); g.rotation.set(b.pitch, b.heading, b.roll, 'YXZ');
    this.boat.flag.rotation.y = Math.sin(t * 7) * 0.22 + 0.15;
    this.boat.lamp.scale.setScalar(2.1 + Math.sin(t * 3.1) * 0.12);
    this.buoys.forEach((o, i) => floatOn(o, BUOYS[i].x, BUOYS[i].z, t, 1.6));
    this.sea.update(b, t, dt);
    this.sun.target.position.set(b.x, b.y + 1, b.z); this.sun.position.copy(this.sun.target.position).addScaledVector(SUN, 30);

    const f = this.frame, a = this.back + this.orbit, p = f.pitch + this.tilt, d = f.dist * this.zoom * (1 + 0.1 * clamp(b.u / 11, 0, 1));
    const cam = this.camera;
    cam.position.set(b.x - Math.sin(a) * Math.cos(p) * d, 1.6 + Math.sin(p) * d, b.z - Math.cos(a) * Math.cos(p) * d);
    cam.position.y = Math.max(cam.position.y, heightAt(cam.position.x, cam.position.z, t) + 1.2);
    // half the swell only: following every wave would make people seasick
    cam.lookAt(b.x, b.y * 0.5 + f.lift, b.z);
    this.renderer.render(this.scene, cam);
  }
}
