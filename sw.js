const CACHE_NAME = 'kids-menu-pwa-v4';
const IMAGES = Array.from({length:31}, (_, i) => `./images/dish_${String(i + 1).padStart(2, '0')}.jpg`);
const CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

// 逐个缓存：单张图缺失（404）不会导致整个安装失败
async function precache() {
  const cache = await caches.open(CACHE_NAME);
  const all = [...CORE, ...IMAGES];
  await Promise.all(all.map(async (url) => {
    try {
      const res = await fetch(url, { cache: 'reload' });
      if (res && res.ok) await cache.put(url, res);
    } catch (e) { /* 忽略单张失败 */ }
  }));
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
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
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // 站内资源：缓存优先
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match('./index.html')))
    );
    return;
  }

  // 外链图片（备用图床）：用完就存，断网也能看
  if (request.destination === 'image') {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => Response.error()))
    );
  }
});
