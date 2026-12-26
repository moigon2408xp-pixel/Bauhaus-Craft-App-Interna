const CACHE_NAME = 'bauhaus-craft-v5.2.0';
const STATIC_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './app_ext.js',
  './logo_bauhaus.jpg',
  './icon-192.png',
  './icon-512.png',
  './manifest.webmanifest'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(STATIC_ASSETS.map((asset) => cache.add(asset).catch(() => {})))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.action === 'skipWaiting') {
    self.skipWaiting();
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const orderId = (event.notification && event.notification.data && event.notification.data.orderId) || '';
  const targetUrl = (event.notification && event.notification.data && event.notification.data.url) || './';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsList) => {
      for (const client of clientsList) {
        if ('focus' in client) {
          client.focus();
          if (orderId) {
            try { client.postMessage({ action: 'open_order_bitacora', orderId }); } catch (e) {}
          }
          return;
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  if (req.url.includes('workers.dev') || req.url.includes('script.google.com') || req.url.includes('dolarapi.com') || req.url.includes('er-api.com')) {
    event.respondWith(
      fetch(req).catch(() => new Response(JSON.stringify({ ok: false, offline: true }), {
        headers: { 'Content-Type': 'application/json' }
      }))
    );
    return;
  }

  // Network-First con tiempo límite (6s) y respaldo en caché para aplicar actualizaciones al instante sin colgar
  event.respondWith(
    (function () {
      const networkPromise = fetch(req, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return res;
        });

      const timeoutFallback = new Promise((resolve, reject) => {
        setTimeout(() => {
          caches.match(req).then((cached) => {
            if (cached) resolve(cached);
            else reject(new Error('network_timeout_no_cache'));
          });
        }, 6000);
      });

      return Promise.race([networkPromise, timeoutFallback]).catch(() =>
        networkPromise.catch(() => caches.match(req))
      );
    })()
  );
});
