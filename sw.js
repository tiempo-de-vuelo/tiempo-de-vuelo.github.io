// Service worker: guarda la app en caché para que funcione sin conexión.
// Subí VERSION cada vez que cambien los archivos para que los teléfonos descarguen la nueva versión.
const VERSION = 'v29';
const CACHE = `servicio378-${VERSION}`;
const ARCHIVOS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './js/app.js',
  './js/rules.js',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  // cache: 'reload' evita guardar copias viejas de la caché HTTP (GitHub Pages usa max-age=600).
  event.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ARCHIVOS.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Chequeo diario en segundo plano (solo Android/Chrome con la app instalada).
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'actualizar-app') event.waitUntil(self.registration.update());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  // Solo la app propia sale de la caché; el contador externo va directo a la red.
  if (new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => cached || fetch(event.request)),
  );
});
