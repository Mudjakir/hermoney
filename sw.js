// HerMoney service worker: mode offline + notifikasi push
const VER = 'hm-v1';
const CROSS = ['esm.sh', 'fonts.googleapis.com', 'fonts.gstatic.com'];   // pustaka dan font disimpan agar bisa offline

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VER) await caches.delete(k);
    await self.clients.claim();
  })());
});

const withTimeout = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('supabase.co')) return;            // data selalu langsung ke server

  const same = url.origin === self.location.origin;
  if (same) {
    // utamakan versi terbaru dari internet, cadangan dari simpanan
    e.respondWith((async () => {
      const cache = await caches.open(VER);
      try {
        const res = await withTimeout(fetch(req), 5000);
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      } catch (_) {
        const hit = await cache.match(req, { ignoreSearch: true });
        if (hit) return hit;
        if (req.mode === 'navigate') { const idx = await cache.match('index.html', { ignoreSearch: true }) || await cache.match('./', { ignoreSearch: true }); if (idx) return idx; }
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      }
    })());
    return;
  }
  if (CROSS.some((h) => url.hostname === h || url.hostname.endsWith('.' + h))) {
    // pustaka/font: pakai simpanan dulu, perbarui di latar belakang
    e.respondWith((async () => {
      const cache = await caches.open(VER);
      const hit = await cache.match(req);
      const net = fetch(req).then((res) => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; }).catch(() => null);
      return hit || (await net) || new Response('', { status: 504 });
    })());
  }
});

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'HerMoney', {
    body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.tag || undefined, renotify: !!d.tag, data: { url: d.url || './' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if (c.url.startsWith(self.registration.scope)) { await c.focus(); if ('navigate' in c) try { await c.navigate(target); } catch (_) {} return; } }
    await self.clients.openWindow(target);
  })());
});
