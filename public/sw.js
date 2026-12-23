// Lets the tablet app and the administration open without internet. Data from the server is never stored here.
const CACHE = 'gk-apps-v2';
const PAGES = ['/tablet.html', '/verwaltung.html'];
const IMAGES = ['/logo.png', '/icon-192.png', '/icon-512.png'];

// Stores the pages together with the scripts and styles they name, so the first start without internet works too.
async function prepare(cache) {
  await cache.addAll([...PAGES, ...IMAGES]);
  const html = await Promise.all(PAGES.map(async (p) => (await cache.match(p)).text()));
  await cache.addAll([...new Set(html.join('').match(/\/assets\/[\w.-]+\.(?:js|css)/g))]);
}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then(prepare).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

async function newestFirst(request, key) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(request);
    if (res.ok && !res.redirected) await cache.put(key, res.clone());
    return res;
  } catch (err) {
    const old = await cache.match(key);
    if (old) return old;
    throw err;
  }
}

async function storedFirst(request) {
  const cache = await caches.open(CACHE);
  const old = await cache.match(request, { ignoreVary: true });
  if (old) return old;
  const res = await fetch(request);
  if (res.ok) await cache.put(request, res.clone());
  return res;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    const page = PAGES.find((p) => url.pathname === p || url.pathname === p.replace('.html', ''));
    if (page) event.respondWith(newestFirst(request, page));
  } else if (IMAGES.includes(url.pathname)) event.respondWith(newestFirst(request, url.pathname));
  else if (/^\/assets\/.+\.(js|css|woff2?)$/.test(url.pathname)) event.respondWith(storedFirst(request)); // these names change with every version
});
