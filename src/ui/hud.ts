import { VERSION } from '../config';
import { compass, knots } from '../sim/boat';
import { GOODS, worth } from '../sim/cargo';
import { action, guide, pay, type Action, type Game } from '../sim/game';
import type { HelmParts, SteerType } from '../input';
import type { Helm } from '../helm';
import './hud.css';

const icon = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const HORN = icon('<path d="M3 10v4h4l8 4V6l-8 4z"/><path d="M18.5 9.5a4 4 0 0 1 0 5M20.8 7a8 8 0 0 1 0 10"/>');
const ON = icon('<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M16 9a4 4 0 0 1 0 6"/>'), OFF = icon('<path d="M4 10v4h3l5 4V6L7 10z"/><path d="m16 10 4 4m0-4-4 4"/>');
const WALK = icon('<circle cx="13" cy="4.5" r="1.8"/><path d="m9 21 2.5-6-2-3 1-5 3 1 2 3 3 1M8 12l1.5-4M12 15l3 2 1 4"/>');
const CRANE = icon('<path d="M5 21V4h13M5 8l5-4M18 4v6"/><path d="M18 10a2.5 2.5 0 1 1-2.5 2.5M3 21h6"/>');
const DOWN = icon('<path d="M12 4v15m-6-6 6 6 6-6"/>'), UP = icon('<path d="M12 20V5m-6 6 6-6 6 6"/>');
const HELM = icon('<circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.2"/><path d="M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4m0-13.4L5.3 18.7"/>');
const ACTS: Record<Exclude<Action, null>, [string, string]> = { walk: [WALK, 'Walk'], steer: [HELM, 'Steer'], crane: [CRANE, 'Crane'], lower: [DOWN, 'Lower'], raise: [UP, 'Raise'] };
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
  private wheel: HTMLElement; private mark: HTMLElement; private fill: HTMLElement; private grip: HTMLElement; private drawn = '';
  onMute: () => boolean = () => false;
  private speed: HTMLElement; private dir: HTMLElement; private note: HTMLElement; private hint: HTMLElement;
  private noteT = 0; private last = ''; private lastAct = ''; private lastJob = '';
  onNextJob: () => void = () => {};

  constructor(root: HTMLElement, muted: boolean) {
    root.innerHTML = `
      <div class="strip"><span class="read"><span data-speed>0</span> kn</span><span class="read dir" data-dir>N</span></div>
      <div class="job" role="status"><i class="arrow">${ARROW}</i><span class="todo"></span><span class="far"></span><span class="pips"></span></div>
      <button class="next" hidden>Next job</button>
      <button class="mute" aria-label="Sound" aria-pressed="${!muted}">${muted ? OFF : ON}</button>
      <button class="gear" aria-label="Steering settings">${GEAR}</button>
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
      <button class="update" hidden>New version ready. Tap to refresh</button>
      <small class="ver">v${VERSION}</small>
      <dialog class="sheet" aria-labelledby="steer-title"><h2 id="steer-title">Steering</h2>
        <div class="choices">
          <button data-steer="stick"><svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="78" fill="none" stroke="currentColor" stroke-width="8" opacity=".5"/><circle cx="16" cy="-26" r="38" fill="#e5b56a"/></svg><b><span class="on-touch">Joystick</span><span class="on-keys">Direct keys</span></b><span>One control for speed and turning. Let go and the boat slows down.</span></button>
          <button data-steer="wheel">${WHEEL.replace(/id="(\w+)"/g, 'id="$1-2"').replace(/url\(#(\w+)\)/g, 'url(#$1-2)')}<b>Ship’s wheel</b><span>A wheel that turns two times each way, and a gas and brake lever. Both stay where you leave them. Double-tap to centre.</span></button>
        </div><button class="done">Done</button></dialog>
      <dialog class="sheet paid" aria-labelledby="paid-title"><h2 id="paid-title">Cargo delivered!</h2><ul></ul><p class="total"></p><p class="time"></p>
        <div class="two"><button data-stop>Stop here</button><button data-next>Next job</button></div></dialog>`;
    const q = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
    this.zone = q('.zone'); this.base = q('.base'); this.knob = q('.knob'); this.act = q('.act'); this.second = q('.second');
    const paid = q<HTMLDialogElement>('.paid');
    q('[data-stop]').addEventListener('click', () => paid.close());
    for (const s of ['[data-next]', '.next']) q(s).addEventListener('click', () => { paid.close(); this.onNextJob(); });
    this.speed = q('[data-speed]'); this.dir = q('[data-dir]'); this.note = q('.note'); this.hint = root;
    this.helm = { wheel: q('.wheel'), bar: q('.rudder'), lever: q('.lever') };
    this.wheel = q('.wheel svg'); this.mark = q('.mark'); this.fill = q('.fill'); this.grip = q('.grip');
    const sheet = q<HTMLDialogElement>('.sheet:not(.paid)');
    q('.gear').addEventListener('click', e => { (e.currentTarget as HTMLElement).blur(); sheet.showModal(); });
    q('.done').addEventListener('click', () => sheet.close());
    sheet.addEventListener('close', () => this.onSheetClosed());
    sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); }); // a tap outside
    for (const b of root.querySelectorAll<HTMLElement>('[data-steer]')) b.addEventListener('click', () => this.onSteerType(b.dataset.steer as SteerType));
    const mute = q('.mute');
    mute.addEventListener('click', () => { const m = this.onMute(); mute.innerHTML = m ? OFF : ON; mute.setAttribute('aria-pressed', String(!m)); mute.blur(); });
    q('.update').addEventListener('click', () => location.reload());
  }
  showSteerType(t: SteerType) {
    document.body.classList.toggle('helm-on', t === 'wheel');
    for (const b of this.hint.querySelectorAll<HTMLElement>('[data-steer]')) b.setAttribute('aria-pressed', String(b.dataset.steer === t));
  }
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
  offerUpdate() { this.hint.querySelector<HTMLElement>('.update')!.hidden = false; }
  say(text: string) {
    if (this.note.textContent !== text) this.note.textContent = text;
    this.note.classList.add('on'); clearTimeout(this.noteT);
    this.noteT = window.setTimeout(() => this.note.classList.remove('on'), 3500);
  }
  /** `facing`: which way the camera looks, so the arrow points where the player should go on screen. */
  update(g: Game, facing: number) {
    const b = g.boat, s = String(Math.round(knots(b))), d = compass(b.heading);
    if (s + d !== this.last) { this.last = s + d; this.speed.textContent = s; this.dir.textContent = d; }

    const a = action(g), key = `${a}|${g.post}`;
    if (key !== this.lastAct) {
      this.lastAct = key; document.body.dataset.post = g.post;
      const [pic, name] = a ? ACTS[a] : ['', '']; this.act.innerHTML = `${pic}<span>${name}</span>`; this.act.classList.toggle('off', !a); this.act.disabled = !a;
      this.second.hidden = g.post === 'walk'; this.second.innerHTML = g.post === 'winch' ? `${WALK}<span>Leave</span>` : `${HORN}<span>Horn</span>`;
    }

    const { text, to } = guide(g), j = g.job, off = !j || j.done;
    const far = to ? Math.round(Math.hypot(to.x - b.x, to.z - b.z)) : 0;
    const pips = j ? j.loads.map(l => `<i class="${l.at}"></i>`).join('') : '', line = `${text}|${far > 12 ? far : ''}|${pips}|${off}`;
    if (line !== this.lastJob) {
      this.lastJob = line; const q = (c: string) => this.hint.querySelector<HTMLElement>(c)!;
      if (q('.todo').textContent !== text) q('.todo').textContent = text;
      q('.far').textContent = far > 12 ? `${far} m` : ''; q('.pips').innerHTML = pips; q('.next').hidden = !off; q('.arrow').hidden = !to || far <= 12;
    }
    if (to) this.hint.querySelector<HTMLElement>('.arrow')!.style.rotate = `${(-(Math.atan2(to.x - b.x, to.z - b.z) - facing) * 180) / Math.PI}deg`;
  }
  /** The pay slip. "Stop here" is as big as "Next job" on purpose. */
  payday(g: Game) {
    const j = g.job!, q = (c: string) => this.hint.querySelector<HTMLElement>(c)!;
    q('.paid ul').innerHTML = j.loads.map(l => `<li><span>${GOODS[l.kind].name}<small>${l.knocks ? `${l.knocks} ${l.knocks > 1 ? 'knocks' : 'knock'}` : 'Perfect condition'}</small></span><b>${worth(l)}</b></li>`).join('');
    q('.total').innerHTML = `<span>Pay</span><b>${pay(j)} coins</b>`;
    q('.time').textContent = `Finished in ${Math.floor(j.seconds / 60)} min ${String(Math.floor(j.seconds % 60)).padStart(2, '0')} s`;
    q('.paid').classList.add('in'); (q('.paid') as HTMLDialogElement).showModal();
  }
}
