/* Funciona sin internet: guarda la app (no tus datos: esos viven en IndexedDB) y las calles del mapa que ya viste. */
const VERSION = 'remates-v1';
const APP = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './vendor/leaflet/leaflet.js', './vendor/leaflet/leaflet.css'];
const MAPA = 'remates-mapa';

self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(APP)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== MAPA).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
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
