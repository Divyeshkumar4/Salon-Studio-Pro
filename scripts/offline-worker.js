// Each worker installs a complete, versioned set of static application files.
const prefix = 'salon-app-';
const version = '__VERSION__';
const name = prefix + version;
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
            (path === '/index.html' && !(await response.text()).includes(`name="salon-build" content="${version}"`)) ||
            (path !== '/index.html' && /text\/html/i.test(type))) {
          throw new Error('Incomplete offline build');
        }
      }
    } catch (error) {
      await caches.delete(name);
      throw error;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // An open checkout may still need a lazy chunk from the previous build.
    const previous = (await caches.keys()).filter(key => key.startsWith(prefix) && key !== name);
    await Promise.all(previous.slice(0, -1).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'salon-build') event.source?.postMessage({ type: 'salon-build', version });
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      request.headers.has('authorization') || url.search) return;
  const path = request.mode === 'navigate' && url.pathname === '/' ? '/index.html' : url.pathname;
  if (!files.has(path)) {
    // Never serve an older document, API response or unversioned public file.
    if (!/^\/assets\/[\w.-]+\.(js|css|woff2)$/.test(path)) return;
    event.respondWith((async () => {
      for (const key of await caches.keys()) {
        if (!key.startsWith(prefix) || key === name) continue;
        const asset = await caches.match(request, { cacheName: key });
        if (asset) return asset;
      }
      return fetch(request);
    })());
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(name);
    return await cache.match(path) || fetch(request);
  })());
});
