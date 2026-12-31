import { Sound } from './audio';
import { STORE, VERSION } from './config';
import { Controls, type SteerType } from './input';
import { View } from './render/view';
import { isAdrift, STEP, type Boat } from './sim/boat';
import { GOODS } from './sim/cargo';
import { action, newGame, sailor, startJob, stepGame, type GameEvent, type Order, type Press } from './sim/game';
import { cleanName } from './net/pack';
import { Session } from './net/session';
import { cleanCode, newCode, openRoom } from './net/transport';
import { DECK, toWorld } from './sim/deck';
import { Hud } from './ui/hud';
import { watchUpdates } from './ui/update';
import { watchViewport } from './ui/viewport';

const canvas = document.querySelector<HTMLCanvasElement>('#view')!;
const sound = new Sound();
const hud = new Hud(document.querySelector('#hud')!, sound.muted);
const controls = new Controls(canvas, hud.zone, hud.base, hud.knob, hud.act, hud.second, hud.helm);

/** Among the feelings a crew can send, this one is the ship's horn. */
const HORN = 9;

function start() {
  let view: View;
  try { view = new View(canvas); } catch (e) { console.error(e); hud.say('This browser cannot show 3D. Please try Chrome, Safari, Edge or Firefox.'); return; }
  watchViewport((w, h) => view.resize(w, h));

  const game = newGame(), boat = game.boat;
  // each visit starts somewhere else; ?job=3 repeats one job
  const seed = Number(new URLSearchParams(location.search).get('job')) || Math.floor(Math.random() * 1e6);
  startJob(game, seed);
  let before: Boat = { ...boat }, hookWas = { x: game.crane.px, z: game.crane.pz }, crewWas = new Map<string, { x: number; z: number }>(), spare = 0, last = performance.now(), lifted = 0;
  let session: Session | null = null, code = '', opening = false;
  const presses: Press[] = [], me = () => session?.me ?? game.crew[0].id, post = () => sailor(game, me())?.post ?? 'walk';
  const shown: Boat = { ...boat };
  const buzz = (ms: number | number[]) => navigator.vibrate?.(ms);

  if (matchMedia('(pointer: coarse)').matches) hud.touch();
  controls.onFirstTouch = () => hud.touch();
  controls.onStart = () => hud.started();
  controls.onAct = () => { const a = action(game, me()); if (a) { presses.push(a); buzz(20); } };
  controls.onSecond = () => {
    if (post() === 'winch' || post() === 'engine') { presses.push('leave'); buzz(20); }
    else if (post() === 'helm') { sound.horn(); session?.emote(HORN); buzz(40); }
  };
  hud.onNextJob = () => { presses.push('next'); lifted = 0; };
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
    const c = game.crane, name = 'load' in e && game.job?.loads[e.load] ? GOODS[game.job!.loads[e.load].kind].name : '';
    switch (e.is) {
      case 'hit': sound.bump(e.force); buzz(Math.min(80, 15 + e.force * 8)); break;
      case 'thud': sound.bump(e.force * 1.6); buzz(25); break;
      case 'splash': sound.splash(e.force); view.props.splash(c.px, c.pz, game.t, e.force); break;
      case 'grab': sound.chime(lifted * 2); buzz([20, 40, 20]); hud.say(`Got it: ${name}!`); break;
      case 'aboard': { sound.chime(1 + 2 * lifted++); const p = view.props.at(e.load); view.props.sparkle(p.x, p.y + 0.5, p.z); hud.say(`${name} is aboard`); break; }
      case 'lost': { const l = game.job!.loads[e.load]; view.props.splash(l.x, l.z, game.t, 3); buzz([60, 40, 60]); lifted = Math.max(0, lifted - 1); hud.say(`${name} went overboard! You can fetch it back`); break; }
      case 'home': { sound.coin(); const p = view.props.at(e.load); view.props.sparkle(p.x, p.y + 0.8, p.z); buzz(20); break; }
      case 'stoke': sound.shovel(); break;
      case 'steam': sound.splash(3); view.props.steam(boat); buzz([50, 30, 80]); hud.say('Too hot! The engine blows off steam'); break;
      case 'found': { sound.chime(3); const p = view.props.bottleAt(e.bottle); view.props.sparkle(p.x, p.y, p.z); hud.say('A message in a bottle! Sail over it'); break; }
      case 'bottle': { sound.coin(); const p = view.props.bottleAt(e.bottle); view.props.sparkle(p.x, p.y + 0.5, p.z); buzz(30); hud.say('Got the bottle: 20 coins more'); break; }
      case 'miss': if (post() === 'winch') hud.say('Nothing there. Aim for the glowing ring'); break;
      case 'done': sound.fanfare(); buzz([30, 50, 30, 50, 80]); setTimeout(() => { if (game.job?.done) hud.payday(game); }, 700); break;
    }
  };

  // --- sailing together
  const remember = (role: string) => { try { sessionStorage.setItem(`${STORE}.crew`, code && `${code}:${role}`); } catch { /* private mode */ } };
  const address = () => { const u = new URL(location.href); if (code) u.searchParams.set('crew', code); else u.searchParams.delete('crew'); history.replaceState(null, '', u); return u; };
  const stayAwake = () => { if (session && !document.hidden) void navigator.wakeLock?.request('screen').catch(() => {}); };
  const embark = async (name: string, to: string, start: boolean, term = 0) => {
    if (session || opening) return;
    opening = true; name = cleanName(name); code = to;
    try { localStorage.setItem(`${STORE}.name`, name); } catch { /* private mode */ }
    try {
      const net = await openRoom(to); session = new Session(net, game, name, start, term);
    } catch (e) { console.warn(e); code = ''; hud.say('Could not go online. Reload the page and try again'); return; } finally { opening = false; }
    session.onSay = t => { hud.say(t); sound.pip(); };
    session.onPing = (id, x, z) => { const s = sailor(game, id); if (!s) return; view.props.ping(x, z, s.coat); sound.pip(); if (id !== me()) hud.say(`${s.name}: look there!`); };
    session.onEmote = (id, e) => { if (e === HORN) { if (id !== me()) sound.horn(); return; } hud.feel(id, e); sound.pip(e !== 2); };
    session.onRefused = why => { ashore(); hud.say(why === 'full' ? 'That crew is full: four can sail together' : 'Your friend has another version. Reload the page on both devices'); };
    address(); remember(start ? 'host' : 'guest'); stayAwake();
  };
  const ashore = () => { session?.leave(); session = null; code = ''; address(); remember(''); };
  hud.onStartCrew = name => void embark(name, newCode(), true);
  hud.onJoinCrew = (name, to) => void embark(name, to, false);
  hud.onLead = () => { session?.takeLead(); remember('host'); };
  hud.onAshore = () => { ashore(); hud.say('You sail alone now'); };
  hud.onShare = async () => {
    const url = address(); url.searchParams.delete('job'); const text = { title: 'Harbour Lights', text: `Come aboard! Crew code ${code}`, url: url.href };
    try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share(text); else { await navigator.clipboard.writeText(url.href); hud.closeCrew(); hud.say('Link copied. Send it to a friend'); } } catch { /* closed the share sheet */ }
  };
  hud.onEmote = e => session?.emote(e); controls.onNumber = e => { if (game.crew.length > 1) session?.emote(e); };
  controls.onTap = (x, y) => { const p = session && game.crew.length > 1 && view.seaAt(x, y); if (p) session!.ping(p.x, p.z); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) session?.away(); else stayAwake(); });
  addEventListener('pagehide', () => { session?.away(); }); addEventListener('pageshow', e => { if (e.persisted && session) location.reload(); });
  let known = ''; try { known = localStorage.getItem(`${STORE}.name`) ?? ''; } catch { /* private mode */ } hud.setName(known);
  const invited = cleanCode(new URLSearchParams(location.search).get('crew') ?? '');
  if (invited.length === 5) {
    let was = ''; try { was = sessionStorage.getItem(`${STORE}.crew`) ?? ''; } catch { /* private mode */ }
    if (was.startsWith(`${invited}:`)) void embark(known, invited, was.endsWith('host'), -1); // this page was reloaded: go straight back
    else hud.openCrew(invited);
  }

  let was = 'off';
  const frame = (now: number) => {
    requestAnimationFrame(frame);
    const real = (now - last) / 1000, dt = Math.min(real, 0.1); last = now;
    if (dt <= 0) return;
    controls.step(dt);
    const input = controls.input, m = controls.move, o = post() === 'walk' ? view.facing - boat.heading : view.turned;
    // the stick means a direction on screen; the deck may be turned under it
    const move = { x: m.x * Math.cos(o) - m.y * Math.sin(o), y: m.x * Math.sin(o) + m.y * Math.cos(o) };
    if (controls.steerType === 'wheel') hud.drawHelm(controls.helm);
    for (spare += dt; spare >= STEP; spare -= STEP) {
      before = { ...boat }; hookWas = { x: game.crane.px, z: game.crane.pz }; crewWas = new Map(game.crew.map(s => [s.id, { x: s.x, z: s.z }]));
      const order: Order = { steer: input, move, press: presses.shift() };
      if (session) session.step(order); else stepGame(game, { [me()]: order });
    }
    controls.setUse(post()); // in the same breath as the change, so no key pressed after it is lost
    session?.settle(dt);
    const events = session ? session.events.splice(0) : game.events.splice(0), off = session?.offset, k = spare / STEP, c = game.crane;
    for (const f of Object.keys(boat) as (keyof Boat)[]) shown[f] = before[f] + (boat[f] - before[f]) * k;
    if (off) for (const f of Object.keys(off.boat) as (keyof typeof off.boat)[]) shown[f] += off.boat[f];
    const crew = game.crew.map(s => { const w = crewWas.get(s.id) ?? s, e = off?.crew[s.id]; return { s, x: w.x + (s.x - w.x) * k + (e?.x ?? 0), z: w.z + (s.z - w.z) * k + (e?.z ?? 0) }; });
    if (isAdrift(boat)) hud.say('Thick fog ahead. The current carries you back.');
    view.draw(game, me(), { boat: shown, hook: { x: hookWas.x + (c.px - hookWas.x) * k + (off?.hook.x ?? 0), z: hookWas.z + (c.pz - hookWas.z) * k + (off?.hook.z ?? 0) }, crew }, game.t - STEP + spare, real, controls);
    events.forEach(tell);
    hud.update(game, me(), view.facing);
    const state = !session ? 'off' : session.role === 'finding' ? 'finding' : 'on';
    hud.crew(game, { code, state, me: me(), waited: session?.waited ?? 0, link: session?.link ?? null });
    if (was === 'finding' && state === 'on') { hud.closeCrew(); lifted = 0; } was = state;
    hud.labels(crew.length < 2 ? [] : crew.flatMap(q => { const p = toWorld(shown, q.x, DECK + (q.s.post === 'helm' ? 2.6 : 1.75), q.z + (q.s.post === 'helm' ? 1 : 0)), at = view.onScreen(p.x, p.y, p.z); return at ? [{ id: q.s.id, name: q.s.name, coat: q.s.coat, ...at }] : []; }), now);
    sound.update(boat); sound.winch(c.moving !== 'no', c.load >= 0 ? GOODS[game.job!.loads[c.load].kind].mass : 0, dt);
  };
  requestAnimationFrame(frame);

  // for the browser tests
  (window as any).harbour = { game, boat, view, helm: controls.helm, get me() { return sailor(game, me()); }, get session() { return session; }, get input() { return controls.input; } };
}
start();

watchUpdates(() => hud.offerUpdate());
if ('serviceWorker' in navigator && import.meta.env.PROD) addEventListener('load', () => void navigator.serviceWorker.register(`./sw.js?v=${VERSION}`).catch(() => {}));
