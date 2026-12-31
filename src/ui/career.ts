// The career on screen: pay slip with its find, job board, logbook, and a short tip the first time a station is used.
import { HULLS } from '../sim/hulls';
import { drawChart } from './chart';
import { AGAIN_PAY, cleanHome, FINDS, isBuilt, NEEDS, nextTower, ODDS, OIL, owns, POINT_XP, points, spent, TOWER_RANK, TOWN, TRADES, rankOf, RANKS, SLOTS, SURE_BY, TOP, XP, PRICE, REGION_RANK, seaOf, type Career, type Find, type Reward, type Slot } from '../career';
import { fee, LAMP_PAY, LIGHT_PAY, MIRROR_PAY, EARLY_PAY, LINE_PAY, RESCUE_PAY, nearestPort, newJob, relightSeed, towerOf, slip, type Game, type JobKind, type Post } from '../sim/game';
import { cleanSea, PLACES, regionOf, REGIONS, seaWord, TOWERS } from '../sim/world';
import './career.css';

export interface Offer { kind: JobKind; seed: number }
export const JOBS: Record<JobKind, { name: string; done: string; what: string; time: string; pic: string }> = {
  courier: { name: 'Post round', done: 'Post delivered!', what: 'Three parcels for three places', time: '3–5 min', pic: '📦' },
  repair: { name: 'Buoy repair', done: 'Lights are on!', what: 'Three buoys have gone dark', time: '3–5 min', pic: '🔨' },
  salvage: { name: 'Wreck', done: 'Cargo delivered!', what: 'Lift three things, bring them home', time: '8–12 min', pic: '⚓' },
  bigwreck: { name: 'Big wreck', done: 'What a haul!', what: 'Four things, two of them heavy', time: '10–15 min', pic: '🏴‍☠️' },
  relight: { name: 'Relight', done: 'It shines again!', what: 'Bring new parts, climb up, light it', time: '5–10 min', pic: '🔆' },
  rescue: { name: 'Rescue', done: 'Everyone is safe!', what: 'Reach a stranded boat and tow it home', time: '5–8 min', pic: '🛟' },
  deep: { name: 'Deep wreck', done: 'Treasure!', what: 'Three heavy things far below', time: '10–15 min', pic: '🗝️' },
  storm: { name: 'Storm run', done: 'You made it through!', what: 'Help for three far places, in heavy seas', time: '6–15 min', pic: '⛈️' },
  double: { name: 'Two in one', done: 'Two jobs done!', what: 'Three parcels and three dark buoys', time: '7–12 min', pic: '🧭' },
};
/** The order on the board: the short ones first, each new rank further down. */
const ORDER: JobKind[] = ['courier', 'repair', 'salvage', 'bigwreck', 'relight', 'rescue', 'deep', 'storm', 'double'];
const TIPS: Partial<Record<Post, [string, string, string]>> = {
  winch: ['The crane', 'Move the hook over a glowing ring, then tap Lower. It grabs by itself.', 'Swing the load over the deck and lower it again. Spread the weight to both sides.'],
  engine: ['The engine', 'Each Stoke makes the boat push harder: up to a quarter more speed while someone gives gas.', 'Stop before the red, or it blows off steam for 5 seconds.'],
  lamp: ['The searchlight', 'Sweep the light over the sea. A small glint shows where a bottle floats.', 'Then sail over the bottle: 20 coins each.'],
  mend: ['Repairs', 'Tap Hit when the needle is in the green.', 'Clean hits mend faster and pay more.'],
};
TIPS.climb = ['The tower', 'Push up to climb, down to go back. Friends can climb too.', 'Leave takes you straight back to the deck.'];
TIPS.lens = ['The mirrors', 'Turn left or right until the glass is bright, then tap Lock.', 'With the needle at the far right it is perfect: 20 coins more.'];
TIPS.pump = ['The pump', 'In a storm the sea comes aboard. Tap Pump to throw it out.', 'A boat full of water never sinks, but it crawls.'];
const RARE: Record<Find['rarity'], string> = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', legendary: 'Legendary', rank: 'Rank reward', start: '' };
const TITLES: Record<Slot, string> = { paint: 'Boat paint', flag: 'Flags', hat: 'Hats', horn: 'Horns', pet: 'Pets' };
const PICS: Partial<Record<Slot, string[]>> = { hat: ['🟡', '👒', '🧶', '🧑‍🍳', '🧢', '🎩', '🎖️', '🤿', '⚓', '❄️', '👑'], horn: ['📯', '🦆', '🚢'], pet: ['–', '🐈', '🐋'] };
const picture = (f: Find) => f.colors ? `<i class="swatch" style="background:linear-gradient(${f.slot === 'flag' ? 90 : 0}deg, ${f.colors.map((c, i, a) => `${c} ${(i * 100) / a.length}% ${((i + 1) * 100) / a.length}%`).join(', ')})"></i>` : `<i class="swatch">${PICS[f.slot]![f.n]}</i>`;
const say = (n: number) => n.toLocaleString('en');

export class CareerUi {
  onJob: (o: Offer) => void = () => {}; onWear: (f: Find) => void = () => {}; onOpened: (f: Find) => void = () => {}; onTip: (post: Post) => void = () => {}; onTipsAgain: () => void = () => {}; onTrain: (trade: number, by: 1 | -1) => void = () => {}; onBuild: (i: number) => void = () => {}; onSafe: () => void = () => {}; onSea: (word: string) => void = () => {}; onHull: (i: number) => void = () => {}; onHome: (name: string) => void = () => {};
  private box: HTMLElement; private offers: Offer[] = []; private tipFor: Post | null = null;
  private career!: Career; private game!: Game; private canSave = true;

  constructor(root: HTMLElement) {
    this.box = document.createElement('div'); this.box.className = 'career'; root.append(this.box);
    this.box.innerHTML = `
      <button class="log-btn" aria-label="Logbook: rank, coins and finds"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/></svg><i></i></button>
      <div class="rest" role="status" hidden><b>The harbour bell rings</b><p></p><p>Everything is saved, and nothing runs away while you rest.</p><button>Thanks</button></div>
      <div class="tip" role="status" hidden><b></b><p></p><p></p><button>Got it</button></div>
      <dialog class="sheet paid" aria-labelledby="paid-title"><h2 id="paid-title" tabindex="-1" autofocus></h2><p class="promo" hidden></p><p class="news"></p><ul></ul><p class="total"></p>
        <div class="xp"><span></span><i><b></b></i></div><div class="find"></div><p class="time"></p>
        <div class="two"><button data-stop>Stop here</button><button data-next>Next job</button></div></dialog>
      <dialog class="sheet board" aria-labelledby="board-title"><h2 id="board-title" tabindex="-1" autofocus>Job board</h2><p class="small from-port"></p><div class="offers"></div><button class="done" data-close>Not now</button></dialog>
      <dialog class="sheet log" aria-labelledby="log-title"><h2 id="log-title" tabindex="-1" autofocus></h2><div class="xp"><span></span><i><b></b></i></div><p class="stats"></p>
        <div class="tabs" role="tablist"><button role="tab" data-tab="0">Career<i></i></button><button role="tab" data-tab="1">Harbour<i></i></button><button role="tab" data-tab="2">Finds</button><button role="tab" data-tab="3">Chart</button></div>
        <div role="tabpanel"><button class="big" data-board>Job board</button><h3 class="skills-title"></h3><div class="trades"></div><p class="odds">You get a skill point for every ${POINT_XP} XP and can move points at any time. The later levels cost more. In a crew, the best hand in each trade counts for everyone.</p></div>
        <div role="tabpanel" hidden><p class="small">The storm left your harbour in ruins. Coins rebuild it, and friends who sail with you see it too.</p><div class="town"></div><h3>Boats</h3><p class="small">In a crew, the best boat is open to everyone.</p><div class="town boats"></div><form class="named" hidden><label>The name of your harbour<input name="home" maxlength="18" autocomplete="off" placeholder="Cosy Bay"></label><button>Save</button></form></div>
        <div role="tabpanel" hidden><div class="finds"></div>
        <p class="odds">Every job gives one find: ${[...ODDS].reverse().map(([r, n]) => `${RARE[r].toLowerCase()} ${Math.round(n * 100)}%`).join(', ')}. Rare or better comes by the ${SURE_BY}th job at the latest. They are only for looks.</p></div>
        <div role="tabpanel" hidden><div class="chart"></div><form class="named sea" hidden><label>Word for the uncharted waters<input name="sea" maxlength="10" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><button>Draw it</button><p class="small">The same word gives your friends the same islands.</p></form><div class="lights"></div></div>
        <button class="plain" data-safe hidden>Saved on this device only. Keep it safe</button><button class="plain" data-tips>Show the station tips again</button><button class="done" data-close>Back to the boat</button></dialog>`;
    const q = <T extends HTMLElement>(s: string) => this.box.querySelector<T>(s)!, paid = q<HTMLDialogElement>('.paid'), board = q<HTMLDialogElement>('.board'), log = q<HTMLDialogElement>('.log');
    q('[data-stop]').addEventListener('click', () => paid.close());
    q('[data-next]').addEventListener('click', () => { paid.close(); this.openBoard(); });
    q('[data-board]').addEventListener('click', () => { log.close(); this.openBoard(); });
    q('.log-btn').addEventListener('click', e => { (e.currentTarget as HTMLElement).blur(); this.tab(0); this.drawLog(); log.showModal(); });
    for (const b of this.box.querySelectorAll<HTMLElement>('[data-tab]')) b.addEventListener('click', () => { this.tab(Number(b.dataset.tab)); });
    q('[data-safe]').addEventListener('click', () => { log.close(); this.onSafe(); });
    q('.rest button').addEventListener('click', () => { q('.rest').hidden = true; });
    for (const d of [board, log]) { d.querySelector('[data-close]')!.addEventListener('click', () => d.close()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); }
    q<HTMLFormElement>('.named:not(.sea)').addEventListener('submit', e => { e.preventDefault(); this.onHome(cleanHome(q<HTMLInputElement>('[name=home]').value)); q<HTMLInputElement>('[name=home]').blur(); });
    q<HTMLFormElement>('.sea').addEventListener('submit', e => { e.preventDefault(); const i = q<HTMLInputElement>('[name=sea]'); this.onSea(cleanSea(i.value)); i.blur(); });
    q('.tip button').addEventListener('click', () => this.closeTip());
    q('[data-tips]').addEventListener('click', () => { this.onTipsAgain(); log.close(); });
  }
  private q<T extends HTMLElement>(s: string) { return this.box.querySelector<T>(s)!; }
  /** Called when the career changes. */
  show(c: Career, g: Game, canSave: boolean) { this.career = c; this.game = g; this.canSave = canSave; this.q('.log-btn i').textContent = points(c) > 0 ? String(points(c)) : ''; if (this.q<HTMLDialogElement>('.log').open) this.drawLog(); }

  private tab(n: number) { this.box.querySelectorAll('[data-tab]').forEach((b, i) => b.setAttribute('aria-selected', String(i === n))); this.box.querySelectorAll<HTMLElement>('[role=tabpanel]').forEach((p, i) => { p.hidden = i !== n; }); }
  /** Offer the cloud to someone who has not signed in. */
  offerSafe(on: boolean) { this.q('[data-safe]').hidden = !on; }
  /** Time for a break? Only a suggestion. */
  bell(minutes: number) { const el = this.q('.rest'); el.querySelector('p')!.textContent = `You have sailed for ${minutes} minutes. A good moment to stretch, drink something, or call it a day.`; el.hidden = false; }
  private bar(el: HTMLElement, xp: number, gained = 0) {
    const r = rankOf(xp), next = RANKS[r + 1], from = RANKS[r].xp, share = next ? (xp - from) / (next.xp - from) : 1, was = Math.max(0, next ? (xp - gained - from) / (next.xp - from) : 1), b = el.querySelector('b')!;
    el.querySelector('span')!.innerHTML = `<span>${gained ? `+${gained} XP` : `${say(xp)} XP`}</span><span>${next ? `${next.name} at ${say(next.xp)}` : 'Top rank'}</span>`;
    b.style.transition = 'none'; b.style.width = `${was * 100}%`; void b.offsetWidth; b.style.transition = ''; b.style.width = `${share * 100}%`;
  }
  payday(g: Game, r: Reward) {
    const j = g.job!, q = this.q.bind(this), up = r.rank > r.was, find = q('.find');
    this.closeAll(); this.offers = [];
    q('.paid h2').textContent = JOBS[j.kind].done; q('.promo').hidden = !up; if (up) q('.promo').innerHTML = `<b>Promoted to ${RANKS[r.rank].name}!</b><span>${RANKS[r.rank].opens}</span>`;
    q('.news').textContent = [r.light >= 0 ? `${TOWERS[r.light].name} shines in your world for good. ${REGIONS[regionOf(TOWERS[r.light])].lights[0] === r.light && r.light ? `${REGIONS[regionOf(TOWERS[r.light])].name} is open: its harbour, ${PLACES[REGIONS[regionOf(TOWERS[r.light])].port].name}, has jobs for you.` : 'Its fog is gone, and new places are open.'}` : '', r.taught ? 'You sailed with a Harbourmaster and a newcomer: a fifth more XP for both.' : '', r.points ? 'You earned a skill point. Use it in the logbook.' : ''].filter(Boolean).join(' ');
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
    const tower = nextTower(this.game.lit), n = () => Math.floor(Math.random() * 1e6);
    if (!this.offers.length) this.offers = ORDER.map(kind => ({ kind, seed: n() }));
    for (const o of this.offers) if (o.kind === 'relight' && tower >= 0) o.seed = relightSeed(tower, o.seed % 40000);
    const busy = this.game.job && !this.game.job.done, crew = this.game.crew.length > 1, list = this.q('.offers'), rank = rankOf(this.career.xp), port = nearestPort(this.game.boat, this.game.lit), next = Math.min(...ORDER.map(k => NEEDS[k]).filter(n => n > rank));
    this.q('.from-port').textContent = `These start at ${PLACES[port].name}, the nearest to you`;
    list.replaceChildren(...this.offers.filter(o => (o.kind !== 'relight' || tower >= 0) && NEEDS[o.kind] <= Math.max(rank, next === Infinity ? 0 : next)).map(o => {
      const b = document.createElement('button'), k = JOBS[o.kind], need = o.kind === 'relight' ? TOWER_RANK[tower] : NEEDS[o.kind], dry = o.kind === 'relight' && this.career.oil < OIL, locked = need > rank || dry, j = newJob(o.seed, o.kind, port, this.game.lit);
      const most = j.lamps.length * (LAMP_PAY + 18) + (j.tow ? RESCUE_PAY + EARLY_PAY + LINE_PAY : 0) + j.loads.reduce((s, l) => s + fee(j, l), 0) + (o.kind === 'relight' ? LIGHT_PAY + 3 * MIRROR_PAY : 0);
      b.dataset.kind = o.kind; b.disabled = locked || (!!busy && crew);
      b.innerHTML = `<i>${k.pic}</i><span><b>${o.kind === 'relight' ? `Relight ${TOWERS[towerOf(o.seed)].name}` : k.name}</b><small>${need > rank ? `Opens when you are ${RANKS[need].name}` : dry ? `Lamp oil: ${this.career.oil} of ${OIL}. Every other job brings a can` : k.what}</small></span><span class="gain"><b>~${Math.round(most / 10) * 10}</b><small>${k.time} · ${XP[o.kind]} XP</small></span>`;
      b.addEventListener('click', () => { this.closeAll(); this.offers = []; this.onJob(o); }); return b;
    }));
    if (busy) { const p = document.createElement('p'); p.textContent = crew ? 'Finish this job first. Then anyone in the crew can choose.' : 'You are on a job. Choosing another one gives it up without pay.'; list.append(p); }
    const d = this.q<HTMLDialogElement>('.board'); if (!d.open) d.showModal();
  }
  /** The first job of a new crew, or a friend has chosen: everything out of the way. */
  closeAll() { for (const d of this.box.querySelectorAll('dialog')) d.close(); }
  jobName(g: Game) { const j = g.job!; if (j.tower >= 0) return `Relight ${TOWERS[j.tower].name}: fetch the parts at ${PLACES[j.from].name}`; return `${JOBS[j.kind].name}: ${j.kind === 'courier' || j.kind === 'storm' ? j.loads.map(l => PLACES[l.to].name).join(', ') : JOBS[j.kind].what.toLowerCase()}`; }

  private drawLog() {
    const c = this.career, q = this.q.bind(this), r = rankOf(c.xp), all = SLOTS.flatMap(s => FINDS[s]).filter(f => f.rarity !== 'start');
    q('.log h2').textContent = RANKS[r].name; this.bar(q('.log .xp'), c.xp);
    q('.stats').innerHTML = `<span><b>${say(c.coins)}</b> coins</span><span><b>${say(c.jobs)}</b> ${c.jobs === 1 ? 'job' : 'jobs'}</span><span><b>${all.filter(f => owns(c, f)).length}</b> of ${all.length} finds</span>`;
    if (!this.canSave) q('.stats').insertAdjacentHTML('beforeend', '<small>This browser does not let the game save. Private windows forget everything.</small>');
    const next = nextTower(c.lit), row = (t: { name: string }, i: number) => { const lit = !!((c.lit >> i) & 1); return `<div class="${lit ? 'lit' : i === next ? 'turn' : ''}"><i>${lit ? '🔆' : '🌫️'}</i><span>${t.name}</span><small>${lit ? 'Shining' : i !== next ? (TOWER_RANK[i] > r ? `From ${RANKS[TOWER_RANK[i]].name}` : 'Dark') : TOWER_RANK[i] > r ? `From ${RANKS[TOWER_RANK[i]].name}` : c.oil < OIL ? `Lamp oil ${c.oil} of ${OIL}` : 'Ready: see the job board'}</small></div>`; };
    q('.lights').innerHTML = REGIONS.map((g, k) => (g.lights.length ? `<h3>${g.name}${REGION_RANK[k] > r ? `<small>from ${RANKS[REGION_RANK[k]].name}</small>` : ''}</h3>${g.lights.map(i => row(TOWERS[i], i)).join('')}` : '')).join('');
    q('.chart').innerHTML = drawChart(this.game, seaOf(c), r);
    const sea = q<HTMLInputElement>('[name=sea]'), home = q<HTMLInputElement>('[name=home]'); q('.sea').hidden = r < TOP; q('.named:not(.sea)').hidden = r < TOP; if (document.activeElement !== sea) sea.value = seaWord(); if (document.activeElement !== home) home.value = c.home;
    const free = points(c), cheapest = TOWN.some((t, i) => !isBuilt(c.town, i) && t.cost <= c.coins && (t.rank ?? 0) <= r) || HULLS.some((h, i) => i > c.hull && h.cost <= c.coins && h.rank <= r); q('.skills-title').textContent = `Skills: ${free} ${free === 1 ? 'point' : 'points'} to use${spent(c) ? `, ${spent(c)} in use` : ''}`;
    q('[data-tab="0"] i').textContent = free > 0 ? String(free) : ''; q('[data-tab="1"] i').textContent = cheapest ? '!' : '';
    const held = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.key : undefined;
    q('.trades').replaceChildren(...TRADES.map((t, i) => {
      const box = document.createElement('div'); box.className = 'trade'; box.innerHTML = `<div><b>${t.name}</b><button data-key="t${i}-" aria-label="Take a point back from ${t.name}">−</button><button data-key="t${i}+" aria-label="Put a point in ${t.name}">+</button></div><ul>${t.levels.slice(0, Math.max(3, c.skill[i] + 1)).map((l, k) => `<li class="${k < c.skill[i] ? 'on' : ''}">${l}${PRICE[k] > 1 && k >= c.skill[i] ? `<small>${PRICE[k]} points</small>` : ''}</li>`).join('')}</ul>`;
      const [less, more] = box.querySelectorAll('button'); less.disabled = !c.skill[i]; more.disabled = c.skill[i] >= t.levels.length || free < PRICE[c.skill[i]]; less.addEventListener('click', () => this.onTrain(i, -1)); more.addEventListener('click', () => this.onTrain(i, 1)); return box;
    }));
    q('.town:not(.boats)').replaceChildren(...TOWN.map((t, i) => {
      const box = document.createElement('div'), on = isBuilt(c.town, i); box.className = on ? 'up' : ''; box.innerHTML = `<span>${t.name}<small>${t.note}</small></span><button data-key="b${i}">${on ? 'Rebuilt' : (t.rank ?? 0) > r ? `From ${RANKS[t.rank!].name}` : `${say(t.cost)} coins`}</button>`;
      const b = box.querySelector('button')!; b.disabled = on || c.coins < t.cost || (t.rank ?? 0) > r; b.addEventListener('click', () => this.onBuild(i)); return box;
    }));
    q('.boats').replaceChildren(...HULLS.map((h, i) => {
      const box = document.createElement('div'), on = i === c.hull; box.className = on ? 'up' : ''; box.innerHTML = `<span>${h.name}<small>${h.note}</small></span><button data-key="h${i}">${on ? 'Your boat' : i < c.hull ? 'Outgrown' : h.rank > r ? `From ${RANKS[h.rank].name}` : `${say(h.cost)} coins`}</button>`;
      const b = box.querySelector('button')!; b.disabled = i <= c.hull || h.rank > r || c.coins < h.cost; b.addEventListener('click', () => this.onHull(i)); return box;
    }));
    if (held) this.box.querySelector<HTMLElement>(`[data-key="${held}"]`)?.focus();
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
