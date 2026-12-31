// How crew members reach each other. It only moves JSON; session.ts knows what the messages mean.
export interface Transport {
  readonly selfId: string;
  /** To one peer, or to everyone when `to` is left out. */
  send(msg: unknown, to?: string): void;
  onMessage: (msg: any, from: string) => void;
  onJoin: (id: string) => void;
  onLeave: (id: string) => void;
  leave(): void;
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
const ICE: RTCIceServer[] = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478' }];

/** Public Nostr relays introduce the devices; after that they talk directly (WebRTC). Loaded only when someone starts or joins a crew. */
export async function openRoom(code: string): Promise<Transport> {
  const { joinRoom } = await import('trystero');
  // for tests on one machine: a relay on this computer only
  const own = new URLSearchParams(location.search).get('relay'), urls = own && /^ws:\/\/localhost:\d+$/.test(own) ? [own] : undefined;
  const room = joinRoom({ appId: APP_ID, password: code, identity: 'none', rtcConfig: { iceServers: urls ? [] : ICE }, ...(urls && { relayConfig: { urls } }) }, `hl-${code}`);
  const wire = room.makeAction<string>('m');
  // keep what arrives until the session has its handlers in place
  let early: (() => void)[] | null = [];
  const pass = (f: () => void) => { if (early) early.push(f); else f(); };
  wire.onMessage((d, c) => { let m: unknown; try { m = JSON.parse(d); } catch { return; } pass(() => t.onMessage(m, c.peerId)); });
  room.onPeerJoin(c => pass(() => t.onJoin(c.peerId))); room.onPeerLeave(c => pass(() => t.onLeave(c.peerId)));
  const t: Transport = {
    selfId: (await room.getSelf()).peerId, onMessage: () => {}, onJoin: () => {}, onLeave: () => {},
    send(msg, to) { void wire.send(JSON.stringify(msg), to ? { target: to } : undefined).catch(() => { /* that peer has just gone */ }); },
    leave() { void room.leave(); },
  };
  setTimeout(() => { const all = early!; early = null; for (const f of all) f(); }, 0);
  return t;
}

/** Five characters without look-alikes (no 0/O, 1/I/L). */
const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newCode = () => [...crypto.getRandomValues(new Uint8Array(5))].map(b => CHARS[b % CHARS.length]).join('');
export const cleanCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
