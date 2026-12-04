```javascript
const CACHE_NAME = 'produtor-textual-v11';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json'
];

// Gera um arquivo PNG moderno e detalhado em bytes para o ícone da área de trabalho
function createModernAppIconPng(width, height) {
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    crcTable[n] = c;
  }

  function crc32(buf) {
    let crc = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function adler32(buf) {
    let a = 1, bVal = 0;
    for (let i = 0; i < buf.length; i++) {
      a = (a + buf[i]) % 65521;
      bVal = (bVal + a) % 65521;
    }
    return ((bVal << 16) | a) >>> 0;
  }

  function makeChunk(type, data) {
    const typeBytes = new TextEncoder().encode(type);
    const chunk = new Uint8Array(8 + data.length + 4);
    const view = new DataView(chunk.buffer);
    view.setUint32(0, data.length, false);
    chunk.set(typeBytes, 4);
    chunk.set(data, 8);
    const crcInput = new Uint8Array(4 + data.length);
    crcInput.set(typeBytes, 0);
    crcInput.set(data, 4);
    view.setUint32(8 + data.length, crc32(crcInput), false);
    return chunk;
  }

  function isInsideRoundedRect(px, py, rx, ry, rw, rh, rad) {
    if (px < rx || px > rx + rw || py < ry || py > ry + rh) return false;
    const cx = Math.max(rx + rad, Math.min(px, rx + rw - rad));
    const cy = Math.max(ry + rad, Math.min(py, ry + rh - rad));
    const dx = px - cx;
    const dy = py - cy;
    return (dx * dx + dy * dy) <= rad * rad;
  }

  const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdrData = new Uint8Array(13);
  const ihdrView = new DataView(ihdrData.buffer);
  ihdrView.setUint32(0, width, false);
  ihdrView.setUint32(4, height, false);
  ihdrData[8] = 8; // bit depth
  ihdrData[9] = 2; // RGB
  const ihdrChunk = makeChunk('IHDR', ihdrData);

  const rowLen = 1 + width * 3;
  const rawData = new Uint8Array(rowLen * height);

  for (let y = 0; y < height; y++) {
    const rowStart = y * rowLen;
    rawData[rowStart] = 0;
    const ny = y / height;

    for (let x = 0; x < width; x++) {
      const idx = rowStart + 1 + x * 3;
      const nx = x / width;

      // Degradê diagonal moderno (Índigo -> Violeta -> Rosa)
      const t = (nx + ny) * 0.5;
      let r = Math.round(67 + (219 - 67) * t);
      let g = Math.round(56 + (39 - 56) * t);
      let b = Math.round(202 + (119 - 202) * t);

      // Sombra projetada da folha
      if (isInsideRoundedRect(nx, ny, 0.21, 0.18, 0.48, 0.68, 0.08)) {
        r = Math.round(r * 0.65);
        g = Math.round(g * 0.65);
        b = Math.round(b * 0.65);
      }

      // Folha branca com cantos arredondados
      if (isInsideRoundedRect(nx, ny, 0.18, 0.15, 0.48, 0.68, 0.08)) {
        r = 255; g = 255; b = 255;

        // Barra título índigo no topo da folha
        if (isInsideRoundedRect(nx, ny, 0.24, 0.24, 0.22, 0.045, 0.02)) {
          r = 99; g = 102; b = 241;
        }
        // Linhas pautadas da redação
        if (isInsideRoundedRect(nx, ny, 0.24, 0.35, 0.34, 0.035, 0.015) ||
            isInsideRoundedRect(nx, ny, 0.24, 0.44, 0.34, 0.035, 0.015) ||
            isInsideRoundedRect(nx, ny, 0.24, 0.53, 0.24, 0.035, 0.015) ||
            isInsideRoundedRect(nx, ny, 0.24, 0.62, 0.29, 0.035, 0.015)) {
          r = 203; g = 213; b = 225;
        }
      }

      // Lápis dourado-laranja inclinado à direita
      const u = (nx - 0.62) * 0.707 + (ny - 0.56) * 0.707;
      const v = -(nx - 0.62) * 0.707 + (ny - 0.56) * 0.707;
      if (Math.abs(v) < 0.065 && u > -0.22 && u < 0.22) {
        if (u > 0.15) {
          // Ponta do lápis
          r = 30; g = 27; b = 75;
        } else {
          // Corpo dourado/coral do lápis
          r = 251; g = 191; b = 36;
        }
      }

      // Brilho/estrela circular no canto superior direito
      const dxStar = nx - 0.80;
      const dyStar = ny - 0.22;
      if ((dxStar * dxStar + dyStar * dyStar) < 0.0028) {
        r = 253; g = 224; b = 71;
      }

      rawData[idx] = r;
      rawData[idx + 1] = g;
      rawData[idx + 2] = b;
    }
  }

  const blocks = [];
  blocks.push(new Uint8Array([0x78, 0x01]));
  let offset = 0;
  while (offset < rawData.length) {
    const len = Math.min(65535, rawData.length - offset);
    const isLast = (offset + len) >= rawData.length ? 1 : 0;
    const header = new Uint8Array(5);
    header[0] = isLast;
    header[1] = len & 0xff;
    header[2] = (len >>> 8) & 0xff;
    const nlen = (~len) & 0xffff;
    header[3] = nlen & 0xff;
    header[4] = (nlen >>> 8) & 0xff;
    blocks.push(header);
    blocks.push(rawData.subarray(offset, offset + len));
    offset += len;
  }
  const adlerBytes = new Uint8Array(4);
  new DataView(adlerBytes.buffer).setUint32(0, adler32(rawData), false);
  blocks.push(adlerBytes);

  const totalZlibLen = blocks.reduce((acc, bItem) => acc + bItem.length, 0);
  const zlibData = new Uint8Array(totalZlibLen);
  let pos = 0;
  for (const bItem of blocks) {
    zlibData.set(bItem, pos);
    pos += bItem.length;
  }

  const idatChunk = makeChunk('IDAT', zlibData);
  const iendChunk = makeChunk('IEND', new Uint8Array(0));

  const finalPng = new Uint8Array(signature.length + ihdrChunk.length + idatChunk.length + iendChunk.length);
  let p = 0;
  finalPng.set(signature, p); p += signature.length;
  finalPng.set(ihdrChunk, p); p += ihdrChunk.length;
  finalPng.set(idatChunk, p); p += idatChunk.length;
  finalPng.set(iendChunk, p);
  return finalPng;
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
  if (url.pathname.endsWith('/icon-192.png')) {
    const pngBytes = createModernAppIconPng(192, 192);
    event.respondWith(new Response(pngBytes, { headers: { 'Content-Type': 'image/png' } }));
    return;
  }
  if (url.pathname.endsWith('/icon-512.png')) {
    const pngBytes = createModernAppIconPng(512, 512);
    event.respondWith(new Response(pngBytes, { headers: { 'Content-Type': 'image/png' } }));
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
