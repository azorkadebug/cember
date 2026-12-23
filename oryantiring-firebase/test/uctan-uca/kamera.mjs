// Uyanan kamera ekranda kalan ÖNCEKİ QR'ı yeniden saymamalı (iki okuyucu, hızlı ve geç uyanan kamera).
import puppeteer from 'puppeteer-core';import http from 'node:http';import {readFileSync,writeFileSync,existsSync} from 'node:fs';import {execFileSync} from 'node:child_process'
const C='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',ms=n=>new Promise(r=>setTimeout(r,n))
const sunucu=degis=>new Promise(r=>{const s=http.createServer((q,y)=>{let u=q.url.split(/[?#]/)[0];if(u.endsWith('/'))u+='index.html'
  const f=degis&&u.endsWith('/kamera.js')?degis:'pub'+u;if(u.endsWith('sw.js')||!existsSync(f)){y.writeHead(404);return y.end()}
  y.writeHead(200,{'content-type':u.endsWith('html')?'text/html':u.endsWith('css')?'text/css':u.endsWith('svg')?'image/svg+xml':'text/javascript','cache-control':'no-store'});y.end(readFileSync(f))}).listen(0,'127.0.0.1',()=>r(s))})
const J={basla:'S2URKJ5X',h1:'AAAAAAAA',h2:'BBBBBBBB',bitis:'H33AV3YD'}
const surumler=process.argv[2]?[process.argv[2]]:['pub/oryantiring/kamera.js'],mod='tuval',kac=2;let kotu=0
const arg=['--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required']
if(mod==='y4m')arg.push('--use-fake-device-for-media-stream','--use-file-for-fake-video-capture='+process.cwd()+'/cikti/yanlis.y4m')
for(const dosya of surumler){const s=await sunucu(dosya),url='http://127.0.0.1:'+s.address().port+'/'
 await Promise.all(['jsQR','BarcodeDetector'].map(async okur=>{const b=await puppeteer.launch({executablePath:C,headless:true,args:arg})
  try{const m=await b.newPage();const hata=[];m.on('pageerror',e=>hata.push(e.message))
  await m.setRequestInterception(true);m.on('request',r=>r.url().startsWith(url)||r.url().startsWith('data:')||r.url().startsWith('blob:')?r.continue():r.abort())
  await m.evaluateOnNewDocument((okur,mod,J)=>{
   if(okur==='jsQR')delete window.BarcodeDetector;else{const d=BarcodeDetector.prototype.detect;window.bd=[0,0];BarcodeDetector.prototype.detect=async function(v){try{const r=await d.call(this,v);bd[0]++;return r}catch(e){bd[1]++;window.bdHata=e.message;throw e}}}
   window.izin=0;window.gecikme=0;window.sahne='bos'
   const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
   navigator.mediaDevices.getUserMedia=async x=>{izin++;if(mod==='y4m')return g(x)
    const {qrcode}=await import('/oryantiring/kutuphane/qrcode.mjs')
    const c=document.createElement('canvas');c.width=640;c.height=480;const k=c.getContext('2d')
    const res={};for(const [ad,t] of Object.entries(J)){const q=qrcode(0,'Q');q.addData('https://cember.org/oryantiring/#q='+t);q.make();res[ad]=q}
    const a=c.captureStream(30),iz=a.getVideoTracks()[0];let acildi=0,once=true
    // gecikme: iPhone'da kamera donanımının uyanırken kare vermediği süre
    setInterval(()=>{if(iz.enabled&&!once)acildi=performance.now();once=iz.enabled;if(!iz.enabled||performance.now()-acildi<gecikme)return
     k.fillStyle='#8a8';k.fillRect(0,0,640,480);k.fillStyle='rgb('+(performance.now()|0)%255+',0,0)';k.fillRect(0,0,9,9)
     const q=res[sahne];if(q){const n=q.getModuleCount(),h=8,p=(480-n*h)/2;k.fillStyle='#fff';k.fillRect(80,0,480,480);k.fillStyle='#000';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))k.fillRect(80+p+j*h,p+i*h,h,h)}},33)
    return a}},okur,mod,J)
  await m.goto(url+'oryantiring/')
  await m.evaluate(async J=>{const {ozet,yeniKosu}=await import('/oryantiring/cekirdek.js');const kod='ABCDE',o=x=>ozet(kod,x)
   localStorage.setItem('ory.parkur.'+kod,JSON.stringify({ad:'D',mod:'sirali',acik:true,sahip:'o',basla:await o(J.basla),bitis:await o(J.bitis),hedefler:[{no:1,ad:'Hedef 1',o:await o(J.h1)},{no:2,ad:'Hedef 2',o:await o(J.h2)}]}))
   localStorage.setItem('ory.kosu',JSON.stringify({...yeniKosu({kod,sahip:'o',ad:'A',tur:'birey'}),basla:Date.now(),surum:1}))},J)
  await m.reload();await m.waitForSelector('#ekran-kosu:not([hidden])')
  const kosu=()=>m.evaluate(()=>{const k=JSON.parse(localStorage.getItem('ory.kosu'));return {yanlis:k.yanlis,okutma:k.okutma.length}})
  const bd=await m.evaluate(async()=>{try{return (await BarcodeDetector.getSupportedFormats()).includes('qr_code')}catch{return false}})
  const tik=()=>m.$eval('#kamera-ac',e=>e.click()),dolu=t=>m.waitForSelector('#okundu:not([hidden])',{timeout:t}).then(()=>true,()=>false)
  const jsYuklu=()=>m.evaluate(()=>!!window.jsQR)
  for(const gec of [0,600]){let haksiz=0,okundu=0,yeniden=[],n=0,izin0
   for(let i=0;i<kac;i++){n++
    await m.evaluate(g=>{gecikme=g;sahne='h2'},gec)
    if(await m.evaluate(()=>document.getElementById('kamera-ac').textContent==='Kamerayı aç'||!document.getElementById('okundu').hidden))await tik()
    const t=Date.now();if(!await dolu(6000)){yeniden.push('OKUMADI');continue};yeniden.push(Date.now()-t)
    await m.evaluate(()=>{sahne='bos'});await ms(2700);const y=(await kosu()).yanlis
    await tik();if(await dolu(gec+700))okundu++;if((await kosu()).yanlis>y)haksiz++
    if(!await m.evaluate(()=>document.getElementById('okundu').hidden)){await ms(2700)}
   }
   if(okundu||haksiz||yeniden.includes('OKUMADI')||hata.length)kotu++
   console.log(dosya,mod,okur,'(BD destek',bd,'jsQR yüklü',await jsYuklu(),'BD ok/hata',await m.evaluate(()=>window.bd+' '+(window.bdHata||''))+')','uyanma gecikmesi',gec,'| haksız okundu',okundu+'/'+n,'haksız yanlış',haksiz+'/'+n,'| gerçek QR okuma ms',yeniden.join(','),'| izin',await m.evaluate(()=>izin),hata)}
  }finally{await b.close()}}))
 s.close()}
process.exit(kotu?1:0)
