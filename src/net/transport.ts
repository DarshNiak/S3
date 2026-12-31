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
export interface Link { open: number; all: number; blocked: boolean }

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
const ICE: RTCIceServer[] = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478' }];

/** Public servers come and go, and the library's own choice is only five of them, picked by the game's name. One that works on
 *  both devices is enough, so ask many: first the five Rooftop Acres meets on, then ones that have been listed for a long time. */
const RELAYS = ['relay.snort.social', 'nostr.data.haus', 'no.str.cr', 'nostr.overmind.lol', 'relay.dwadziesciajeden.pl',
  'relay.primal.net', 'nos.lol', 'nostr.bitcoiner.social', 'nostr-01.yakihonne.com', 'nostrelay.circum.space', 'relay.mostro.network', 'nostr.azzamo.net', 'nostr.sathoarder.com', 'relay.fundstr.me'].map(h => `wss://${h}`);

/** Public Nostr relays introduce the devices; after that they talk directly (WebRTC). Loaded only when someone starts or joins a crew. */
export async function openRoom(code: string): Promise<Transport> {
  const { joinRoom, getRelaySockets } = await import('trystero');
  // for tests on one machine: a relay on this computer only
  const own = new URLSearchParams(location.search).get('relay'), urls = own && /^ws:\/\/localhost:\d+$/.test(own) ? [own, 'ws://localhost:1'] : undefined; // and one that is always down
  const room = joinRoom({ appId: APP_ID, password: code, identity: 'none', rtcConfig: { iceServers: urls ? [] : ICE }, relayConfig: { urls: urls ?? RELAYS, warnOnRelayFailure: false } }, `hl-${code}`);
  let blocked = false; room.onError(e => { console.warn('crew link:', e.code, e.message); if (e.code === 'peer-connect-failed') blocked = true; });
  const wire = room.makeAction<string>('m');
  // keep what arrives until the session has its handlers in place
  let early: (() => void)[] | null = [];
  const pass = (f: () => void) => { if (early) early.push(f); else f(); };
  wire.onMessage((d, c) => { let m: unknown; try { m = JSON.parse(d); } catch { return; } pass(() => t.onMessage(m, c.peerId)); });
  room.onPeerJoin(c => pass(() => { blocked = false; t.onJoin(c.peerId); })); room.onPeerLeave(c => pass(() => t.onLeave(c.peerId)));
  const t: Transport = {
    selfId: (await room.getSelf()).peerId, onMessage: () => {}, onJoin: () => {}, onLeave: () => {},
    send(msg, to) { void wire.send(JSON.stringify(msg), to ? { target: to } : undefined).catch(() => { /* that peer has just gone */ }); },
    leave() { void room.leave(); },
    link() { const all = Object.values(getRelaySockets()); return { open: all.filter(s => s?.readyState === 1).length, all: (urls ?? RELAYS).length, blocked }; },
  };
  setTimeout(() => { const all = early!; early = null; for (const f of all) f(); }, 0);
  return t;
}

/** Five characters without look-alikes (no 0/O, 1/I/L). */
const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newCode = () => [...crypto.getRandomValues(new Uint8Array(5))].map(b => CHARS[b % CHARS.length]).join('');
export const cleanCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
