# Remates — app del celular

App web instalable (PWA). Lee el archivo que crea el programa del computador
(**Mis remates → 📱 Para el celular**) y lo guarda **solo en el teléfono** (IndexedDB).

- Sin cuentas, sin servidor, sin rastreadores. La página solo puede comunicarse con su propio sitio
  (Content-Security-Policy `connect-src 'self'`); las imágenes del mapa vienen de OpenStreetMap.
- El archivo no trae nombres de las partes del proceso (ver `movil_export.py` en el programa).
- Funciona sin internet después de abrirla una vez (`sw.js`).

Archivos: `index.html` (toda la app), `manifest.webmanifest`, `sw.js`, íconos y `vendor/leaflet` (mapa, licencia BSD-2).
