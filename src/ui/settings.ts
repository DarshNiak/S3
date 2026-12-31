// The Comfort and Account pages of the settings sheet.
import { SIZES, VOLUMES, type Comfort, type Hand } from '../comfort';
import { cleanUser, MIN_PASSWORD, NAME, type Answer } from '../net/cloud';
import { CHOICES } from '../rest';
import type { State } from '../sync';

const SAY: Record<Exclude<Answer, 'ok'>, string> = { wrong: 'That name and password do not match an account.', taken: 'That name is taken. If it is yours, tap Sign in.', busy: 'Too many tries. Please wait a few minutes.', offline: 'Cannot reach the cloud. Check the connection and try again.', closed: 'The cloud did not accept this. Please try again later.' };
const choice = (key: string, all: [string, string][]) => all.map(([v, name]) => `<button data-set="${key}" data-value="${v}">${name}</button>`).join('');
export const COMFORT = `
  <h3>Text size</h3><div class="pick" role="group" aria-label="Text size">${choice('text', [['0', 'Normal'], ['1', 'Large'], ['2', 'Larger']])}</div>
  <h3>Sound</h3>${VOLUMES.map((n, i) => `<label class="vol"><span>${n}</span><input type="range" min="0" max="100" step="5" data-vol="${i}"></label>`).join('')}
  <h3>Less movement</h3><p class="small">A steadier camera, and screens that appear at once.</p><div class="pick" role="group" aria-label="Less movement">${choice('calm', [['false', 'Off'], ['true', 'On']])}</div>
  <h3>Clear colours</h3><p class="small">Blue and orange in place of green and red, and a square for each finished step.</p><div class="pick" role="group" aria-label="Clear colours">${choice('clear', [['false', 'Off'], ['true', 'On']])}</div>
  <div class="for-touch"><h3>One-handed</h3><p class="small">Stick and buttons under one thumb. This uses the joystick.</p><div class="pick" role="group" aria-label="One-handed">${choice('hand', [['left', 'Left'], ['both', 'Both hands'], ['right', 'Right']])}</div></div>
  <h3 id="rest-title">Break bell</h3><p class="small">After a long stretch the harbour bell suggests a break. The game never stops you.</p>
  <div class="rest-in" role="group" aria-labelledby="rest-title">${CHOICES.map(m => `<button data-rest="${m}">${m ? `${m} min` : 'Off'}</button>`).join('')}</div>`;
export const ACCOUNT = `
  <form class="out"><p class="small">Keep your career safe, and go on with it on your other phone or laptop. No email needed.</p>
    <label>Name<input name="user" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="16"></label>
    <label>Password<input name="pass" type="password" autocomplete="current-password" maxlength="100"></label>
    <p class="answer" role="alert"></p>
    <div class="two"><button type="button" data-new>New account</button><button type="submit" class="main">Sign in</button></div>
    <p class="small">Please write the password down. Without an email address nobody can send you a new one.</p></form>
  <div class="in" hidden><p class="who"></p><p class="small cloud-state" role="status"></p><button class="big" data-sync>Save now</button><button class="plain" data-out>Sign out</button><button class="plain" data-erase>Delete the account</button>
    <form class="erase" hidden><p class="small">This removes the account and its copy in the cloud. The career on this device stays.</p><label>Password<input name="pass" type="password" autocomplete="current-password" maxlength="100"></label><p class="answer" role="alert"></p><div class="two"><button type="button" data-keep>Keep it</button><button type="submit">Delete</button></div></form></div>`;

export class SettingsUi {
  onComfort: (c: Comfort) => void = () => {}; onEnter: (name: string, password: string, fresh: boolean) => Promise<Answer> = async () => 'offline'; onOut: () => void = () => {}; onSync: () => void = () => {}; onErase: (password: string) => Promise<Answer> = async () => 'offline';
  private q = <T extends HTMLElement>(s: string) => this.root.querySelector<T>(s)!; private comfort!: Comfort; private waiting = false;
  constructor(private root: HTMLElement) {
    for (const b of root.querySelectorAll<HTMLElement>('[data-page]')) b.addEventListener('click', () => this.page(Number(b.dataset.page)));
    for (const b of root.querySelectorAll<HTMLElement>('[data-set]')) b.addEventListener('click', () => { const v = b.dataset.value!, k = b.dataset.set!; this.change({ [k]: k === 'text' ? Number(v) : k === 'hand' ? v as Hand : v === 'true' }); });
    for (const i of root.querySelectorAll<HTMLInputElement>('[data-vol]')) i.addEventListener('input', () => { const vol = [...this.comfort.vol] as Comfort['vol']; vol[Number(i.dataset.vol)] = Number(i.value) / 100; this.change({ vol }); });
    const out = this.q<HTMLFormElement>('.out'), erase = this.q<HTMLFormElement>('.erase');
    out.addEventListener('submit', e => { e.preventDefault(); void this.enter(out, false); }); this.q('[data-new]').addEventListener('click', () => void this.enter(out, true));
    this.q('[data-sync]').addEventListener('click', () => this.onSync()); this.q('[data-out]').addEventListener('click', () => this.onOut());
    this.q('[data-erase]').addEventListener('click', () => { erase.hidden = false; erase.querySelector('input')!.focus(); }); this.q('[data-keep]').addEventListener('click', () => { erase.hidden = true; erase.reset(); });
    erase.addEventListener('submit', e => { e.preventDefault(); const p = erase.querySelector('input')!; void this.wait(erase, () => this.onErase(p.value)).then(ok => { if (ok) { erase.hidden = true; erase.reset(); } }); });
  }
  page(n: number) { this.root.querySelectorAll('[data-page]').forEach((b, i) => b.setAttribute('aria-selected', String(i === n))); this.root.querySelectorAll<HTMLElement>('.page').forEach((p, i) => { p.hidden = i !== n; }); }
  private change(part: Partial<Comfort>) { this.show({ ...this.comfort, ...part }); this.onComfort(this.comfort); }
  show(c: Comfort, calm = c.calm) {
    this.comfort = c; const now: Record<string, unknown> = { ...c, calm: !!calm };
    for (const b of this.root.querySelectorAll<HTMLElement>('[data-set]')) b.setAttribute('aria-pressed', String(String(now[b.dataset.set!]) === b.dataset.value));
    for (const i of this.root.querySelectorAll<HTMLInputElement>('[data-vol]')) i.value = String(Math.round(c.vol[Number(i.dataset.vol)] * 100));
  }
  private async wait(form: HTMLFormElement, f: () => Promise<Answer>) {
    if (this.waiting) return false;
    const say = form.querySelector('.answer')!; this.waiting = true; say.textContent = 'One moment…'; form.classList.add('busy');
    const a = await f(); this.waiting = false; form.classList.remove('busy'); say.textContent = a === 'ok' ? '' : SAY[a]; return a === 'ok';
  }
  private async enter(form: HTMLFormElement, fresh: boolean) {
    const [user, pass] = form.querySelectorAll('input'), say = form.querySelector('.answer')!;
    if (!NAME.test(cleanUser(user.value))) { say.textContent = 'A name has 3 to 16 letters or numbers, a to z.'; user.focus(); return; }
    if (pass.value.length < (fresh ? MIN_PASSWORD : 1)) { say.textContent = fresh ? `Please use a password of at least ${MIN_PASSWORD} characters.` : 'Please type the password.'; pass.focus(); return; }
    if (await this.wait(form, () => this.onEnter(user.value, pass.value, fresh))) form.reset();
  }
  /** offered: this build knows a cloud at all. */
  cloud(offered: boolean, name: string | null, state: State, at: number) {
    this.q('[data-page="2"]').hidden = !offered; this.q('.out').hidden = !!name; this.q('.in').hidden = !name; if (!name) return;
    this.q('.who').textContent = `Signed in as ${name}`; this.q<HTMLButtonElement>('[data-sync]').disabled = state === 'saving';
    this.q('.cloud-state').textContent = state === 'saving' ? 'Saving…' : state === 'update' ? 'Your other device has a newer version of the game. Reload this page to go on saving.' : state === 'waiting' ? 'Not in the cloud yet. Your career is safe on this device and will be saved once the connection is back.' : `Your career is in the cloud (${new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}).`;
  }
}
/** Text size, colours and layout, by way of the page's own style sheet. */
export function applyComfort(c: Comfort, calm: boolean) { const b = document.body.classList; document.documentElement.style.setProperty('--z', String(SIZES[c.text])); b.toggle('big-text', c.text > 0); b.toggle('calm', calm); b.toggle('clear', c.clear); b.toggle('hand-left', c.hand === 'left'); b.toggle('hand-right', c.hand === 'right'); }
