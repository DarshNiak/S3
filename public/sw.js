// Offline copy. The page is asked of the server first (so updates arrive); built files have unique names and come from the copy.
// Other games on this address keep their own copies: only names starting with "harbour-lights-" are ever touched here.
const PREFIX = 'harbour-lights-';
const CACHE = PREFIX + (new URL(location.href).searchParams.get('v') || '0');
self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE), res = await fetch('./', { cache: 'no-cache' });
  if (!res.ok) throw new Error('page not available');
  const files = [...(await res.clone().text()).matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map(m => m[1]);
  await cache.put('./', res);
  await cache.addAll(files);
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('/version.json')) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (req.mode === 'navigate') {
      try { const res = await fetch(req.url, { cache: 'no-cache' }); if (res.ok) await cache.put('./', res.clone()); return res; }
      catch (err) { const hit = await cache.match('./'); if (hit) return hit; throw err; }
    }
    const hit = await cache.match(req); if (hit) return hit;
    const res = await fetch(req); if (res.ok) await cache.put(req, res.clone()); return res;
  })());
});
