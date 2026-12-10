const CACHE_NAME = 'kids-menu-pwa-v1';
const IMAGES = ['./images/dish_01.jpg', './images/dish_02.jpg', './images/dish_03.jpg', './images/dish_04.jpg', './images/dish_05.jpg', './images/dish_06.jpg', './images/dish_07.jpg', './images/dish_08.jpg', './images/dish_09.jpg', './images/dish_10.jpg', './images/dish_11.jpg', './images/dish_12.jpg', './images/dish_13.jpg', './images/dish_14.jpg', './images/dish_15.jpg', './images/dish_16.jpg', './images/dish_17.jpg', './images/dish_18.jpg', './images/dish_19.jpg', './images/dish_20.jpg', './images/dish_21.jpg', './images/dish_22.jpg'];
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  ...IMAGES
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});
