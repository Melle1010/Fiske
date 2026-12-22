// Service worker för Fiske: hämtar alltid det senaste från nätet och
// sparar en kopia, så att spelet ändå startar om nätet är borta.
const CACHE = 'fiske-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Spelets egna filer kontrolleras alltid mot servern. Annars kan webbläsaren blanda nya och upp till 10 minuter gamla filer
  // precis efter en uppdatering, och då passar de inte ihop (så fastnade båten 2026-12-22). Oförändrade filer hämtas inte om.
  const url = new URL(e.request.url), egen = url.origin === location.origin;
  // uppdatering.js kollar om det finns en ny version. De svaren ska aldrig komma från kopian, och inte sparas där bland den gamla versionens filer.
  if (egen && e.request.cache === 'no-store' && !url.pathname.endsWith('/live.json')) return;
  const namn = egen ? url.origin + url.pathname : e.request;   // utan ?v=..., så att bara den senaste versionen sparas
  e.respondWith(
    fetch(e.request, egen ? { cache: 'no-cache' } : {}).then(svar => {
      if (svar.ok || svar.type === 'opaque') {
        const kopia = svar.clone();
        caches.open(CACHE).then(c => c.put(namn, kopia));
      }
      return svar;
    }).catch(() => caches.match(namn).then(s => s || Response.error()))
  );
});
