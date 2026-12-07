// Yalnız uygulama kabuğu önbelleğe alınır; mükellef belgeleri (api/) asla saklanmaz.
const SURUM = 'cm-portal-v10';
const KABUK = ['./', 'index.html', 'logo-koyu.png', 'logo.png', 'favicon.png', 'apple-touch-icon.png', 'ikon-192.png', 'ayar.js', 'manifest.webmanifest', 'acilis-can.png', 'acilis-yazi.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(KABUK)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== SURUM).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  // Önce ağ (güncel sürüm), ağ yoksa önbellek
  e.respondWith(
    // no-cache: sunucuya sorar, tarayıcının 10 dakikalık önbelleğindeki eski sayfayı kullanmaz
    fetch(e.request, {cache: 'no-cache'}).then(r => { const k = r.clone(); caches.open(SURUM).then(c => c.put(e.request, k)); return r; })
      .catch(() => caches.match(e.request, {ignoreSearch: true}))
  );
});
