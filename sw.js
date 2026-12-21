/* Funciona sin internet: guarda la app (no tus datos: esos viven en IndexedDB) y las calles del mapa que ya viste. */
const VERSION = 'remates-v14';
const APP = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './vendor/leaflet/leaflet.js', './vendor/leaflet/leaflet.css'];
const MAPA = 'remates-mapa';

self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(APP)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== MAPA && k !== 'remates-compartido').map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // "Compartir → Remates" desde WhatsApp/Drive: el archivo llega aquí, se guarda un momento y la app lo abre
  if (e.request.method === 'POST' && url.pathname.endsWith('/compartir')) {
    e.respondWith((async () => {
      try {
        const datos = await e.request.formData();
        const f = datos.get('archivo');
        if (f) await (await caches.open('remates-compartido')).put('archivo', new Response(f));
      } catch (err) {}
      return Response.redirect(new URL('./?compartido=1', self.registration.scope).href, 303);
    })());
    return;
  }
  if (e.request.method !== 'GET') return;
  if (url.hostname.endsWith('tile.openstreetmap.org')) {          // calles del mapa: se guardan las que ya viste (máx. 1500)
    e.respondWith(caches.open(MAPA).then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      try {
        const r = await fetch(e.request);
        if (r.ok || r.type === 'opaque') {
          c.put(e.request, r.clone());
          c.keys().then(ks => { if (ks.length > 1500) ks.slice(0, ks.length - 1500).forEach(k => c.delete(k)); });
        }
        return r;
      } catch (err) { return hit || Response.error(); }
    }));
    return;
  }
  if (url.origin === location.origin) {                           // la app: primero la red (para recibir arreglos), si no hay, la guardada
    e.respondWith(fetch(e.request).then(r => {
      if (r.ok) caches.open(VERSION).then(c => c.put(e.request, r.clone()));
      return r;
    }).catch(() => caches.match(e.request).then(h => h || caches.match('./index.html'))));
  }
});
