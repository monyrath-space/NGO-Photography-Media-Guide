/* Same-origin runtime cache for the GitHub Pages app shell and bounded guide images. */
const SHELL_CACHE = 'ngo-photography-guide-shell-v2';
const IMAGE_CACHE = 'ngo-photography-guide-images-v1';
const MAX_CACHED_IMAGES = 60;

function isImageRequest(request, url) {
  return (
    request.destination === 'image' ||
    /\.(?:png|jpe?g|webp|avif|gif|svg)$/i.test(url.pathname)
  );
}

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const excess = keys.length - maxEntries;
  await Promise.all(keys.slice(0, excess).map((key) => cache.delete(key)));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.add(new URL('./', self.registration.scope).href))
      .catch(() => undefined)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== IMAGE_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/__/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            void caches.open(SHELL_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(
          async () =>
            (await caches.match(request, { ignoreSearch: true })) ||
            caches.match(new URL('./', self.registration.scope).href)
        )
    );
    return;
  }

  const targetCache = isImageRequest(request, url) ? IMAGE_CACHE : SHELL_CACHE;

  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request).then((response) => {
          if (response.ok && response.type === 'basic') {
            const copy = response.clone();
            void caches.open(targetCache).then(async (cache) => {
              await cache.put(request, copy);
              if (targetCache === IMAGE_CACHE) {
                await trimCache(IMAGE_CACHE, MAX_CACHED_IMAGES);
              }
            });
          }
          return response;
        })
    )
  );
});
