```javascript
const CACHE_NAME = 'produtor-textual-v5';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json'
];

// Gera um ícone PNG válido em tempo de execução para o Android reconhecer o PWA como instalável (WebAPK)
async function generatePngIconResponse(size) {
  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(size, size);
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#4f46e5');
    grad.addColorStop(0.5, '#7c3aed');
    grad.addColorStop(1, '#ec4899');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const pad = size * 0.2;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(pad, pad * 0.9, size * 0.52, size * 0.64, size * 0.06);
    ctx.fill();

    ctx.fillStyle = '#a5b4fc';
    ctx.fillRect(pad + size * 0.08, pad + size * 0.1, size * 0.28, size * 0.035);
    ctx.fillRect(pad + size * 0.08, pad + size * 0.18, size * 0.34, size * 0.035);
    ctx.fillRect(pad + size * 0.08, pad + size * 0.26, size * 0.24, size * 0.035);

    ctx.save();
    ctx.translate(size * 0.66, size * 0.62);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-size * 0.06, -size * 0.22, size * 0.12, size * 0.36);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(-size * 0.06, size * 0.14);
    ctx.lineTo(size * 0.06, size * 0.14);
    ctx.lineTo(0, size * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const blob = await canvas.convertToBlob({ type: 'image/png' });
    return new Response(blob, {
      headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000' }
    });
  }
  return fetch('./index.html');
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
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.pathname.endsWith('icon-192.png')) {
    event.respondWith(generatePngIconResponse(192));
    return;
  }
  if (url.pathname.endsWith('icon-512.png')) {
    event.respondWith(generatePngIconResponse(512));
    return;
  }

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
