const CACHE = 'miau-bit-corrida3d-v9';
const FILES = ['./', './index.html', './jogo3d.js', './acesso.js', './manifest.webmanifest', '../grande-aventura/karts.js', '../grande-aventura/oficina.html', '../grande-aventura/oficina.css', '../grande-aventura/oficina.js'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(path => new Request(new URL(path, self.location.href), {cache: 'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('miau-bit-corrida3d-') && name !== CACHE).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return await cache.match(event.request) || fetch(event.request);
  })());
});
