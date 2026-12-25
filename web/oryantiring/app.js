import {saatFarkiOlc,sinifOzu,sinifListesi,qrOku,ozet,yeniKosu,okut,siradaki,araSureler,sureYaz,saatKur} from './cekirdek.js'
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
let gosterilen,onceKatil=false,hata=false,k,p,kamera,ses,kilit,kilitBekliyor=false
const depo=esitleyici(()=>{
  hata=true
  yaz('baglanti','Cihaz kaydı başarısız. Depolama alanını kontrol et.')
},yenile)
const etkin=()=>k?.durum==='kosuyor'
let saatim=saatKur(Date.now,()=>performance.now(),Number(depo.oku('saat')) || 0)
document.addEventListener('visibilitychange',()=>{ if (document.hidden) saatim.gizlen() })
function simdi() {
  const once=saatim.duzelt(),t=saatim.simdi()
  if (saatim.duzelt()!==once) depo.yaz('saat',saatim.duzelt())
  return t
}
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
    if (!ses) ses=new (window.AudioContext || window.webkitAudioContext)()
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
  el('okundu').hidden=true
  yaz('kamera-ac','Kamerayı aç')
}
const yerAdi=h=>h.ad && h.ad!=='Hedef '+h.no ? h.ad : ''
// Okuma sonrası kamera susar; çocuk telefonu indirip koşar, hedefe varınca düğmeye basar.
function okundu(iyi,metin) {
  if (!kamera || !etkin()) return false
  kamera.duraklat()
  yaz('bildirim','')
  el('okundu').dataset.tip=iyi ? 'iyi' : 'uyari'
  yaz('okundu-isaret',iyi ? '✓' : '!')
  yaz('okundu-metin',metin)
  // ✓ biraz durur, sonra sağa çekilip yerini sıradaki hedefe bırakır (süreler stil.css'te).
  const biten=k.okutma.length===p.hedefler.length,sonraki=siradaki(p,k)
  const goster=iyi && (biten || !!sonraki)
  el('okundu').classList.toggle('gecisli',goster)
  el('okundu-sonraki').hidden=!goster
  if (goster) {
    el('sonraki-no').classList.toggle('yazi',biten)
    yaz('sonraki-no',biten ? 'Bitiş' : String(sonraki.no))
    yaz('sonraki-ad',biten ? '' : yerAdi(sonraki))
  }
  el('okundu').hidden=true
  void el('okundu').offsetWidth // elle kod girilince de canlandırma baştan başlasın
  el('okundu').hidden=false
  yaz('kamera-ac',!iyi ? 'Tekrar tara' : k.okutma.length===p.hedefler.length ? 'Bitişi tara' : 'Sıradakini tara')
  return true
}
function kameraHata(kod) {
  kapat()
  yaz('kamera-hata',({ 'izin-yok':'Kamera izni gerekli.', 'kamera-yok':'Kamera bulunamadı.',
    mesgul:'Kamera meşgul.' })[kod] ?? 'Kamera desteklenmiyor. Kodu elle gir.')
}
el('video').addEventListener('kamerahata',e=>kameraHata(e.detail))
el('kamera-ac').addEventListener('click',async()=>{
  if (kamera && !el('okundu').hidden) {
    el('okundu').hidden=true
    yaz('bildirim','')
    yaz('kamera-ac','Kamerayı kapat')
    return kamera.surdur()
  }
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
  if (etkin()) yaz('sure',sureYaz(k.basla==null ? 0 : simdi()-k.basla))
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
  const red=k ? q.some(a=>a.reddedildi && a.id===k.id) : q.some(a=>a.reddedildi)
  const durum=red ? 'reddedildi' : !navigator.onLine ? 'cevrimdisi' :
    q.some(a=>!a.reddedildi) ? 'bekliyor' : 'gonderildi'
  el('baglanti').dataset.durum=durum
  if (!hata) yaz('baglanti',({reddedildi:'Gönderilemedi · dokun',cevrimdisi:'Çevrimdışı',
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
    const noktalar=p.hedefler.map((h,i)=>oge('li','nokta '+
      (k.okutma.some(a=>a.i===i) ? 'bulundu' : h===sonraki ? 'siradaki' : 'bekliyor'),h.no))
    el('ilerleme').replaceChildren(...noktalar)
    yaz('yonerge',k.basla==null ? 'Başlangıç kodunu okut.' :
      k.okutma.length===p.hedefler.length ? 'Bitiş kodunu okut.' :
      sonraki ? 'Sıradaki hedef '+sonraki.no+(yerAdi(sonraki) && ' · '+yerAdi(sonraki)) : 'İstediğin hedefi okut.')
    // Sıradaki numara listede büyük durur; kart yalnız söyleyecek başka şey varsa görünür (ekran okuyucu hep duyar).
    el('yonerge-kart').className=k.basla!=null && sonraki && !yerAdi(sonraki) ? 'sr-only' : 'yonerge-kart'
    const liste=el('ilerleme'),isaretli=noktalar[p.hedefler.indexOf(sonraki)]
    if (isaretli && gosterilen!==k.id+sonraki.no) {
      gosterilen=k.id+sonraki.no
      const a=isaretli.getBoundingClientRect(),b=liste.getBoundingClientRect()
      liste.scrollLeft+=a.left-b.left-(b.width-a.width)/2
      liste.scrollTop+=a.top-b.top-(b.height-a.height)/2
    }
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
el('yeni-kosu').addEventListener('click',async()=>{
  if (!await kaydet(null,k)) return
  // Ortak tablet: sıradaki çocuk öncekinin adıyla koşmasın.
  depo.yaz('kimlik',null)
  kimlikDoldur(null)
})
el('baglanti').addEventListener('click',()=>{
  const r=depo.kuyruk().find(a=>a.reddedildi && (!k || a.id===k.id))
  if (r) sor('Sonuç gönderilemedi',r.ad+(r.sinif ? ' · '+r.sinif : '')+' koşusu sunucuya alınmadı; parkur kapanmış ya da silinmiş olabilir. '+
    r.okutma.length+' hedef, süre '+(r.bitis==null ? '—' : sureYaz(r.bitis))+'. Önce öğretmenine göster. Bu cihazdan silinsin mi?',
    async()=>{ await depo.reddedileniSil(r.id); yenile() })
})
let zincir=Promise.resolve()
function tara(metin,elle=false) {
  if (!etkin() || el('onay').hasAttribute('open')) return
  const id=k.id,t=simdi()
  zincir=zincir.then(async()=>{
    if (!etkin() || k.id!==id || el('onay').hasAttribute('open')) return
    const qr=qrOku(metin)
    if (qr?.tur!=='nokta') return bildir('Geçersiz nokta kodu.','hata')
    const o=await ozet(k.kod,qr.jeton)
    if (!etkin() || k.id!==id) return
    const eski=k
    const r=okut(p,k,o,t,{elle})
    if (r.olay==='bitis-eksik') {
      const son=okut(p,k,o,t,{eksikleBitir:true}).kosu
      return sor('Eksik hedef',r.eksik+' hedef kaldı. Yine de bitirilsin mi?',async()=>{
        if (await kaydet(son,eski)) dogru()
      })
    }
    if (r.kosu!==eski && !await kaydet(r.kosu,eski)) return
    const iyi=['basladi','dogru','bitti'].includes(r.olay)
    if (iyi) dogru()
    const sonuc=({basladi:'Koşu başladı!',dogru:'Hedef '+r.hedef?.no+' bulundu!',tekrar:'Bu hedefi zaten buldun.',
      'sira-yanlis':'Önce '+r.beklenen?.no+' numaralı hedefi bul.',yabanci:'Bu nokta parkurda yok.',
      'once-basla':'Önce başlangıcı okut.','zaten-basladi':'Koşu zaten başladı.',bitti:'Tebrikler!'})[r.olay]
    const dur=iyi || r.olay==='sira-yanlis' || r.olay==='yabanci'
    if (!dur || !okundu(iyi,sonuc)) bildir(sonuc,iyi ? 'iyi' : 'uyari')
  }).catch(()=>bildir('Kod işlenemedi. Tekrar dene.','hata'))
  return zincir
}
el('elle-form').onsubmit=e=>{
  e.preventDefault()
  tara(el('elle-kod').value,true)
  el('elle-kod').value=''
}
const tur=()=>document.querySelector('input[name=tur]:checked')?.value ?? 'birey'
const etiket=()=>yaz('ad-etiket',tur()==='takim' ? 'Takım adı' : 'Takma ad')
function kimlikDoldur(kimlik) {
  el('ad').value=kimlik?.ad ?? ''
  el('sinif').value=kimlik?.sinif ?? ''
  el('sinif-sec').value=kimlik?.sinif ?? ''
  if (el('sinif-sec').selectedIndex<0) el('sinif-sec').selectedIndex=0
  for (const r of document.querySelectorAll('input[name=tur]')) {
    r.checked=r.value===(kimlik?.tur ?? 'birey')
    r.onchange=etiket
  }
  etiket()
}
kimlikDoldur(depo.oku('kimlik'))
// Öğretmen sınıf listesi girdiyse öğrenci yazmaz, seçer.
let bakilan='',siniflar=[]
const LISTEDE_YOK='-'
const listeden=s=>s ? siniflar.find(x=>sinifOzu(x)===sinifOzu(s)) || '' : ''
function parkurGoster(x) {
  const sec=el('sinif-sec')
  if (!sec.hidden && sec.value && sec.value!==LISTEDE_YOK) el('sinif').value=sec.value
  const yok=!sec.hidden && sec.value===LISTEDE_YOK
  siniflar=sinifListesi(x?.siniflar)
  const var_=!!siniflar.length
  yaz('kod-bilgi',!x ? '' : !x.acik ? 'Bu parkur kapalı.' :
    [x.ad,x.okul].filter(s=>s && typeof s==='string').map(s=>s.slice(0,80)).join(' · '))
  sec.replaceChildren(...['',...siniflar,LISTEDE_YOK].map(s=>{
    const o=oge('option','',s==='' ? 'Sınıfını seç' : s===LISTEDE_YOK ? 'Sınıfım listede yok' : s)
    o.value=s
    return o
  }))
  sec.value=listeden(el('sinif').value.trim()) || (var_ && yok ? LISTEDE_YOK : '')
  sec.hidden=!var_
  el('sinif').hidden=var_
  el('istege-bagli').hidden=var_
  el('sinif-etiket').htmlFor=var_ ? 'sinif-sec' : 'sinif'
}
async function kodBak() {
  const kod=qrOku('#p='+el('kod').value.trim())?.kod || ''
  if (kod===bakilan) return
  bakilan=kod
  parkurGoster(null) // yanıt gelene dek önceki parkurun bilgisi kalmasın
  let x=null,ulasilamadi=false
  if (kod) {
    try { x=await parkurAl(kod) }
    catch { x=depo.oku('parkur.'+kod); ulasilamadi=true }
  }
  if (kod!==bakilan) return
  parkurGoster(x)
  if (ulasilamadi) bakilan=''
}
addEventListener('online',kodBak)
el('kod').addEventListener('input',kodBak)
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
    // Saati yanlış telefonun süresi öğretmenin ekranında da doğru aksın.
    const olcum=saatFarkiOlc(3000).catch(()=>null)
    try { parkur=await parkurAl(kod) }
    catch { parkur=depo.oku('parkur.'+kod) }
    if (!parkur?.acik || !Array.isArray(parkur.hedefler))
      return yaz('katil-hata','Parkur kapalı veya bulunamadı. Kodu ve bağlantını kontrol et.')
    // Liste her zaman katılınan parkurdan kurulur; başka parkurun sınıfı geçmez.
    parkurGoster(parkur)
    if (siniflar.length) {
      bilgi.sinif=el('sinif-sec').value
      if (!bilgi.sinif) return yaz('katil-hata','Sınıfını listeden seç.')
      if (bilgi.sinif===LISTEDE_YOK) bilgi.sinif=''
    }
    if (!depo.yaz('parkur.'+kod,parkur)) return
    depo.yaz('kimlik',bilgi)
    const fark=await olcum || 0
    saatim=saatKur(Date.now,()=>performance.now(),fark)
    depo.yaz('saat',fark)
    await kaydet(yeniKosu({kod,sahip:parkur.sahip,...bilgi}),null)
  } catch { yaz('katil-hata','Katılım başarısız. Tekrar dene.') }
  finally { el('katil-dugme').disabled=false }
}
function baglanti() {
  const hash=location.hash
  if (!/^#[qp]=/i.test(hash)) return
  const qr=qrOku(hash)
  yenile()
  if (qr?.tur==='parkur') { el('kod').value=qr.kod; kodBak() }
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
// Yeni sürüm koşunun ya da form doldurmanın ortasında devreye girmez.
const sw=navigator.serviceWorker
if (sw) {
  const eskiVar=!!sw.controller
  const bos=()=>!k && !el('ad').value
  const gec=w=>{ if (eskiVar && w && bos()) w.postMessage('gec') }
  // Olay dinleyicisinden önce de devreye girmiş olabilir: sayfa kendi sürümünü denetler.
  async function surumDenetle() {
    const html=await (await fetch('/oryantiring/')).text()
    const yeni=(html.match(/name="surum" content="(\w+)"/) || [])[1]
    if (!yeni || yeni===document.querySelector('meta[name=surum]').content || !bos()) return
    if (sessionStorage.getItem('ory.surum')===yeni) return
    sessionStorage.setItem('ory.surum',yeni)
    if (el('kod').value) history.replaceState(null,'','#p='+el('kod').value)
    location.reload()
  }
  if (eskiVar) {
    sw.addEventListener('controllerchange',()=>surumDenetle().catch(()=>{}))
    surumDenetle().catch(()=>{})
  }
  sw.register('/oryantiring/sw.js',{scope:'/oryantiring/',updateViaCache:'none'}).then(r=>{
    // Sayfa açıldığında yeni sürüm bekliyor, kuruluyor ya da henüz bulunmamış olabilir.
    const izle=w=>w?.addEventListener('statechange',()=>{ if (w.state==='installed') gec(w) })
    gec(r.waiting)
    izle(r.installing)
    r.addEventListener('updatefound',()=>izle(r.installing))
    // Günlerce açık kalan sekme eski sürümde kalmasın.
    document.addEventListener('visibilitychange',()=>{ if (!document.hidden) { gec(r.waiting); r.update().catch(()=>{}) } })
  }).catch(()=>{})
}
