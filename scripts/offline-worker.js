// Vite supplies a version and an exact list of static files. Keep the previous
// worker active until open tabs close, so a deploy cannot interrupt checkout.
const prefix = 'salon-app-';
const name = prefix + '__VERSION__';
const files = new Set(__FILES__);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(name);
    // Check MIME types before accepting a build. Hosts sometimes return the
    // SPA fallback HTML with HTTP 200 for a missing JS file.
    try {
      await cache.addAll([...files].map(path => new Request(path, { cache: 'reload', credentials: 'omit', redirect: 'error' })));
      for (const path of files) {
        const response = await cache.match(path);
        const type = response?.headers.get('content-type') || '';
        if (!response?.ok || (path.endsWith('.js') && !/javascript/i.test(type)) ||
            (path.endsWith('.css') && !/text\/css/i.test(type)) ||
            (path !== '/index.html' && /text\/html/i.test(type))) {
          throw new Error('Incomplete offline build');
        }
      }
    } catch (error) {
      await caches.delete(name);
      throw error;
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== name).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      request.headers.has('authorization') || url.search) return;
  const path = request.mode === 'navigate' && url.pathname === '/' ? '/index.html' : url.pathname;
  if (!files.has(path)) return;
  event.respondWith((async () => {
    const cache = await caches.open(name);
    return await cache.match(path) || fetch(request);
  })());
});
