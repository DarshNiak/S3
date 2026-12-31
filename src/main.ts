import { Sound } from './audio';
import { STORE, VERSION } from './config';
import { Controls, type SteerType } from './input';
import { View } from './render/view';
import { isAdrift, STEP, type Boat } from './sim/boat';
import { GOODS } from './sim/cargo';
import { act, leaveWinch, newGame, startJob, stepGame, type GameEvent } from './sim/game';
import { Hud } from './ui/hud';
import { watchUpdates } from './ui/update';
import { watchViewport } from './ui/viewport';

const canvas = document.querySelector<HTMLCanvasElement>('#view')!;
const sound = new Sound();
const hud = new Hud(document.querySelector('#hud')!, sound.muted);
const controls = new Controls(canvas, hud.zone, hud.base, hud.knob, hud.act, hud.second, hud.helm);

function start() {
  let view: View;
  try { view = new View(canvas); } catch (e) { console.error(e); hud.say('This browser cannot show 3D. Please try Chrome, Safari, Edge or Firefox.'); return; }
  watchViewport((w, h) => view.resize(w, h));

  const game = newGame(), boat = game.boat;
  // each visit starts somewhere else; ?job=3 repeats one job
  let seed = Number(new URLSearchParams(location.search).get('job')) || Math.floor(Math.random() * 1e6);
  startJob(game, seed);
  let before: Boat = { ...boat }, hookWas = { x: game.crane.px, z: game.crane.pz }, spare = 0, last = performance.now(), lifted = 0;
  const shown: Boat = { ...boat };
  const buzz = (ms: number | number[]) => navigator.vibrate?.(ms);

  if (matchMedia('(pointer: coarse)').matches) hud.touch();
  controls.onFirstTouch = () => hud.touch();
  controls.onStart = () => hud.started();
  controls.onAct = () => { act(game); controls.setUse(game.post); buzz(20); };
  controls.onSecond = () => {
    if (game.post === 'winch') { leaveWinch(game); controls.setUse(game.post); buzz(20); }
    else if (game.post === 'helm') { sound.horn(); buzz(40); }
  };
  hud.onNextJob = () => { startJob(game, ++seed); lifted = 0; };
  const steerWith = (t: SteerType) => { controls.steerType = t; hud.showSteerType(t); };
  let saved: string | null = null;
  try { saved = localStorage.getItem(`${STORE}.steer`); } catch { /* private mode */ }
  steerWith(saved === 'wheel' ? 'wheel' : 'stick');
  hud.onSteerType = t => {
    if (t === controls.steerType) return;
    steerWith(t);
    hud.onSheetClosed = () => { if (t === 'wheel') hud.say('Double-tap the wheel to steer straight, or the lever to idle.'); hud.onSheetClosed = () => {}; };
    try { localStorage.setItem(`${STORE}.steer`, t); } catch { /* private mode */ }
  };
  controls.helm.onSpoke = () => { sound.tick(); buzz(5); };
  hud.onMute = () => sound.toggle();
  // iOS counts the end of a touch, not its start, as leave to play sound
  for (const ev of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(ev, () => sound.start(), { capture: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) sound.pause(); else sound.start(); });

  const tell = (e: GameEvent) => {
    const c = game.crane, name = 'load' in e ? GOODS[game.job!.loads[e.load].kind].name : '';
    switch (e.is) {
      case 'hit': sound.bump(e.force); buzz(Math.min(80, 15 + e.force * 8)); break;
      case 'thud': sound.bump(e.force * 1.6); buzz(25); break;
      case 'splash': sound.splash(e.force); view.props.splash(c.px, c.pz, game.t, e.force); break;
      case 'grab': sound.chime(lifted * 2); buzz([20, 40, 20]); hud.say(`Got it: ${name}!`); break;
      case 'aboard': { sound.chime(1 + 2 * lifted++); const p = view.props.at(e.load); view.props.sparkle(p.x, p.y + 0.5, p.z); hud.say(`${name} is aboard`); break; }
      case 'lost': { const l = game.job!.loads[e.load]; view.props.splash(l.x, l.z, game.t, 3); buzz([60, 40, 60]); lifted = Math.max(0, lifted - 1); hud.say(`${name} went overboard! You can fetch it back`); break; }
      case 'home': { sound.coin(); const p = view.props.at(e.load); view.props.sparkle(p.x, p.y + 0.8, p.z); buzz(20); break; }
      case 'miss': hud.say('Nothing there. Aim for the glowing ring'); break;
      case 'done': sound.fanfare(); buzz([30, 50, 30, 50, 80]); setTimeout(() => { controls.setUse(game.post); hud.payday(game); }, 700); break;
    }
  };

  const frame = (now: number) => {
    requestAnimationFrame(frame);
    const real = (now - last) / 1000, dt = Math.min(real, 0.1); last = now;
    if (dt <= 0) return;
    controls.step(dt);
    const input = controls.input, m = controls.move, o = game.post === 'walk' ? view.facing - boat.heading : view.turned;
    // the stick means a direction on screen; the deck may be turned under it
    const move = { x: m.x * Math.cos(o) - m.y * Math.sin(o), y: m.x * Math.sin(o) + m.y * Math.cos(o) };
    if (controls.steerType === 'wheel') hud.drawHelm(controls.helm);
    for (spare += dt; spare >= STEP; spare -= STEP) {
      before = { ...boat }; hookWas = { x: game.crane.px, z: game.crane.pz };
      stepGame(game, input, move);
    }
    const events = game.events.splice(0), k = spare / STEP, c = game.crane;
    for (const f of Object.keys(boat) as (keyof Boat)[]) shown[f] = before[f] + (boat[f] - before[f]) * k;
    if (isAdrift(boat)) hud.say('Thick fog ahead. The current carries you back.');
    view.draw(game, shown, { x: hookWas.x + (c.px - hookWas.x) * k, z: hookWas.z + (c.pz - hookWas.z) * k }, game.t - STEP + spare, real, controls);
    events.forEach(tell);
    hud.update(game, view.facing);
    sound.update(boat); sound.winch(c.moving !== 'no', c.load >= 0 ? GOODS[game.job!.loads[c.load].kind].mass : 0, dt);
  };
  requestAnimationFrame(frame);

  // for the browser tests
  (window as any).harbour = { game, boat, view, helm: controls.helm, get input() { return controls.input; } };
}
start();

watchUpdates(() => hud.offerUpdate());
if ('serviceWorker' in navigator && import.meta.env.PROD) addEventListener('load', () => void navigator.serviceWorker.register(`./sw.js?v=${VERSION}`).catch(() => {}));
