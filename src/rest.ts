// The harbour bell: after a long stretch of play it suggests a break. It never stops the game, and can be switched off.
export const CHOICES = [0, 60, 90, 120], USUAL = 90;
/** This long away from the game counts as a break (minutes). */
const AWAY = 10;
export interface Played { s: number; /** when it was last counted, ms */ at: number }
export class Rest {
  private s = 0; private at = 0;
  constructor(public limit = USUAL, was: string | null = null) { try { const p = JSON.parse(was ?? ''); if (Number.isFinite(p.s) && Number.isFinite(p.at) && p.s >= 0) { this.s = p.s; this.at = p.at; } } catch { /* first visit */ } }
  /** Count dt seconds of play; true when the bell should ring. */
  tick(dt: number, now: number): boolean {
    if (now - this.at > AWAY * 60000) this.s = 0;
    this.at = now; this.s += dt;
    if (!this.limit || this.s < this.limit * 60) return false;
    this.s = 0; return true;
  }
  get minutes() { return this.s / 60; }
  save(): string { return JSON.stringify({ s: Math.round(this.s), at: this.at } satisfies Played); }
}
export const readLimit = (text: string | null) => (text !== null && CHOICES.includes(Number(text)) ? Number(text) : USUAL);
