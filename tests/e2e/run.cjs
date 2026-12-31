// Plays the built game in Chromium: phone upright, phone on its side, laptop. Run `npm run build` first.
// SHOTS=folder saves pictures.
const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const dist = path.resolve(__dirname, '../../dist'), shots = process.env.SHOTS;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
// served under /S3/, as on GitHub Pages
const server = http.createServer((q, r) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  const f = path.join(dist, p.replace(/^\/S3\//, '/').replace(/\/$/, '/index.html'));
  if (!p.startsWith('/S3/') || !f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'text/plain' }).end(fs.readFileSync(f));
});
const state = p => p.evaluate(() => { const b = window.harbour.boat; return { x: b.x, z: b.z, u: b.u, heading: b.heading, power: b.power, input: window.harbour.input }; });
const until = (p, f) => p.waitForFunction(f, null, { timeout: 20000 });

async function open(browser, url, name, opts) {
  const ctx = await browser.newContext(opts), page = await ctx.newPage(), errors = [];
  page.on('console', m => { if (m.type() === 'error' || /THREE\..*(rror|arn)/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(url); await until(page, () => window.harbour?.view.renderer.info.render.frame > 2);
  return { ctx, page, errors, shot: async s => { if (shots) await page.screenshot({ path: path.join(shots, `${name}-${s}.png`) }); } };
}
const touch = (cdp, type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });

async function phone(browser, url, name, device) {
  const { page, ctx, errors, shot } = await open(browser, url, name, { ...device, deviceScaleFactor: 1 });
  const { width: W, height: H } = page.viewportSize();
  await shot('start');
  if (H > W) for (const s of ['.base', '.act', '.second']) { const b = await page.locator(s).boundingBox(); assert(b.y >= H * 0.6 && b.y + b.height <= H && b.x >= 0 && b.x + b.width <= W, `${s} is within thumb reach`); }
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), W, 'no sideways scroll');
  const cdp = await ctx.newCDPSession(page), b = await page.locator('.base').boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
  await touch(cdp, 'touchStart', [[x, y]]); await touch(cdp, 'touchMove', [[x + 30, y - 60]]);
  await until(page, () => window.harbour.boat.u > 4 && window.harbour.boat.heading < -0.15);
  // the other thumb sounds the horn while the first keeps steering
  const a = await page.locator('.second').boundingBox();
  await touch(cdp, 'touchStart', [[x + 30, y - 60], [a.x + 25, a.y + 25]]);
  assert((await state(page)).input.throttle > 0.5, 'still steering while the horn is pressed');
  await shot('sailing');
  await touch(cdp, 'touchEnd', []);
  await until(page, () => window.harbour.input.throttle === 0);
  // leave the wheel and walk about with the same stick
  const big = await page.locator('.act').boundingBox();
  await touch(cdp, 'touchStart', [[big.x + 40, big.y + 40]]); await touch(cdp, 'touchEnd', []);
  await until(page, () => window.harbour.me.post === 'walk');
  await touch(cdp, 'touchStart', [[x, y]]); await touch(cdp, 'touchMove', [[x, y + 60]]);
  await until(page, () => window.harbour.me.z < -1.2 || Math.abs(window.harbour.me.x) > 0.3 || window.harbour.me.speed > 1); await touch(cdp, 'touchEnd', []);
  await page.waitForTimeout(500); await shot('walking');
  if (H > W) { // turning the phone keeps the trip going
    const was = await state(page);
    await page.setViewportSize({ width: H, height: W });
    await until(page, () => window.harbour.view.camera.aspect > 1);
    const now = await state(page);
    assert(Math.hypot(now.x - was.x, now.z - was.z) < 60, 'same trip after turning the phone');
  }
  assert.deepEqual(errors, []); await ctx.close();
  return `${name}: ok`;
}
async function wheel(browser, url, name, device) {
  const { page, ctx, errors, shot } = await open(browser, url, name, device.deviceScaleFactor ? { ...device, deviceScaleFactor: 1 } : device);
  await page.locator('.gear').click(); await page.locator('[data-steer=wheel]').click(); await shot('settings');
  await page.locator('.done:not([data-close])').click();
  await page.reload(); await until(page, () => window.harbour?.view.renderer.info.render.frame > 2); // the choice is remembered
  const { width: W, height: H } = page.viewportSize(), box = s => page.locator(s).boundingBox();
  const parts = await Promise.all(['.wheel', '.rudder', '.lever', '.act', '.second'].map(box));
  for (const [i, a] of parts.entries()) {
    assert(a.x >= 0 && a.y >= (H > W ? H * 0.6 : 60) && a.x + a.width <= W && a.y + a.height <= H, `part ${i} is within reach: ${JSON.stringify(a)}`);
    for (const b of parts.slice(i + 1)) assert(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y + 1 || b.y + b.height <= a.y + 1, 'controls do not overlap');
  }
  const [w, r, l] = parts, cdp = await ctx.newCDPSession(page), lx = l.x + l.width / 2, cx = w.x + w.width / 2, cy = w.y + w.height / 2, R = w.width * 0.36;
  await touch(cdp, 'touchStart', [[lx, l.y + l.height / 2]]); await touch(cdp, 'touchMove', [[lx, l.y + 20]]); await touch(cdp, 'touchEnd', []);
  await until(page, () => window.harbour.input.throttle > 0.95 && window.harbour.boat.u > 4); // stays on with no thumb on it
  const spot = a => [cx + Math.sin(a) * R, cy - Math.cos(a) * R];
  await touch(cdp, 'touchStart', [spot(0)]);
  for (let i = 1; i <= 27; i++) await touch(cdp, 'touchMove', [spot(i * Math.PI / 9)]); // one and a half turns to the right
  await page.waitForTimeout(150); await touch(cdp, 'touchEnd', []);
  const angle = await page.evaluate(() => window.harbour.helm.angle); assert(Math.abs(angle - 540) < 30, `wheel turned 1.5 times: ${angle}`);
  await until(page, () => window.harbour.boat.yaw < -0.25); await shot('turning');
  // finger timing is stamped on the events, so a busy test machine does not turn quick taps into slow ones
  const tap2 = async ([x, y]) => {
    const t0 = Date.now() / 1000;
    for (const [type, at] of [['touchStart', 0], ['touchEnd', 0.07], ['touchStart', 0.2], ['touchEnd', 0.27]]) await cdp.send('Input.dispatchTouchEvent', { type, timestamp: t0 + at, touchPoints: type === 'touchStart' ? [{ x, y }] : [] });
  };
  await tap2([cx + R, cy]); // double tap: back to the middle, still under power
  await until(page, () => window.harbour.helm.angle === 0); assert((await state(page)).input.throttle > 0.95, 'the lever stayed');
  await tap2([lx, l.y + 26]); await until(page, () => window.harbour.helm.lever === 0);
  await touch(cdp, 'touchStart', [spot(0)]); await touch(cdp, 'touchMove', [spot(1)]); await touch(cdp, 'touchMove', [spot(2)]); await page.waitForTimeout(120); await touch(cdp, 'touchEnd', []);
  await until(page, () => window.harbour.helm.angle > 80);
  await touch(cdp, 'touchStart', [[r.x + r.width / 2, r.y + r.height / 2]]); await touch(cdp, 'touchEnd', []);
  await until(page, () => window.harbour.helm.angle === 0);
  await touch(cdp, 'touchStart', [[lx, l.y + l.height - 20]]); await touch(cdp, 'touchEnd', []);
  await until(page, () => window.harbour.boat.u < 1);
  await page.locator('.gear').click(); await page.locator('[data-steer=stick]').click(); await page.locator('.done:not([data-close])').click();
  assert(!(await page.locator('.wheel').isVisible())); assert.equal((await state(page)).input.throttle, 0, 'switching lets go of the lever');
  assert.deepEqual(errors, []); await ctx.close();
  return `${name}: ok`;
}
// A robot inside the page plays a whole job with real key presses.
async function job(browser, url, name, opts) {
  const { page, ctx, errors, shot } = await open(browser, url + '?job=3', name, opts);
  await page.evaluate(() => {
    const G = window.harbour.game, down = new Set(), drops = [[-0.75, -2.9], [0.75, -2.9], [-0.9, -1.6]];
    const key = (code, on) => { if (on === down.has(code)) return; on ? down.add(code) : down.delete(code); dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code, bubbles: true, cancelable: true })); };
    const press = c => { key(c, true); key(c, false); };
    const go = (dx, dz, tol) => { key('KeyA', dx > tol); key('KeyD', dx < -tol); key('KeyW', dz > tol); key('KeyS', dz < -tol); return Math.abs(dx) <= tol && Math.abs(dz) <= tol; };
    const beside = i => { const l = G.job.loads[i], b = G.boat; Object.assign(b, { x: l.x + 5, z: l.z + 2, u: 0, v: 0, yaw: 0, heading: 0 }); };
    let n = 0, t0 = G.t, placed = false; beside(0);
    const timer = setInterval(() => {
      const s = window.harbour.me, c = G.crane, b = G.boat;
      if (n === 3) { go(0, 0, 9); clearInterval(timer); window.loaded = true; return; }
      if (window.harbour.me.post === 'helm') { press('KeyE'); return; }
      if (window.harbour.me.post === 'walk') { const r = s.x < 0.65 ? [0.9, -0.6] : [0.85, -1.5]; if (Math.hypot(s.x - 0.85, s.z + 1.5) < 0.5) { go(0, 0, 9); press('KeyE'); } else go(r[0] - s.x, r[1] - s.z, 0.12); return; }
      if (c.moving !== 'no') { go(0, 0, 9); return; }
      if (c.load < 0) {
        const l = G.job.loads[n]; if (l.at === 'deck') { n++; if (n < 3) { beside(n); t0 = G.t; } return; }
        if (G.t - t0 < 7) return;
        const h = b.heading, dx = l.x - b.x, dz = l.z - b.z, x = dx * Math.cos(h) - dz * Math.sin(h), z = dx * Math.sin(h) + dz * Math.cos(h);
        if (go(x - c.x, z - c.z, 0.15)) press('Space');
      } else if (go(drops[n][0] - c.x, drops[n][1] - c.z, 0.12)) press('Space');
    }, 25);
  });
  const W = f => page.waitForFunction(f, null, { timeout: 75000 });
  await W(() => window.harbour.me.post === 'winch' && window.harbour.game.t > 6); await shot('crane');
  await W(() => window.harbour.game.crane.load >= 0 && window.harbour.game.crane.moving === 'no'); await shot('lifted');
  await W(() => window.loaded); await shot('loaded');
  await page.keyboard.press('KeyQ'); await W(() => window.harbour.me.post === 'walk');
  await page.waitForTimeout(800); await shot('on-deck');
  await page.evaluate(() => Object.assign(window.harbour.boat, { x: 0, z: 14, heading: Math.PI, u: 0 })); await page.waitForTimeout(1200); await shot('harbour');
  await page.evaluate(() => Object.assign(window.harbour.boat, { x: 0, z: 3, heading: 0, u: 0 }));
  await W(() => document.querySelector('.paid').open); await page.waitForTimeout(900); await shot('paid');
  assert.match(await page.locator('.total').innerText(), /[1-9]\d+ coins/);
  const [stop, next] = await Promise.all(['[data-stop]', '[data-next]'].map(q => page.locator(q).boundingBox())); assert(Math.abs(stop.width - next.width) < 2 && stop.height === next.height, 'stopping is as easy as going on');
  await page.locator('[data-next]').click(); await page.locator('[data-kind=salvage]').click(); await W(() => !window.harbour.game.job.done && window.harbour.game.job.kind === 'salvage');
  assert.deepEqual(errors, []); await ctx.close();
  return `${name}: ok`;
}
// A tiny relay on this computer that introduces the browsers to each other, as the public ones do.
function relay() {
  const { WebSocketServer } = require('ws'), wss = new WebSocketServer({ port: 0 }), subs = new Map();
  const fits = (f, e) => (!f.kinds || f.kinds.includes(e.kind)) && (!f.since || e.created_at >= f.since) && Object.entries(f).every(([k, v]) => k[0] !== '#' || e.tags.some(t => t[0] === k[1] && v.includes(t[1])));
  wss.on('connection', w => { subs.set(w, new Map()); w.on('close', () => subs.delete(w)); w.on('message', d => {
    const [k, a, ...f] = JSON.parse(d);
    if (k === 'REQ') { subs.get(w).set(a, f); w.send(JSON.stringify(['EOSE', a])); } else if (k === 'CLOSE') subs.get(w).delete(a);
    else if (k === 'EVENT') { w.send(JSON.stringify(['OK', a.id, true, ''])); for (const [c, m] of subs) for (const [id, q] of m) if (q.some(x => fits(x, a))) c.send(JSON.stringify(['EVENT', id, a])); }
  }); });
  return new Promise(r => wss.on('listening', () => r({ port: wss.address().port, drop: () => { for (const c of wss.clients) c.terminate(); }, close: () => { for (const c of wss.clients) c.terminate(); wss.close(); } })));
}
// Three devices with real peer-to-peer links: join by code and by link, share the work, lose the host, reload.
async function crew(browser, url) {
  const r = await relay(), at = `${url}?job=3&relay=ws://localhost:${r.port}`, W = (p, f, a) => p.waitForFunction(f, a, { timeout: 25000 });
  const phoneOf = d => ({ ...devices[d], deviceScaleFactor: 1 });
  const [A, B, C] = await Promise.all([open(browser, at, 'crew-host', phoneOf('iPhone 13')), open(browser, at, 'crew-laptop', { viewport: { width: 1000, height: 640 } }), open(browser, at, 'crew-phone', phoneOf('iPhone 13'))]);
  await A.page.locator('.mates-btn').click(); await A.shot('menu'); await A.page.locator('.name').fill('Asha'); await A.page.locator('[data-start]').click();
  await W(A.page, () => /^\w{5}$/.test(document.querySelector('.shown-code').textContent) && window.harbour.session); await A.shot('code');
  const code = await A.page.locator('.shown-code').innerText(); assert.match(A.page.url(), new RegExp(`crew=${code}`));
  // sending the link takes the host to another app: a phone cuts the page's connections meanwhile
  await W(A.page, () => /reached: 1 of 2/.test(document.querySelector('.servers').textContent)); r.drop();
  await A.page.locator('.crew [data-close]').click();
  await B.page.locator('.mates-btn').click(); await B.page.locator('.name').fill('Wade <b>'); await B.page.locator('.code').fill(code.toLowerCase()); await B.page.keyboard.press('Enter');
  const crewOf = n => [A, B].map(p => W(p.page, k => window.harbour.game.crew.length === k, n)); const t0 = Date.now();
  await Promise.all(crewOf(2)); const took = Date.now() - t0;
  assert.equal(await B.page.locator('.labels div').count(), 2); assert.equal(await B.page.locator('.labels b b').count(), 0, 'names are only text');
  // the host lets go of the wheel, the laptop takes it and sails; the phone sees the boat move
  await A.page.locator('.act').tap(); await W(A.page, () => window.harbour.me.post === 'walk');
  await A.page.evaluate(() => Object.assign(window.harbour.game.crew.find(s => s.id !== window.harbour.me.id), { x: 0, z: -0.6 }));
  await W(B.page, () => /Steer/.test(document.querySelector('.act').textContent)); await B.page.keyboard.press('KeyE');
  await W(A.page, () => window.harbour.game.crew.some(s => s.post === 'helm' && s.id !== window.harbour.me.id));
  await B.page.keyboard.down('KeyW'); await W(A.page, () => window.harbour.boat.u > 4); await Promise.all([A.shot('friend-steers'), B.shot('steering')]);
  const gap = await Promise.all([A, B].map(p => p.page.evaluate(() => ({ x: window.harbour.boat.x, z: window.harbour.boat.z })))); assert(Math.hypot(gap[0].x - gap[1].x, gap[0].z - gap[1].z) < 8, 'same boat, same place');
  // the engine, a feeling and a pointing finger
  await A.page.evaluate(() => Object.assign(window.harbour.me, { x: -1.2, z: 0.35 })); await W(A.page, () => /Engine/.test(document.querySelector('.act').textContent)); await A.page.locator('.act').tap();
  await W(A.page, () => /Stoke/.test(document.querySelector('.act').textContent)); for (let i = 0; i < 4; i++) { await A.page.locator('.act').tap(); await A.page.waitForTimeout(120); }
  await W(B.page, () => window.harbour.game.engine.heat > 0.3);
  await A.page.locator('.smile').tap(); await A.page.locator('[data-emote="0"]').tap(); await W(B.page, () => /👋/.test(document.querySelector('.labels').textContent));
  await B.page.mouse.click(300, 330); await W(A.page, () => /Wade.*look there/.test(document.querySelector('.note').textContent)); await Promise.all([A.shot('stoking'), B.shot('point')]);
  // a third friend opens the link in the middle of the trip
  await C.page.goto(`${at}&crew=${code}`); await W(C.page, () => document.querySelector('.crew').open); await C.shot('invited'); await C.page.locator('[data-join]').click();
  await Promise.all([...crewOf(3), W(C.page, () => window.harbour.game.crew.length === 3)]); await C.page.waitForTimeout(500);
  await A.page.evaluate(() => Object.assign(window.harbour.game.crew.find(s => s.coat === 2), { x: 0, z: 2.4 })); await W(C.page, () => /Light/.test(document.querySelector('.act').textContent)); await C.page.locator('.act').tap();
  await W(B.page, () => window.harbour.game.lamp.on); await C.page.waitForTimeout(1500); await Promise.all([C.shot('light'), B.shot('three')]);
  // the job is done: everyone aboard is paid into their own career
  await A.page.evaluate(() => window.harbour.game.job.loads.forEach(l => { l.at = 'home'; })); await Promise.all([A, B, C].map(p => W(p.page, () => document.querySelector('.paid').open && window.harbour.career.jobs === 1 && window.harbour.career.xp > 0)));
  await C.page.locator('.gift').click(); await C.shot('find'); await C.page.locator('[data-next]').click(); await C.page.locator('[data-kind=courier]').click(); await Promise.all([A, B, C].map(p => W(p.page, () => window.harbour.game.job.kind === 'courier' && !document.querySelector('.paid').open)));
  // the host's phone goes away: the trip goes on
  const z = await B.page.evaluate(() => window.harbour.boat.z); await A.ctx.close(); const t1 = Date.now();
  await Promise.race([B, C].map(p => W(p.page, () => window.harbour?.session?.role === 'host'))); const back = Date.now() - t1;
  await W(B.page, () => window.harbour.game.crew.length === 2 && window.harbour.session.role !== 'finding'); await W(C.page, () => window.harbour.game.crew.length === 2); const gone = Date.now() - t1;
  const roles = await Promise.all([B, C].map(p => p.page.evaluate(() => window.harbour.session.role))); assert.deepEqual([...roles].sort(), ['guest', 'host']);
  assert(await B.page.evaluate(was => window.harbour.boat.z > was - 5 && window.harbour.me.post === 'helm', z), 'still at the wheel, still under way');
  await B.page.keyboard.up('KeyW');
  // a reload brings you straight back aboard
  await C.page.reload(); await W(C.page, () => window.harbour?.session && window.harbour.session.role !== 'finding' && window.harbour.game.crew.length === 2);
  assert.deepEqual([...A.errors, ...B.errors, ...C.errors].filter(e => !/WebSocket connection to 'ws:\/\/localhost/.test(e)), []); await Promise.all([B.ctx.close(), C.ctx.close()]); r.close();
  return `crew: ok, joined in ${(took / 1000).toFixed(1)} s, sailed on ${(back / 1000).toFixed(1)} s after the host left (name gone after ${(gone / 1000).toFixed(1)} s)`;
}
// A newcomer's first evening: a post round, a find, a repair with real taps; closing the page loses nothing.
async function career(browser, url, name, opts) {
  const { page, ctx, errors, shot } = await open(browser, url, name, opts), W = (f, a) => page.waitForFunction(f, a, { timeout: 30000 }), tap = async s => { await page.locator(s).click(); };
  await W(() => window.harbour.game.job.kind === 'courier' && window.harbour.game.job.loads.every(l => l.at === 'deck')); await shot('post');
  await tap('.log-btn'); await page.waitForTimeout(400); await shot('log-new'); await tap('.log [data-close]');
  const fresh = () => W(() => window.harbour?.view.renderer.info.render.frame > 2);
  for (let n = 1; n <= 3; n++) {
    await page.evaluate(() => { const H = window.harbour, to = H.view.props.goal.position; const d = Math.hypot(to.x, to.z) || 1; Object.assign(H.boat, { x: to.x - (to.x / d) * 17, z: to.z - (to.z / d) * 17, heading: 0.8, u: 0, v: 0, yaw: 0 }); });
    await W(n => window.harbour.game.job.loads.filter(l => l.at === 'home').length === n, n); if (n === 1) { await page.waitForTimeout(900); await shot('isle'); await page.reload(); await fresh(); assert.equal(await page.evaluate(() => window.harbour.game.job.loads.filter(l => l.at === 'home').length), 1, 'the trip goes on after closing the page'); }
  }
  await W(() => document.querySelector('.paid').open); await tap('.gift'); await page.waitForTimeout(1700); await shot('paid');
  const had = await page.evaluate(() => { const c = window.harbour.career; return [c.coins, c.xp, c.has.length]; }); assert(had[0] > 100 && had[1] >= 30 && had[2] === 1, String(had));
  await page.locator('.find button').click(); assert.equal(await page.evaluate(() => Object.values(window.harbour.career.wear).filter(Boolean).length), 1);
  await tap('[data-next]'); await page.waitForTimeout(300); await shot('board'); assert(await page.locator('[data-kind=bigwreck]').isDisabled(), 'big wrecks wait for the first promotion');
  const boxes = await page.locator('.offers button').evaluateAll(b => b.map(q => q.scrollWidth <= q.clientWidth + 1)); assert(boxes.every(Boolean), 'offers fit');
  await tap('[data-kind=repair]'); await W(() => window.harbour.game.job.kind === 'repair');
  await page.evaluate(() => { const H = window.harbour, l = H.game.job.lamps[0]; Object.assign(H.boat, { x: l.x + 4, z: l.z, u: 0, v: 0, yaw: 0 }); });
  await W(() => /Repair/.test(document.querySelector('.act').textContent)); await tap('.act'); await W(() => window.harbour.me.post === 'mend' && !document.querySelector('.tip').hidden); await page.waitForTimeout(700); await shot('mend');
  const tip = await page.locator('.tip').boundingBox(), act = await page.locator('.act').boundingBox(); assert(tip.y + tip.height < act.y || tip.x > act.x + act.width || tip.x + tip.width < act.x, 'the tip leaves the button free');
  await tap('.tip button'); for (const end = Date.now() + 25000; Date.now() < end && await page.evaluate(() => window.harbour.me.post === 'mend');) { await page.keyboard.press('KeyE'); await page.waitForTimeout(150); }
  await W(() => window.harbour.game.job.lamps[0].fix === 1 && window.harbour.me.post === 'helm');
  // almost promoted, and lucky: see the big moments
  await page.evaluate(() => { const c = JSON.parse(localStorage['harbour-lights.career']); c.xp = 190; c.has = ['paint6', 'pet1', 'pet2', 'hat1', 'flag4', 'horn1']; c.wear = { paint: 6, flag: 4, hat: 1, horn: 1, pet: 2 }; localStorage['harbour-lights.career'] = JSON.stringify(c); });
  await page.reload(); await fresh(); assert.equal(await page.evaluate(() => window.harbour.game.job.lamps[0].fix), 1); await page.keyboard.press('KeyE'); await page.waitForTimeout(2500); await shot('dressed');
  await page.evaluate(() => window.harbour.game.job.lamps.forEach(l => { l.fix = 1; })); await W(() => document.querySelector('.paid').open); await page.waitForTimeout(1500); await shot('promoted'); assert.match(await page.locator('.promo').innerText(), /Bosun’s Mate/);
  await tap('[data-stop]'); await tap('.log-btn'); await page.waitForTimeout(1500); await shot('log'); await tap('.log [data-close]');
  await page.reload(); await fresh(); assert.equal(await page.evaluate(() => window.harbour.game.job), null); assert(await page.locator('.next').isVisible(), 'choose a job'); assert.equal(await page.evaluate(() => window.harbour.career.jobs), 2);
  assert.deepEqual(errors, []); await ctx.close();
  return `${name}: ok`;
}
// The big evening: oil is ready, so a lighthouse is relit with real buttons; then a skill, a rebuilt harbour and the break bell.
async function light(browser, url, name, opts, tower = 0) {
  const { page, ctx, errors, shot } = await open(browser, url, name, opts), W = (f, a) => page.waitForFunction(f, a, { timeout: 30000 }), tap = async s => { await page.locator(s).click(); }, fresh = () => W(() => window.harbour?.view.renderer.info.render.frame > 2);
  await page.evaluate(t => { localStorage['harbour-lights.career'] = JSON.stringify({ xp: t === 3 ? 2690 : 1150, coins: 1200, oil: 3, lit: (1 << t) - 1, has: ['hat4', 'hat5'], tips: [] }); delete localStorage['harbour-lights.trip']; }, tower);
  if (tower === 3) await page.evaluate(() => { const c = JSON.parse(localStorage['harbour-lights.career']); c.xp = 2750; localStorage['harbour-lights.career'] = JSON.stringify(c); });
  await page.reload(); await fresh(); await tap('.log-btn'); await tap('[data-board]'); assert(!(await page.locator('[data-kind=relight]').isDisabled())); await page.waitForTimeout(300); await shot('board');
  const fit = await page.locator('.offers button').evaluateAll(b => b.every(q => q.scrollWidth <= q.clientWidth + 1)); assert(fit, 'offers fit');
  await tap('[data-kind=relight]'); await W(t => window.harbour.game.job.tower === t && window.harbour.game.job.loads.every(l => l.at === 'deck'), tower);
  const go = far => page.evaluate(far => { const H = window.harbour, to = H.view.props.goal.position, d = Math.hypot(to.x, to.z) || 1; Object.assign(H.boat, { x: to.x * (1 - far / d), z: to.z * (1 - far / d), heading: Math.atan2(to.x, to.z), u: 0, v: 0, yaw: 0 }); }, far);
  await go(230); await page.waitForTimeout(1500); await shot('fog-bank'); await go(75); await page.waitForTimeout(3500); await shot('in-fog'); await go(25);
  await W(() => /Climb/.test(document.querySelector('.act').textContent)); await shot('landing'); await tap('.act'); await W(() => window.harbour.me.post === 'climb' && !document.querySelector('.tip').hidden); await tap('.tip button');
  await page.keyboard.down('KeyW'); await W(() => window.harbour.me.z > 0.45); await shot('stairs'); await W(() => window.harbour.me.z === 1); await page.keyboard.up('KeyW');
  await page.reload(); await fresh(); assert.equal(await page.evaluate(() => window.harbour.me.post), 'climb', 'still on the tower after closing the page');
  for (let n = 0; n < 3; n++) {
    await W(() => /Mirror/.test(document.querySelector('.act').textContent)); await tap('.act'); await W(() => window.harbour.me.post === 'lens'); if (!n) { await page.waitForTimeout(1200); await shot('mirror'); }
    const key = await page.evaluate(() => { const m = window.harbour.game.job.mirrors[window.harbour.me.x]; return m.want > m.a ? 'KeyD' : 'KeyA'; });
    await page.keyboard.down(key); await W(() => { const m = window.harbour.game.job.mirrors[window.harbour.me.x]; return Math.abs(m.a - m.want) < 0.05; }); await page.keyboard.up(key); await W(() => /Bright/.test(document.querySelector('.todo').textContent)); await tap('.act'); await W(n => window.harbour.game.job.mirrors.filter(m => m.set).length === n + 1, n);
  }
  await W(() => /Light it/.test(document.querySelector('.act').textContent)); await shot('ready'); await tap('.act'); await W(() => window.harbour.game.job.shining); await page.waitForTimeout(3500); await shot('shines');
  await W(() => document.querySelector('.paid').open); await page.waitForTimeout(900); await shot('paid'); assert.match(await page.locator('.news').innerText(), /shines in your world for good/);
  const c = await page.evaluate(() => { const { lit, oil } = window.harbour.career; return { lit, oil }; }); assert.deepEqual(c, { lit: (1 << (tower + 1)) - 1, oil: 0 });
  await tap('[data-stop]'); await page.waitForTimeout(2500); await shot('clear');
  await tap('.log-btn'); await tap('[data-key="t0+"]'); assert.deepEqual(await page.evaluate(() => [window.harbour.career.skill[0], window.harbour.me.skill[0]]), [1, 1]); await page.waitForTimeout(300); await shot('log-career');
  await tap('[data-tab="1"]'); await page.waitForTimeout(200); await shot('log-harbour'); await tap('[data-key=b1]'); assert.equal(await page.evaluate(() => window.harbour.career.town), 2); await tap('[data-tab="2"]'); await shot('log-finds'); await tap('.log [data-close]');
  // settings: the bell can be changed, rings, and lets you play on
  await tap('.gear'); await tap('[data-page="1"]'); assert.equal(await page.locator('[data-rest="90"]').getAttribute('aria-pressed'), 'true'); await tap('[data-rest="60"]'); await shot('settings'); await page.locator('.sheet .done').first().click();
  await page.evaluate(() => window.harbour.rest.tick(3598 - window.harbour.rest.minutes * 60, Date.now())); await W(() => !document.querySelector('.rest').hidden); await page.waitForTimeout(400); await shot('bell'); await tap('.rest button');
  await page.reload(); await fresh(); assert.equal(await page.evaluate(() => window.harbour.game.lit), c.lit, 'the light still shines'); assert.equal(await page.locator('[data-rest="60"]').getAttribute('aria-pressed'), 'true');
  // everything rebuilt, seen from the sea
  await page.evaluate(() => { const c = JSON.parse(localStorage['harbour-lights.career']); c.town = 31; localStorage['harbour-lights.career'] = JSON.stringify(c); }); await page.reload(); await fresh();
  await page.evaluate(() => Object.assign(window.harbour.boat, { x: 0, z: 42, heading: Math.PI, u: 0, v: 0 })); await page.waitForTimeout(3500); await shot('harbour');
  const info = await page.evaluate(() => ({ calls: window.harbour.view.renderer.info.render.calls, triangles: window.harbour.view.renderer.info.render.triangles })); assert(info.calls < 150 && info.triangles < 300000, JSON.stringify(info));
  assert.deepEqual(errors, []); await ctx.close(); return `${name}: ok, ${JSON.stringify(info)}`;
}
// Larger text, quiet engine, clear colours, one hand: each works, fits and is still there after a reload.
async function comfort(browser, url, name, opts) {
  const { page, ctx, errors, shot } = await open(browser, url, name, opts), W = (f, a) => page.waitForFunction(f, a, { timeout: 30000 }), tap = async s => { await page.locator(s).click(); }, set = (k, v) => tap(`[data-set=${k}][data-value="${v}"]`), touchy = !!opts.hasTouch, fresh = () => W(() => window.harbour?.view.renderer.info.render.frame > 2);
  const { width, height } = page.viewportSize(), box = s => page.locator(s).boundingBox(), apart = (a, b) => a.x + a.width <= b.x + 1 || b.x + b.width <= a.x + 1 || a.y + a.height <= b.y + 1 || b.y + b.height <= a.y + 1;
  const fits = async what => { const bad = await page.evaluate(() => [...document.querySelectorAll('.settings[open] button, .settings[open] .vol span, .act, .second, .job, .offers button')].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map(e => e.className + e.textContent)); assert(!bad.length, `${what}: ${bad.join(" | ")}`); };
  assert(await page.locator('[data-page="2"]').isHidden(), 'no account page without a cloud');
  await tap('.gear'); await shot('steering'); await tap('[data-page="1"]'); await set('text', 2); await set('calm', true); await set('clear', true); await fits('settings'); await shot('comfort');
  await page.locator('[data-vol="0"]').fill('0'); await page.locator('[data-vol="2"]').fill('50'); await page.waitForTimeout(400); const v = await page.evaluate(() => window.harbour.sound.levels); assert(v[0] < 0.01 && v[1] > 0.9 && Math.abs(v[2] - 0.25) < 0.05, String(v));
  await page.locator('.settings .page:not([hidden])').evaluate(e => e.lastElementChild.scrollIntoView()); await shot('comfort-end'); await tap('.settings .done');
  await W(() => window.harbour.game.job.loads.every(l => l.at === 'deck')); await fits('hud'); await shot('large');
  if (touchy) for (const hand of ['right', 'left']) {
    await tap('.gear'); await tap('[data-page="1"]'); await set('hand', hand); await tap('.settings .done');
    const base = await box('.base'), act = await box('.act'), second = await box('.second'); for (const b of [base, act, second]) assert(b.x >= 0 && b.y >= 0 && b.x + b.width <= width && b.y + b.height <= height && (hand === 'right' ? b.x + b.width / 2 > width * 0.4 : b.x + b.width / 2 < width * 0.6), `${hand}: within reach`);
    assert(apart(base, act) && apart(base, second) && apart(act, second), 'nothing overlaps');
    const cdp = await ctx.newCDPSession(page), x = base.x + base.width / 2, y = base.y + base.height / 2; await touch(cdp, 'touchStart', [[x, y]]); await touch(cdp, 'touchMove', [[x, y - 50]]); await W(() => window.harbour.input.throttle > 0.7); await page.waitForTimeout(700); await shot(`hand-${hand}`); await touch(cdp, 'touchEnd', []); await tap('.act'); await W(() => window.harbour.me.post === 'walk'); await page.waitForTimeout(400); await page.keyboard.press('KeyE').catch(() => {});
    await page.evaluate(() => { window.harbour.me.post = 'helm'; });
  }
  await page.reload(); await fresh(); const b = await page.evaluate(() => [...document.body.classList]); for (const c of ['calm', 'clear', 'big-text', ...(touchy ? ['hand-left'] : [])]) assert(b.includes(c), c); assert(await page.evaluate(() => window.harbour.view.calm));
  if (touchy) { await tap('.gear'); await tap('[data-steer=wheel]'); await tap('.settings .done'); assert(!(await page.evaluate(() => document.body.classList.contains('hand-left'))), 'the wheel needs both hands'); }
  await tap('.log-btn'); await tap('[data-board]'); await page.waitForTimeout(300); await fits('board'); await shot('board'); await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width); assert.deepEqual(errors, []); await ctx.close(); return `${name}: ok`;
}
// The wide sea: a rescue and a storm run with real buttons, a far harbour's own jobs, a better boat, the chart, a name and a new sea.
async function sea(browser, url, name, opts) {
  const { page, ctx, errors, shot } = await open(browser, url, name, opts), W = (f, a) => page.waitForFunction(f, a, { timeout: 30000 }), tap = async s => { await page.locator(s).click(); }, fresh = () => W(() => window.harbour?.view.renderer.info.render.frame > 2);
  const act = re => W(re => new RegExp(re).test(document.querySelector('.act').textContent), re), fits = async what => { const bad = await page.evaluate(() => [...document.querySelectorAll('dialog[open] button, .offers button, .town > div, .job, .act')].filter(e => e.offsetParent && (e.scrollWidth > e.clientWidth + 1 || e.closest('dialog') && e.getBoundingClientRect().right > e.closest('dialog').getBoundingClientRect().right)).map(e => e.className + e.textContent)); assert(!bad.length, `${what}: ${bad.join(" | ")}`); };
  const start = async (kind, x) => { await page.evaluate(x => { localStorage['harbour-lights.career'] = JSON.stringify({ coins: 30000, lit: 31, town: 0, has: ['hat7', 'hat10'], wear: { hat: 7 }, tips: ['crane'], ...x }); delete localStorage['harbour-lights.trip']; }, x); await page.reload(); await fresh(); if (kind) { await tap('.log-btn'); await tap('[data-board]'); await page.waitForTimeout(300); await fits('board'); await shot(`board-${kind}`); await tap(`[data-kind=${kind}]`); await W(k => window.harbour.game.job.kind === k, kind); } };
  const cost = async what => { const i = await page.evaluate(() => window.harbour.view.renderer.info.render), t = `${what} ${i.calls}`; assert(i.calls < 150 && i.triangles < 300000, `${what}: ${JSON.stringify(i)}`); return t; }, costs = [];
  // rescue: come near, throw the line, tow, stop at the harbour
  await start('rescue', { xp: 7000 }); await page.evaluate(() => { const H = window.harbour, t = H.game.job.tow; Object.assign(H.boat, { x: t.x, z: t.z + 14, heading: 0, u: 0, v: 0, yaw: 0 }); });
  await act('Tow'); await page.waitForTimeout(1500); await shot('stranded'); await tap('.act'); await W(() => window.harbour.game.job.tow.on); await page.keyboard.down('KeyW'); await W(() => !window.harbour.game.job.tow.slack && window.harbour.boat.u > 3 && window.harbour.game.job.tow.on); await shot('towing'); costs.push(await cost('tow')); await page.keyboard.up('KeyW');
  await page.reload(); await fresh(); assert(await page.evaluate(() => window.harbour.game.job.tow.on), 'the line holds through a reload');
  await page.evaluate(() => { const H = window.harbour, t = H.game.job.tow, p = [8, 14]; Object.assign(H.boat, { x: p[0], z: p[1], heading: Math.PI / 2, u: 0, v: 0, yaw: 0 }); Object.assign(t, { x: p[0] - 14, z: p[1], face: Math.PI / 2 }); });
  await W(() => document.querySelector('.paid').open); await page.waitForTimeout(1200); await shot('rescued'); await fits('paid'); await tap('[data-stop]');
  // storm run: load, sail out, the sea comes aboard, go to the pump and empty her
  await start('storm', { xp: 25000, hull: 1 }); await page.evaluate(() => Object.assign(window.harbour.boat, { x: 0, z: 0, heading: 0, u: 0, v: 0 })); await W(() => window.harbour.game.job.loads.every(l => l.at === 'deck')); await page.evaluate(() => { const H = window.harbour, g = H.game, d = 260; Object.assign(H.boat, { x: 0, z: d, heading: 0, u: 0, v: 0 }); g.job.water = 0.72; g.storm = 0.8; }); await W(() => window.harbour.game.storm > 0.85); await page.waitForTimeout(400); await shot('storm'); costs.push(await cost('storm'));
  await tap('.act'); await W(() => window.harbour.me.post === 'walk'); await page.evaluate(() => { const m = window.harbour.me; m.x = 1.2; m.z = 0.6; }); await act('Pump'); await tap('.act'); await W(() => window.harbour.me.post === 'pump'); await W(() => !document.querySelector('.tip').hidden); await page.waitForTimeout(500); await fits('hud'); await shot('pump-tip'); await tap('.tip button');
  for (const end = Date.now() + 25000; Date.now() < end && await page.evaluate(() => window.harbour.game.job.water > 0.02);) { await page.keyboard.press('KeyE'); await page.waitForTimeout(60); } assert(await page.evaluate(() => window.harbour.game.job.water < 0.05), 'pumped dry'); await shot('pump');
  await page.evaluate(() => window.harbour.game.job.loads.forEach(l => { l.at = 'home'; })); await W(() => document.querySelector('.paid').open); assert.equal(await page.evaluate(() => window.harbour.me.post), 'walk', 'the pump lets go'); await tap('[data-stop]');
  // a far harbour has its own jobs; then a boat, a name, the chart and a new sea
  await start(null, { xp: 60000, lit: 0xffffff, town: 3 }); await page.evaluate(() => Object.assign(window.harbour.boat, { x: 1040, z: 600, heading: 1, u: 0, v: 0 })); await W(() => /Amber Reach/.test(document.body.innerText)); await shot('amber'); costs.push(await cost('amber'));
  await tap('.log-btn'); await tap('[data-board]'); assert(!/the harbour,/.test(await page.locator('.from-port').innerText()), 'jobs of the near harbour'); assert.equal(await page.locator('.offers button').count(), 8); await page.waitForTimeout(300); await shot('board-far'); await fits('far board'); await page.keyboard.press('Escape');
  await tap('.log-btn'); await tap('[data-tab="1"]'); await tap('[data-key=h3]'); assert.deepEqual(await page.evaluate(() => [window.harbour.career.hull, window.harbour.me.hull, window.harbour.career.coins]), [3, 3, 5000]); await fits('harbour tab');
  await page.locator('[name=home]').fill('<b>Cosy</b> Bay'); await page.locator('.named:not(.sea) button').click(); await page.waitForTimeout(300); const home = await page.evaluate(() => window.harbour.career.home); assert(home && !/[<>]/.test(home), home); await page.locator('.boats').scrollIntoViewIfNeeded(); await shot('boats');
  await tap('[data-tab="3"]'); await page.waitForTimeout(300); await shot('chart'); await fits('chart'); const was = await page.locator('.chart svg').innerHTML(); await page.locator('[name=sea]').fill('mango 7'); await tap('.sea button'); await W(() => window.harbour.career.sea === 'MANGO7'); await W(was => document.querySelector('.chart svg').innerHTML !== was, was); await page.locator('.lights').evaluate(e => e.lastElementChild.scrollIntoView()); await shot('chart-end'); await tap('.log [data-close]');
  await page.reload(); await fresh(); await page.evaluate(() => Object.assign(window.harbour.boat, { x: 60, z: -1150, heading: Math.PI, u: 0, v: 0 })); await W(() => /Uncharted waters/.test(document.body.innerText)); await page.waitForTimeout(1500); await shot('uncharted'); costs.push(await cost('uncharted')); assert.equal(await page.evaluate(() => window.harbour.career.sea), 'MANGO7');
  await page.evaluate(() => Object.assign(window.harbour.boat, { x: 0, z: 1180, heading: 0, u: 6, v: 0 })); await page.waitForTimeout(1800); await shot('ice'); costs.push(await cost('ice'));
  assert.deepEqual(errors, []); await ctx.close(); return `${name}: ok, draw calls: ${costs.join(', ')}`;
}
// Two devices, one career, against the Firebase emulators: EMULATOR=1 npm run e2e
async function cloud(browser, url) {
  const at = 'http://127.0.0.1', cfg = { apiKey: 'demo', projectId: 'demo-harbour', auth: `${at}:9099/identitytoolkit.googleapis.com/v1`, token: `${at}:9099/securetoken.googleapis.com/v1`, store: `${at}:8080/v1` }, name = `mira${Date.now() % 1e8}`;
  const on = async (label, opts, xp) => { const ctx = await browser.newContext(opts), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(String(e))); await page.addInitScript(([cfg, xp]) => { window.harbourCloud = cfg; if (xp && !localStorage['harbour-lights.career']) localStorage['harbour-lights.career'] = JSON.stringify({ xp, coins: 900, jobs: 9, has: ['hat4', 'pet1'], wear: { pet: 1 }, tips: [] }); }, [cfg, xp]);
    await page.goto(url); await page.waitForFunction(() => window.harbour?.view.renderer.info.render.frame > 2); return { ctx, page, errors, W: (f, a) => page.waitForFunction(f, a, { timeout: 20000 }), tap: s => page.locator(s).click(), shot: async s => { if (shots) await page.screenshot({ path: path.join(shots, `cloud-${label}-${s}.png`) }); } }; };
  const a = await on('phone', { ...devices['iPhone 13'], deviceScaleFactor: 1 }, 950), b = await on('laptop', { viewport: { width: 1280, height: 760 } }, 0);
  await a.tap('.log-btn'); await a.tap('[data-tab="1"]'); await a.tap('[data-tab="0"]'); await a.tap('[data-safe]'); await a.page.waitForTimeout(300); await a.shot('account'); await a.page.locator('.out [name=user]').fill(name); await a.page.locator('.out [name=pass]').fill('short'); await a.tap('[data-new]'); assert.match(await a.page.locator('.out .answer').innerText(), /at least 8/);
  await a.page.locator('.out [name=pass]').fill('eight-bells'); await a.tap('[data-new]'); await a.W(() => window.harbour.sync.state === 'saved'); await a.page.waitForTimeout(300); await a.shot('signed-in'); await a.tap('.settings .done');
  await b.tap('.gear'); await b.tap('[data-page="2"]'); await b.page.locator('.out [name=user]').fill(name); await b.page.locator('.out [name=pass]').fill('wrong-one'); await b.page.keyboard.press('Enter'); await b.W(() => /do not match/.test(document.querySelector('.out .answer').textContent)); await b.shot('wrong');
  await b.page.locator('.out [name=pass]').fill('eight-bells'); await b.page.keyboard.press('Enter'); await b.W(() => window.harbour.career.xp === 950 && window.harbour.career.wear.pet === 1); await b.tap('.settings .done');
  // the phone is offline and finishes a job; the laptop rebuilds the lanterns; both end up with both
  await a.ctx.setOffline(true); await a.page.evaluate(() => window.harbour.game.job.loads.forEach(l => { l.at = 'home'; })); await a.W(() => window.harbour.career.jobs === 10); await a.W(() => window.harbour.sync.state === 'waiting');
  await b.tap('.log-btn'); await b.tap('[data-tab="1"]'); await b.tap('[data-key=b0]'); await b.tap('.log [data-close]'); await b.tap('.gear'); await b.tap('[data-page="2"]'); await b.tap('[data-sync]'); await b.W(() => window.harbour.sync.state === 'saved' && !window.harbour.sync.dirty);
  await a.ctx.setOffline(false); await a.W(() => window.harbour.sync.state === 'saved' && window.harbour.career.town === 1); await b.tap('[data-sync]'); await b.W(() => window.harbour.career.jobs === 10); const [x, y] = await Promise.all([a, b].map(d => d.page.evaluate(() => { const c = window.harbour.career; return { ...c, has: [...c.has].sort() }; }))); assert.deepEqual(x, y); assert(x.coins > 600);
  // reload: still signed in; then the account goes, the career stays
  await b.page.reload(); await b.W(() => window.harbour?.sync.state === 'saved'); await b.tap('.gear'); await b.tap('[data-page="2"]'); await b.tap('[data-erase]'); await b.shot('erase'); await b.page.locator('.erase [name=pass]').fill('eight-bells'); await b.tap('.erase [type=submit]'); await b.W(() => window.harbour.sync.state === 'off' && !document.querySelector('.out').hidden); assert.equal(await b.page.evaluate(() => window.harbour.career.jobs), 10);
  assert.deepEqual([...a.errors, ...b.errors], []); await a.ctx.close(); await b.ctx.close(); return 'cloud: ok, one career on a phone and a laptop';
}
async function laptop(browser, url) {
  const { page, ctx, errors, shot } = await open(browser, url, 'laptop', { viewport: { width: 1280, height: 760 } });
  await shot('start');
  assert(!(await page.locator('.zone').isVisible()), 'no thumb stick on a laptop');
  await page.keyboard.down('KeyW'); await page.keyboard.down('KeyD');
  await until(page, () => window.harbour.boat.u > 4 && window.harbour.boat.heading < -0.4);
  await page.keyboard.up('KeyD'); await page.keyboard.press('KeyQ'); await page.keyboard.press('Space');
  await until(page, () => window.harbour.boat.u > 8); await shot('sailing');
  await page.keyboard.up('KeyW');
  await page.mouse.move(700, 300); await page.mouse.down(); await page.mouse.move(900, 340, { steps: 4 }); await page.mouse.up(); await page.mouse.wheel(0, 200);
  await page.locator('.mute').click(); assert.equal(await page.locator('.mute').getAttribute('aria-pressed'), 'false');
  await until(page, () => window.harbour.input.throttle === 0);
  // opens again with no network
  await page.evaluate(() => navigator.serviceWorker.ready); await ctx.setOffline(true); await page.reload();
  await until(page, () => window.harbour?.view.renderer.info.render.frame > 2); await ctx.setOffline(false);
  const info = await page.evaluate(() => ({ calls: window.harbour.view.renderer.info.render.calls, triangles: window.harbour.view.renderer.info.render.triangles }));
  assert.deepEqual(errors.filter(e => !/ERR_INTERNET_DISCONNECTED/.test(e)), []); await ctx.close();
  return `laptop: ok, works offline, ${JSON.stringify(info)}`;
}
(async () => {
  let url = process.env.URL;
  if (!url) { await new Promise(r => server.listen(0, r)); url = `http://localhost:${server.address().port}/S3/`; }
  const OPTIONS = { args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] };
  const only = process.env.ONLY, plays = [browser => phone(browser, url, 'portrait', devices['iPhone 13']), browser => phone(browser, url, 'landscape', devices['iPhone 13 landscape']), browser => laptop(browser, url),
    browser => job(browser, url, 'job-portrait', { ...devices['iPhone 13'], deviceScaleFactor: 1 }), browser => job(browser, url, 'job-laptop', { viewport: { width: 1280, height: 760 } }),
    browser => wheel(browser, url, 'wheel-portrait', devices['iPhone 13']), browser => wheel(browser, url, 'wheel-landscape', devices['iPhone 13 landscape']), browser => wheel(browser, url, 'wheel-small', { ...devices['iPhone SE'], viewport: { width: 320, height: 520 } }), browser => wheel(browser, url, 'wheel-laptop', { viewport: { width: 1280, height: 760 }, hasTouch: true }), browser => crew(browser, url), browser => career(browser, url, 'career-portrait', { ...devices['iPhone 13'], deviceScaleFactor: 1 }), browser => career(browser, url, 'career-small', { ...devices['iPhone SE'], deviceScaleFactor: 1, viewport: { width: 320, height: 520 } }), browser => career(browser, url, 'career-landscape', { ...devices['iPhone 13 landscape'], deviceScaleFactor: 1 }), browser => career(browser, url, 'career-laptop', { viewport: { width: 1280, height: 760 } }), browser => light(browser, url, 'light-portrait', { ...devices['iPhone 13'], deviceScaleFactor: 1 }), browser => light(browser, url, 'light-laptop', { viewport: { width: 1280, height: 760 } }, 1), browser => light(browser, url, 'light-small', { ...devices['iPhone SE'], deviceScaleFactor: 1, viewport: { width: 320, height: 520 } }, 2), browser => light(browser, url, 'light-landscape', { ...devices['iPhone 13 landscape'], deviceScaleFactor: 1 }, 3),
    browser => comfort(browser, url, 'comfort-portrait', { ...devices['iPhone 13'], deviceScaleFactor: 1 }), browser => comfort(browser, url, 'comfort-small', { ...devices['iPhone SE'], deviceScaleFactor: 1, viewport: { width: 320, height: 520 } }), browser => comfort(browser, url, 'comfort-landscape', { ...devices['iPhone 13 landscape'], deviceScaleFactor: 1 }), browser => comfort(browser, url, 'comfort-laptop', { viewport: { width: 1280, height: 760 } }), browser => sea(browser, url, 'sea-portrait', { ...devices['iPhone 13'], deviceScaleFactor: 1 }), browser => sea(browser, url, 'sea-small', { ...devices['iPhone SE'], deviceScaleFactor: 1, viewport: { width: 320, height: 520 } }), browser => sea(browser, url, 'sea-landscape', { ...devices['iPhone 13 landscape'], deviceScaleFactor: 1 }), browser => sea(browser, url, 'sea-laptop', { viewport: { width: 1280, height: 760 } }), ...(process.env.EMULATOR ? [browser => cloud(browser, url)] : [])];
  // three at a time: every play draws 3D without a graphics card, and more would starve each other
  const todo = plays.filter((_, i) => !only || only.split(',').includes(String(i))), all = []; let next = 0;
  await Promise.all([0, 1, 2].map(async () => { while (next < todo.length) { const n = next++; const own = await chromium.launch(OPTIONS); [all[n]] = await Promise.allSettled([todo[n](own)]); await own.close(); } }));
  server.close();
  for (const r of all) console.log(r.status === 'fulfilled' ? r.value : `FAILED ${r.reason?.stack || r.reason}`);
  process.exit(all.some(r => r.status === 'rejected') ? 1 : 0);
})();
