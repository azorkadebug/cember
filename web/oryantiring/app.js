import {qrOku,ozet,yeniKosu,okut,siradaki,araSureler,sureYaz} from './cekirdek.js'
import {esitleyici,parkurAl} from './esitle.js'
import {kameraAc} from './kamera.js'

const el=id=>document.getElementById(id)
function yaz(id,s) {
  el(id).textContent=s
  el(id).hidden=!s
}
function oge(tag,cls,s) {
  const node=document.createElement(tag)
  node.className=cls
  node.textContent=s
  return node
}
let onceKatil=false,hata=false,k,p,kamera,ses,kilit,kilitBekliyor=false
const depo=esitleyici(()=>{
  hata=true
  yaz('baglanti','Cihaz kaydı başarısız. Depolama alanını kontrol et.')
},yenile)
const etkin=()=>k?.durum==='kosuyor'
function bildir(s,tip='uyari') {
  el('bildirim').dataset.tip=tip
  yaz('bildirim',s)
}
async function uyanik() {
  if (!etkin() || document.hidden) {
    kilit?.release().catch(()=>{})
    kilit=null
  } else if (!kilitBekliyor && !kilit && navigator.wakeLock) {
    kilitBekliyor=true
    try {
      const w=await navigator.wakeLock.request('screen')
      kilit=w
      w.addEventListener('release',()=>{ if (kilit===w) kilit=null })
      if (!etkin() || document.hidden) uyanik()
    } catch {}
    finally { kilitBekliyor=false }
  }
}
document.addEventListener('visibilitychange',uyanik)
function sesAc() {
  try {
    ses ??= new (window.AudioContext || window.webkitAudioContext)()
    if (ses.state==='suspended') ses.resume().catch(()=>{})
  } catch {}
}
document.addEventListener('click',sesAc)
document.addEventListener('touchend',sesAc)
function dogru() {
  try { navigator.vibrate?.(80) } catch {}
  if (!ses || ses.state!=='running') return
  const o=ses.createOscillator(),g=ses.createGain()
  o.frequency.value=880
  g.gain.value=.1
  g.gain.exponentialRampToValueAtTime(.001,ses.currentTime+.14)
  o.connect(g).connect(ses.destination)
  o.start()
  o.stop(ses.currentTime+.15)
}
function kapat() {
  kamera?.kapat()
  kamera=null
  el('kamera-kutu').hidden=true
  yaz('kamera-ac','Kamerayı aç')
}
function kameraHata(kod) {
  kapat()
  yaz('kamera-hata',({ 'izin-yok':'Kamera izni gerekli.', 'kamera-yok':'Kamera bulunamadı.',
    mesgul:'Kamera meşgul.' })[kod] ?? 'Kamera desteklenmiyor. Kodu elle gir.')
}
el('video').addEventListener('kamerahata',e=>kameraHata(e.detail))
el('kamera-ac').addEventListener('click',async()=>{
  if (kamera) return kapat()
  const id=k.id
  el('kamera-ac').disabled=true
  el('kamera-kutu').hidden=false
  yaz('kamera-hata','')
  try {
    kamera=await kameraAc(el('video'),tara)
    if (!etkin() || k.id!==id) kapat()
    else yaz('kamera-ac','Kamerayı kapat')
  } catch(e) { kameraHata(e.message) }
  finally { el('kamera-ac').disabled=false }
})
function saat() {
  if (etkin()) yaz('sure',sureYaz(k.basla==null ? 0 : Date.now()-k.basla))
}
setInterval(saat,250)
function yenile() {
  const kayit=depo.oku('kosu')
  const parkur=kayit && depo.oku('parkur.'+kayit.kod)
  if (kayit && (!kayit.id || !Array.isArray(kayit.okutma) || !Array.isArray(parkur?.hedefler))) {
    hata=true
    yaz('baglanti','Koşu kaydı okunamadı.')
  }
  if (k?.id!==kayit?.id) {
    onceKatil=false
    kapat()
    yaz('bildirim','')
    yaz('kamera-hata','')
  }
  k=kayit?.id && Array.isArray(kayit.okutma) && Array.isArray(parkur?.hedefler) ? kayit : null
  p=parkur
  const q=depo.kuyruk()
  const durum=q.some(a=>a.reddedildi) ? 'reddedildi' : !navigator.onLine ? 'cevrimdisi' :
    q.length ? 'bekliyor' : 'gonderildi'
  el('baglanti').dataset.durum=durum
  if (!hata) yaz('baglanti',({reddedildi:'Gönderilemeyen kayıt var',cevrimdisi:'Çevrimdışı',
    bekliyor:'Gönderim bekliyor',gonderildi:k?.gonderildi ? 'Gönderildi' : 'Bağlı'})[durum])
  el('ekran-katil').hidden=!!k
  el('ekran-kosu').hidden=!etkin()
  el('ekran-sonuc').hidden=!k || etkin()
  uyanik()
  if (!etkin()) kapat()
  if (!k) return
  const sayac=k.okutma.length+'/'+p.hedefler.length
  if (etkin()) {
    saat()
    yaz('parkur-ad',p.ad)
    yaz('kosu-ad',k.ad)
    yaz('sayac',sayac)
    const sonraki=siradaki(p,k)
    el('ilerleme').replaceChildren(...p.hedefler.map((h,i)=>oge('li','nokta '+
      (k.okutma.some(a=>a.i===i) ? 'bulundu' : h===sonraki ? 'siradaki' : 'bekliyor'),h.no)))
    yaz('yonerge',k.basla==null ? 'Başlangıç kodunu okut.' :
      k.okutma.length===p.hedefler.length ? 'Bitiş kodunu okut.' :
      sonraki ? 'Sıradaki hedef '+sonraki.no+(sonraki.ad==='Hedef '+sonraki.no ? '' : ' · '+sonraki.ad) : 'İstediğin hedefi okut.')
  } else {
    yaz('sonuc-baslik',onceKatil ? 'Önce parkura katıl.' : k.durum==='bitti' ? 'Koşu tamamlandı' : 'Koşuyu bıraktın')
    yaz('sonuc-sure',k.bitis==null ? '—' : sureYaz(k.bitis))
    yaz('sonuc-ozet',k.ad+' · '+sayac+' hedef · '+k.yanlis+' sıra hatası')
    el('ara-liste').replaceChildren(...araSureler(p,k).map(a=>{
      const li=oge('li','','')
      li.append(oge('span','no',a.no),oge('span','ad',a.ad),oge('span','ara',sureYaz(a.ara)))
      return li
    }))
  }
}
async function kaydet(yeni,eski) {
  const ok=await depo.kaydet(yeni,eski)
  yenile()
  if (ok) depo.dene()
  else if (etkin()) bildir('Kayıt değişti veya kaydedilemedi. Yeniden dene.','hata')
  return ok
}
function sor(baslik,metin,evet) {
  const d=el('onay')
  yaz('onay-baslik',baslik)
  yaz('onay-metin',metin)
  const bitir=()=>d.close ? d.close() : d.removeAttribute('open')
  function cevap(e) {
    e.preventDefault()
    temizle()
    bitir()
    if (e.currentTarget===el('onay-evet')) evet()
  }
  const dugmeler=[el('onay-hayir'),el('onay-evet')]
  function temizle() {
    for (const b of dugmeler) b.removeEventListener('click',cevap)
    d.removeEventListener('cancel',temizle)
  }
  for (const b of dugmeler) b.addEventListener('click',cevap)
  d.addEventListener('cancel',temizle)
  if (d.showModal) d.showModal()
  else d.setAttribute('open','')
}
el('birak').addEventListener('click',()=>{
  const eski=k
  sor('Koşuyu bırak','Koşuyu bırakmak istiyor musun?',()=>kaydet(eski.basla==null ? null :
    {...eski,durum:'birakti',surum:eski.surum+1,gonderildi:false},eski))
})
el('yeni-kosu').addEventListener('click',()=>kaydet(null,k))
let zincir=Promise.resolve()
function tara(metin) {
  if (!etkin() || el('onay').hasAttribute('open')) return
  const id=k.id,t=Date.now()
  zincir=zincir.then(async()=>{
    if (!etkin() || k.id!==id || el('onay').hasAttribute('open')) return
    const qr=qrOku(metin)
    if (qr?.tur!=='nokta') return bildir('Geçersiz nokta kodu.','hata')
    const o=await ozet(k.kod,qr.jeton)
    if (!etkin() || k.id!==id) return
    const eski=k
    const r=okut(p,k,o,t)
    if (r.olay==='bitis-eksik') {
      const son=okut(p,k,o,t,{eksikleBitir:true}).kosu
      return sor('Eksik hedef',r.eksik+' hedef kaldı. Yine de bitirilsin mi?',async()=>{
        if (await kaydet(son,eski)) dogru()
      })
    }
    if (r.kosu!==eski && !await kaydet(r.kosu,eski)) return
    const iyi=['basladi','dogru','bitti'].includes(r.olay)
    if (iyi) dogru()
    bildir(({basladi:'Koşu başladı!',dogru:'Hedef '+r.hedef?.no+' bulundu!',tekrar:'Bu hedefi zaten buldun.',
      'sira-yanlis':'Önce '+r.beklenen?.no+' numaralı hedefi bul.',yabanci:'Bu nokta parkurda yok.',
      'once-basla':'Önce başlangıcı okut.','zaten-basladi':'Koşu zaten başladı.',bitti:'Tebrikler!'})[r.olay],
      iyi ? 'iyi' : 'uyari')
  }).catch(()=>bildir('Kod işlenemedi. Tekrar dene.','hata'))
  return zincir
}
el('elle-form').onsubmit=e=>{
  e.preventDefault()
  tara(el('elle-kod').value)
  el('elle-kod').value=''
}
const kimlik=depo.oku('kimlik')
el('ad').value=kimlik?.ad ?? ''
el('sinif').value=kimlik?.sinif ?? ''
const tur=()=>document.querySelector('input[name=tur]:checked')?.value ?? 'birey'
const etiket=()=>yaz('ad-etiket',tur()==='takim' ? 'Takım adı' : 'Takma ad')
for (const r of document.querySelectorAll('input[name=tur]')) {
  r.checked=r.value===(kimlik?.tur ?? 'birey')
  r.onchange=etiket
}
etiket()
el('katil-form').onsubmit=async e=>{
  e.preventDefault()
  const kod=qrOku('#p='+el('kod').value.trim())?.kod
  const bilgi={ad:el('ad').value.trim(),sinif:el('sinif').value.trim(),tur:tur()}
  if (!kod || !bilgi.ad || bilgi.ad.length>24 || bilgi.sinif.length>12)
    return yaz('katil-hata','Parkur kodunu, adını ve sınıfını kontrol et.')
  el('katil-dugme').disabled=true
  yaz('katil-hata','')
  try {
    let parkur
    try { parkur=await parkurAl(kod) }
    catch { parkur=depo.oku('parkur.'+kod) }
    if (!parkur?.acik || !Array.isArray(parkur.hedefler))
      return yaz('katil-hata','Parkur kapalı veya bulunamadı. Kodu ve bağlantını kontrol et.')
    if (!depo.yaz('parkur.'+kod,parkur)) return
    depo.yaz('kimlik',bilgi)
    await kaydet(yeniKosu({kod,sahip:parkur.sahip,...bilgi}),null)
  } catch { yaz('katil-hata','Katılım başarısız. Tekrar dene.') }
  finally { el('katil-dugme').disabled=false }
}
function baglanti() {
  const hash=location.hash
  if (!/^#[qp]=/i.test(hash)) return
  const qr=qrOku(hash)
  yenile()
  if (qr?.tur==='parkur') el('kod').value=qr.kod
  else if (etkin()) tara(hash)
  else if (k) {
    onceKatil=true
    yaz('sonuc-baslik','Önce parkura katıl.')
  }
  else yaz('katil-hata','Önce parkura katıl.')
  history.replaceState(history.state,'',location.pathname+location.search)
}
yenile()
baglanti()
addEventListener('hashchange',baglanti)
depo.baslat()
navigator.serviceWorker?.register('/oryantiring/sw.js',{scope:'/oryantiring/'}).catch(()=>{})
