import { VERSION } from '../config';
import { compass, knots } from '../sim/boat';
import { COATS } from '../render/models';
import { action, BRIGHT, bright, greenOf, guide, needle, PERFECT, sailor, type Action, type Game } from '../sim/game';
import type { HelmParts, SteerType } from '../input';
import type { Helm } from '../helm';
import { ACCOUNT, COMFORT } from './settings';
import { cleanCode, type Link } from '../net/transport';
import './hud.css';

const icon = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const HORN = icon('<path d="M3 10v4h4l8 4V6l-8 4z"/><path d="M18.5 9.5a4 4 0 0 1 0 5M20.8 7a8 8 0 0 1 0 10"/>');
const ON = icon('<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M16 9a4 4 0 0 1 0 6"/>'), OFF = icon('<path d="M4 10v4h3l5 4V6L7 10z"/><path d="m16 10 4 4m0-4-4 4"/>');
const WALK = icon('<circle cx="13" cy="4.5" r="1.8"/><path d="m9 21 2.5-6-2-3 1-5 3 1 2 3 3 1M8 12l1.5-4M12 15l3 2 1 4"/>');
const CRANE = icon('<path d="M5 21V4h13M5 8l5-4M18 4v6"/><path d="M18 10a2.5 2.5 0 1 1-2.5 2.5M3 21h6"/>');
const DOWN = icon('<path d="M12 4v15m-6-6 6 6 6-6"/>'), UP = icon('<path d="M12 20V5m-6 6 6-6 6 6"/>');
const FIRE = icon('<path d="M12 3c1 4 5 5.500 5 10.500a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.500 1 2 1.500 2C11 9 10 6 12 3z"/>');
const LAMP = icon('<path d="M4 9h6l4-3v12l-4-3H4zM18 8l3-1.500M18 12h3.500M18 16l3 1.500M7 15v5"/>');
const HAMMER = icon('<path d="M14 4 6.500 8l2 4L16 8zM11.500 9.500 19 20M16 8l3-1-2-4-3 1"/>');
const STAIRS = icon('<path d="M4 20h4v-4h4v-4h4V8h4M6 11V4m-3 3 3-3 3 3"/>'), MIRROR = icon('<ellipse cx="12" cy="10" rx="5" ry="7"/><path d="M12 17v4M8 21h8M10 8l3-2"/>'), LOCK = icon('<path d="m5 12.500 4.500 4.500L19 7"/>');
const ROPE = icon('<circle cx="12" cy="12" r="4"/><path d="M8 12c0-3 2-6 6-6h7M16 12c0 3-2 6-6 6H3"/>'), PUMP = icon('<path d="M12 3c4 5 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11z"/><path d="M9 15a3 3 0 0 0 3 3"/>');
const HELM = icon('<circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.2"/><path d="M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4m0-13.4L5.3 18.7"/>');
const ACTS: Record<Exclude<Action, null>, [string, string]> = { walk: [WALK, 'Walk'], steer: [HELM, 'Steer'], crane: [CRANE, 'Crane'], lower: [DOWN, 'Lower'], raise: [UP, 'Raise'], engine: [FIRE, 'Engine'], stoke: [FIRE, 'Stoke'], lamp: [LAMP, 'Light'], mend: [HAMMER, 'Repair'], strike: [HAMMER, 'Hit'], climb: [STAIRS, 'Climb'], tune: [MIRROR, 'Mirror'], lock: [LOCK, 'Lock'], ignite: [FIRE, 'Light it!'], tow: [ROPE, 'Tow'], bail: [PUMP, 'Pump'], pump: [PUMP, 'Pump!'] };
const CREW = icon('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-4 2.5-6.5 6-6.5s6 2.5 6 6.5M16 5.2a3 3 0 0 1 0 5.7M17.5 14c2.3.7 3.5 2.8 3.5 6"/>');
export const EMOTES = ['👋', '👍', '😂', '❤️'];
const POSTS = { helm: 'At the wheel', walk: 'On deck', winch: 'On the crane', engine: 'Stoking', lamp: 'On the light', mend: 'Mending', climb: 'On the tower', lens: 'At the mirrors', pump: 'Pumping' };
export interface CrewState { code: string; state: 'off' | 'finding' | 'on'; me: string; waited: number; link: Link | null }
export interface Label { id: string; name: string; coat: number; x: number; y: number }
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 19 20l-7-4-7 4z" fill="currentColor"/></svg>';
const GEAR = icon('<path d="M4 7h9m5 0h2M4 17h2m5 0h9"/><circle cx="15.5" cy="7" r="2.5"/><circle cx="8.5" cy="17" r="2.5"/>');

/** A classic eight-spoke ship's wheel. The light spoke is the top one when the rudder is straight. */
const WHEEL = `<svg viewBox="-100 -100 200 200" aria-hidden="true">
  <defs><radialGradient id="wood" gradientUnits="userSpaceOnUse" r="98"><stop offset=".5" stop-color="#7a4a28"/><stop offset=".74" stop-color="#b87a45"/><stop offset="1" stop-color="#8a5530"/></radialGradient>
  <radialGradient id="brass" cx=".38" cy=".32"><stop offset="0" stop-color="#fff0bd"/><stop offset=".55" stop-color="#e0aa4e"/><stop offset="1" stop-color="#94652a"/></radialGradient></defs>
  ${[45, 90, 135, 180, 225, 270, 315, 0].map(a => `<g transform="rotate(${a})"><path d="M-4 0v-70h8V0z" fill="${a ? '#9a6236' : '#fff3dc'}"/><path d="M-4-68c-4-6 -5-14-3-20 1-7 3-9 7-9s6 2 7 9c2 6 1 14-3 20z" fill="${a ? '#a86c3c' : '#fff3dc'}" stroke="#4d2d17" stroke-width="1.5"/></g>`).join('')}
  <circle r="61" fill="none" stroke="#4d2d17" stroke-width="19"/><circle r="61" fill="none" stroke="url(#wood)" stroke-width="16"/><circle r="61" fill="none" stroke="#e0aa4e" stroke-width="2.5"/>
  <circle r="20" fill="#4d2d17"/><circle r="18" fill="url(#brass)"/><circle r="5" fill="#94652a"/></svg>`;

export class Hud {
  readonly zone: HTMLElement; readonly base: HTMLElement; readonly knob: HTMLElement; readonly act: HTMLButtonElement; readonly second: HTMLButtonElement; readonly helm: HelmParts;
  onSheetClosed: () => void = () => {};
  onSteerType: (t: SteerType) => void = () => {};
  onRest: (minutes: number) => void = () => {};
  private wheel: HTMLElement; private mark: HTMLElement; private fill: HTMLElement; private grip: HTMLElement; private drawn = '';
  onMute: () => boolean = () => false;
  private speed: HTMLElement; private dir: HTMLElement; private note: HTMLElement; private hint: HTMLElement;
  private noteT = 0; private last = ''; private lastAct = ''; private lastJob = '';
  onBoard: () => void = () => {};
  onStartCrew: (name: string) => void = () => {}; onJoinCrew: (name: string, code: string) => void = () => {}; onShare: () => void = () => {}; onAshore: () => void = () => {}; onLead: () => void = () => {}; onEmote: (e: number) => void = () => {};
  private lastCrew = ''; private tags = new Map<string, { el: HTMLElement; mood: HTMLElement; until: number }>();

  constructor(root: HTMLElement, muted: boolean) {
    root.innerHTML = `
      <div class="strip"><span class="read"><span data-speed>0</span> kn</span><span class="read dir" data-dir>N</span></div>
      <div class="job" role="status"><i class="arrow">${ARROW}</i><span class="todo"></span><span class="far"></span><span class="pips"></span></div>
      <button class="next" hidden>Choose a job</button>
      <button class="mute" aria-label="Sound" aria-pressed="${!muted}">${muted ? OFF : ON}</button>
      <button class="mates-btn" aria-label="Sail with friends">${CREW}<i></i></button>
      <button class="gear" aria-label="Settings">${GEAR}</button>
      <div class="gauge" aria-hidden="true"><i></i></div><div class="labels" aria-hidden="true"></div>
      <div class="note" role="status"></div>
      <div class="hint touch"><span class="for-stick">Push the stick up to sail</span><span class="for-wheel">Slide the lever up, then turn the wheel</span></div>
      <div class="hint keys"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> sail <i></i> drag to look <i></i> <kbd>E</kbd> leave the wheel <i></i> <kbd>Q</kbd> horn</div>
      <div class="zone" aria-hidden="true"><div class="base"><i class="up"></i><div class="knob"></div></div></div>
      <div class="helm" aria-hidden="true">
        <div class="wheel">${WHEEL}</div>
        <div class="rudder"><div class="track"><i class="fill"></i><i class="mid"></i><i class="mark"></i></div></div>
      </div>
      <div class="lever" aria-hidden="true"><b>Gas</b><i class="slot"></i><i class="idle"></i><div class="grip"></div><b>Brake</b></div>
      <button class="act"></button><button class="second"></button>
      <div class="emotes"><div class="row" hidden>${EMOTES.map((e, i) => `<button data-emote="${i}" aria-label="${['Wave', 'Thumbs up', 'Laugh', 'Heart'][i]}">${e}</button>`).join('')}</div><button class="smile" aria-label="Send a feeling">😊</button></div>
      <button class="update" hidden>New version ready. Tap to refresh</button>
      <small class="ver">v${VERSION}</small>
      <dialog class="sheet settings" aria-labelledby="steer-title"><h2 id="steer-title">Settings</h2>
        <div class="tabs" role="tablist"><button role="tab" data-page="0" aria-selected="true">Steering</button><button role="tab" data-page="1" aria-selected="false">Comfort</button><button role="tab" data-page="2" aria-selected="false" hidden>Account</button></div><div class="page" role="tabpanel">
        <div class="choices">
          <button data-steer="stick"><svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="78" fill="none" stroke="currentColor" stroke-width="8" opacity=".5"/><circle cx="16" cy="-26" r="38" fill="#e5b56a"/></svg><b><span class="on-touch">Joystick</span><span class="on-keys">Direct keys</span></b><span>One control for speed and turning. Let go and the boat slows down.</span></button>
          <button data-steer="wheel">${WHEEL.replace(/id="(\w+)"/g, 'id="$1-2"').replace(/url\(#(\w+)\)/g, 'url(#$1-2)')}<b>Ship’s wheel</b><span>A wheel that turns two times each way, and a gas and brake lever. Both stay where you leave them. Double-tap to centre.</span></button>
        </div>
        </div><div class="page" role="tabpanel" hidden>${COMFORT}</div><div class="page" role="tabpanel" hidden>${ACCOUNT}</div>
        <button class="done">Done</button></dialog>
      <dialog class="sheet crew" aria-labelledby="crew-title"><h2 id="crew-title" tabindex="-1" autofocus>Sail with friends</h2>
        <div class="alone"><label>Your name<input class="name" maxlength="12" autocomplete="nickname" placeholder="Sailor"></label>
          <button class="big" data-start>Start a crew</button><p>or join a friend’s crew</p>
          <div class="join"><input class="code" aria-label="Crew code" maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Code"><button class="big" data-join>Join</button></div></div>
        <div class="together" hidden><p class="state" role="status"></p><div class="shown-code"></div><small class="servers"></small><button class="big" data-lead hidden>Lead the crew from here</button><button class="big" data-share>Share the link</button><ul class="mates"></ul><button class="plain" data-ashore>Leave the crew</button></div>
        <button class="done" data-close>Back to the boat</button></dialog>`;
    const q = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
    this.zone = q('.zone'); this.base = q('.base'); this.knob = q('.knob'); this.act = q('.act'); this.second = q('.second');
    q('.next').addEventListener('click', e => { (e.currentTarget as HTMLElement).blur(); this.onBoard(); });
    const crew = q<HTMLDialogElement>('.crew'), name = q<HTMLInputElement>('.name'), code = q<HTMLInputElement>('.code');
    q('.mates-btn').addEventListener('click', e => { (e.currentTarget as HTMLElement).blur(); crew.showModal(); });
    q('[data-close]').addEventListener('click', () => crew.close()); crew.addEventListener('click', e => { if (e.target === crew) crew.close(); });
    q('[data-start]').addEventListener('click', () => this.onStartCrew(name.value));
    const join = () => { if (cleanCode(code.value).length === 5) this.onJoinCrew(name.value, cleanCode(code.value)); else { code.focus(); code.classList.add('wrong'); } };
    q('[data-join]').addEventListener('click', join); code.addEventListener('keydown', e => { if (e.key === 'Enter') join(); }); code.addEventListener('input', () => code.classList.remove('wrong'));
    q('[data-share]').addEventListener('click', () => this.onShare()); q('[data-lead]').addEventListener('click', () => this.onLead()); q('[data-ashore]').addEventListener('click', () => this.onAshore());
    const row = q('.row'); q('.smile').addEventListener('click', () => { row.hidden = !row.hidden; });
    for (const b of root.querySelectorAll<HTMLElement>('[data-emote]')) b.addEventListener('click', () => { row.hidden = true; b.blur(); this.onEmote(Number(b.dataset.emote)); });
    this.speed = q('[data-speed]'); this.dir = q('[data-dir]'); this.note = q('.note'); this.hint = root;
    this.helm = { wheel: q('.wheel'), bar: q('.rudder'), lever: q('.lever') };
    this.wheel = q('.wheel svg'); this.mark = q('.mark'); this.fill = q('.fill'); this.grip = q('.grip');
    const sheet = q<HTMLDialogElement>('.sheet:not(.paid)');
    q('.gear').addEventListener('click', e => { (e.currentTarget as HTMLElement).blur(); sheet.showModal(); });
    q('.done').addEventListener('click', () => sheet.close());
    sheet.addEventListener('close', () => this.onSheetClosed());
    sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); }); // a tap outside
    for (const b of root.querySelectorAll<HTMLElement>('[data-steer]')) b.addEventListener('click', () => this.onSteerType(b.dataset.steer as SteerType));
    for (const b of root.querySelectorAll<HTMLElement>('[data-rest]')) b.addEventListener('click', () => { this.onRest(Number(b.dataset.rest)); this.showRest(Number(b.dataset.rest)); });
    const mute = q('.mute');
    mute.addEventListener('click', () => { const m = this.onMute(); mute.innerHTML = m ? OFF : ON; mute.setAttribute('aria-pressed', String(!m)); mute.blur(); });
    q('.update').addEventListener('click', () => location.reload());
  }
  showSteerType(t: SteerType) {
    document.body.classList.toggle('helm-on', t === 'wheel');
    for (const b of this.hint.querySelectorAll<HTMLElement>('[data-steer]')) b.setAttribute('aria-pressed', String(b.dataset.steer === t));
  }
  showRest(m: number) { for (const b of this.hint.querySelectorAll<HTMLElement>('[data-rest]')) b.setAttribute('aria-pressed', String(Number(b.dataset.rest) === m)); }
  drawHelm(h: Helm) {
    const { steer, throttle } = h.input, now = `${h.angle.toFixed(1)}|${throttle.toFixed(3)}`;
    if (now === this.drawn) return;
    this.drawn = now;
    this.wheel.style.transform = `rotate(${h.angle}deg)`;
    this.mark.style.left = `${50 + steer * 50}%`;
    this.fill.style.left = `${50 + Math.min(0, steer) * 50}%`; this.fill.style.width = `${Math.abs(steer) * 50}%`;
    this.grip.style.top = `calc(50% + (50% - 26px) * ${-throttle})`;
    this.grip.classList.toggle('gas', throttle > 0); this.grip.classList.toggle('brake', throttle < 0);
  }
  touch() { document.body.classList.add('touch'); }
  started() { this.hint.classList.add('started'); }
  openSettings() { this.hint.querySelector<HTMLDialogElement>('.settings')!.showModal(); }
  offerUpdate() { this.hint.querySelector<HTMLElement>('.update')!.hidden = false; }
  say(text: string) {
    if (this.note.textContent !== text) this.note.textContent = text;
    this.note.classList.add('on'); clearTimeout(this.noteT);
    this.noteT = window.setTimeout(() => this.note.classList.remove('on'), 3500);
  }
  /** `facing`: which way the camera looks, so the arrow points where the player should go on screen. */
  update(g: Game, me: string, facing: number) {
    const b = g.boat, s = String(Math.round(knots(b))), d = compass(b.heading);
    if (s + d !== this.last) { this.last = s + d; this.speed.textContent = s; this.dir.textContent = d; }

    const a = action(g, me), post = sailor(g, me)?.post ?? 'walk', key = `${a}|${post}`;
    if (key !== this.lastAct) {
      this.lastAct = key; document.body.dataset.post = post;
      const [pic, name] = a ? ACTS[a] : ['', '']; this.act.innerHTML = `${pic}<span>${name}</span>`; this.act.classList.toggle('off', !a); this.act.disabled = !a;
      this.second.hidden = post === 'walk' || post === 'lamp'; this.second.innerHTML = post !== 'helm' ? `${WALK}<span>Leave</span>` : `${HORN}<span>Horn</span>`;
    }

    if (post === 'engine') { const i = this.hint.querySelector<HTMLElement>('.gauge i')!; i.style.left = `${g.engine.heat * 100}%`; i.parentElement!.classList.toggle('steam', g.engine.steam > 0); }

    if (post === 'mend' || post === 'lens') {
      const i = this.hint.querySelector<HTMLElement>('.gauge i')!, box = i.parentElement!, [a, z] = post === 'mend' ? greenOf(g) : [BRIGHT, 1], m = post === 'lens' ? g.job?.mirrors[sailor(g, me)!.x] : null;
      i.style.left = `${(m ? bright(m) : needle(g.t)) * 100}%`; box.style.setProperty('--from', `${a * 100}%`); box.style.setProperty('--to', `${z * 100}%`); box.style.setProperty('--best', `${post === 'lens' ? PERFECT * 100 : 100}%`);
    }
    const { text, to } = guide(g, me), j = g.job, off = !j || j.done;
    const far = to ? Math.round(Math.hypot(to.x - b.x, to.z - b.z)) : 0;
    const pips = j ? [...j.loads.map(l => l.at), ...j.lamps.map(l => (l.fix === 1 ? 'home' : l.fix ? 'hook' : 'quay')), ...j.mirrors.map(m => (m.set ? 'home' : 'quay')), ...(j.tow ? [j.done ? 'home' : j.tow.on ? 'hook' : 'quay'] : [])].map(at => `<i class="${at}"></i>`).join('') + (j.kind === 'storm' && !j.done ? `<i class="wet${j.water > 0.55 ? ' much' : ''}" title="Water in the boat"><b style="width:${Math.round(j.water * 20) * 5}%"></b></i>` : '') : '', line = `${text}|${far > 12 ? far : ''}|${pips}|${off}`;
    if (line !== this.lastJob) {
      this.lastJob = line; const q = (c: string) => this.hint.querySelector<HTMLElement>(c)!;
      if (q('.todo').textContent !== text) q('.todo').textContent = text;
      q('.far').textContent = far > 12 ? `${far} m` : ''; q('.pips').innerHTML = pips; q('.next').hidden = !off; q('.arrow').hidden = !to || far <= 12;
    }
    if (to) this.hint.querySelector<HTMLElement>('.arrow')!.style.rotate = `${(-(Math.atan2(to.x - b.x, to.z - b.z) - facing) * 180) / Math.PI}deg`;
  }
  openCrew(code = '') { const d = this.hint.querySelector<HTMLDialogElement>('.crew')!; if (code) { this.hint.querySelector<HTMLInputElement>('.code')!.value = code; d.classList.add('invited'); d.querySelector('h2')!.textContent = 'Your friend is waiting!'; } if (!d.open) d.showModal(); }
  closeCrew() { this.hint.querySelector<HTMLDialogElement>('.crew')!.close(); }
  setName(name: string) { this.hint.querySelector<HTMLInputElement>('.name')!.value = name; }
  crew(g: Game, c: CrewState) {
    const late = c.waited > 12, l = c.link, key = JSON.stringify([l, c.code, c.state, c.me, late, g.crew.map(s => [s.id, s.name, s.coat, s.post])]);
    if (key === this.lastCrew) return;
    this.lastCrew = key; const q = <T extends HTMLElement>(s: string) => this.hint.querySelector<T>(s)!, off = c.state === 'off'; if (!off) { q('.crew').classList.remove('invited'); q('.crew h2').textContent = 'Sail with friends'; }
    document.body.classList.toggle('together', c.state === 'on' && g.crew.length > 1);
    q('.alone').hidden = !off; q('.together').hidden = off; q('.shown-code').textContent = c.code; q('[data-share]').hidden = c.state !== 'on';
    q('.mates-btn i').textContent = c.state === 'on' ? String(g.crew.length) : '';
    q('.state').textContent = c.state === 'finding' ? (l?.blocked ? 'Found your friend, but the direct link does not open yet. Still trying. You can also try another network on one device: other Wi-Fi, or mobile data.' : l?.found ? 'Found your friend! Opening the link…' : late && l && !l.open ? 'This network does not let the game look for friends. Try other Wi-Fi or mobile data.' : late ? 'Still looking. Check the code, and that your friend has the game open and on the screen.' : 'Looking for your crew…') : g.crew.length > 1 ? 'You are sailing together. The code still works for others.' : 'Give this code to your friends, or share the link. Keep the game open.';
    q('[data-lead]').hidden = !(c.state === 'finding' && late);
    q('.servers').textContent = l && (c.state === 'finding' || g.crew.length < 2) ? `Meeting points reached: ${l.open} of ${l.all}\n${l.found ? 'Friend found' : 'No friend found yet'} · ${l.detail}` : '';
    const list = q('.mates'); list.replaceChildren(...(c.state === 'on' ? g.crew : []).map(s => { // names come from other people: text only
      const li = document.createElement('li'), dot = document.createElement('i'), who = document.createElement('span'), what = document.createElement('small');
      dot.style.background = COATS[s.coat]; who.textContent = s.id === c.me ? `${s.name} (you)` : s.name; what.textContent = POSTS[s.post]; li.append(dot, who, what); return li; }));
  }
  /** Names float over friends; a feeling shows for a few seconds. */
  labels(list: Label[], now: number) {
    const box = this.hint.querySelector<HTMLElement>('.labels')!;
    for (const [id, t] of this.tags) if (!list.some(l => l.id === id)) { t.el.remove(); this.tags.delete(id); }
    // friends standing close: stack their names
    list.sort((a, b) => b.y - a.y).forEach((l, i) => { for (const o of list.slice(0, i)) if (Math.abs(o.x - l.x) < 76 && o.y - l.y < 23) l.y = o.y - 23; });
    for (const l of list) {
      let t = this.tags.get(l.id);
      if (!t) { const el = document.createElement('div'), mood = document.createElement('b'), who = document.createElement('span'); el.append(mood, who); box.append(el); t = { el, mood, until: 0 }; this.tags.set(l.id, t); }
      const who = t.el.lastChild as HTMLElement; if (who.textContent !== l.name) who.textContent = l.name;
      who.style.borderColor = COATS[l.coat]; t.el.style.transform = `translate(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px) translate(-50%, -100%)`;
      if (t.until && now > t.until) { t.until = 0; t.mood.textContent = ''; }
    }
  }
  feel(id: string, e: number) { const t = this.tags.get(id); if (!t || !EMOTES[e]) return; t.mood.textContent = EMOTES[e]; t.mood.style.animation = 'none'; void t.mood.offsetWidth; t.mood.style.animation = ''; t.until = performance.now() + 3500; }
}
