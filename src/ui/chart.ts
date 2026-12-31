// The sea chart in the logbook: north is up, east is right, as on the compass.
import { REGION_RANK } from '../career';
import { heading, type Game } from '../sim/game';
import { EDGE, HARBOUR, ICE, ISLES, isOpen, PLACES, regionOf, REGIONS, TOWERS, WILD } from '../sim/world';

/** `lit`: the lights of this career; `rank`: what it may reach already. Names here are the game's own, never a person's. */
export function drawChart(g: Game, lit: number, rank: number): string {
  const px = (p: { x: number }) => -p.x, py = (p: { z: number }) => -p.z, b = g.boat, to = heading(g), all = g.lit | lit;
  const part = REGIONS.map((r, i) => {
    const open = i !== WILD || isOpen({ water: PLACES[r.port].water }, all), far = REGION_RANK[i] > rank, n = r.lights.filter(t => (all >> t) & 1).length;
    return `<circle cx="${px(r)}" cy="${py(r)}" r="${i ? r.r + 60 : r.r}" class="area${far ? ' far' : ''}"/>` + (r.ice ? ICE.map(q => `<circle cx="${px(q)}" cy="${py(q)}" r="${q.r}" class="ice"/>`).join('') : '')
      + (open ? ISLES.filter(s => regionOf(s) === i).map(s => `<circle cx="${px(s)}" cy="${py(s)}" r="${isOpen(s, all) ? 26 : 18}" class="isle${isOpen(s, all) ? '' : ' dark'}"/>`).join('') : `<text x="${px(r)}" y="${py(r) + 50}" class="q">?</text>`)
      + r.lights.map(t => { const q = TOWERS[t], on = (all >> t) & 1; return on ? `<circle cx="${px(q)}" cy="${py(q)}" r="95" class="shine"/><circle cx="${px(q)}" cy="${py(q)}" r="34" class="on"/>` : `<circle cx="${px(q)}" cy="${py(q)}" r="${TOWERS[t].fog.r * 0.75}" class="fog"/><circle cx="${px(q)}" cy="${py(q)}" r="26" class="off"/>`; }).join('')
      + (i && open && isOpen(PLACES[r.port], all) ? `<rect x="${px(PLACES[r.port].dock) - 32}" y="${py(PLACES[r.port].dock) - 32}" width="64" height="64" rx="14" class="port"/>` : '')
      + (i ? `<text x="${px(r)}" y="${py(r) - r.r - 85}">${r.name}</text><text x="${px(r)}" y="${py(r) + r.r + 155}" class="sub">${r.lights.length ? `${n} of 4 lights` : open ? 'a new sea for each word' : 'for a Harbourmaster'}</text>` : '');
  }).join('');
  const turn = (-b.heading * 180) / Math.PI;
  return `<svg viewBox="${-EDGE - 60} ${-EDGE - 60} ${2 * EDGE + 120} ${2 * EDGE + 120}" role="img" aria-label="Sea chart: your boat, the lighthouses and the harbours"><circle r="${EDGE}" class="ocean"/>${part}<rect x="${px(HARBOUR) - 44}" y="${py(HARBOUR) - 44}" width="88" height="88" rx="18" class="port home"/>`
    + (to ? `<path d="M${px(b)} ${py(b)}L${px(to)} ${py(to)}" class="way"/><circle cx="${px(to)}" cy="${py(to)}" r="60" class="goal"/>` : '') + `<g transform="translate(${px(b)} ${py(b)}) rotate(${turn})"><path d="M0 -105 62 75 0 38 -62 75z" class="boat"/></g></svg>`
    + '<p class="key"><span><i class="k-on"></i>Lit</span><span><i class="k-off"></i>Dark</span><span><i class="k-port"></i>Harbour with jobs</span><span><i class="k-boat"></i>You</span></p>';
}
