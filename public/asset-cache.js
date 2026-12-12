const assets = new URL('assets/', self.registration.scope);
const cacheName = `kore-dhc-assets:${self.registration.scope}`;
const maxEntries = 80;

self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

async function rememberAsset(cache, request, response) {
  await cache.put(request, response);
  const entries = await cache.keys();
  const overflow = entries.length - maxEntries;
  if (overflow > 0) await Promise.all(entries.slice(0, overflow).map((entry) => cache.delete(entry)));
}

async function loadAsset(event) {
  const { request } = event;
  let cache;
  try {
    cache = await caches.open(cacheName);
    const saved = await cache.match(request);
    if (saved) return saved;
  } catch {
    // Fall back to the network if the browser has restricted storage.
  }

  const response = await fetch(request);
  if (cache && response.ok) {
    event.waitUntil(rememberAsset(cache, request, response.clone()).catch(() => {}));
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  // Keep HTML and unversioned files on the regular network path.
  if (request.method !== 'GET' || request.headers.has('range') ||
      url.origin !== assets.origin || !url.pathname.startsWith(assets.pathname) ||
      !/-[\w-]{8}\.[\w]+$/.test(url.pathname)) return;

  event.respondWith(loadAsset(event));
});
