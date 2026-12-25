// SURUM, kabuk dosyalarının özetidir: `node oryantiring-firebase/surum.mjs` yazar.
// Kabuk tek sürüm olarak kurulur ve oradan sunulur; eski/yeni dosya karışmaz.
const SURUM='552d57b32cb0'
const yol='/oryantiring/'
const ad='oryantiring-ogrenci-'+SURUM
const kabuk=['app.js','ayar.js','kamera.js','cekirdek.js','esitle.js','kutuphane/jsQR.js','stil.css','simge.svg','manifest.json','yazi/figtree-baslik-900.woff2','yazi/figtree-400.woff2','yazi/figtree-600.woff2','yazi/figtree-800.woff2'].map(x=>yol+x)
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(ad)
  await cache.addAll([yol,...kabuk].map(u=>new Request(u,{cache:'reload'})))
})()))
self.addEventListener('message',e=>{ if (e.data==='gec') self.skipWaiting() })
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for (const k of await caches.keys())
    if (k.startsWith('oryantiring-ogrenci-') && k!==ad) await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url)
  if (e.request.method!=='GET' || u.origin!==location.origin ||
      !u.pathname.startsWith(yol) || u.pathname.startsWith(yol+'ogretmen')) return
  const key=u.pathname===yol+'index.html' ? yol : u.pathname
  e.respondWith((async()=>await (await caches.open(ad)).match(key) || fetch(e.request))())
})
