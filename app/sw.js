const scope = new URL(self.registration.scope);
const cachePrefix = `farm-freaks-${scope.pathname}-`;
const version = `${cachePrefix}${"322950330af8a7df"}`;
const entry = new URL('index.html', scope).href;
const assets = new Set(["assets/dist-BLm7Vzq0.js","assets/dm-sans-latin-ext-wght-normal-BOFOeGcA.woff2","assets/dm-sans-latin-wght-normal-Xz1IZZA0.woff2","assets/index-BK1t63jZ.js","assets/index-Cxz6_N0s.css","assets/payroll-landscape-DlAquZkK.svg","assets/web-CIsRcEDx.js","assets/web-DgwupTeE.js","farm-icon-192.png","farm-icon-512.png","farm-icon.svg","index.html","manifest.webmanifest","paddock-hen.webp"].map((asset) => new URL(asset, scope).href));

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
