// The 3D view: scene, follow camera and a picture size that adapts to keep the frame rate up.
import * as THREE from 'three';
import { DECK, toWorld } from '../sim/deck';
import { sailor, type Game, type Post } from '../sim/game';
import { Props, type Look } from './props';
import { heightAt } from '../sim/waves';
import { BUOYS, regionOf, seaWord, TOWERS } from '../sim/world';
import { Floes, Lands, Rain } from './regions';
import type { Controls } from '../input';
import { makeBoat, makeBuoys, makeHarbour } from './models';
import { lensAt, Shore } from './shore';
import { floatOn, Sea } from './sea';
import { AIR, HAZE, makeSky, MIST, SUN } from './sky';

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/** Portrait sees a narrow slice, so the camera goes higher and further back, with a taller lens. */
export function framing(w: number, h: number, post: Post = 'helm') {
  if (post === 'lamp') return h > w ? { dist: 27, pitch: 0.5, fov: 60, lift: 1 } : { dist: 21, pitch: 0.42, fov: 50, lift: 1 };
  if (post === 'walk' || post === 'engine' || post === 'pump') return h > w ? { dist: 10.5, pitch: 0.62, fov: 58, lift: 0 } : { dist: 8, pitch: 0.55, fov: 48, lift: 0.2 };
  if (post === 'climb') return h > w ? { dist: 13, pitch: 0.3, fov: 60, lift: 1 } : { dist: 11, pitch: 0.26, fov: 50, lift: 0.8 };
  if (post === 'lens') return h > w ? { dist: 7.5, pitch: 0.24, fov: 58, lift: 0.7 } : { dist: 6.5, pitch: 0.2, fov: 48, lift: 0.6 };
  if (post === 'mend') return h > w ? { dist: 13, pitch: 0.55, fov: 58, lift: 0.3 } : { dist: 10, pitch: 0.48, fov: 48, lift: 0.4 };
  if (post === 'winch') return h > w ? { dist: 15.5, pitch: 0.86, fov: 58, lift: -1.2 } : { dist: 12, pitch: 0.8, fov: 48, lift: -0.3 };
  return h > w ? { dist: 19, pitch: 0.33, fov: 60, lift: 1.4 } : { dist: 15, pitch: 0.29, fov: 48, lift: 2.0 };
}

export class View {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(55, 1, 0.5, 4000);
  private boat = makeBoat();
  private sea = new Sea();
  private sky = makeSky(); private shore = new Shore(); private mist = 0; private high = 0; private fog = new THREE.Fog(HAZE.getHex(), 180, 1500);
  private buoys = makeBuoys(); private lands = new Lands(); private floes = new Floes(); private rain = new Rain(); private hemi = new THREE.HemisphereLight('#b9cdec', '#5b5148', 1.9); private gloom = new THREE.Color('#5d6875');
  private sun = new THREE.DirectionalLight('#ffd2a0', 2.6);
  private back = 0; private orbit = 0; private tilt = 0; private zoom = 1; private idle = 9;
  private frame = framing(1, 1); private size = { w: 1, h: 1 }; private post: Post = 'helm'; private focus = new THREE.Vector3(); private spot = new THREE.Vector3();
  readonly props: Props;
  private maxRatio = 1; private ratio = 1; private slow = 0; private fast = 0;
  /** smoothed frame time, ms */
  ms = 16;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.fog.color.copy(HAZE); this.scene.fog = this.fog;
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    const s = this.sun.shadow.camera; s.left = s.bottom = -7; s.right = s.top = 7; s.near = 5; s.far = 60;
    this.sun.shadow.normalBias = 0.05;
    this.scene.add(this.sky, this.sea.group, this.boat.group, makeHarbour(), this.shore.group, this.lands.group, this.floes.mesh, this.rain.lines, ...this.buoys.map(b => b.group), this.sun, this.sun.target, this.hemi);
    this.props = new Props(this.scene, this.boat.group);
    const fill = new THREE.DirectionalLight('#a9c4ea', 0.9); fill.position.set(0.5, 0.7, -1); this.scene.add(fill);
  }

  /** Which way the camera looks, seen from above: the sticks and the arrow follow it. */
  get facing() { return this.back + this.orbit; }
  /** Less movement: the camera keeps its height in the swell and does not drift or pull back. */
  calm = false; set clear(on: boolean) { this.props.clear = on; }
  get turned() { return this.orbit; }

  resize(w: number, h: number) {
    this.size = { w, h }; this.frame = framing(w, h, this.post);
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

  /** Where a point of the world is on screen, in page pixels; null when behind the camera. */
  onScreen(x: number, y: number, z: number) { const v = this.spot.set(x, y, z).project(this.camera); return v.z > 1 ? null : { x: (v.x + 1) * this.size.w / 2, y: (1 - v.y) * this.size.h / 2 }; }
  /** The place on the sea under a tap; null for the sky or too far away. */
  seaAt(px: number, py: number) {
    const v = this.spot.set((px / this.size.w) * 2 - 1, 1 - (py / this.size.h) * 2, 0.5).unproject(this.camera).sub(this.camera.position).normalize(), d = -this.camera.position.y / v.y;
    return v.y > -0.005 || d > 600 ? null : { x: this.camera.position.x + v.x * d, z: this.camera.position.z + v.z * d };
  }

  draw(game: Game, me: string, look: Look, t: number, dt: number, c: Controls) {
    const b = look.boat, mine = look.crew.find(c => c.s.id === me), post = sailor(game, me)?.post ?? 'walk';
    if (post !== this.post) { this.post = post; this.zoom = 1; if (this.post === 'winch') this.idle = 9; }
    this.adapt(dt * 1000);
    // look around with a drag; the camera swings back behind the boat once you sail on
    if (c.drag.x || c.drag.y || c.looking) this.idle = 0; else this.idle += dt;
    this.orbit -= c.drag.x * 0.006; this.tilt = clamp(this.tilt + c.drag.y * 0.004, -0.32, 0.7);
    this.zoom = clamp(this.zoom * c.zoom, 0.6, 2.2);
    c.drag.x = c.drag.y = 0; c.zoom = 1;
    if (this.idle > 2 && (this.post === 'winch' || this.post === 'lamp' || this.post === 'climb' || this.post === 'lens' || (this.post === 'helm' && Math.abs(b.u) > 1.5))) {
      const k = 1 - Math.exp(-dt * 1.6);
      this.orbit = Math.atan2(Math.sin(this.orbit), Math.cos(this.orbit)) * (1 - k); this.tilt *= 1 - k;
    }
    // on the stairs the camera looks at the tower from outside; when it is lit, everyone watches
    const j = game.job, show = !!j && j.shining && !j.done, tower = j && j.tower >= 0 ? TOWERS[j.tower] : null, up = tower && !show && (post === 'climb' || post === 'lens') ? this.props.ashore(me) : null;
    if (up && tower) { const d = Math.atan2(tower.x - up.x, tower.z - up.z) - this.back; this.back += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-dt * 3.5)); }
    else if (show) this.back += this.calm ? 0 : dt * 0.12;
    else { if (this.high > 0.02) this.back = b.heading + Math.atan2(Math.sin(this.back - b.heading), Math.cos(this.back - b.heading)); this.back += (b.heading - this.back) * (1 - Math.exp(-dt * 2.4)); }

    const g = this.boat.group;
    g.position.set(b.x, b.y, b.z); g.rotation.set(b.pitch, b.heading, b.roll, 'YXZ');
    this.boat.flag.rotation.y = Math.sin(t * 7) * 0.22 + 0.15;
    this.boat.lamp.scale.setScalar(2.1 + Math.sin(t * 3.1) * 0.12);
    const dark = game.job && !game.job.done ? game.job.lamps : [];
    this.buoys.forEach((o, i) => { const p = BUOYS[i]; o.group.visible = Math.hypot(p.x - b.x, p.z - b.z) < (regionOf(p) ? 650 : 900); if (!o.group.visible) return; const l = dark.find(l => l.buoy === i); o.light(!l || l.fix === 1, l?.fix ?? 1); floatOn(o.group, BUOYS[i].x, BUOYS[i].z, t, 1.6); });
    this.boat.wear(look.ship, look.hull); this.lands.update(b, seaWord()); this.floes.update(b, t, dt);
    const storm = game.storm; AIR.uDark.value = storm; this.sun.intensity = 2.6 * (1 - 0.72 * storm); this.hemi.intensity = 1.9 * (1 - 0.28 * storm);
    this.shore.update(game, look.town, t, dt);
    this.sea.update(b, t, dt); this.props.update(game, me, look, dt);
    this.sun.target.position.set(b.x, b.y + 1, b.z); this.sun.position.copy(this.sun.target.position).addScaledVector(SUN, 30);

    // glide between the views of the wheel, the deck and the crane
    const to = show ? { dist: this.size.h > this.size.w ? 74 : 58, pitch: 0.16, fov: 58, lift: 2 } : framing(this.size.w, this.size.h, this.post), f = this.frame, k = 1 - Math.exp(-dt * (show ? 1.6 : 4));
    this.high += ((up || show ? 1 : 0) - this.high) * k;
    for (const n of ['dist', 'pitch', 'fov', 'lift'] as const) f[n] += (to[n] - f[n]) * k;
    if (Math.abs(this.camera.fov - f.fov) > 0.01) { this.camera.fov = f.fov; this.camera.updateProjectionMatrix(); }
    const s = mine ?? { x: 0, z: 0 }, cr = game.crane, l = game.lamp;
    const at = show ? lensAt(j!.tower) : up ? { x: up.x, y: up.y + 0.9, z: up.z } : this.post === 'walk' || this.post === 'engine' || this.post === 'mend' || this.post === 'pump' ? toWorld(b, s.x, DECK + 0.8, s.z) : this.post === 'lamp' ? toWorld(b, l.x * 0.35, 1, l.z * 0.35) : this.post === 'winch' ? toWorld(b, cr.x * 0.55, DECK + 0.6, -1.7 + (cr.z + 1.7) * 0.5) : { x: b.x, y: b.y * 0.5, z: b.z };
    // the point looked at is kept relative to the boat, so gliding never lags behind a moving boat
    this.focus.x += (at.x - b.x - this.focus.x) * k; this.focus.y += (at.y - this.focus.y) * (this.calm && !up && !show && this.high < 0.05 ? 1 - Math.exp(-dt * 0.35) : k); this.focus.z += (at.z - b.z - this.focus.z) * k;
    const fx = b.x + this.focus.x, fy = this.focus.y, fz = b.z + this.focus.z, a = this.back + this.orbit, p = f.pitch + this.tilt, d = f.dist * this.zoom * (1 + (this.calm ? 0 : 0.1 * clamp(b.u / 11, 0, 1)));
    const cam = this.camera;
    cam.position.set(fx - Math.sin(a) * Math.cos(p) * d, (1.6 + fy * 0.5) * (1 - this.high) + fy * this.high + Math.sin(p) * d, fz - Math.cos(a) * Math.cos(p) * d);
    cam.position.y = Math.max(cam.position.y, heightAt(cam.position.x, cam.position.z, t) + 1.2);
    // half the swell only: following every wave would make people seasick
    cam.lookAt(fx, fy + f.lift, fz);
    // the air: grey inside a fog bank, a little clearer with the searchlight on or from high up
    const m = this.shore.mistAt(b.x, b.z) * (1 - 0.55 * clamp((cam.position.y - 14) / 16, 0, 1)); this.mist += (m - this.mist) * (1 - Math.exp(-dt * 1.5));
    const see = AIR.uSee.value += ((game.lamp.on ? 165 : 100) - AIR.uSee.value) * (1 - Math.exp(-dt * 2)); AIR.uMist.value = this.mist;
    this.fog.color.copy(HAZE).lerp(this.gloom, storm * 0.9).lerp(MIST, Math.min(1, this.mist * 1.6)); this.fog.near = (180 - 110 * storm) * (1 - this.mist) + 8 * this.mist; this.fog.far = (1500 - 650 * storm) ** (1 - this.mist) * see ** this.mist; this.rain.update(t, storm, cam.position);
    this.renderer.render(this.scene, cam);
  }
}
