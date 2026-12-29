import { TURLER, PUAN, hesapla, sezon, sonPeriyot, sahadakiler, periyotAdi, periyotKisa, periyotSuresi, rib, verim, saatYaz, yuzde, adAnahtari, kisaAdlar, kadroCoz } from './hesap.js'

const $ = s => document.querySelector(s)
const kok = $('#kok'), pencere = $('#pencere')
const ANAHTAR = 'cakabey-istatistik-v1', TAKIM = 'Çakabey'
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')
const kimlik = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
const bugun = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10) }
const tarihYaz = t => new Date(t + 'T12:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })

// ---------- Kayıt ----------
const bos = () => ({ v: 1, kadro: [], maclar: [], yedek: 0 })
function oku() {
  const ham = localStorage.getItem(ANAHTAR)
  if (!ham) return bos()
  const d = JSON.parse(ham)
  if (!Array.isArray(d.kadro) || !Array.isArray(d.maclar)) throw new Error('bozuk')
  return d
}
let db, bozuk = false
try { db = oku() } catch { db = bos(); bozuk = true }
function uyar(m) { $('#uyari').textContent = m; $('#uyari').hidden = !m }
if (bozuk) {
  // Okunamayan kaydın üstüne yazmadan önce kopyası ayrılır.
  try { localStorage.setItem(ANAHTAR + '-bozuk', localStorage.getItem(ANAHTAR) || '') } catch {}
  uyar('Eski kayıtlar okunamadı. Varsa Yedek sekmesinden yedeğini yükle.')
}
function kaydet(mac) {
  if (mac) mac.degisti = Date.now()
  try { localStorage.setItem(ANAHTAR, JSON.stringify(db)); if (!bozuk) uyar('') }
  catch { uyar('Kayıt yapılamıyor. Sayfayı kapatmadan Yedek sekmesinden yedek al.') }
}

// ---------- Durum ----------
let ekran = { ad: 'ana', sekme: 'maclar' }
let secili = null, hazir = null, takip = null, ortalama = true, form = null
const mac = () => db.maclar.find(m => m.id === ekran.mac)
const gecen = m => Math.min(periyotSuresi(m, sonPeriyot(m)), (m.gecen || 0) + (m.basla ? Math.max(0, Date.now() - m.basla) / 1000 : 0))
const saatDur = m => { m.gecen = gecen(m); m.basla = null }
const oyuncu = (m, id) => m.oyuncular.find(x => x.id === id)
const adlar = m => kisaAdlar(m.oyuncular)
const etiket = (m, id) => { const x = oyuncu(m, id); return x ? (x.no !== '' ? '#' + x.no + ' ' : '') + adlar(m)[id] : '?' }

let bildirimSaati
function bildir(m) {
  const b = $('#bildirim'); b.textContent = m; b.classList.add('acik')
  clearTimeout(bildirimSaati); bildirimSaati = setTimeout(() => b.classList.remove('acik'), 3200)
}
const titre = n => { try { navigator.vibrate?.(n) } catch {} }

function git(e) { ekran = e; secili = hazir = takip = null; ciz(); scrollTo(0, 0); ekranAcikTut() }

// ---------- Ana ekran ----------
const SEKMELER = [['maclar', 'Maçlar'], ['sezon', 'Sezon'], ['kadro', 'Kadro'], ['yedek', 'Yedek']]
function anaCiz() {
  const s = ekran.sekme
  return `<header class="ust"><div><small>Özel Çakabey Okulları</small><h1>Küçük Erkek Basketbol</h1></div></header>
  <nav class="sekmeler" aria-label="Bölümler">${SEKMELER.map(([k, a]) => `<button data-a="sekme" data-v="${k}"${k === s ? ' aria-current="page"' : ''}>${a}</button>`).join('')}</nav>
  <div class="govde">${{ maclar: maclarCiz, sezon: sezonCiz, kadro: kadroCiz, yedek: yedekCiz }[s]()}</div>`
}
function maclarCiz() {
  if (!db.kadro.length) return `<div class="bos"><h2>Önce kadroyu ekle</h2><p>Oyuncuları bir kez girersin, sonra her maçta hazır gelir.</p><button class="ana" data-a="sekme" data-v="kadro">Kadroyu ekle</button></div>`
  const l = [...db.maclar].sort((a, b) => b.tarih.localeCompare(a.tarih) || b.degisti - a.degisti)
  return `<button class="ana genis" data-a="yeni">Yeni maç</button>` + (l.length ? `<ul class="maclar">${l.map(m => {
    const h = hesapla(m), durum = m.bitti ? (h.biz > h.rakip ? 'Galibiyet' : h.biz < h.rakip ? 'Mağlubiyet' : 'Berabere') : m.olaylar.length || m.gecen ? 'Sürüyor' : 'Başlamadı'
    return `<li><button data-a="ac" data-v="${esc(m.id)}"><span><b>${esc(m.rakip)}</b><small>${tarihYaz(m.tarih)} · ${durum}</small></span><strong>${h.biz}–${h.rakip}</strong></button></li>`
  }).join('')}</ul>` : `<p class="not">Henüz maç yok. "Yeni maç" ile rakibi ve ilk beşi seç, kayda başla.</p>`)
}
const ort = (n, m) => (n / m).toFixed(1).replace('.', ',')
function sezonCiz() {
  const z = sezon(db.maclar)
  if (!z.mac) return `<p class="not">Kaydedilen maçların toplamları ve ortalamaları burada görünür.</p>`
  const d = (r, k) => ortalama ? ort(typeof k === 'number' ? k : r[k], r.mac) : typeof k === 'number' ? k : r[k]
  return `<div class="satir"><p><b>${z.mac} maç</b> · ${z.galibiyet} galibiyet, ${z.maglubiyet} mağlubiyet${z.beraberlik ? `, ${z.beraberlik} beraberlik` : ''}</p>
  <div class="ikili"><button data-a="ort" data-v="1" aria-pressed="${ortalama}">Maç başına</button><button data-a="ort" data-v="" aria-pressed="${!ortalama}">Toplam</button></div></div>
  ${tablo(['Maç', 'Süre', 'Sayı', '2S', '3S', 'SA', 'Rib', 'As', 'TÇ', 'TK', 'Bl', 'F', 'Ver'], z.oyuncular.map(r => ({ ad: oyuncuHucre(r.no, r.ad), h: [r.mac, z.takim.dk ? saatYaz(ortalama ? r.dk / r.mac : r.dk) : '–', d(r, 'say'), yuzde(r.i2, r.d2), yuzde(r.i3, r.d3), yuzde(r.i1, r.d1), d(r, rib(r)), d(r, 'as'), d(r, 'tc'), d(r, 'tk'), d(r, 'bl'), d(r, 'fa'), d(r, verim(r))] })))}
  <button data-a="sezonCsv">Excel dosyası (CSV)</button>${KISALTMA}`
}
function kadroCiz() {
  const l = [...db.kadro].sort(siraNo)
  return `${l.length ? `<ul class="kadro">${l.map(x => `<li><input inputmode="numeric" maxlength="2" value="${esc(x.no)}" data-no="${esc(x.id)}" aria-label="${esc(x.ad)} forma numarası" placeholder="No"><span>${esc(x.ad)}</span><button class="sil" data-a="oyuncuSil" data-v="${esc(x.id)}" aria-label="${esc(x.ad)} kadrodan çıkar">Çıkar</button></li>`).join('')}</ul>` : ''}
  <form data-f="kadro"><label>Oyuncu ekle<textarea name="liste" rows="${l.length ? 3 : 8}" required placeholder="7 Ad Soyad&#10;11 Ad Soyad"></textarea></label>
  <p class="not">Her satıra bir oyuncu yaz; numara yoksa yalnız adı yeter. Kadro bağlantısını da buraya yapıştırabilirsin.</p><button class="ana">Ekle</button></form>
  ${l.length ? `<button data-a="kadroLink">Kadro bağlantısını kopyala</button><p class="not">Bağlantı oyuncu adlarını içerir; yalnız istatistik tutacak kişiyle paylaş.</p>` : ''}`
}
function yedekCiz() {
  return `<p>Kayıtlar yalnız bu cihazda, bu tarayıcıda durur. Tarayıcı verileri silinirse maçlar da gider; <b>her maçtan sonra yedek al.</b></p>
  <p class="not">${db.yedek ? 'Son yedek: ' + new Date(db.yedek).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' }) : 'Henüz yedek alınmadı.'}</p>
  <button class="ana" data-a="yedekAl">Yedek al</button>
  <label class="dugme">Yedekten yükle<input type="file" accept=".json,application/json" data-yukle></label>
  <p class="not">Başka cihazda tutulan maçı da bu yolla buraya alırsın. Yükleme mevcut maçları silmez; aynı maçın yeni olan kaydı kalır.</p>
  <h2>Telefona ekle</h2><p>iPhone: Safari'de Paylaş → Ana Ekrana Ekle. Android: Chrome menüsü → Ana ekrana ekle. Sayfa salonda internet olmadan da açılır.</p>
  <p class="not">iPhone'da ana ekrandaki simge, Safari'den ayrı kayıt tutar. Hangisiyle başladıysan hep onu kullan; kadroyu da orada ekle. Ana ekran simgesi daha güvenlidir: Safari, uzun süre açılmayan sitenin kayıtlarını silebilir.</p>`
}
const siraNo = (a, b) => (a.no === '' ? 999 : +a.no) - (b.no === '' ? 999 : +b.no) || a.ad.localeCompare(b.ad, 'tr')
const oyuncuHucre = (no, ad) => `<i>${esc(no)}</i> ${esc(ad)}`
const tablo = (bas, satirlar, son) => `<div class="kaydir" tabindex="0" role="region" aria-label="İstatistik tablosu"><table><thead><tr><th scope="col">Oyuncu</th>${bas.map(b => `<th scope="col">${b}</th>`).join('')}</tr></thead><tbody>${satirlar.map(r => `<tr${r.c ? ` class="${r.c}"` : ''}><th scope="row">${r.ad}</th>${r.h.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody>${son ? `<tfoot><tr><th scope="row">Takım</th>${son.map(x => `<td>${x}</td>`).join('')}</tr></tfoot>` : ''}</table></div>`
const KISALTMA = `<p class="not">2S, 3S: iki ve üç sayılık atış · SA: serbest atış · HR, SR: hücum ve savunma ribaundu · TÇ: top çalma · TK: top kaybı · Bl: blok · F: faul · +/−: oyuncu sahadayken skor farkı · Ver: verimlilik (sayı + ribaund + asist + top çalma + blok − kaçan atış − top kaybı)</p>`

// ---------- Maç kurulumu ----------
function formAc(m) {
  form = m ? { id: m.id, rakip: m.rakip, tarih: m.tarih, sure: m.sure / 60, basladi: m.olaylar.length > 0 || m.gecen > 0 || !!m.basla } : { rakip: '', tarih: bugun(), sure: 10, basladi: false }
  const sonMac = [...db.maclar].sort((a, b) => b.degisti - a.degisti)[0]
  const liste = new Map()
  for (const x of db.kadro) liste.set(x.id, { ...x, var: !m, ilk: false })
  for (const x of m?.oyuncular || []) liste.set(x.id, { ...x, var: true, ilk: m.ilk5.includes(x.id) })
  // Son maçın ilk beşi öneri olarak gelir.
  if (!m && sonMac) for (const id of sonMac.ilk5) if (liste.has(id)) liste.get(id).ilk = true
  form.liste = [...liste.values()].map(x => ({ ...x, eskiNo: m ? x.no : null })).sort(siraNo)
  git({ ad: 'form' })
}
function formCiz() {
  const f = form, n = f.liste.filter(x => x.var && x.ilk).length
  return `<header class="ust"><button class="geri" data-a="formIptal">‹ Geri</button><h1>${f.id ? 'Maçı düzenle' : 'Yeni maç'}</h1></header>
  <form class="govde" data-f="mac" novalidate><label>Rakip<input name="rakip" maxlength="40" autocomplete="off" value="${esc(f.rakip)}"></label>
  <div class="iki"><label>Tarih<input type="date" name="tarih" value="${esc(f.tarih)}"></label>
  <label>Periyot (dakika)<input name="sure" inputmode="numeric" maxlength="2" value="${esc(f.sure)}"${f.basladi ? ' disabled' : ''}></label></div>
  <h2>Oyuncular <span id="ilkSay">İlk 5: ${n}/5</span></h2>
  <ul class="kadro sec">${f.liste.map((x, i) => `<li class="${x.var ? '' : 'yok'}"><input type="checkbox" data-var="${i}"${x.var ? ' checked' : ''} aria-label="${esc(x.ad)} maç kadrosunda"><input inputmode="numeric" maxlength="2" value="${esc(x.no)}" data-fno="${i}" aria-label="${esc(x.ad)} forma numarası" placeholder="No"><span>${esc(x.ad)}</span><button type="button" data-a="ilk" data-v="${i}" aria-pressed="${x.ilk && x.var}"${f.basladi || !x.var ? ' disabled' : ''}>İlk 5</button></li>`).join('')}</ul>
  <p class="hata" id="formHata" role="alert"></p><button class="ana genis">${f.id ? 'Kaydet' : 'Maçı aç'}</button></form>`
}
function formOku() {
  const e = kok.querySelector('form').elements
  form.rakip = e.rakip.value.trim(); form.tarih = e.tarih.value; form.sure = e.sure.value
}
function formKaydet() {
  formOku()
  const hata = m => { $('#formHata').textContent = m }
  const l = form.liste.filter(x => x.var), nolar = l.map(x => x.no).filter(x => x !== '')
  if (!form.rakip) return hata('Rakip takımın adını yaz.')
  if (!/^\d{4}-\d\d-\d\d$/.test(form.tarih)) return hata('Maç tarihini seç.')
  const sure = +form.sure
  if (!(sure >= 1 && sure <= 20)) return hata('Periyot süresi 1 ile 20 dakika arasında olmalı.')
  if (new Set(nolar).size !== nolar.length) return hata('Aynı forma numarası iki oyuncuda var.')
  const ilk5 = l.filter(x => x.ilk).map(x => x.id)
  let m = form.id && db.maclar.find(x => x.id === form.id)
  if (form.id && !m) return hata('Bu maç başka bir sekmede silinmiş. Geri dönüp maç listesini aç.')
  if (!form.basladi && ilk5.length !== 5) return hata(`İlk beş için 5 oyuncu seç (şu an ${ilk5.length}).`)
  if (m) {
    const kalan = new Set(l.map(x => x.id))
    const gerekli = new Set([...m.olaylar.flatMap(e => e.l || (e.o ? [e.o] : [])), ...(form.basladi ? m.ilk5 : [])])
    const eksik = m.oyuncular.find(x => gerekli.has(x.id) && !kalan.has(x.id))
    if (eksik) return hata(`${eksik.ad} bu maçta oynadı, kadrodan çıkarılamaz.`)
  } else { m = { id: kimlik(), olaylar: [], gecen: 0, basla: null, bitti: false }; db.maclar.push(m) }
  Object.assign(m, { rakip: form.rakip, tarih: form.tarih, oyuncular: l.map(({ id, no, ad }) => ({ id, no, ad })) })
  if (!form.basladi) { m.ilk5 = ilk5; m.sure = sure * 60 }
  for (const x of form.liste) { const k = db.kadro.find(y => y.id === x.id); if (k && x.no !== x.eskiNo) k.no = x.no }
  kaydet(m)
  try { navigator.storage?.persist?.() } catch {}
  git({ ad: 'mac', mac: m.id, sekme: 'kayit' })
}

// ---------- Maç ----------
const ATIS = [['s2+', '2 sayı', 'girdi'], ['s3+', '3 sayı', 'girdi'], ['s1+', 'Serbest', 'girdi'], ['s2-', '2 sayı', 'kaçtı'], ['s3-', '3 sayı', 'kaçtı'], ['s1-', 'Serbest', 'kaçtı']]
const DIGER = [['hr', 'Hücum rib.'], ['sr', 'Savunma rib.'], ['as', 'Asist'], ['tc', 'Top çalma'], ['tk', 'Top kaybı'], ['bl', 'Blok'], ['fa', 'Faul']]
function macCiz() {
  const m = mac(), h = hesapla(m, gecen(m)), s = ekran.sekme, p = h.periyot
  const faul = (n, k) => `<small class="${n >= 4 ? 'dolu' : ''}">${k} faul: ${n}</small>`
  return `<div class="mac"><section class="tabela"><div class="ustsatir"><button data-a="ana">‹ Maçlar</button><span>${esc(m.rakip)}</span><button data-a="macMenu">Maç ayarları</button></div>
  <div class="skor"><div><span>${TAKIM}</span><b>${h.biz}</b>${faul(h.faulBiz, 'Takım')}</div>
  <div class="saat"><button data-a="periyot">${periyotAdi(p)} ›</button><button id="saat" data-a="saat" class="${m.basla ? 'isliyor' : ''}" aria-label="Süreyi başlat veya durdur"${m.bitti ? ' disabled' : ''}>${saatIci(m)}</button></div>
  <div><span>Rakip</span><b>${h.rakip}</b>${faul(h.faulRakip, 'Takım')}</div></div></section>
  <nav class="sekmeler" aria-label="Maç bölümleri">${[['kayit', 'Kayıt'], ['tablo', 'İstatistik'], ['akis', 'Maç akışı']].map(([k, a]) => `<button data-a="macSekme" data-v="${k}"${k === s ? ' aria-current="page"' : ''}>${a}</button>`).join('')}</nav>
  ${s === 'kayit' ? kayitCiz(m, h) : `<div class="govde">${s === 'tablo' ? tabloCiz(m, h) : akisCiz(m)}</div>`}</div>`
}
const saatIci = m => `<b>${saatYaz(periyotSuresi(m, sonPeriyot(m)) - gecen(m))}</b><small>${m.basla ? 'Durdur' : 'Başlat'}</small>`
function kayitCiz(m, h) {
  if (m.bitti) return `<div class="govde bos"><h2>Maç bitti: ${h.biz}–${h.rakip}</h2><p>Kaydın silinmemesi için şimdi yedek al.</p><button class="ana" data-a="yedekAl">Yedek al</button><button data-a="paylas">Özeti paylaş</button><button data-a="devam">Maça geri dön</button></div>`
  const ad = adlar(m)
  const sira = [...h.besli].sort((a, b) => siraNo(oyuncu(m, a), oyuncu(m, b)))
  const son = m.olaylar.at(-1)
  let bilgi
  if (takip) {
    const kimler = sira.filter(id => id !== takip.haric)
    bilgi = `<span class="soru">${takip.t === 'as' ? 'Asist?' : 'Hücum<br>rib?'}</span>${kimler.map(id => `<button data-a="takip"${oyuncu(m, id).no ? '' : ' class="adli"'} data-v="${esc(id)}" aria-label="${takip.t === 'as' ? 'Asist' : 'Hücum ribaundu'} ${esc(etiket(m, id))}">${esc(oyuncu(m, id).no || ad[id])}</button>`).join('')}`
  } else bilgi = `<span class="son">${hazir ? `<b>${TURLER[hazir]}:</b> oyuncuyu seç` : secili ? `<b>${esc(etiket(m, secili))}:</b> ne yaptı?` : son ? esc(olayYaz(m, son)) : 'Önce oyuncuya, sonra yaptığına dokun'}</span>`
  return `<div class="kayit">
  <div class="rakip"><span>Rakip</span><button data-a="rakip" data-v="r1">+1</button><button data-a="rakip" data-v="r2">+2</button><button data-a="rakip" data-v="r3">+3</button><button data-a="rakip" data-v="rf">Faul</button></div>
  <div class="oyuncular">${sira.map(id => { const x = oyuncu(m, id), r = h.oyuncu[id]; return `<button data-a="oyuncu" data-v="${esc(id)}" aria-pressed="${secili === id}" class="${r.fa >= 5 ? 'dolu' : r.fa === 4 ? 'riskli' : ''}"><b>${esc(x.no || '–')}</b><span>${esc(ad[id])}</span><small>${r.say} sayı</small><small>${r.fa} faul</small></button>` }).join('')}</div>
  <div class="bilgi">${bilgi}<button class="geriAl" data-a="geriAl"${son || secili || hazir ? '' : ' disabled'}>${secili || hazir ? 'Vazgeç' : 'Geri al'}</button></div>
  <div class="atis">${ATIS.map(([t, a, d]) => `<button data-a="olay" data-v="${t}" class="${t[2] === '+' ? 'girdi' : 'kacti'}" aria-pressed="${hazir === t}"><b>${a}</b><small>${d}</small></button>`).join('')}</div>
  <div class="diger">${DIGER.map(([t, a]) => `<button data-a="olay" data-v="${t}" aria-pressed="${hazir === t}">${a}</button>`).join('')}<button class="degis" data-a="degis">Oyuncu değiştir</button></div></div>`
}
function olayYaz(m, e) {
  if (e.t === 'pr') return periyotAdi(e.p) + ' başladı'
  if (e.t === 'dg') return 'Sahada: ' + e.l.map(id => etiket(m, id)).join(', ')
  return e.o ? etiket(m, e.o) + ' · ' + TURLER[e.t] : TURLER[e.t]
}
const macSatir = (m, r, dk) => [dk ? saatYaz(r.dk) : '–', r.say, `${r.i2}/${r.d2}`, `${r.i3}/${r.d3}`, `${r.i1}/${r.d1}`, r.hr, r.sr, rib(r), r.as, r.tc, r.tk, r.bl, r.fa, (r.ar > 0 ? '+' : '') + r.ar, verim(r)]
const MAC_BAS = ['Süre', 'Sayı', '2S', '3S', 'SA', 'HR', 'SR', 'Rib', 'As', 'TÇ', 'TK', 'Bl', 'F', '+/−', 'Ver']
function tabloCiz(m, h) {
  const l = [...m.oyuncular].sort(siraNo), t = h.takim
  return `<div class="kaydir"><table class="periyotlar"><thead><tr><th scope="col">Takım</th>${h.periyotlar.map(p => `<th scope="col">${periyotKisa(p.p)}</th>`).join('')}<th scope="col">Toplam</th></tr></thead><tbody>
  <tr><th scope="row">${TAKIM}</th>${h.periyotlar.map(p => `<td>${p.biz}</td>`).join('')}<td><b>${h.biz}</b></td></tr><tr><th scope="row">${esc(m.rakip)}</th>${h.periyotlar.map(p => `<td>${p.rakip}</td>`).join('')}<td><b>${h.rakip}</b></td></tr></tbody></table></div>
  <p class="oranlar"><span>2 sayı <b>${yuzde(t.i2, t.d2)}</b></span><span>3 sayı <b>${yuzde(t.i3, t.d3)}</b></span><span>Serbest <b>${yuzde(t.i1, t.d1)}</b></span></p>
  ${tablo(MAC_BAS, l.map(x => ({ ad: oyuncuHucre(x.no, x.ad), h: macSatir(m, h.oyuncu[x.id], t.dk > 0), c: h.oyuncu[x.id].oynadi ? '' : 'oynamadi' })), macSatir(m, t, t.dk > 0))}
  <div class="dugmeler"><button class="ana" data-a="paylas">Özeti paylaş</button><button data-a="macCsv">Excel dosyası (CSV)</button><button data-a="yazdir">Yazdır</button></div>${KISALTMA}`
}
function akisCiz(m) {
  if (!m.olaylar.length) return `<p class="not">Kaydettiğin her hareket burada sıralanır. Yanlış olanı buradan düzeltebilirsin.</p>`
  let biz = 0, rakip = 0, p = 1
  const l = m.olaylar.map(e => {
    biz += PUAN[e.t] || 0; rakip += { r1: 1, r2: 2, r3: 3 }[e.t] || 0
    if (e.t === 'pr') { p = e.p; return `<li class="bolum">${periyotAdi(e.p)}</li>` }
    const duz = e.t !== 'dg'
    return `<li><time>${periyotKisa(p)} ${saatYaz(periyotSuresi(m, p) - e.s)}</time><span>${esc(olayYaz(m, e))}</span><b>${PUAN[e.t] || e.t in { r1: 1, r2: 1, r3: 1 } ? biz + '–' + rakip : ''}</b>${duz ? `<button data-a="duzelt" data-v="${esc(e.i)}" aria-label="Düzelt: ${esc(olayYaz(m, e))}">Düzelt</button>` : ''}</li>`
  })
  return `<ol class="akis">${l.reverse().join('')}</ol>`
}

// ---------- Kayıt işlemleri ----------
function ekle(t, o, ek) {
  const m = mac()
  const e = { i: kimlik(), t, p: sonPeriyot(m), s: Math.round(gecen(m) * 10) / 10, ...ek }
  if (o) e.o = o
  m.olaylar.push(e); kaydet(m); titre(12)
  return e
}
function olay(t, id) {
  const m = mac()
  ekle(t, id); secili = hazir = null
  takip = t === 's2+' || t === 's3+' ? { t: 'as', haric: id } : t[0] === 's' && t[2] === '-' ? { t: 'hr' } : null
  if (t === 'fa') { const n = hesapla(m).oyuncu[id].fa; if (n >= 5) { titre([80, 60, 80]); bildir(`${etiket(m, id)} 5 faulle oyun dışı, değiştir`) } else if (n === 4) bildir(`${etiket(m, id)} 4 faulde`) }
  ciz()
}
function geriAl() {
  // Yarım kalan seçim varsa yalnız o bırakılır, önceki kayıt silinmez.
  if (secili || hazir) { secili = hazir = null; return ciz() }
  const m = mac(), e = m.olaylar.pop()
  if (!e) return
  if (e.t === 'pr') { m.gecen = e.s; m.basla = null }
  secili = hazir = takip = null
  kaydet(m); bildir('Geri alındı: ' + olayYaz(m, e)); ciz()
}
function pencereAc(html) { pencere.innerHTML = html; if (!pencere.open) pencere.showModal() }
let degisim
function degisAc() { const m = mac(), h = hesapla(m); degisim = new Set(sahadakiler(m).filter(id => h.oyuncu[id].fa < 5)); degisCiz() }
function degisCiz() {
  const m = mac(), h = hesapla(m, gecen(m)), ad = adlar(m)
  const uygun = m.oyuncular.filter(x => h.oyuncu[x.id].fa < 5).length, gerek = Math.min(5, uygun)
  pencereAc(`<h2>Sahadaki 5 oyuncu</h2><p class="not">Çıkana ve girene dokun. Seçili: ${degisim.size}/${gerek}</p><div class="secim">${[...m.oyuncular].sort(siraNo).map(x => { const r = h.oyuncu[x.id]; return `<button data-a="degisSec" data-v="${esc(x.id)}" aria-pressed="${degisim.has(x.id)}"${r.fa >= 5 && !degisim.has(x.id) ? ' disabled' : ''}><b>${esc(x.no || '–')}</b><span>${esc(ad[x.id])}</span><small>${r.fa} faul${h.takim.dk ? ' · ' + saatYaz(r.dk) : ''}</small></button>` }).join('')}</div>
  <div class="dugmeler"><button data-a="kapat">Vazgeç</button><button class="ana" data-a="degisTamam"${degisim.size === gerek ? '' : ' disabled'}>Değiştir</button></div>`)
}
function periyotAc() {
  const m = mac(), p = sonPeriyot(m), kalan = periyotSuresi(m, p) - gecen(m)
  pencereAc(`<h2 tabindex="-1" autofocus>${periyotAdi(p)}</h2><form data-f="saat"><label>Kalan süre<input name="kalan" inputmode="numeric" value="${saatYaz(kalan)}" maxlength="5"></label><p class="hata" role="alert"></p><button>Süreyi düzelt</button></form>
  ${m.bitti ? '' : `<button class="ana genis" data-a="sonraki">${periyotAdi(p + 1)} başlasın</button><button class="genis" data-a="bitir">Maçı bitir</button>`}<button class="genis" data-a="kapat">Kapat</button>`)
}
function duzeltAc(i) {
  const m = mac(), e = m.olaylar.find(x => x.i === i)
  pencereAc(`<h2>${esc(olayYaz(m, e))}</h2>${e.o ? `<form data-f="duzelt" data-i="${esc(i)}"><label>Oyuncu<select name="o">${[...m.oyuncular].sort(siraNo).map(x => `<option value="${esc(x.id)}"${x.id === e.o ? ' selected' : ''}>${esc((x.no ? x.no + ' ' : '') + x.ad)}</option>`).join('')}</select></label>
  <label>Hareket<select name="t">${[...ATIS, ...DIGER].map(([t]) => `<option value="${t}"${t === e.t ? ' selected' : ''}>${TURLER[t]}</option>`).join('')}</select></label><button class="ana genis">Kaydet</button></form>` : ''}<button class="genis kirmizi" data-a="olaySil" data-v="${esc(i)}">Bu kaydı sil</button><button class="genis" data-a="kapat">Vazgeç</button>`)
}

// ---------- Dışa aktarma ----------
async function dosyaVer(ad, icerik, tur) {
  const f = new File([icerik], ad, { type: tur })
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f] }); return true } catch (e) { if (e.name === 'AbortError') return false }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(f); a.download = ad; document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 1e4)
  return true
}
const csv = s => '\ufeff' + s.map(r => r.map(v => { v = String(v); if (/^[=+@\-\t\r]/.test(v) && !/^[+-]?\d+$/.test(v)) v = "'" + v; return '"' + v.replaceAll('"', '""') + '"' }).join(';')).join('\r\n')
const dosyaAdi = s => s.toLocaleLowerCase('tr').replace(/[^\p{L}\d]+/gu, '-').replace(/^-|-$/g, '')
const ATIS_BAS = ['Süre', 'Sayı', '2S isabet', '2S deneme', '3S isabet', '3S deneme', 'SA isabet', 'SA deneme', 'Hücum rib.', 'Savunma rib.', 'Ribaund', 'Asist', 'Top çalma', 'Top kaybı', 'Blok', 'Faul', 'Artı eksi', 'Verimlilik']
const csvSatir = r => [saatYaz(r.dk), r.say, r.i2, r.d2, r.i3, r.d3, r.i1, r.d1, r.hr, r.sr, rib(r), r.as, r.tc, r.tk, r.bl, r.fa, r.ar, verim(r)]
function macCsv() {
  const m = mac(), h = hesapla(m, gecen(m))
  return dosyaVer(`${m.tarih}-${dosyaAdi(m.rakip)}.csv`, csv([[TAKIM, h.biz, m.rakip, h.rakip, m.tarih], ['Periyot', ...h.periyotlar.map(p => periyotKisa(p.p))], [TAKIM, ...h.periyotlar.map(p => p.biz)], [m.rakip, ...h.periyotlar.map(p => p.rakip)], [],
    ['No', 'Oyuncu', ...ATIS_BAS], ...[...m.oyuncular].sort(siraNo).map(x => [x.no, x.ad, ...csvSatir(h.oyuncu[x.id])]), ['', 'Takım', ...csvSatir(h.takim)]]), 'text/csv')
}
function sezonCsv() {
  const z = sezon(db.maclar)
  return dosyaVer(`sezon-${bugun()}.csv`, csv([['No', 'Oyuncu', 'Maç', ...ATIS_BAS], ...z.oyuncular.map(r => [r.no, r.ad, r.mac, ...csvSatir(r)]), ['', 'Takım', z.mac, ...csvSatir(z.takim)]]), 'text/csv')
}
async function kopyala(metin, tamam) {
  try { await navigator.clipboard.writeText(metin); bildir(tamam) }
  catch { pencereAc(`<h2>Metni seçip kopyala</h2><textarea rows="10" readonly>${esc(metin)}</textarea><button class="genis" data-a="kapat">Kapat</button>`) }
}
async function paylas() {
  const m = mac(), h = hesapla(m, gecen(m)), t = h.takim
  const s = [`${TAKIM} ${h.biz} – ${h.rakip} ${m.rakip}`, tarihYaz(m.tarih), 'Periyotlar: ' + h.periyotlar.map(p => p.biz + '-' + p.rakip).join(', '), '']
  for (const x of [...m.oyuncular].sort((a, b) => h.oyuncu[b.id].say - h.oyuncu[a.id].say || siraNo(a, b))) {
    const r = h.oyuncu[x.id]
    if (r.oynadi) s.push(`${x.no ? x.no + ' ' : ''}${x.ad}: ${r.say} sayı, ${rib(r)} ribaund, ${r.as} asist, ${r.tc} top çalma`)
  }
  s.push('', `Takım: 2 sayı ${t.i2}/${t.d2}, 3 sayı ${t.i3}/${t.d3}, serbest ${t.i1}/${t.d1}, ${rib(t)} ribaund, ${t.tk} top kaybı`)
  const metin = s.join('\n')
  if (matchMedia('(pointer:coarse)').matches && navigator.share) { try { await navigator.share({ text: metin }); return } catch (e) { if (e.name === 'AbortError') return } }
  kopyala(metin, 'Özet kopyalandı')
}
async function yedekAl() {
  const v = { ...db, tur: 'cakabey-istatistik', maclar: db.maclar.map(m => ({ ...m, gecen: gecen(m), basla: null })) }
  if (await dosyaVer(`basketbol-istatistik-yedek-${bugun()}.json`, JSON.stringify(v), 'application/json')) { db.yedek = Date.now(); kaydet(); ciz() }
}
const metinMi = (x, n) => typeof x === 'string' && x.length <= n
const macGecerli = m => m && metinMi(m.id, 40) && metinMi(m.rakip, 60) && metinMi(m.tarih, 10) && /^\d{4}-\d\d-\d\d$/.test(m.tarih) && Number.isFinite(m.sure) && m.sure > 0 && Array.isArray(m.ilk5) && Array.isArray(m.oyuncular) &&
  m.oyuncular.every(x => metinMi(x?.id, 80) && metinMi(x.ad, 60) && metinMi(x.no, 2)) && Array.isArray(m.olaylar) && (() => {
    const v = new Set(m.oyuncular.map(x => x.id))
    return m.ilk5.every(i => v.has(i)) && m.olaylar.every(e => e && Object.hasOwn(TURLER, e.t) && metinMi(e.i, 40) && Number.isFinite(e.p) && Number.isFinite(e.s) && (e.t === 'dg' ? Array.isArray(e.l) && e.l.every(i => v.has(i)) : e.t === 'pr' || e.t[0] === 'r' ? true : v.has(e.o)))
  })()
async function yukle(f) {
  let d
  try { d = JSON.parse(await f.text()); if (d.tur !== 'cakabey-istatistik' || !Array.isArray(d.maclar) || !d.maclar.every(macGecerli)) throw 0 }
  catch { return bildir('Bu dosya bir istatistik yedeği değil ya da bozuk. Hiçbir şey değişmedi.') }
  let n = 0
  for (const m of d.maclar) {
    m.gecen = Math.max(0, Number(m.gecen) || 0); m.basla = null
    const i = db.maclar.findIndex(x => x.id === m.id)
    if (i < 0) { db.maclar.push(m); n++ } else if ((m.degisti || 0) > (db.maclar[i].degisti || 0)) { db.maclar[i] = m; n++ }
  }
  const k = kadroEkle((Array.isArray(d.kadro) ? d.kadro : []).filter(x => metinMi(x?.ad, 60) && x.ad.trim()).map(x => ({ ad: x.ad, no: /^\d{1,2}$/.test(x.no) ? String(x.no) : '', id: metinMi(x.id, 80) ? x.id : undefined })))
  kaydet(); ciz(); bildir(`${n} maç ve ${k} oyuncu yüklendi`)
}
function kadroEkle(l) {
  let n = 0
  for (const x of l) {
    const a = adAnahtari(x.ad), v = db.kadro.find(y => y.id === x.id || adAnahtari(y.ad) === a)
    if (v) { if (v.no === '' && x.no) v.no = x.no } else { db.kadro.push({ id: x.id || a, ad: x.ad, no: x.no || '' }); n++ }
  }
  return n
}
// Kadro bağlantısı: adlar adresin # bölümünde durur, sunucuya gönderilmez.
const linkYap = () => location.origin + '/stats/#kadro=' + btoa(String.fromCharCode(...new TextEncoder().encode(db.kadro.map(x => (x.no ? x.no + ' ' : '') + x.ad).join('\n')))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
function linkCoz(s) {
  const m = s.match(/#kadro=([\w-]+)/)
  if (!m) return null
  try { return kadroCoz(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(m[1].replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0)))) } catch { return [] }
}

// ---------- Olaylar ----------
const ISLEM = {
  sekme: v => git({ ad: 'ana', sekme: v }), ana: () => git({ ad: 'ana', sekme: 'maclar' }),
  yeni: () => formAc(), ac: v => git({ ad: 'mac', mac: v, sekme: db.maclar.find(m => m.id === v).bitti ? 'tablo' : 'kayit' }),
  ort: v => { ortalama = !!v; ciz() }, sezonCsv, macCsv, paylas, yedekAl, yazdir: () => print(),
  kadroLink: () => kopyala(linkYap(), 'Kadro bağlantısı kopyalandı'),
  oyuncuSil: v => { const x = db.kadro.find(y => y.id === v); pencereAc(`<h2>${esc(x.ad)} kadrodan çıkarılsın mı?</h2><p>Eski maçlardaki istatistikleri kalır.</p><div class="dugmeler"><button data-a="kapat">Vazgeç</button><button class="kirmizi" data-a="oyuncuSilTamam" data-v="${esc(v)}">Çıkar</button></div>`) },
  oyuncuSilTamam: v => { db.kadro = db.kadro.filter(x => x.id !== v); kaydet(); pencere.close(); ciz() },
  formIptal: () => git(form.id && db.maclar.some(m => m.id === form.id) ? { ad: 'mac', mac: form.id, sekme: 'kayit' } : { ad: 'ana', sekme: 'maclar' }),
  ilk: v => { formOku(); const x = form.liste[v]; x.ilk = !x.ilk; formTazele() },
  macSekme: v => { ekran.sekme = v; secili = hazir = null; ciz(); scrollTo(0, 0) },
  saat: () => { const m = mac(); if (m.basla) saatDur(m); else { if (gecen(m) >= periyotSuresi(m, sonPeriyot(m))) return periyotAc(); m.basla = Date.now() } kaydet(m); ciz(); ekranAcikTut() },
  periyot: periyotAc,
  sonraki: () => { const m = mac(), p = sonPeriyot(m); const s = gecen(m); saatDur(m); m.olaylar.push({ i: kimlik(), t: 'pr', p: p + 1, s }); m.gecen = 0; secili = hazir = takip = null; kaydet(m); pencere.close(); ciz() },
  bitir: () => { const m = mac(); saatDur(m); m.bitti = true; secili = hazir = takip = null; kaydet(m); pencere.close(); ekran.sekme = 'kayit'; ciz() },
  devam: () => { const m = mac(); m.bitti = false; kaydet(m); ciz() },
  rakip: v => { ekle(v); takip = null; ciz() },
  oyuncu: v => { if (hazir) olay(hazir, v); else { secili = secili === v ? null : v; takip = null; ciz() } },
  olay: v => { if (secili) olay(v, secili); else { hazir = hazir === v ? null : v; takip = null; ciz() } },
  takip: v => { const t = takip.t; ekle(t, v); takip = null; ciz() },
  geriAl, degis: degisAc,
  degisSec: v => { degisim.has(v) ? degisim.delete(v) : degisim.add(v); degisCiz() },
  degisTamam: () => { const m = mac(), eski = sahadakiler(m), l = [...degisim]; pencere.close(); if (l.length !== eski.length || l.some(x => !eski.includes(x))) { ekle('dg', null, { l }); secili = hazir = takip = null } ciz() },
  duzelt: duzeltAc,
  olaySil: v => { const m = mac(); m.olaylar = m.olaylar.filter(e => e.i !== v); takip = null; kaydet(m); pencere.close(); ciz(); bildir('Kayıt silindi') },
  macMenu: () => pencereAc(`<h2>${esc(mac().rakip)} maçı</h2><button class="genis" data-a="macDuzenle">Kadro, numara ve rakibi düzenle</button><button class="genis" data-a="yedekAl">Yedek al</button><button class="genis kirmizi" data-a="macSil">Maçı sil</button><button class="genis" data-a="kapat">Kapat</button>`),
  macDuzenle: () => { pencere.close(); formAc(mac()) },
  macSil: () => pencereAc(`<h2>Maç silinsin mi?</h2><p>${esc(mac().rakip)} maçının bütün istatistikleri silinir. Bu işlem geri alınamaz.</p><div class="dugmeler"><button data-a="kapat">Vazgeç</button><button class="kirmizi" data-a="macSilTamam">Maçı sil</button></div>`),
  macSilTamam: () => { db.maclar = db.maclar.filter(m => m.id !== ekran.mac); kaydet(); pencere.close(); git({ ad: 'ana', sekme: 'maclar' }) },
  kapat: () => pencere.close(),
}
// Aynı noktaya istemeden çift dokunuş tek sayılır; yoksa ikincisi yeni açılan ekrandaki düğmeye geçiyor.
let sonTik = { z: -1e9, x: 0, y: 0 }
document.addEventListener('click', e => {
  if (!e.detail || !e.target.closest('button')) return
  if (e.timeStamp - sonTik.z < 350 && Math.hypot(e.clientX - sonTik.x, e.clientY - sonTik.y) < 15) { e.preventDefault(); e.stopPropagation(); return }
  sonTik = { z: e.timeStamp, x: e.clientX, y: e.clientY }
}, true)
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) ISLEM[b.dataset.a](b.dataset.v) })
document.addEventListener('submit', e => {
  e.preventDefault()
  const f = e.target, v = f.elements, hata = x => { f.querySelector('.hata').textContent = x }
  if (f.dataset.f === 'mac') formKaydet()
  if (f.dataset.f === 'kadro') { const n = kadroEkle(linkCoz(v.liste.value) || kadroCoz(v.liste.value)); kaydet(); ciz(); bildir(n ? `${n} oyuncu eklendi` : 'Yeni oyuncu bulunamadı') }
  if (f.dataset.f === 'saat') {
    const m = mac(), s = v.kalan.value.trim().match(/^(\d{1,2})(?:[:., ]?(\d{2}))?$/), top = periyotSuresi(m, sonPeriyot(m)), k = s ? s[1] * 60 + +(s[2] || 0) : -1
    if (k < 0 || k > top || (s[2] && +s[2] > 59)) return hata(`Süreyi 6:30 ya da 630 gibi yaz; en fazla ${saatYaz(top)}.`)
    m.gecen = top - k; if (m.basla) m.basla = Date.now()
    kaydet(m); pencere.close(); ciz()
  }
  if (f.dataset.f === 'duzelt') { const m = mac(), x = m.olaylar.find(y => y.i === f.dataset.i); x.o = v.o.value; x.t = v.t.value; takip = null; kaydet(m); pencere.close(); ciz(); bildir('Kayıt düzeltildi') }
})
const rakam = i => (i.value = i.value.replace(/\D/g, ''))
function formTazele() {
  $('#ilkSay').textContent = `İlk 5: ${form.liste.filter(x => x.var && x.ilk).length}/5`
  $('#formHata').textContent = ''
  kok.querySelectorAll('[data-a=ilk]').forEach((b, i) => { const x = form.liste[i]; b.setAttribute('aria-pressed', x.ilk && x.var); b.disabled = form.basladi || !x.var; b.closest('li').className = x.var ? '' : 'yok' })
}
document.addEventListener('input', e => {
  const i = e.target, d = i.dataset
  if (d.no !== undefined) { db.kadro.find(x => x.id === d.no).no = rakam(i); kaydet() }
  if (d.fno !== undefined) form.liste[d.fno].no = rakam(i)
})
document.addEventListener('change', e => {
  const i = e.target
  if (i.dataset.var !== undefined) { form.liste[i.dataset.var].var = i.checked; formTazele() }
  if (i.dataset.yukle !== undefined && i.files[0]) { yukle(i.files[0]); i.value = '' }
})
// Aynı sayfa ikinci sekmede açıksa oradaki kayıt buraya yansır, üzerine yazılmaz.
addEventListener('storage', e => {
  if (e.key !== ANAHTAR) return
  try { db = oku() } catch { return }
  if (pencere.open) pencere.close()
  if (ekran.ad === 'mac' && !mac()) return git({ ad: 'ana', sekme: 'maclar' })
  if (ekran.ad !== 'form') { secili = hazir = takip = null; ciz() }
})

let kilit = null
async function ekranAcikTut() {
  const gerek = ekran.ad === 'mac' && mac() && !mac().bitti && document.visibilityState === 'visible'
  try {
    if (gerek && (!kilit || kilit.released)) kilit = await navigator.wakeLock?.request('screen')
    else if (!gerek && kilit) { await kilit.release(); kilit = null }
  } catch {}
}
document.addEventListener('visibilitychange', ekranAcikTut)

function ciz() { kok.innerHTML = { ana: anaCiz, form: formCiz, mac: macCiz }[ekran.ad]() }
setInterval(() => {
  if (ekran.ad !== 'mac') return
  const m = mac()
  if (!m?.basla) return
  if (gecen(m) >= periyotSuresi(m, sonPeriyot(m))) { saatDur(m); kaydet(m); titre([200, 100, 200]); bildir(periyotAdi(sonPeriyot(m)) + ' süresi doldu'); ciz(); return }
  $('#saat').innerHTML = saatIci(m)
}, 250)

function linkAl() {
  const gelen = linkCoz(location.hash)
  if (!gelen) return
  history.replaceState(null, '', '/stats/')
  const n = kadroEkle(gelen); kaydet()
  bildir(gelen.length ? (n ? `${n} oyuncu kadroya eklendi` : 'Kadro zaten yüklü') : 'Kadro bağlantısı bozuk')
}
addEventListener('hashchange', () => { linkAl(); if (ekran.ad === 'ana') ciz() })
linkAl()
const suren = db.maclar.find(m => m.basla)
git(suren ? { ad: 'mac', mac: suren.id, sekme: 'kayit' } : ekran)
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/stats/sw.js', { scope: '/stats/' }).catch(() => {})
