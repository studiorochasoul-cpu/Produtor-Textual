```javascript
const CACHE_NAME = 'produtor-textual-v7';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json'
];

// PNGs válidos em Base64 servidos via HTTP pelo Service Worker para habilitar o instalador nativo WebAPK do Android
const ICON_192_B64 = "iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwHAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAJYSURBVHhe7dAxAQAgEAMBwfmHBlK8dGCAvW0z8z1mP9uBbwIJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAom2B/8mAgmT5+23AAAAAElFTkSuQmCC";
const ICON_512_B64 = "iVBORw0KGgoAAAANSUhEUgAAAgAAAAIACAYAAAD0eNT6AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAPVSURBVHhe7dAxAQAgEAMBwfmHBlK8dGCAvW0z8z1mP9uBbwIJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAokECQKJBAkCiQQJAom2B/8mAgmT5+23AAAAAElFTkSuQmCC";

function base64ToPngResponse(b64) {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Response(bytes, {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000'
    }
  });
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  if (url.pathname.endsWith('/icon-192.png')) {
    event.respondWith(base64ToPngResponse(ICON_192_B64));
    return;
  }

  if (url.pathname.endsWith('/icon-512.png')) {
    event.respondWith(base64ToPngResponse(ICON_512_B64));
    return;
  }

  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        const responseClone = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseClone);
        });
        return networkResponse;
      })
      .catch(() => {
        return caches.match(event.request);
      })
  );
});
```
