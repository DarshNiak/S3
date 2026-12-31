// Settings that make the game easier to see, hear and hold. They belong to the device, not to the career.
export type Hand = 'both' | 'left' | 'right';
export interface Comfort { /** 0 normal, 1 large, 2 larger */ text: number; /** less movement; null = as the device asks */ calm: boolean | null; clear: boolean; hand: Hand; /** sea and engine, signals, music: 0…1 */ vol: [number, number, number] }
export const SIZES = [1, 1.15, 1.3], VOLUMES = ['Sea and engine', 'Signals and tools', 'Music'];
export function readComfort(text: string | null): Comfort {
  let o: any = null; try { o = JSON.parse(text ?? 'null'); } catch { /* the usual */ }
  const v = (i: number) => { const n = o?.vol?.[i]; return typeof n === 'number' && n >= 0 && n <= 1 ? n : 1; };
  return { text: [0, 1, 2].includes(o?.text) ? o.text : 0, calm: typeof o?.calm === 'boolean' ? o.calm : null, clear: o?.clear === true, hand: ['left', 'right'].includes(o?.hand) ? o.hand : 'both', vol: [v(0), v(1), v(2)] };
}
