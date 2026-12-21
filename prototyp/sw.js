// Service worker för Fiske: hämtar alltid det senaste från nätet och
// sparar en kopia, så att spelet ändå startar om nätet är borta.
const CACHE = 'fiske-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(svar => {
      if (svar.ok || svar.type === 'opaque') {
        const kopia = svar.clone();
        caches.open(CACHE).then(c => c.put(e.request, kopia));
      }
      return svar;
    }).catch(() => caches.match(e.request).then(s => s || Response.error()))
  );
});
