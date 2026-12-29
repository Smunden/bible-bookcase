// Newest version when online, saved copy when offline.
// The bible-track- prefix keeps this separate from other apps on the same github.io address.
const CACHE = 'bible-track-2';
const FILES = ['./', 'style.css', 'app.js', 'manifest.webmanifest', 'sans-500.woff2', 'sans-800.woff2', 'serif-800.woff2', 'logo-navy.svg', 'logo-white.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('bible-track-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const r = await fetch(e.request, { cache: 'no-cache' });
      if (r.ok) e.waitUntil(cache.put(e.request, r.clone()));
      return r;
    } catch (err) {
      return (await cache.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await cache.match('./')) || Response.error();
    }
  })());
});
