export const ALFABE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const rastgele = n => crypto.getRandomValues(new Uint8Array(n))
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2,'0')).join('')
export const jetonUret = n => Array.from(rastgele(n), b => ALFABE[b % 32]).join('')
// Kullanılmayan rastgele üç rakamlı nokta numaraları (100–999).
export function numaraUret(adet, dolu=[]) {
  const yok = new Set(dolu.map(Number)), bos = []
  for (let n = 100; n < 1000; n++) if (!yok.has(n)) bos.push(n)
  if (adet > bos.length) throw new Error('Boş üç rakamlı numara kalmadı.')
  for (let i = 0; i < adet; i++) {
    const j = i + crypto.getRandomValues(new Uint32Array(1))[0] % (bos.length-i)
    ;[bos[i],bos[j]] = [bos[j],bos[i]]
  }
  return bos.slice(0,adet)
}
// "5-a", "5 A" ve "5A" aynı sınıftır; "10-1" ile "101" değildir.
export const sinifOzu = s => s.normalize('NFC').toLocaleUpperCase('tr').replace(/_/g,' ')
  .replace(/(\d)[^\p{L}\p{N}]+(?=\d)/gu,'$1_').replace(/[^\p{L}\p{N}_]+/gu,'')
export const sinifListesi = x => Array.isArray(x)
  ? x.filter(s => typeof s === 'string' && s && s.length <= 12 && sinifOzu(s)).slice(0,30) : []
export async function ozet(kod, jeton) {
  const veri = new TextEncoder().encode((kod + ':' + jeton).toUpperCase())
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', veri))).slice(0,24)
}
export function qrOku(metin) {
  const s = metin.trim().replace(/^https:\/\/cember\.org\/oryantiring\/(?=#)/i,'').toUpperCase()
  const nokta = s.match(/^(?:#Q=)?([A-HJ-NP-Z2-9]{8})$/)
  if (nokta) return {tur:'nokta', jeton:nokta[1]}
  const parkur = s.match(/^#P=([A-HJ-NP-Z2-9]{5})$/)
  return parkur ? {tur:'parkur', kod:parkur[1]} : null
}
export function yeniKosu({kod,sahip,ad,tur,sinif=''}) {
  return {id:hex(rastgele(10)), kod, p:kod, sahip, ad,tur,sinif, basla:null,
    okutma:[], yanlis:0, bitis:null, durum:'kosuyor', gonderildi:false, surum:0}
}
export function siradaki(p,k) {
  return p.mod === 'sirali' ? p.hedefler[k.okutma.length] ?? null : null
}
export function okut(p,k,o,simdi,{eksikleBitir=false,elle=false}={}) {
  const ayni = (olay,ek={}) => ({kosu:k,olay,...ek})
  const degis = (olay,fark,ek={}) => ({olay,...ek,
    kosu:{...k,...fark,surum:k.surum+1,gonderildi:false}})
  if (k.durum !== 'kosuyor') return ayni('kosu-kapali')
  if (o === p.basla) return k.basla == null ? degis('basladi',{basla:simdi}) : ayni('zaten-basladi')
  const i = p.hedefler.findIndex(h => h.o === o)
  if (i < 0 && o !== p.bitis) return ayni('yabanci')
  if (k.basla == null) return ayni('once-basla')
  const t = Math.max(simdi-k.basla,k.okutma[k.okutma.length-1]?.t ?? 0)
  if (o === p.bitis) {
    const eksik = p.hedefler.length-k.okutma.length
    if (eksik && !eksikleBitir) return ayni('bitis-eksik',{eksik})
    return degis('bitti',{bitis:t,durum:'bitti'})
  }
  const hedef = p.hedefler[i]
  if (k.okutma.some(a => a.i === i)) return ayni('tekrar',{hedef})
  const beklenen = siradaki(p,k)
  if (beklenen && hedef !== beklenen) return degis('sira-yanlis',{yanlis:k.yanlis+1},{hedef,beklenen})
  return degis('dogru',{okutma:[...k.okutma,elle ? {i,t,e:1} : {i,t}]},{hedef})
}
export function araSureler(p,k) {
  const liste = k.okutma.map(({i,t}) => ({...p.hedefler[i],i,t}))
  if (k.bitis != null) liste.push({no:'B',ad:'Bitiş',t:k.bitis})
  return liste.map((a,j) => ({...a,ara:a.t-(liste[j-1]?.t ?? 0)}))
}
export function supheli(p,k) {
  return araSureler(p,k).flatMap(({ara},j) => ara < (p.minAra ?? 5)*1000 ? [j] : [])
}
export function sirala(p,sonuclar) {
  const grup = {bitti:0,kosuyor:1,birakti:2}
  const kiyas = (a,b) => grup[a.durum]-grup[b.durum] ||
    b.okutma.length-a.okutma.length || (a.durum==='bitti' ? a.bitis-b.bitis : 0)
  let sira
  return [...sonuclar].sort(kiyas).map((k,j,d) => {
    if (k.durum !== 'bitti') return {...k}
    if (!j || kiyas(k,d[j-1])) sira=j+1
    return {...k,sira}
  })
}
// Cihaz saati koşu sırasında değişirse süreyi korur. `tarih` Date.now, `sayac`
// performance.now. Sayaç uykuda durabildiği için ileri sıçrama yalnız sayfa hiç
// gizlenmediyse saat değişikliği sayılır; gizlendiyse geçen süre gerçektir.
export function saatKur(tarih,sayac,duzelt=0) {
  let t=tarih()+duzelt,s=sayac(),gizlendi=false
  return {
    gizlen() { gizlendi=true },
    duzelt:()=>duzelt,
    simdi() {
      const s2=sayac(),beklenen=t+(s2-s),ham=tarih()+duzelt
      if (ham<beklenen-1000 || (ham>beklenen+3000 && !gizlendi)) duzelt+=beklenen-ham
      t=Math.round(Math.max(t,tarih()+duzelt)); s=s2; gizlendi=false
      return t
    }
  }
}
// Sunucu saati ile bu cihazın saati arasındaki fark (ms). Ulaşılamazsa hata verir;
// yavaş yanıtta ölçüm güvenilmezdir: null.
export async function saatFarkiOlc(sure=4000) {
  const c = new AbortController(), timer = setTimeout(() => c.abort(),sure), once = Date.now(), s0 = performance.now()
  try {
    const y = await fetch('/oryantiring/simge.svg?saat='+once,{method:'HEAD',cache:'no-store',signal:c.signal})
    const gecen = performance.now()-s0, fark = Date.parse(y.headers.get('date'))+500-(once+gecen/2)
    if (!y.ok) throw Error()
    return gecen > 1500 || !Number.isFinite(fark) ? null : Math.abs(fark) > 1500 ? Math.round(fark) : 0
  } finally { clearTimeout(timer) }
}
// Telefonun saati ileriyse sunucunun "geldi" anı, telefonun "okuttum" anından önce görünür.
// Aradaki fark (<=0) başlangıca eklenir; gecikmeli gönderim (>0) saat hatası sayılmaz.
export function saatKaymasi(k,sunucuMs) {
  if (!Number.isFinite(sunucuMs)) return 0
  const son = Math.max(0,k.bitis ?? 0,...k.okutma.map(o => o.t))
  return Math.min(0,sunucuMs-k.basla-son)
}
export function sureYaz(ms) {
  const s = Math.floor(Math.max(0,ms)/1000)
  const iki = n => String(n).padStart(2,'0')
  const m = Math.floor(s/60)
  return (m>=60 ? Math.floor(m/60)+':'+iki(m%60) : m)+':'+iki(s%60)
}
const DURUM = {kosuyor:'Koşuyor',bitti:'Bitirdi',birakti:'Bıraktı'}
export function csv(p,sonuclar) {
  function hucre(x) {
    const s = String(x ?? '')
    return '"' + (/^\s*[=+@-]/.test(s) ? "'" : '') + s.replace(/"/g,'""') + '"'
  }
  const satirlar = [['Sıra','Ad','Sınıf','Durum','Bulunan','Süre','Yanlış','Şüpheli ara sayısı','Elle yazılan kod'],
    ...sirala(p,sonuclar).map(k => [k.sira,k.ad,k.sinif,DURUM[k.durum] ?? k.durum,k.okutma.length,
      k.bitis == null ? '' : sureYaz(k.bitis),k.yanlis,supheli(p,k).length,k.okutma.filter(a=>a.e===1).length])]
  return '\uFEFF'+satirlar.map(r => r.map(hucre).join(';')).join('\r\n')
}
