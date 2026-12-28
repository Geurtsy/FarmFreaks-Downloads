const scope = new URL(self.registration.scope);
const cachePrefix = `farm-freaks-${scope.pathname}-`;
const version = `${cachePrefix}${"b6cd7112590562d6"}`;
const entry = new URL('index.html', scope).href;
const assets = new Set(["farm-icon-192.png","farm-icon-512.png","index.html","manifest.webmanifest"].map((asset) => new URL(asset, scope).href));

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(version).then((cache) => cache.addAll([...assets])));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(cachePrefix) && key !== version).map((old) => caches.delete(old)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  const asset = event.request.mode === 'navigate' && url.href === scope.href ? entry : url.href;
  if (!assets.has(asset)) return;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    return await cache.match(asset) ?? await fetch(event.request);
  })());
});
