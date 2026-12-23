const yol='/oryantiring/'
const ad='oryantiring-ogrenci-v1'
const kabuk=['','app.js','ayar.js','kamera.js','cekirdek.js','esitle.js','kutuphane/jsQR.js'].map(x=>yol+x)
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(ad)
  const r=await fetch(yol,{cache:'reload'})
  if (!r.ok) throw Error()
  const html=await r.clone().text()
  const ekler=[...html.matchAll(/(?:href|src)=["'](\/oryantiring\/[^"']+\.(?:css|png|svg|ico|webmanifest|woff2))["']/gi)].map(m=>m[1])
  await cache.addAll([...new Set([...kabuk.slice(1),...ekler])])
  await cache.put(yol,r)
  await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for (const k of await caches.keys())
    if (/^oryantiring-ogrenci-v\d+$/.test(k) && k!==ad) await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url)
  if (e.request.method!=='GET' || u.origin!==location.origin ||
      !u.pathname.startsWith(yol) || u.pathname.startsWith(yol+'ogretmen')) return
  e.respondWith((async()=>{
    const c=await caches.open(ad)
    const controller=new AbortController()
    const timer=setTimeout(()=>controller.abort(),3000)
    const key=u.pathname===yol+'index.html' ? yol : u.pathname
    try {
      const r=await fetch(e.request,{signal:controller.signal})
      if (r.ok && await c.match(key)) await c.put(key,r.clone()).catch(()=>{})
      if (r.ok) return r
      return await c.match(key) || r
    } catch { return await c.match(key) || Response.error() }
    finally { clearTimeout(timer) }
  })())
})
