import { GAME_NAME, VERSION } from '../config';
import { compass, knots, type Boat } from '../sim/boat';
import './hud.css';

const icon = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const HORN = icon('<path d="M3 10v4h4l8 4V6l-8 4z"/><path d="M18.5 9.5a4 4 0 0 1 0 5M20.8 7a8 8 0 0 1 0 10"/>');
const ON = icon('<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M16 9a4 4 0 0 1 0 6"/>'), OFF = icon('<path d="M4 10v4h3l5 4V6L7 10z"/><path d="m16 10 4 4m0-4-4 4"/>');

export class Hud {
  readonly zone: HTMLElement; readonly base: HTMLElement; readonly knob: HTMLElement; readonly act: HTMLButtonElement;
  onMute: () => boolean = () => false;
  private speed: HTMLElement; private dir: HTMLElement; private note: HTMLElement; private hint: HTMLElement;
  private noteT = 0; private last = '';

  constructor(root: HTMLElement, muted: boolean) {
    root.innerHTML = `
      <div class="strip"><b>${GAME_NAME}</b><span class="read"><span data-speed>0</span> kn</span><span class="read dir" data-dir>N</span></div>
      <button class="mute" aria-label="Sound" aria-pressed="${!muted}">${muted ? OFF : ON}</button>
      <div class="note" role="status"></div>
      <div class="hint touch">Push the stick up to sail</div>
      <div class="hint keys"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> sail <i></i> drag to look <i></i> <kbd>E</kbd> horn</div>
      <div class="zone" aria-hidden="true"><div class="base"><i class="up"></i><div class="knob"></div></div></div>
      <button class="act" aria-label="Sound the horn">${HORN}<span>Horn</span></button>
      <button class="update" hidden>New version ready. Tap to refresh</button>
      <small class="ver">v${VERSION}</small>`;
    const q = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
    this.zone = q('.zone'); this.base = q('.base'); this.knob = q('.knob'); this.act = q('.act');
    this.speed = q('[data-speed]'); this.dir = q('[data-dir]'); this.note = q('.note'); this.hint = root;
    const mute = q('.mute');
    mute.addEventListener('click', () => { const m = this.onMute(); mute.innerHTML = m ? OFF : ON; mute.setAttribute('aria-pressed', String(!m)); mute.blur(); });
    q('.update').addEventListener('click', () => location.reload());
  }
  touch() { document.body.classList.add('touch'); }
  started() { this.hint.classList.add('started'); }
  offerUpdate() { this.hint.querySelector<HTMLElement>('.update')!.hidden = false; }
  say(text: string) {
    if (this.note.textContent !== text) this.note.textContent = text;
    this.note.classList.add('on'); clearTimeout(this.noteT);
    this.noteT = window.setTimeout(() => this.note.classList.remove('on'), 3500);
  }
  update(b: Boat) {
    const s = String(Math.round(knots(b))), d = compass(b.heading);
    if (s + d === this.last) return;
    this.last = s + d; this.speed.textContent = s; this.dir.textContent = d;
  }
}
