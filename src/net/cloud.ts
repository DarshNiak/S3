// Sign-in and one saved text per player, over Firebase's plain web addresses (no library, so the page stays small).
import type { CloudConfig } from './cloud-config';

/** Names become addresses under a domain that is reserved for examples, so no stranger can ever receive a reset mail for one. */
const DOMAIN = 'harbour-lights.example.com';
export const NAME = /^[a-z0-9][a-z0-9_-]{2,15}$/, MIN_PASSWORD = 8;
export const cleanUser = (s: string) => s.trim().toLowerCase();
export type Answer = 'ok' | 'wrong' | 'taken' | 'busy' | 'offline' | 'closed';
export interface Doc { data: string; /** when it was written: a later write must name it */ at: string }
export interface Login { uid: string; name: string; refresh: string }
export interface Shelf { get(key: string): string | null; set(key: string, text: string | null): void }
/** The sign-in is no longer valid (password account removed elsewhere, for example). */
export class SignedOut extends Error {}

export class Cloud {
  login: Login | null = null;
  private id = ''; private until = 0; private auth: string; private tokens: string; private docs: string;
  constructor(private cfg: CloudConfig, private shelf: Shelf, private go: typeof fetch = (u, i) => fetch(u, i), private now = () => Date.now()) {
    this.auth = cfg.auth ?? 'https://identitytoolkit.googleapis.com/v1'; this.tokens = cfg.token ?? 'https://securetoken.googleapis.com/v1';
    this.docs = `${cfg.store ?? 'https://firestore.googleapis.com/v1'}/projects/${cfg.projectId}/databases/(default)/documents`;
    try { const l = JSON.parse(shelf.get('login') ?? 'null'); if (l?.uid && l.name && l.refresh) this.login = { uid: String(l.uid), name: String(l.name), refresh: String(l.refresh) }; } catch { /* not signed in */ }
  }
  private async ask(url: string, init: RequestInit) { const r = await this.go(url, { ...init, signal: AbortSignal.timeout(15000) }); return { ok: r.ok, status: r.status, json: (await r.json().catch(() => ({}))) as any }; }
  private post(url: string, body: unknown) { return this.ask(`${url}?key=${this.cfg.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); }
  private keep(name: string, uid: string, id: string, refresh: string, seconds: unknown) { this.login = { uid, name, refresh }; this.id = id; this.until = this.now() + (Number(seconds) || 3600) * 1000 - 60000; this.shelf.set('login', JSON.stringify(this.login)); }

  /** Opens an existing account, or a new one. */
  async enter(name: string, password: string, fresh: boolean): Promise<Answer> {
    name = cleanUser(name);
    try {
      const r = await this.post(`${this.auth}/accounts:${fresh ? 'signUp' : 'signInWithPassword'}`, { email: `${name}@${DOMAIN}`, password, returnSecureToken: true });
      if (r.ok) { this.keep(name, r.json.localId, r.json.idToken, r.json.refreshToken, r.json.expiresIn); return 'ok'; }
      const why = String(r.json?.error?.message ?? '');
      return /EMAIL_EXISTS/.test(why) ? 'taken' : /EMAIL_NOT_FOUND|INVALID_PASSWORD|INVALID_LOGIN|USER_DISABLED/.test(why) ? 'wrong' : /TOO_MANY/.test(why) || r.status === 429 ? 'busy' : r.status >= 500 ? 'offline' : 'closed';
    } catch { return 'offline'; }
  }
  leave() { this.login = null; this.id = ''; this.until = 0; this.shelf.set('login', null); }

  private async token() {
    if (!this.login) throw new SignedOut();
    if (this.id && this.now() < this.until) return this.id;
    const l = this.login, r = await this.ask(`${this.tokens}/token?key=${this.cfg.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(l.refresh)}` });
    if (!r.ok) { if (/TOKEN_EXPIRED|USER_NOT_FOUND|USER_DISABLED|INVALID_REFRESH_TOKEN/.test(String(r.json?.error?.message))) { this.leave(); throw new SignedOut(); } throw new Error(`sign-in ${r.status}`); }
    this.keep(l.name, l.uid, r.json.id_token, r.json.refresh_token, r.json.expires_in); return this.id;
  }
  private name = () => `${this.docs.slice(this.docs.indexOf('/projects/') + 1)}/careers/${this.login!.uid}`;
  private async doc(method: string, body?: unknown) {
    const id = await this.token();
    return this.ask(body ? `${this.docs}:commit` : `${this.docs}/careers/${this.login!.uid}`, { method, keepalive: true, headers: { authorization: `Bearer ${id}`, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  }
  async read(): Promise<Doc | null> {
    const r = await this.doc('GET'); if (r.status === 404) return null;
    if (!r.ok) throw new Error(`read ${r.status}`);
    return { data: String(r.json.fields?.data?.stringValue ?? ''), at: String(r.json.updateTime) };
  }
  /** Writes over the document that was read (`at`), or makes it (null). False when someone else wrote in between. */
  async write(data: string, at: string | null): Promise<boolean> {
    await this.token();
    const r = await this.doc('POST', { writes: [{ update: { name: this.name(), fields: { data: { stringValue: data } } }, currentDocument: at ? { updateTime: at } : { exists: false } }] });
    if (r.ok) return true;
    if (r.status === 409 || r.status === 412 || /FAILED_PRECONDITION|ALREADY_EXISTS|ABORTED|NOT_FOUND/.test(String(r.json?.error?.status))) return false;
    throw new Error(`write ${r.status}`);
  }
  /** Removes the saved career and the account itself. The password is asked again. */
  async erase(password: string): Promise<Answer> {
    if (!this.login) return 'wrong';
    const a = await this.enter(this.login.name, password, false); if (a !== 'ok') return a;
    try {
      const d = await this.doc('DELETE'); if (!d.ok && d.status !== 404) return 'offline';
      const r = await this.post(`${this.auth}/accounts:delete`, { idToken: await this.token() }); if (!r.ok) return 'offline';
      this.leave(); return 'ok';
    } catch { return 'offline'; }
  }
}
