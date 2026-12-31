// How crew members reach each other. It only moves JSON; session.ts knows what the messages mean.
export interface Transport {
  readonly selfId: string;
  /** To one peer, or to everyone when `to` is left out. */
  send(msg: unknown, to?: string): void;
  onMessage: (msg: any, from: string) => void;
  onJoin: (id: string) => void;
  onLeave: (id: string) => void;
  leave(): void;
  /** How the search goes: introduction servers reached, and whether a friend was found but no direct link was possible. */
  link?(): Link;
}
export interface Link {
  open: number; all: number;
  /** a friend's device has answered through a meeting point */ found: boolean;
  /** found, but no direct link after a good while */ blocked: boolean;
  /** short facts for a screenshot: kinds of address on both sides and the state of the link */ detail: string;
}

/** In memory, for tests: messages take `delay()` ticks and arrive in order. */
export class MemoryHub {
  private members: MemoryTransport[] = []; private mail: { at: number; go: () => void }[] = []; private now = 0; private lastAt = new Map<string, number>();
  constructor(private delay: () => number = () => 0) {}
  join(id: string): MemoryTransport {
    const t = new MemoryTransport(id, this);
    for (const m of this.members) { this.post(`${id}>${m.selfId}`, () => m.onJoin(id)); this.post(`${m.selfId}>${id}`, () => t.onJoin(m.selfId)); }
    this.members.push(t); return t;
  }
  private post(way: string, go: () => void) { const at = Math.max(this.lastAt.get(way) ?? 0, this.now + this.delay()); this.lastAt.set(way, at); this.mail.push({ at, go }); }
  send(from: MemoryTransport, msg: unknown, to?: string) {
    const data = JSON.stringify(msg);
    for (const m of this.members) if (m !== from && (!to || m.selfId === to)) this.post(`${from.selfId}>${m.selfId}`, () => { if (this.members.includes(m)) m.onMessage(JSON.parse(data), from.selfId); });
  }
  leave(t: MemoryTransport) { this.members = this.members.filter(m => m !== t); for (const m of this.members) this.post(`${t.selfId}>${m.selfId}`, () => m.onLeave(t.selfId)); }
  tick() { this.now++; const due = this.mail.filter(m => m.at <= this.now); this.mail = this.mail.filter(m => m.at > this.now); for (const m of due) m.go(); }
}
export class MemoryTransport implements Transport {
  onMessage: Transport['onMessage'] = () => {}; onJoin: Transport['onJoin'] = () => {}; onLeave: Transport['onLeave'] = () => {};
  constructor(readonly selfId: string, private hub: MemoryHub) {}
  send(msg: unknown, to?: string) { this.hub.send(this, msg, to); }
  leave() { this.hub.leave(this); }
}

// ---------------------------------------------------------------- real devices
const APP_ID = 'darshniak.github.io/HarbourLights';
/** STUN only: there is no paid relay, so a very strict network may not connect. */
const ICE: RTCIceServer[] = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478' }, { urls: 'stun:stun.cloudflare.com:3478' }];

/** Watches the attempts at a direct link, to be able to say which step is stuck. */
function watchLinks() {
  const mine = new Set<string>(), theirs = new Set<string>(); let since = 0, state = '', linked = false, tries = 0;
  // L: an address on the local network, hidden behind a name (l: a plain one) · P: the public address · R: a relay
  const note = (to: Set<string>, text = '') => { for (const m of text.matchAll(/candidate:\S+ \d \w+ \d+ (\S+) \d+ typ (\w+)/g)) to.add(m[2] === 'host' ? (m[1].endsWith('.local') ? 'L' : 'l') : m[2] === 'relay' ? 'R' : 'P'); };
  class Watched extends RTCPeerConnection {
    private counted = false;
    constructor(c?: RTCConfiguration) {
      super(c);
      this.addEventListener('icecandidate', e => note(mine, e.candidate?.candidate));
      this.addEventListener('signalingstatechange', () => { if (this.remoteDescription && this.signalingState !== 'closed') { since ||= Date.now(); if (!this.counted) { this.counted = true; tries++; } note(theirs, this.remoteDescription.sdp); } });
      const say = () => { if (!this.remoteDescription) return; state = `${this.iceConnectionState}/${this.connectionState}`; if (this.connectionState === 'failed') watch.failed(); };
      this.addEventListener('iceconnectionstatechange', say); this.addEventListener('connectionstatechange', say);
    }
    override addIceCandidate(c?: RTCIceCandidateInit | null) { note(theirs, c?.candidate); return super.addIceCandidate(c); }
  }
  const list = (s: Set<string>) => [...s].sort().join('') || '-';
  const watch = {
    Watched, failed: () => {}, linked(on: boolean) { linked = on; since = on ? 0 : since; },
    get found() { return linked || since > 0; }, get blocked() { return !linked && since > 0 && Date.now() - since > 14000; },
    get detail() { return `${list(mine)}:${list(theirs)} ${state || 'waiting'}${linked ? ' linked' : ''} · try ${tries}`; },
  };
  return watch;
}

/** Public servers come and go, and the library's own choice is only five of them, picked by the game's name. One that works on
 *  both devices is enough, so ask many: first the five Rooftop Acres meets on, then ones that have been listed for a long time. */
const RELAYS = ['relay.snort.social', 'nostr.data.haus', 'no.str.cr', 'nostr.overmind.lol', 'relay.dwadziesciajeden.pl',
  'relay.primal.net', 'nos.lol', 'nostr.bitcoiner.social', 'nostr-01.yakihonne.com', 'nostrelay.circum.space', 'relay.mostro.network', 'nostr.azzamo.net', 'nostr.sathoarder.com', 'relay.fundstr.me'].map(h => `wss://${h}`);

/** Public Nostr relays introduce the devices; after that they talk directly (WebRTC). Loaded only when someone starts or joins a crew. */
export async function openRoom(code: string): Promise<Transport> {
  const { joinRoom, getRelaySockets } = await import('trystero');
  // for tests on one machine: a relay on this computer only
  const own = new URLSearchParams(location.search).get('relay'), urls = own && /^ws:\/\/localhost:\d+$/.test(own) ? [own, 'ws://localhost:1'] : undefined; // and one that is always down
  const watch = watchLinks(), here = new Set<string>();
  // keep what arrives until the session has its handlers in place
  let early: (() => void)[] | null = [];
  const pass = (f: () => void) => { if (early) early.push(f); else f(); };
  const enter = () => {
    const room = joinRoom({ appId: APP_ID, password: code, identity: 'none', rtcConfig: { iceServers: urls ? [] : ICE }, rtcPolyfill: watch.Watched, relayConfig: { urls: urls ?? RELAYS, warnOnRelayFailure: false } }, `hl-${code}`);
    room.onError(e => { console.warn('crew link:', e.code, e.message); if (e.code === 'peer-connect-failed') again(); });
    const wire = room.makeAction<string>('m');
    wire.onMessage((d, c) => { let m: unknown; try { m = JSON.parse(d); } catch { return; } pass(() => t.onMessage(m, c.peerId)); });
    room.onPeerJoin(c => { here.add(c.peerId); watch.linked(true); pass(() => t.onJoin(c.peerId)); });
    room.onPeerLeave(c => { here.delete(c.peerId); watch.linked(here.size > 0); pass(() => t.onLeave(c.peerId)); });
    return { room, wire };
  };
  // The library tries a link once and then stays quiet for a minute. So while nobody is linked, come in afresh after a failed try,
  // and after the page was in the background (sending the invitation from another app stops everything on a phone).
  let now = enter(), gone = false, timer = 0, hiddenAt = 0;
  const again = (wait = 500 + Math.random() * 1500) => {
    if (gone || timer || here.size) return;
    timer = window.setTimeout(async () => {
      if (!gone && !here.size) { await now.room.leave().catch(() => {}); if (!gone) now = enter(); }
      timer = 0;
    }, wait);
  };
  watch.failed = () => again();
  const seen = () => { if (document.hidden) hiddenAt = Date.now(); else if (hiddenAt && Date.now() - hiddenAt > 2000) again(200); };
  document.addEventListener('visibilitychange', seen);
  // a send can fail while a link is just opening or busy: try again a few times
  const post = (d: string, to: string | undefined, n = 0) => { void now.wire.send(d, to ? { target: to } : undefined).catch(() => { if (!gone && n < 4 && (!to || here.has(to))) setTimeout(() => post(d, to, n + 1), 200 * (n + 1)); }); };
  const t: Transport = {
    selfId: (await now.room.getSelf()).peerId, onMessage: () => {}, onJoin: () => {}, onLeave: () => {},
    send(msg, to) { post(JSON.stringify(msg), to); },
    leave() { gone = true; clearTimeout(timer); document.removeEventListener('visibilitychange', seen); void now.room.leave(); },
    link() { const all = Object.values(getRelaySockets()); return { open: all.filter(s => s?.readyState === 1).length, all: (urls ?? RELAYS).length, found: watch.found, blocked: watch.blocked, detail: watch.detail }; },
  };
  setTimeout(() => { const all = early!; early = null; for (const f of all) f(); }, 0);
  return t;
}

/** Five characters without look-alikes (no 0/O, 1/I/L). */
const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newCode = () => [...crypto.getRandomValues(new Uint8Array(5))].map(b => CHARS[b % CHARS.length]).join('');
export const cleanCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
