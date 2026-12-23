let yukleme
async function okuyucu(yedek=false) {
  if (!yedek) try {
    const d = new BarcodeDetector({formats:['qr_code']})
    if ((await BarcodeDetector.getSupportedFormats()).includes('qr_code'))
      return async video => (await d.detect(video))[0]?.rawValue
  } catch {}
  if (!window.jsQR) {
    if (!yukleme) yukleme=new Promise((resolve,reject)=>{
      const s=document.createElement('script')
      s.src='/oryantiring/kutuphane/jsQR.js'
      s.onload=resolve
      s.onerror=()=>{ yukleme=null; reject(Error('desteklenmiyor')) }
      document.head.append(s)
    })
    await yukleme
  }
  const c=document.createElement('canvas')
  const ctx=c.getContext('2d',{willReadFrequently:true})
  return v=>{
    const oran=Math.min(1,800/Math.max(v.videoWidth,v.videoHeight))
    const w=c.width=Math.round(v.videoWidth*oran)
    const h=c.height=Math.round(v.videoHeight*oran)
    ctx.drawImage(v,0,0,w,h)
    return window.jsQR(ctx.getImageData(0,0,w,h).data,w,h)?.data
  }
}
export async function kameraAc(video,geriCagri) {
  if (!navigator.mediaDevices?.getUserMedia) throw Error('desteklenmiyor')
  let oku=await okuyucu(),hata=0
  let timer,akis,surum=0
  let son=null,sonGorus=0
  async function tara(n) {
    if (n!==surum) return
    try {
      const kod=video.readyState>=2 && await oku(video)
      hata=0
      const t=Date.now()
      if (n===surum && kod) {
        // Her görüşte tazelenir: QR kadrajda tutuldukça ikinci kez sayılmaz.
        // Araya başka QR girerse hemen yeniden okunabilir.
        const yeni=kod!==son || t-sonGorus>=2500
        son=kod
        sonGorus=t
        if (yeni) geriCagri(kod)
      }
    } catch {
      // Cihazın kendi okuyucusu art arda bozulursa jsQR'a geçilir.
      if (++hata===5) try { oku=await okuyucu(true) }
      catch(e) { video.dispatchEvent(new CustomEvent('kamerahata',{detail:e.message})) }
    }
    if (n===surum) timer=setTimeout(()=>tara(n),125)
  }
  const dur=a=>a?.getTracks().forEach(t=>t.stop())
  function durdur() {
    surum++
    clearTimeout(timer)
    dur(akis)
    if (video.srcObject===akis) video.srcObject=null
  }
  async function ac() {
    const n=++surum
    try {
      const a=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}})
      if (n!==surum) return dur(a)
      akis=a
      video.playsInline=true
      video.muted=true
      video.srcObject=a
      await video.play()
      tara(n)
    } catch(e) {
      if (n!==surum) return
      durdur()
      throw Error(({NotAllowedError:'izin-yok',SecurityError:'izin-yok',NotFoundError:'kamera-yok'})[e.name] ?? 'mesgul')
    }
  }
  // Akış kapatılmaz, yalnız susturulur: yeniden getUserMedia çağrılırsa
  // iPhone her seferinde kamera izni sorar.
  let duruk=false,bekci
  function sustur() {
    surum++
    clearTimeout(timer)
    clearTimeout(bekci)
    akis?.getTracks().forEach(t=>{ t.enabled=false })
    video.pause()
  }
  async function uyandir() {
    const iz=akis?.getVideoTracks()[0]
    if (!iz || iz.readyState!=='live') { durdur(); return ac() }
    const n=++surum
    iz.enabled=true
    // Duraklatılan video son kareyi (önceki QR'ı) tutar: yeni kare gelmeden okunmaz.
    let kare
    if (video.requestVideoFrameCallback) kare=new Promise(r=>video.requestVideoFrameCallback(r))
    else { video.srcObject=null; video.srcObject=akis }
    // Telefon kamerayı geri vermediyse (başka uygulama almışsa) baştan açılır.
    bekci=setTimeout(()=>{ if (n===surum && iz.muted) { durdur(); ac().catch(bildirHata) } },2500)
    try { await video.play() } catch {}
    await kare
    if (n===surum) tara(n)
  }
  const bildirHata=e=>video.dispatchEvent(new CustomEvent('kamerahata',{detail:e.message}))
  function gorunur() {
    if (document.hidden) sustur()
    else if (!duruk) uyandir().catch(bildirHata)
  }
  document.addEventListener('visibilitychange',gorunur)
  try { if (!document.hidden) await ac() }
  catch(e) { document.removeEventListener('visibilitychange',gorunur); throw e }
  return {
    duraklat() { duruk=true; sustur() },
    surdur() { duruk=false; return document.hidden ? undefined : uyandir().catch(bildirHata) },
    kapat() { document.removeEventListener('visibilitychange',gorunur); clearTimeout(bekci); durdur() }
  }
}
