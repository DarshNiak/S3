import { Sound } from './audio';
import { VERSION } from './config';
import { Controls } from './input';
import { View } from './render/view';
import { isAdrift, newBoat, STEP, stepBoat, type Boat } from './sim/boat';
import { Hud } from './ui/hud';
import { watchUpdates } from './ui/update';
import { watchViewport } from './ui/viewport';

const canvas = document.querySelector<HTMLCanvasElement>('#view')!;
const sound = new Sound();
const hud = new Hud(document.querySelector('#hud')!, sound.muted);
const controls = new Controls(canvas, hud.zone, hud.base, hud.knob, hud.act);

function start() {
  let view: View;
  try { view = new View(canvas); } catch { hud.say('This browser cannot show 3D. Please try Chrome, Safari, Edge or Firefox.'); return; }
  watchViewport((w, h) => view.resize(w, h));

  const boat = newBoat();
  let before: Boat = { ...boat }, sea = 0, spare = 0, last = performance.now();
  const shown: Boat = { ...boat };

  if (matchMedia('(pointer: coarse)').matches) hud.touch();
  controls.onFirstTouch = () => hud.touch();
  controls.onStart = () => hud.started();
  controls.onAct = () => { sound.horn(); navigator.vibrate?.(40); };
  hud.onMute = () => sound.toggle();
  // iOS counts the end of a touch, not its start, as leave to play sound
  for (const ev of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(ev, () => sound.start(), { capture: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) sound.pause(); else sound.start(); });

  const frame = (now: number) => {
    requestAnimationFrame(frame);
    const real = (now - last) / 1000, dt = Math.min(real, 0.1); last = now;
    if (dt <= 0) return;
    const input = controls.input;
    for (spare += dt; spare >= STEP; spare -= STEP) {
      before = { ...boat };
      sea += STEP;
      const hit = stepBoat(boat, input, sea);
      if (hit > 1.2) { sound.bump(hit); navigator.vibrate?.(Math.min(80, 15 + hit * 8)); }
    }
    const k = spare / STEP;
    for (const f of Object.keys(boat) as (keyof Boat)[]) shown[f] = before[f] + (boat[f] - before[f]) * k;
    if (isAdrift(boat)) hud.say('Thick fog ahead. The current carries you back.');
    view.draw(shown, sea - STEP + spare, real, controls);
    hud.update(boat); sound.update(boat);
  };
  requestAnimationFrame(frame);

  // for the browser tests
  (window as any).harbour = { boat, view, get input() { return controls.input; } };
}
start();

watchUpdates(() => hud.offerUpdate());
if ('serviceWorker' in navigator && import.meta.env.PROD) addEventListener('load', () => void navigator.serviceWorker.register(`./sw.js?v=${VERSION}`).catch(() => {}));
