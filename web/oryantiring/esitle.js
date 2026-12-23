import {FIRESTORE_KOK as kok} from './ayar.js'

function paket(x) {
  if (x === null) return {nullValue:null}
  if (typeof x === 'number') return {integerValue:String(x)}
  if (typeof x === 'string') return {stringValue:x}
  if (Array.isArray(x)) return {arrayValue:{values:x.map(paket)}}
  return {mapValue:{fields:Object.fromEntries(Object.entries(x).map(([k,v])=>[k,paket(v)]))}}
}
function ac(x) {
  if (x.mapValue) return Object.fromEntries(Object.entries(x.mapValue.fields ?? {}).map(([k,v])=>[k,ac(v)]))
  if (x.arrayValue) return (x.arrayValue.values ?? []).map(ac)
  if ('integerValue' in x) return Number(x.integerValue)
  return Object.values(x)[0]
}
async function istek(url,options) {
  const c = new AbortController()
  const timer = setTimeout(()=>c.abort(),12000)
  try { return await fetch(url,{...options,signal:c.signal,cache:'no-store'}) }
  finally { clearTimeout(timer) }
}
export async function parkurAl(kod) {
  const r = await istek(kok+'/parkurlar/'+kod)
  if (!r.ok) {
    if (r.status >= 500) throw Error()
    return null
  }
  return ac({mapValue:await r.json()})
}
async function gonder({id,p,sahip,ad,tur,sinif,basla,okutma,yanlis,bitis,durum}) {
  // İlk sürümün kayıtlarında öğretmen (sahip) yoktu; parkurdan tamamlanır.
  if (!sahip) {
    sahip = (await parkurAl(p))?.sahip
    if (!sahip) return 'reddedildi'
  }
  const url = kok+'/sonuclar/'+id
  const name = url.slice(url.indexOf('projects/'))
  const {fields} = paket({p,sahip,ad,tur,sinif,basla,okutma,yanlis,bitis,durum}).mapValue
  const writes = [{update:{name,fields},updateTransforms:[{fieldPath:'z',setToServerValue:'REQUEST_TIME'}]}]
  const r = await istek(kok+':commit',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({writes})})
  if (r.ok) return 'gonderildi'
  if ([400,403].includes(r.status)) {
    const kontrol = await istek(url)
    // Kural reddi kalıcıdır: aynısı sunucuda yoksa sonsuza dek denenmez, kullanıcıya söylenir.
    if (kontrol.status === 404) return 'reddedildi'
    if (kontrol.ok) {
      const s = ac({mapValue:await kontrol.json()})
      if (s.durum===durum && s.bitis===bitis && s.yanlis===yanlis &&
          s.okutma.length===okutma.length && okutma.every(({i,t},j)=>s.okutma[j].i===i && s.okutma[j].t===t))
        return 'gonderildi'
      return 'reddedildi'
    }
  }
  throw Error()
}
export function esitleyici(hata,degisti=()=>{}) {
  function oku(key) {
    try { return JSON.parse(localStorage.getItem('ory.'+key)) }
    catch { hata(); return null }
  }
  function yaz(key,x) {
    try {
      localStorage.setItem('ory.'+key,JSON.stringify(x))
      return true
    } catch { hata(); return false }
  }
  function kuyruk() {
    const q = oku('kuyruk') ?? []
    if (Array.isArray(q) && q.every(k=>k?.id && Array.isArray(k.okutma))) return q
    hata()
    return []
  }
  const kilit = fn => navigator.locks ? navigator.locks.request('ory.veri',fn) : Promise.resolve(fn())
  function kaydet(k,onceki) {
    return kilit(()=>{
      const eski = oku('kosu')
      if (eski?.id !== onceki?.id || eski?.surum !== onceki?.surum) return false
      if (k?.basla != null) {
        const q = kuyruk().filter(a=>a.id!==k.id)
        if (!yaz('kuyruk',[...q,k])) return false
      }
      return yaz('kosu',k)
    })
  }
  function reddedileniSil(id) {
    return kilit(()=>yaz('kuyruk',kuyruk().filter(k=>!(k.id===id && k.reddedildi))))
  }
  let calisiyor=false,yeniden=false
  async function dene(zorla=false) {
    // Gönderim sürerken gelen okutma sıradaki 15 saniyelik turu beklemez.
    if (calisiyor) { yeniden=yeniden || {}; yeniden.zorla=yeniden.zorla || zorla; return }
    if (navigator.onLine===false) return
    calisiyor=true
    try {
      for (const k of kuyruk()) {
        const kurtar = k.reddedildi && !k.sahip && !k.kurtarildi
        if ((k.reddedildi && !kurtar) || (!zorla && k.sonra>Date.now())) continue
        let durum
        try { durum=await gonder(k) } catch { durum='bekliyor' }
        await kilit(()=>{
          const q=kuyruk()
          const ayni = a=>a?.id===k.id && a.surum===k.surum
          const j=q.findIndex(ayni)
          if (j<0) return
          if (durum==='bekliyor') {
            const n=(q[j].deneme ?? 0)+1
            Object.assign(q[j],{deneme:n,sonra:Date.now()+Math.min(300000,15000*2**(n-1))})
          } else {
            const aktif=oku('kosu')
            if (ayni(aktif) && !yaz('kosu',{...aktif,[durum]:true})) return
            if (durum==='gonderildi') q.splice(j,1)
            else Object.assign(q[j],{reddedildi:true,kurtarildi:true})
          }
          yaz('kuyruk',q)
        })
      }
    } finally {
      calisiyor=false
      degisti()
      if (yeniden) { const {zorla:z}=yeniden; yeniden=false; dene(z) }
    }
  }
  function baslat() {
    addEventListener('online',()=>dene(true))
    addEventListener('offline',degisti)
    addEventListener('storage',degisti)
    document.addEventListener('visibilitychange',()=>{ if (!document.hidden) dene(true) })
    setInterval(()=>dene(),15000)
    dene()
  }
  return {oku,yaz,kaydet,kuyruk,reddedileniSil,dene,baslat}
}
