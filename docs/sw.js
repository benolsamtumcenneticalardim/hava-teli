// Buyuk el tanima dosyalari bir kez iner; gerisi once internetten, yoksa saklanandan gelir.
const AD = 'hava-teli-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(a => a.startsWith('hava-teli-') && a !== AD).map(a => caches.delete(a)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const d = await caches.open(AD), al = async () => { const c = await fetch(e.request); if (c.ok) e.waitUntil(d.put(e.request, c.clone())); return c; };
    if (u.pathname.includes('/el/')) return await d.match(e.request) || al();
    try { return await al(); } catch (h) { return await d.match(e.request, { ignoreSearch: true }) || Promise.reject(h); }
  })());
});
