const CACHE = 'jomaa-games-v14';
const ASSETS = [
  './',
  './index.html',
  './app.css',
  './app.js',
  './balloons.js',
  './runner.js',
  './sfx.js',
  './world/sky.svg',
  './world/far.svg',
  './world/mid.svg',
  './world/near.svg',
  './manifest.webmanifest',
  './photos/zizo.jpg',
  './photos/zizo-run.png',
  './photos/flafelo.jpg',
  './photos/zaqzouq.jpg',
  './photos/batbout.jpg',
  './photos/hamada.jpg',
  './photos/salma.jpg',
  './photos/qirdo.jpg',
  './photos/rohroh.jpg',
  './photos/zaqzouq-art.jpg',
  './photos/zaqzouq-poster.jpg',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS.map((path) => new Request(path, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
          return response;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});
