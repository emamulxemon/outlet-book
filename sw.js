/* M/S Eunus Traders: keeps the app's own files so it opens fast; reports always come from the internet.
   It also shows the notifications sent by the app (Firebase Cloud Messaging). */
const C = 'ob-v7';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['./', './manifest.webmanifest', './icon-192.png']))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  /* always ask GitHub for the newest file (quick when nothing changed), so an update shows on the next open; the saved copy is for no internet */
  e.respondWith(fetch(r.mode === 'navigate' ? r.url : r, { cache: 'no-cache' }).then(x => { if (x.ok) { const y = x.clone(); caches.open(C).then(c => c.put(r.url.split('?')[0], y)); } return x; }).catch(() => caches.match(r, { ignoreSearch: true })));
});
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { }
  const n = d.notification || {}, x = d.data || {}, o = { body: n.body || x.body || '', icon: 'icon-192.png', badge: 'badge-96.png', data: { url: x.url || './' } };
  if (x.tag) { o.tag = x.tag; o.renotify = true; }
  e.waitUntil(self.registration.showNotification(n.title || x.title || 'M/S Eunus Traders', o));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { const w = l.find(c => 'focus' in c); return w ? w.focus() : self.clients.openWindow('./'); }));
});
