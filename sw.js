// Service worker Presensi NA
// Prinsip: selalu ambil versi terbaru dari jaringan. Salinan di HP hanya dipakai
// untuk menampilkan halaman saat tidak ada internet (presensi tetap butuh internet).
// Permintaan ke server Apps Script TIDAK pernah disimpan atau ditangani di sini.

const CACHE = 'presensi-na-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  // Hanya tangani GET ke alamat situs ini sendiri; selain itu (termasuk Apps Script) dibiarkan lewat
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        const salin = res.clone();
        caches.open(CACHE).then(c => c.put(req, salin));
        return res;
      })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});
