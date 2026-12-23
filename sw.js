// Lift Log service worker: works offline, picks up updates when online.
const CACHE = 'liftlog-v10';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'config.js', 'vendor/supabase.js',
  'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Fonts: use the saved copy, refresh it in the background.
  if (FONT_HOSTS.includes(url.hostname)) {
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }

  // Everything else from other sites (like the sync server) goes straight to the network.
  if (url.origin !== self.location.origin) return;

  // The app's own files: try the network briefly for the newest version, fall back to the saved copy.
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    // no-cache: always ask GitHub whether the file changed, so a new version shows on the next open.
    const net = fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' })).then(r => { if (r && r.ok) c.put(req, r.clone()); return r; });
    net.catch(() => {});
    const timer = new Promise(res => setTimeout(res, 3000));
    try {
      const r = await Promise.race([net, timer.then(() => null)]);
      if (r) return r;
    } catch (err) {}
    const hit = await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await c.match('index.html') : null);
    return hit || net;
  })());
});
