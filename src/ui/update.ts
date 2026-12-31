// Each build publishes version.json beside the page. When it is newer than this page, offer a refresh.
import { VERSION } from '../config';

export function isNewer(a: string, b: string): boolean {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}
export function watchUpdates(show: () => void) {
  const check = async () => {
    try {
      const r = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
      const v = r.ok ? (await r.json()).version : null;
      if (typeof v === 'string' && isNewer(v, VERSION)) show();
    } catch { /* offline */ }
  };
  setTimeout(check, 5000); setInterval(check, 5 * 60_000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void check(); });
}
