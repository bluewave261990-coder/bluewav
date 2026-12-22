// Blue Waves Music Studio — Safe Minimal PWA Service Worker
// Strictly avoids caching APIs, auth sessions, private documents, or financial records.
const CACHE_NAME = 'blue-waves-shell-v1';
const OFFLINE_ASSETS = ['/manifest.json', '/icons/blue-waves-mark.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(OFFLINE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // NEVER cache API routes, auth callbacks, portals, or signed media URLs
  if (
    url.origin !== self.location.origin ||
    url.pathname.startsWith('/api/') ||
    url.pathname.includes('/admin') ||
    url.pathname.includes('/student') ||
    url.pathname.includes('/faculty-portal') ||
    url.pathname.includes('/parent') ||
    url.pathname.includes('/client') ||
    url.pathname.includes('/login')
  ) {
    return;
  }

  event.respondWith(
    fetch(request).catch(async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      return new Response(
        '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline — Blue Waves</title><style>body{background:#080D18;color:#fff;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center}a{color:#00D4FF}</style></head><body><div><h1>You are currently offline</h1><p>Blue Waves Music Studio needs an internet connection to load this page. Please reconnect and try again.</p><p><a href="/">Retry Home</a></p></div></body></html>',
        { headers: { 'Content-Type': 'text/html; charset=utf-8' }, status: 503 }
      );
    })
  );
});
