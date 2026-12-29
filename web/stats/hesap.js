// Maç hesapları: bütün rakamlar olay listesinden türetilir, ayrıca saklanan toplam yoktur.
// Olay: {i:kimlik, t:tür, o:oyuncu, p:periyot (1-4, 5+ uzatma), s:periyotta geçen saniye}
//   dg = değişiklik (l: yeni beşli), pr = periyot geçişi (p: yeni periyot, s: biten periyotta geçen süre)
export const TURLER = {
  's2+': '2 sayı', 's2-': '2 sayı kaçtı', 's3+': '3 sayı', 's3-': '3 sayı kaçtı',
  's1+': 'Serbest atış', 's1-': 'Serbest atış kaçtı',
  hr: 'Hücum ribaundu', sr: 'Savunma ribaundu', as: 'Asist', tc: 'Top çalma', tk: 'Top kaybı', bl: 'Blok', fa: 'Faul',
  r1: 'Rakip +1', r2: 'Rakip +2', r3: 'Rakip +3', rf: 'Rakip faul', dg: 'Oyuncu değişikliği', pr: 'Periyot',
}
export const PUAN = { 's1+': 1, 's2+': 2, 's3+': 3 }
export const RAKIP = { r1: 1, r2: 2, r3: 3 }
export const periyotAdi = p => p <= 4 ? p + '. periyot' : (p - 4) + '. uzatma'
export const periyotKisa = p => p <= 4 ? 'P' + p : 'U' + (p - 4)
export const periyotSuresi = (mac, p) => p <= 4 ? mac.sure : 300
export const sonPeriyot = mac => mac.olaylar.reduce((p, e) => e.t === 'pr' ? e.p : p, 1)
export const sahadakiler = mac => mac.olaylar.reduce((l, e) => e.t === 'dg' ? e.l : l, mac.ilk5)
// Uzatma faulleri 4. periyodun devamı sayılır.
const faulDonemi = p => Math.min(p, 4)

export const bosSatir = () => ({ dk: 0, say: 0, i2: 0, d2: 0, i3: 0, d3: 0, i1: 0, d1: 0, hr: 0, sr: 0, as: 0, tc: 0, tk: 0, bl: 0, fa: 0, ar: 0, oynadi: false })
export const rib = r => r.hr + r.sr
export const verim = r => r.say + rib(r) + r.as + r.tc + r.bl - (r.d2 - r.i2) - (r.d3 - r.i3) - (r.d1 - r.i1) - r.tk

function isle(r, t) {
  if (t[0] === 's' && t !== 'sr') {
    const n = t[1]
    r['d' + n]++
    if (t[2] === '+') { r['i' + n]++; r.say += +n }
  } else if (t in r) r[t]++
}

export function hesapla(mac, gecen = 0) {
  const o = {}
  for (const x of mac.oyuncular) o[x.id] = bosSatir()
  const satir = id => (o[id] ||= bosSatir())
  const takim = bosSatir()
  const periyotlar = [{ p: 1, biz: 0, rakip: 0 }]
  const faul = { biz: {}, rakip: {} }
  let besli = mac.ilk5, son = 0, biz = 0, rakip = 0
  const sureEkle = s => {
    const fark = Math.max(0, s - son)
    for (const id of besli) satir(id).dk += fark
    takim.dk += fark
  }
  for (const id of besli) satir(id).oynadi = true
  for (const e of mac.olaylar) {
    const P = periyotlar.find(x => x.p === e.p)
    if (e.t === 'dg') {
      sureEkle(e.s); son = Math.max(son, e.s); besli = e.l
      for (const id of besli) satir(id).oynadi = true
    } else if (e.t === 'pr') {
      sureEkle(e.s); son = 0
      periyotlar.push({ p: e.p, biz: 0, rakip: 0 })
    } else if (e.t in RAKIP) {
      const n = RAKIP[e.t]
      rakip += n; if (P) P.rakip += n
      for (const id of besli) satir(id).ar -= n
    } else if (e.t === 'rf') {
      faul.rakip[faulDonemi(e.p)] = (faul.rakip[faulDonemi(e.p)] || 0) + 1
    } else {
      const r = satir(e.o)
      r.oynadi = true
      isle(r, e.t); isle(takim, e.t)
      const n = PUAN[e.t]
      if (n) { biz += n; if (P) P.biz += n; for (const id of besli) satir(id).ar += n }
      if (e.t === 'fa') faul.biz[faulDonemi(e.p)] = (faul.biz[faulDonemi(e.p)] || 0) + 1
    }
  }
  sureEkle(gecen)
  takim.ar = biz - rakip
  const p = sonPeriyot(mac)
  return { oyuncu: o, takim, biz, rakip, periyotlar, periyot: p, besli,
    faulBiz: faul.biz[faulDonemi(p)] || 0, faulRakip: faul.rakip[faulDonemi(p)] || 0 }
}

// Sezon: oyuncu kimliğine göre toplanır; yalnız olayı olan maçlar sayılır.
export function sezon(maclar) {
  const oyuncu = new Map(), takim = bosSatir()
  let g = 0, m = 0, b = 0, n = 0
  const ekle = (hedef, r) => { for (const k in r) if (typeof r[k] === 'number') hedef[k] += r[k] }
  for (const mac of maclar) {
    if (!mac.olaylar.length) continue
    n++
    const h = hesapla(mac, mac.gecen || 0)
    ekle(takim, h.takim)
    if (mac.bitti) { if (h.biz > h.rakip) g++; else if (h.biz < h.rakip) m++; else b++ }
    for (const x of mac.oyuncular) {
      const r = h.oyuncu[x.id]
      if (!r.oynadi) continue
      const k = oyuncu.get(x.id) || { id: x.id, ad: x.ad, no: x.no, mac: 0, ...bosSatir() }
      k.mac++; k.ad = x.ad; k.no = x.no
      ekle(k, r)
      oyuncu.set(x.id, k)
    }
  }
  return { oyuncular: [...oyuncu.values()].sort((a, c) => c.say - a.say || a.ad.localeCompare(c.ad, 'tr')), takim, mac: n, galibiyet: g, maglubiyet: m, beraberlik: b }
}

export const saatYaz = s => { s = Math.max(0, Math.ceil(s - 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') }
export const yuzde = (i, d) => d ? '%' + Math.round(100 * i / d) : '–'
export const adAnahtari = ad => ad.trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr')
// Aynı ilk adı taşıyanlara soyadının baş harfi eklenir.
export function kisaAdlar(liste) {
  const sonuc = {}, say = {}
  const ilk = x => x.ad.split(' ')[0]
  for (const x of liste) say[ilk(x)] = (say[ilk(x)] || 0) + 1
  for (const x of liste) {
    const p = x.ad.split(' ')
    sonuc[x.id] = say[ilk(x)] > 1 && p.length > 1 ? p[0] + ' ' + p.at(-1)[0] + '.' : p[0]
  }
  return sonuc
}
// "7 Ali Yılmaz", "Ali Yılmaz 7" ya da yalnız "Ali Yılmaz"
export function kadroCoz(metin) {
  return metin.split(/[\n;]/).map(s => s.trim().replace(/\s+/g, ' ')).filter(Boolean).map(s => {
    let m = s.match(/^#?(\d{1,2})[\s.,\-–)]+(.+)$/)
    if (m) return { no: m[1], ad: m[2].trim() }
    m = s.match(/^(.+?)[\s,\-–]+#?(\d{1,2})$/)
    return m ? { no: m[2], ad: m[1].trim() } : { no: '', ad: s }
  }).filter(x => /\p{L}/u.test(x.ad)).map(x => ({ no: x.no, ad: x.ad.slice(0, 40) }))
}
