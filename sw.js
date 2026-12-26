// Bei jeder Änderung an der App die Version erhöhen, sonst zeigt das iPhone den alten Stand.
const CACHE = 'fitness-v11';
const FILES = ['./', 'index.html', 'app.css', 'app.js', 'exercises.js', 'targets.js', 'home.js', 'fig3d.js', 'moves.js', 'rig.bin', 'figure.js', 'plan.js', 'body.js', 'body.bin', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())
));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('fitness-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
