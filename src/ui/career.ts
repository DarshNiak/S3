// The career on screen: pay slip with its find, job board, logbook, and a short tip the first time a station is used.
import { AGAIN_PAY, FINDS, NEEDS, ODDS, owns, rankOf, RANKS, SLOTS, SURE_BY, XP, type Career, type Find, type Reward, type Slot } from '../career';
import { KINDS, LAMP_PAY, newJob, slip, type Game, type JobKind, type Post } from '../sim/game';
import { GOODS } from '../sim/cargo';
import { PLACES } from '../sim/world';
import './career.css';

export interface Offer { kind: JobKind; seed: number }
export const JOBS: Record<JobKind, { name: string; done: string; what: string; time: string; pic: string }> = {
  courier: { name: 'Post round', done: 'Post delivered!', what: 'Three parcels for three places', time: '3–5 min', pic: '📦' },
  repair: { name: 'Buoy repair', done: 'Lights are on!', what: 'Three buoys have gone dark', time: '3–5 min', pic: '🔨' },
  salvage: { name: 'Wreck', done: 'Cargo delivered!', what: 'Lift three things, bring them home', time: '8–12 min', pic: '⚓' },
  bigwreck: { name: 'Big wreck', done: 'What a haul!', what: 'Four things, two of them heavy', time: '10–15 min', pic: '🏴‍☠️' },
};
const TIPS: Partial<Record<Post, [string, string, string]>> = {
  winch: ['The crane', 'Move the hook over a glowing ring, then tap Lower. It grabs by itself.', 'Swing the load over the deck and lower it again. Spread the weight to both sides.'],
  engine: ['The engine', 'Each Stoke makes the boat push harder: up to a quarter more speed while someone gives gas.', 'Stop before the red, or it blows off steam for 5 seconds.'],
  lamp: ['The searchlight', 'Sweep the light over the sea. A small glint shows where a bottle floats.', 'Then sail over the bottle: 20 coins each.'],
  mend: ['Repairs', 'Tap Hit when the needle is in the green.', 'Clean hits mend faster and pay more.'],
};
const RARE: Record<Find['rarity'], string> = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', legendary: 'Legendary', rank: 'Rank reward', start: '' };
const TITLES: Record<Slot, string> = { paint: 'Boat paint', flag: 'Flags', hat: 'Hats', horn: 'Horns', pet: 'Pets' };
const PICS: Partial<Record<Slot, string[]>> = { hat: ['🟡', '👒', '🧶', '🧑‍🍳', '🧢', '🎩'], horn: ['📯', '🦆', '🚢'], pet: ['–', '🐈', '🐋'] };
const picture = (f: Find) => f.colors ? `<i class="swatch" style="background:linear-gradient(${f.slot === 'flag' ? 90 : 0}deg, ${f.colors.map((c, i, a) => `${c} ${(i * 100) / a.length}% ${((i + 1) * 100) / a.length}%`).join(', ')})"></i>` : `<i class="swatch">${PICS[f.slot]![f.n]}</i>`;
const say = (n: number) => n.toLocaleString('en');

export class CareerUi {
  onJob: (o: Offer) => void = () => {}; onWear: (f: Find) => void = () => {}; onOpened: (f: Find) => void = () => {}; onTip: (post: Post) => void = () => {}; onTipsAgain: () => void = () => {};
  private box: HTMLElement; private offers: Offer[] = []; private tipFor: Post | null = null;
  private career!: Career; private game!: Game; private canSave = true;

  constructor(root: HTMLElement) {
    this.box = document.createElement('div'); this.box.className = 'career'; root.append(this.box);
    this.box.innerHTML = `
      <button class="log-btn" aria-label="Logbook: rank, coins and finds"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/></svg></button>
      <div class="tip" role="status" hidden><b></b><p></p><p></p><button>Got it</button></div>
      <dialog class="sheet paid" aria-labelledby="paid-title"><h2 id="paid-title" tabindex="-1" autofocus></h2><p class="promo" hidden></p><ul></ul><p class="total"></p>
        <div class="xp"><span></span><i><b></b></i></div><div class="find"></div><p class="time"></p>
        <div class="two"><button data-stop>Stop here</button><button data-next>Next job</button></div></dialog>
      <dialog class="sheet board" aria-labelledby="board-title"><h2 id="board-title" tabindex="-1" autofocus>Job board</h2><div class="offers"></div><button class="done" data-close>Not now</button></dialog>
      <dialog class="sheet log" aria-labelledby="log-title"><h2 id="log-title" tabindex="-1" autofocus></h2><div class="xp"><span></span><i><b></b></i></div><p class="stats"></p>
        <button class="big" data-board>Job board</button><div class="finds"></div>
        <p class="odds">Every job gives one find: ${[...ODDS].reverse().map(([r, n]) => `${RARE[r].toLowerCase()} ${Math.round(n * 100)}%`).join(', ')}. Rare or better comes by the ${SURE_BY}th job at the latest. They are only for looks.</p>
        <button class="plain" data-tips>Show the station tips again</button><button class="done" data-close>Back to the boat</button></dialog>`;
    const q = <T extends HTMLElement>(s: string) => this.box.querySelector<T>(s)!, paid = q<HTMLDialogElement>('.paid'), board = q<HTMLDialogElement>('.board'), log = q<HTMLDialogElement>('.log');
    q('[data-stop]').addEventListener('click', () => paid.close());
    q('[data-next]').addEventListener('click', () => { paid.close(); this.openBoard(); });
    q('[data-board]').addEventListener('click', () => { log.close(); this.openBoard(); });
    q('.log-btn').addEventListener('click', e => { (e.currentTarget as HTMLElement).blur(); this.drawLog(); log.showModal(); });
    for (const d of [board, log]) { d.querySelector('[data-close]')!.addEventListener('click', () => d.close()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); }
    q('.tip button').addEventListener('click', () => this.closeTip());
    q('[data-tips]').addEventListener('click', () => { this.onTipsAgain(); log.close(); });
  }
  private q<T extends HTMLElement>(s: string) { return this.box.querySelector<T>(s)!; }
  /** Called when the career changes. */
  show(c: Career, g: Game, canSave: boolean) { this.career = c; this.game = g; this.canSave = canSave; if (this.q<HTMLDialogElement>('.log').open) this.drawLog(); }

  private bar(el: HTMLElement, xp: number, gained = 0) {
    const r = rankOf(xp), next = RANKS[r + 1], from = RANKS[r].xp, share = next ? (xp - from) / (next.xp - from) : 1, was = Math.max(0, next ? (xp - gained - from) / (next.xp - from) : 1), b = el.querySelector('b')!;
    el.querySelector('span')!.innerHTML = `<span>${gained ? `+${gained} XP` : `${say(xp)} XP`}</span><span>${next ? `${next.name} at ${say(next.xp)}` : 'Top rank for now'}</span>`;
    b.style.transition = 'none'; b.style.width = `${was * 100}%`; void b.offsetWidth; b.style.transition = ''; b.style.width = `${share * 100}%`;
  }
  payday(g: Game, r: Reward) {
    const j = g.job!, q = this.q.bind(this), up = r.rank > r.was, find = q('.find');
    this.closeAll(); this.offers = [];
    q('.paid h2').textContent = JOBS[j.kind].done; q('.promo').hidden = !up; if (up) q('.promo').innerHTML = `<b>Promoted to ${RANKS[r.rank].name}!</b><span>${RANKS[r.rank].opens}</span>`;
    q('.paid ul').innerHTML = slip(j).map(l => `<li><span>${l.name}<small>${l.note}</small></span><b>${l.coins}</b></li>`).join('');
    q('.total').innerHTML = `<span>${g.crew.length > 1 ? 'Pay for each of you' : 'Pay'}</span><b>${r.coins} coins</b>`;
    this.bar(q('.paid .xp'), this.career.xp, r.xp);
    q('.time').textContent = `Finished in ${Math.floor(j.seconds / 60)} min ${String(Math.floor(j.seconds % 60)).padStart(2, '0')} s${r.clean ? '. Flawless: 20% more XP' : ''}`;
    find.className = 'find'; find.innerHTML = '<button class="gift"><i>🎁</i><span>Open your find</span></button>';
    find.firstElementChild!.addEventListener('click', () => {
      const f = r.find; find.classList.add('open', f.rarity); this.onOpened(f);
      find.innerHTML = `${picture(f)}<span><b>${f.name}</b><small>${RARE[f.rarity]} · ${TITLES[f.slot].toLowerCase()}${r.again ? ` · you have it, so ${AGAIN_PAY} coins more` : ''}</small></span>${r.again ? '' : '<button>Use it</button>'}`;
      const use = find.querySelector('button'); use?.addEventListener('click', () => { this.onWear(f); use.textContent = 'In use'; use.disabled = true; });
    });
    const d = q<HTMLDialogElement>('.paid'); d.classList.remove('in'); void d.offsetWidth; d.classList.add('in'); d.showModal(); d.scrollTop = 0;
  }
  openBoard() {
    if (!this.offers.length) this.offers = KINDS.map(kind => ({ kind, seed: Math.floor(Math.random() * 1e6) }));
    const busy = this.game.job && !this.game.job.done, crew = this.game.crew.length > 1, list = this.q('.offers'), rank = rankOf(this.career.xp);
    list.replaceChildren(...this.offers.map(o => {
      const b = document.createElement('button'), k = JOBS[o.kind], locked = NEEDS[o.kind] > rank, j = newJob(o.seed, o.kind);
      const most = j.lamps.length ? j.lamps.length * (LAMP_PAY + 18) : j.loads.reduce((s, l) => s + Math.round(GOODS[l.kind].value * (o.kind === 'courier' ? 0.6 : 1)), 0);
      b.dataset.kind = o.kind; b.disabled = locked || (!!busy && crew);
      b.innerHTML = `<i>${k.pic}</i><span><b>${k.name}</b><small>${locked ? `Opens when you are ${RANKS[NEEDS[o.kind]].name}` : k.what}</small></span><span class="gain"><b>~${Math.round(most / 10) * 10}</b><small>${k.time} · ${XP[o.kind]} XP</small></span>`;
      b.addEventListener('click', () => { this.closeAll(); this.offers = []; this.onJob(o); }); return b;
    }));
    if (busy) { const p = document.createElement('p'); p.textContent = crew ? 'Finish this job first. Then anyone in the crew can choose.' : 'You are on a job. Choosing another one gives it up without pay.'; list.append(p); }
    const d = this.q<HTMLDialogElement>('.board'); if (!d.open) d.showModal();
  }
  /** The first job of a new crew, or a friend has chosen: everything out of the way. */
  closeAll() { for (const d of this.box.querySelectorAll('dialog')) d.close(); }
  jobName(g: Game) { const j = g.job!; return `${JOBS[j.kind].name}: ${j.kind === 'courier' ? j.loads.map(l => PLACES[l.to].name).join(', ') : JOBS[j.kind].what.toLowerCase()}`; }

  private drawLog() {
    const c = this.career, q = this.q.bind(this), r = rankOf(c.xp), all = SLOTS.flatMap(s => FINDS[s]).filter(f => f.rarity !== 'start');
    q('.log h2').textContent = RANKS[r].name; this.bar(q('.log .xp'), c.xp);
    q('.stats').innerHTML = `<span><b>${say(c.coins)}</b> coins</span><span><b>${say(c.jobs)}</b> ${c.jobs === 1 ? 'job' : 'jobs'}</span><span><b>${all.filter(f => owns(c, f)).length}</b> of ${all.length} finds</span>`;
    if (!this.canSave) q('.stats').insertAdjacentHTML('beforeend', '<small>This browser does not let the game save. Private windows forget everything.</small>');
    const finds = q('.finds'); finds.replaceChildren(...SLOTS.map(s => {
      const row = document.createElement('section'); row.innerHTML = `<h3>${TITLES[s]}</h3>`; const items = document.createElement('div'); row.append(items);
      for (const f of FINDS[s]) {
        const b = document.createElement('button'), has = owns(c, f); b.className = f.rarity; b.disabled = !has; b.setAttribute('aria-pressed', String(c.wear[s] === f.n)); b.dataset.find = f.id;
        b.innerHTML = `${has ? picture(f) : '<i class="swatch">?</i>'}<span>${has ? f.name : RARE[f.rarity]}</span>`; b.addEventListener('click', () => this.onWear(f)); items.append(b);
      }
      return row;
    }));
  }

  /** Once a frame: a tip belongs to the station it explains. */
  station(post: Post) {
    if (post === this.tipFor) return;
    this.closeTip();
    const t = TIPS[post]; if (!t || this.career.tips.includes(post)) return;
    this.tipFor = post; const el = this.q('.tip'), [p1, p2] = el.querySelectorAll('p'); el.querySelector('b')!.textContent = t[0]; p1.textContent = t[1]; p2.textContent = t[2]; el.hidden = false;
  }
  private closeTip() { if (!this.tipFor) return; const p = this.tipFor; this.onTip(p); this.tipFor = null; this.q('.tip').hidden = true; }
}
