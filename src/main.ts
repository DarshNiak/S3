import { Sound } from './audio';
import { STORE, VERSION } from './config';
import { Controls, type SteerType } from './input';
import { View } from './render/view';
import { isAdrift, STEP, type Boat } from './sim/boat';
import { GOODS } from './sim/cargo';
import { action, hullOf, KINDS, newGame, newSailor, sailor, setJob, startJob, stepGame, type GameEvent, type JobKind, type Order, type Press } from './sim/game';
import { HULLS } from './sim/hulls';
import { roughAt } from './sim/waves';
import { inIce } from './render/regions';
import { build, buyHull, isBuilt, kitOf, rankOf, readCareer, reward, seaOf, teaches, TOWN, train, type Career, type Kit } from './career';
import { readLimit, Rest } from './rest';
import { chart, HARBOUR, PLACES, regionAt, REGIONS, seaWord, TOWERS } from './sim/world';
import { cleanName, pack, unpack } from './net/pack';
import { Session } from './net/session';
import { cleanCode, newCode, openRoom } from './net/transport';
import { DECK, toWorld } from './sim/deck';
import { Hud } from './ui/hud';
import { CareerUi } from './ui/career';
import { applyComfort, SettingsUi } from './ui/settings';
import { readComfort, type Comfort } from './comfort';
import { Cloud } from './net/cloud';
import { CLOUD } from './net/cloud-config';
import { Sync } from './sync';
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
  // --- what is kept on this device
  const read = (key: string) => { try { return localStorage.getItem(`${STORE}.${key}`); } catch { return null; } };
  let canSave = true; const write = (key: string, text: string) => { try { localStorage.setItem(`${STORE}.${key}`, text); canSave = true; } catch { canSave = false; } };
  let career: Career = readCareer(read('career'));
  const ui = new CareerUi(document.querySelector('#hud')!);
  /** Change the career: read it afresh first, as another tab may have earned something meanwhile. */
  const change = <T>(f: (c: Career) => T): T => { const text = read('career'); if (text) career = readCareer(text); const r = f(career); write('career', JSON.stringify(career)); ui.show(career, game, canSave); soon(5); return r; };
  void navigator.storage?.persist?.().catch(() => {});
  // ?job=3 repeats one job, ?job=3&kind=courier one of another kind; otherwise carry on where the last visit stopped
  const query = new URLSearchParams(location.search), fixed = Number(query.get('job')), asked = query.get('kind') as JobKind;
  const keep = () => {
    if (fixed) return;
    write('played', rest.save()); const s = sailor(game, me()) ?? game.crew[0]; write('trip', JSON.stringify(pack({ ...game, crew: [{ ...s, id: 'me', coat: 0 }] })));
  };
  const resume = () => { try { const p = JSON.parse(read('trip') ?? 'null'); if (!p) return false; unpack(game, p); if (!game.crew.length) game.crew = [newSailor('me', '', 0, 'helm')]; game.crew[0].id = 'me'; if (game.job?.done) setJob(game, null); return true; } catch (e) { console.warn('saved trip not usable', e); Object.assign(game, newGame(), { boat }); return false; } };
  if (career.sea) chart(career.sea);
  const back = !fixed && resume();
  /** Alone, the sea is as this player has left it; with friends, as the leader has. */
  const mine = () => { game.lit = seaOf(career) | (game.job?.shining ? 1 << game.job.tower : 0); game.crew[0].skill = [...career.skill]; game.crew[0].hull = career.hull; };
  mine();
  if (fixed) startJob(game, fixed, KINDS.includes(asked) ? asked : 'salvage');
  else if (!back) startJob(game, Math.floor(Math.random() * 1e6), 'courier'); // a short job first
  game.events = [];
  ui.show(career, game, canSave);
  let paid: object | null = null;
  let before: Boat = { ...boat }, hookWas = { x: game.crane.px, z: game.crane.pz }, crewWas = new Map<string, { x: number; z: number }>(), spare = 0, last = performance.now(), lifted = 0;
  let session: Session | null = null, code = '', opening = false;
  const presses: Press[] = [], me = () => session?.me ?? game.crew[0].id, post = () => sailor(game, me())?.post ?? 'walk';
  const shown: Boat = { ...boat };
  const buzz = (ms: number | number[]) => { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(ms); };

  if (matchMedia('(pointer: coarse)').matches) hud.touch();
  controls.onFirstTouch = () => hud.touch();
  controls.onStart = () => hud.started();
  controls.onAct = () => { const a = action(game, me()); if (a) { presses.push(a); buzz(20); } };
  controls.onSecond = () => {
    if (post() === 'winch' || ['engine', 'mend', 'climb', 'lens'].includes(post())) { presses.push('leave'); buzz(20); }
    else if (post() === 'helm') { sound.horn(career.wear.horn); session?.emote(HORN); buzz(40); }
  };
  const kit = (): Kit => ({ wear: career.wear, skill: career.skill, town: career.town, hull: career.hull, rank: rankOf(career.xp), home: career.home });
  const share = () => { if (session) session.bring(kit()); else mine(); };
  ui.onHull = i => { if (change(c => buyHull(c, i))) { share(); sound.fanfare(); sound.horn(2); buzz([30, 50, 80]); hud.say(`${HULLS[i].name}: she is all yours!`); } };
  ui.onHome = name => { change(c => { c.home = name; }); share(); sound.chime(3); hud.say(name ? `Welcome to ${name}!` : 'Your harbour has no name again'); };
  ui.onSea = word => { if (word === seaWord()) return; if (game.job && !game.job.done && game.crew.length > 1) { hud.say('Finish this job first'); return; } if (session && session.host !== me()) { hud.say('Only the leader of the crew can draw a new sea'); return; } change(c => { c.sea = word; }); presses.push(`sea:${word}`); };
  ui.onTrain = (trade, by) => { change(c => train(c, trade, by)); share(); sound.pip(by > 0); };
  ui.onBuild = i => { if (change(c => build(c, i))) { share(); sound.fanfare(); buzz([30, 50, 80]); hud.say(`${TOWN[i].name}: rebuilt! Look at the harbour`); } };
  // --- the break bell
  const rest = new Rest(readLimit(read('rest')), read('played')); hud.showRest(rest.limit);
  hud.onRest = m => { rest.limit = m; write('rest', String(m)); };
  // --- the career in the cloud, when this build knows one
  const cfg = (window as any).harbourCloud ?? CLOUD, offered = !!(cfg.apiKey && cfg.projectId), settings = new SettingsUi(document.querySelector('.settings')!), loose = new Map<string, string>();
  const shelf = { get: (k: string) => loose.get(k) ?? read(k), set: (k: string, t: string | null) => { if (t === null) { loose.delete(k); try { localStorage.removeItem(`${STORE}.${k}`); } catch { /* private mode */ } } else { write(k, t); if (canSave) loose.delete(k); else loose.set(k, t); } } };
  const sync = new Sync(new Cloud(cfg, shelf), shelf, () => { const t = read('career'); return t ? readCareer(t) : career; }, c => { const other = JSON.stringify(c) !== JSON.stringify(career); career = c; write('career', JSON.stringify(c)); if (other) { ui.show(c, game, canSave); share(); } });
  const showCloud = () => { const name = sync.cloud.login?.name ?? null; settings.cloud(offered, name, sync.state, sync.at); ui.offerSafe(offered && !name); };
  /** Save within so many seconds, but outside the end of a job no more than once every two minutes. */
  let due = 0; function soon(s: number) { sync.dirty = true; const t = s ? Math.max(Date.now() + s * 1000, sync.at + 120000) : 0; due = due && due < t ? due : t || 1; }
  const save = () => { due = 0; void sync.run(); };
  sync.onState = () => { if (sync.state === 'waiting') due = Date.now() + 30000; showCloud(); }; showCloud();
  settings.onEnter = async (name, password, fresh) => { const a = await sync.enter(name, password, fresh); showCloud(); if (a === 'ok') { sound.chime(3); hud.say(fresh ? 'Account made. Your career is safe now' : 'Welcome back! This is your career'); } return a; };
  settings.onOut = () => sync.leave(); settings.onSync = save; settings.onErase = p => sync.erase(p);
  ui.onSafe = () => { settings.page(2); hud.openSettings(); };
  if (offered) { save(); setInterval(() => { if (due && Date.now() >= due && !document.hidden) save(); }, 1000); addEventListener('online', save); document.addEventListener('visibilitychange', () => { if (document.hidden ? sync.dirty : Date.now() - sync.at > 60000) save(); }); }
  // --- comfort
  let comfort: Comfort = readComfort(read('comfort')); const still = matchMedia('(prefers-reduced-motion: reduce)');
  const wear = () => { const calm = comfort.calm ?? still.matches; settings.show(comfort, calm); applyComfort(comfort, calm); view.calm = calm; view.clear = comfort.clear; sound.volumes(comfort.vol); };
  still.addEventListener('change', wear); wear();
  hud.onBoard = () => ui.openBoard();
  ui.onJob = o => { presses.push(`job:${o.kind}:${o.seed}`); buzz(20); };
  ui.onWear = f => { change(c => { c.wear[f.slot] = f.n; }); share(); if (f.slot === 'horn') sound.horn(f.n); else sound.pip(); };
  ui.onOpened = f => { if (f.rarity === 'rare' || f.rarity === 'legendary') { sound.fanfare(); buzz([30, 50, 80]); } else { sound.chime(f.rarity === 'uncommon' ? 4 : 1); buzz(30); } };
  ui.onTip = p => change(c => { if (!c.tips.includes(p)) c.tips.push(p); });
  ui.onTipsAgain = () => { change(c => { c.tips = []; }); hud.say('The tips will show again at each station'); };
  setInterval(keep, 10000); addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
  /** The boat wears what its leader has chosen, each sailor what they have chosen. */
  const kitFor = (id: string): Kit => (id === me() ? kit() : session?.kits.get(id) ?? kitOf([]));
  const steerWith = (t: SteerType) => { if (t === 'wheel' && comfort.hand !== 'both') { comfort = { ...comfort, hand: 'both' }; write('comfort', JSON.stringify(comfort)); wear(); } controls.steerType = t; hud.showSteerType(t); };
  let saved: string | null = null;
  try { saved = localStorage.getItem(`${STORE}.steer`); } catch { /* private mode */ }
  steerWith(saved === 'wheel' ? 'wheel' : 'stick');
  hud.onSteerType = t => {
    if (t === controls.steerType) return;
    steerWith(t);
    hud.onSheetClosed = () => { if (t === 'wheel') hud.say('Double-tap the wheel to steer straight, or the lever to idle.'); hud.onSheetClosed = () => {}; };
    try { localStorage.setItem(`${STORE}.steer`, t); } catch { /* private mode */ }
  };
  settings.onComfort = c => { const one = c.hand !== 'both' && c.hand !== comfort.hand; comfort = c; write('comfort', JSON.stringify(c)); wear(); if (one) hud.onSteerType('stick'); };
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
      case 'home': { sound.coin(); if (game.job!.kind === 'courier') hud.say(`${name}: delivered to ${PLACES[game.job!.loads[e.load].to].name}`); const p = view.props.at(e.load); view.props.sparkle(p.x, p.y + 0.8, p.z); buzz(20); break; }
      case 'stowed': { sound.bump(2); buzz(15); const p = view.props.at(e.load); view.props.sparkle(p.x, p.y + 0.5, p.z); hud.say(`${name} for ${PLACES[game.job!.loads[e.load].to].name}`); break; }
      case 'strike': { sound.hammer(e.good); const l = game.job!.lamps[e.lamp]; view.props.clink(l.x, 2.2, l.z, e.good); if (e.good) buzz(15); break; }
      case 'mended': { sound.chime(1 + 2 * lifted++); const l = game.job!.lamps[e.lamp]; view.props.sparkle(l.x, 2.6, l.z); buzz([20, 40, 20]); hud.say('The buoy shines again!'); break; }
      case 'lock': sound.chime(e.good ? 5 : 2); buzz(e.good ? [20, 40, 20] : 20); { const p = view.props.ashore(me()); if (p) view.props.sparkle(p.x, p.y + 1.2, p.z); } hud.say(e.good ? 'Perfect!' : 'Bright enough. Locked'); break;
      case 'dim': if (post() === 'lens') { sound.hammer(false); hud.say('Too dim. Turn it a little more'); } break;
      case 'light': sound.fanfare(); sound.horn(2); buzz([60, 60, 60, 60, 200]); hud.say(`${TOWERS[e.tower].name} shines again!`); break;
      case 'job': lifted = 0; ui.closeAll(); hud.say(ui.jobName(game)); sound.pip(); keep(); break;
      case 'tow': sound.chime(4); buzz([20, 40, 20]); hud.say('The line is fast! Set off gently'); break;
      case 'snap': sound.bump(5); buzz([60, 40, 60]); hud.say('The line broke! Go back and throw it again'); break;
      case 'weather': sound.bell(); hud.say(game.job?.kind === 'storm' ? 'The storm is coming. Help is needed out there!' : 'The weather turns. Mind the waves'); break;
      case 'pump': sound.splash(0.5); buzz(12); break;
      case 'dry': sound.splash(0.8); sound.chime(2); hud.say('Dry again!'); break;
      case 'swamped': sound.splash(3); buzz([60, 40, 60]); hud.say('She is full of water! To the pump'); break;
      case 'sea': sound.chime(5); hud.say(`New islands in the uncharted waters: ${seaWord()}`); keep(); ui.show(career, game, canSave); break;
      case 'stoke': sound.shovel(); break;
      case 'steam': sound.splash(3); view.props.steam(boat); buzz([50, 30, 80]); hud.say('Too hot! The engine blows off steam'); break;
      case 'found': { sound.chime(3); const p = view.props.bottleAt(e.bottle); view.props.sparkle(p.x, p.y, p.z); hud.say('A message in a bottle! Sail over it'); break; }
      case 'bottle': { sound.coin(); const p = view.props.bottleAt(e.bottle); view.props.sparkle(p.x, p.y + 0.5, p.z); buzz(30); hud.say('Got the bottle: 20 coins more'); break; }
      case 'miss': if (post() === 'winch') hud.say('Nothing there. Aim for the glowing ring'); break;
      case 'done': { // paid at once, so nothing is lost if the page closes now
        if (!game.job || paid === game.job) break;
        paid = game.job; sound.fanfare(); buzz([30, 50, 30, 50, 80]);
        const r = change(c => reward(c, game.job!, Math.random, teaches(game.crew.map(s => kitFor(s.id).rank)))); keep(); soon(0); setTimeout(() => { if (game.job?.done) ui.payday(game, r); }, 700); break;
      }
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
      const net = await openRoom(to); session = new Session(net, game, name, start, term); session.bring(kit());
    } catch (e) { console.warn(e); code = ''; hud.say('Could not go online. Reload the page and try again'); return; } finally { opening = false; }
    session.onSay = t => { hud.say(t); sound.pip(); };
    session.onPing = (id, x, z) => { const s = sailor(game, id); if (!s) return; view.props.ping(x, z, s.coat); sound.pip(); if (id !== me()) hud.say(`${s.name}: look there!`); };
    session.onEmote = (id, e) => { if (e === HORN) { if (id !== me()) sound.horn(kitFor(id).wear.horn); return; } hud.feel(id, e); sound.pip(e !== 2); };
    session.onRefused = why => { ashore(); hud.say(why === 'full' ? 'That crew is full: four can sail together' : 'Your friend has another version. Reload the page on both devices'); };
    address(); remember(start ? 'host' : 'guest'); stayAwake();
  };
  const ashore = () => { session?.leave(); session = null; mine(); code = ''; address(); remember(''); };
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

  let was = 'off', part = regionAt(boat), icy = false;
  const frame = (now: number) => {
    requestAnimationFrame(frame);
    const real = (now - last) / 1000, dt = Math.min(real, 0.1); last = now;
    if (dt <= 0) return;
    controls.step(dt);
    const input = controls.input, m = controls.move, o = post() === 'walk' ? view.facing - boat.heading : view.turned;
    // the stick means a direction on screen; the deck may be turned under it
    const move = post() === 'climb' || post() === 'lens' ? m : { x: m.x * Math.cos(o) - m.y * Math.sin(o), y: m.x * Math.sin(o) + m.y * Math.cos(o) };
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
    if (isAdrift(boat)) hud.say('Only open ocean from here. The current carries you back.');
    view.draw(game, me(), { boat: shown, hook: { x: hookWas.x + (c.px - hookWas.x) * k + (off?.hook.x ?? 0), z: hookWas.z + (c.pz - hookWas.z) * k + (off?.hook.z ?? 0) }, crew, ship: kitFor(session?.host || me()).wear, hull: hullOf(game), town: kitFor(session?.host || me()).town, hats: Object.fromEntries(game.crew.map(s => [s.id, kitFor(s.id).wear.hat])) }, game.t - STEP + spare, real, controls);
    events.forEach(tell);
    PLACES[0].name = kitFor(session?.host || me()).home || 'the harbour';
    const here = regionAt(boat); if (here !== part) { part = here; if (part > 0) { const r = REGIONS[part], rough = roughAt(boat.x, boat.z); hud.say(`${r.name}${r.ice ? ': ice ahead' : rough > 0.45 ? ': rough water' : ''}`); sound.chime(3); } }
    if (inIce(boat) !== icy) { icy = !icy; if (icy) { sound.bump(3); hud.say(hullOf(game) < 3 ? 'Ice! It slows this boat. Go round it, or come back with an icebreaker' : 'The ice breaks before the bow'); } }
    hud.update(game, me(), view.facing); ui.station(post());
    const state = !session ? 'off' : session.role === 'finding' ? 'finding' : 'on';
    hud.crew(game, { code, state, me: me(), waited: session?.waited ?? 0, link: session?.link ?? null });
    if (was === 'finding' && state === 'on') { hud.closeCrew(); lifted = 0; } was = state;
    hud.labels(crew.length < 2 ? [] : crew.flatMap(q => { const up = view.props.ashore(q.s.id), p = up ? { x: up.x, y: up.y + 1.75, z: up.z } : toWorld(shown, q.x, DECK + (q.s.post === 'helm' ? 2.6 : 1.75), q.z + (q.s.post === 'helm' ? 1 : 0)), at = view.onScreen(p.x, p.y, p.z); return at ? [{ id: q.s.id, name: q.s.name, coat: q.s.coat, ...at }] : []; }), now);
    const town = kitFor(session?.host || me()).town; sound.waltz(isBuilt(town, 3) ? 1 - Math.hypot(boat.x - HARBOUR.x, boat.z - HARBOUR.z) / 130 : 0, dt);
    if (!document.hidden && rest.tick(dt, Date.now())) { ui.bell(rest.limit); sound.bell(); }
    sound.update(boat, game.storm); sound.winch(c.moving !== 'no', c.load >= 0 ? GOODS[game.job!.loads[c.load].kind].mass : 0, dt);
  };
  requestAnimationFrame(frame);

  // for the browser tests
  (window as any).harbour = { rest, sync, sound, get career() { return career; }, game, boat, view, helm: controls.helm, get me() { return sailor(game, me()); }, get session() { return session; }, get input() { return controls.input; } };
}
start();

watchUpdates(() => hud.offerUpdate());
if ('serviceWorker' in navigator && import.meta.env.PROD) addEventListener('load', () => void navigator.serviceWorker.register(`./sw.js?v=${VERSION}`).catch(() => {}));
