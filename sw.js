const prefix = 'waifu-arena-' + self.registration.scope;
const cacheName = prefix + version;
self.addEventListener('install', event => {
    event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)));
});
self.addEventListener('activate', event => {
    event.waitUntil(caches.keys().then(keys => Promise.all(
        keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key))
    )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
    const { request } = event;
    if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
    const url = new URL(request.url);
    const key = url.pathname === new URL(self.registration.scope).pathname ? 'index.html' : request;
    event.respondWith(caches.open(cacheName).then(async cache =>
        await cache.match(key, {ignoreSearch:true}) || fetch(request)
    ));
});
