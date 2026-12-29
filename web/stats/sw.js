// SURUM kabuk dosyalarının özetidir: `node basketbol-istatistik/surum.mjs` yazar. Salonda internet olmasa da sayfa açılır.
const SURUM = '9b612a99775e'
const yol = '/stats/', ad = 'basketbol-istatistik-' + SURUM
const kabuk = ['', 'app.js', 'hesap.js', 'stil.css', 'yazi.css', 'manifest.json', 'simge.svg', 'simge-180.png',
  'yazi/BarlowCondensed-07c3c7.woff2', 'yazi/BarlowCondensed-ced6a5.woff2', 'yazi/BarlowCondensed-e05ece.woff2',
  'yazi/BarlowCondensed-eb4f37.woff2', 'yazi/SourceSans3-81d71e.woff2', 'yazi/SourceSans3-cb23fd.woff2'].map(x => yol + x)
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(ad)
  await c.addAll(kabuk.map(u => new Request(u, { cache: 'reload' })))
  await self.skipWaiting()
})()))
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('basketbol-istatistik-') && k !== ad) await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(yol)) return
  const anahtar = u.pathname === yol + 'index.html' ? yol : u.pathname
  e.respondWith((async () => await (await caches.open(ad)).match(anahtar) || fetch(e.request))())
})
