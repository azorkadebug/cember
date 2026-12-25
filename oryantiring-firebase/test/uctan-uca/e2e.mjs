import puppeteer from 'puppeteer-core';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';import {writeFileSync,mkdirSync} from 'node:fs'
const T='http://127.0.0.1:5055/oryantiring/',C='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const hatalar=[];const bekle=ms=>new Promise(r=>setTimeout(r,ms))
const izle=(p,ad)=>{p.on('console',m=>['error'].includes(m.type())&&hatalar.push(ad+': '+m.text()));p.on('pageerror',e=>hatalar.push(ad+' PAGEERROR '+e.message))}
const yazi=(p,id)=>p.$eval('#'+id,e=>e.hidden?'':e.textContent)
const olsun=(p,id,s)=>p.waitForFunction((i,s)=>{const e=document.getElementById(i);return e&&!e.hidden&&e.textContent.includes(s)},{timeout:12000},id,s)
const cek=(p,ad,o={})=>p.screenshot({path:'cikti/'+ad+'.png',...o})
const tas=async(p,ad)=>{const d=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]);console.log('taşma',ad,'yatay',d[0],'dikey',d[1])}
const t0=Date.now();const acik=[];const L=puppeteer.launch.bind(puppeteer);puppeteer.launch=async o=>{const b=await L(o);acik.push(b);return b}
const son=async k=>{await Promise.all(acik.map(b=>b.close().catch(()=>{})));process.exit(k)}
setTimeout(()=>{console.log('SÜRE AŞILDI (60 sn)');son(3)},60000)
process.on('uncaughtException',e=>{console.log('HATA',e.stack);son(1)});process.on('unhandledRejection',e=>{console.log('HATA',e.stack);son(1)})
await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/demo-oryantiring/accounts',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer owner'},body:JSON.stringify({localId:'ogretmen1',email:'o@test.org',password:'deneme123'})}).then(async r=>{if(!r.ok)console.log(await r.text())})
const r0=await fetch(T);console.log('başlık öğrenci:',r0.headers.get('permissions-policy'),'| kök:',(await fetch('http://127.0.0.1:5055/')).headers.get('permissions-policy'))
assert.match(r0.headers.get('permissions-policy'),/camera=\(self\)/)
const b=await puppeteer.launch({executablePath:C,headless:true})
const o=await b.newPage();izle(o,'ogretmen');await o.setViewport({width:1280,height:800});await o.goto(T+'ogretmen/');await o.waitForSelector('#ekran-giris:not([hidden])');await cek(o,'o1-giris')
await o.click('#yonetici-giris summary');await o.type('#eposta','o@test.org');await o.type('#sifre','deneme123');await o.click('#giris-form button');await o.waitForSelector('#ekran-panel:not([hidden])')
const j=['S2URKJ5X','AAAAAAAA','BBBBBBBB','CCCCCCCC','DDDDDDDD','H33AV3YD'] // basla,1..4,bitis: önceden asılmış noktalar
for(const [n,x] of j.entries()){const tur=n===0?'basla':n===5?'bitis':'hedef',no=tur==='hedef'?n:0;const r=await fetch('http://127.0.0.1:8080/v1/projects/demo-oryantiring/databases/(default)/documents/noktalar',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer owner'},body:JSON.stringify({fields:{sahip:{stringValue:'ogretmen1'},no:{integerValue:String(no)},ad:{stringValue:tur==='hedef'?'Hedef '+no:tur},tur:{stringValue:tur},jeton:{stringValue:x},olustu:{timestampValue:new Date().toISOString()}}})});assert.ok(r.ok)}
await bekle(500)
const parkur=async(ad,mod,n)=>{await o.click('[data-sekme=parkurlar]');await o.click('#parkur-yeni');await o.waitForSelector('#parkur-dialog[open]');await o.type('#p-ad',ad);await o.$eval(`input[name=mod][value=${mod}]`,e=>e.click());for(;await o.$('#p-sira .satir-sil');)await o.$eval('#p-sira .satir-sil',e=>e.click());const k=await o.$$('#p-noktalar input');for(const x of k.slice(0,n))await x.evaluate(e=>e.click());if(mod==='sirali')await cek(o,'o3-parkur');await o.click('#p-kaydet');await o.waitForFunction(()=>!document.getElementById('parkur-dialog').open);await bekle(500);return o.$$eval('#parkur-liste .parkur-kart',(a,ad)=>a.find(e=>e.textContent.includes(ad)).querySelector('.parkur-kod').textContent,ad)}
const S=await parkur('Bahçe Turu','sirali',3),F=await parkur('Serbest Av','serbest',3);await cek(o,'o4-parkurlar')
await o.click('#parkur-liste .parkur-kart button');await bekle(400);await cek(o,'o5-katilma');await o.click('#katilma-kapat')
await o.evaluate(()=>{window.print=()=>{}});for(const d of ['1','8','4']){await o.evaluate(()=>[...document.querySelectorAll('.parkur-kart')].find(e=>e.textContent.includes('Bahçe Turu')).querySelector('.dugme-turuncu').click());await o.waitForSelector('#baski-secim[open]');await o.click(`#baski-secim [data-duzen="${d}"]`);await o.pdf({path:`cikti/baski-${d}.pdf`,format:'A4',printBackground:true})}
// QR videosu: baski svg'lerinden
const kareler=await o.$$eval('#baski .baski-qr svg',a=>a.map(s=>s.outerHTML));const q=await b.newPage();await q.setViewport({width:640,height:480})
const dizi=[0,2,1,2,3,4];const liste=[]
for(const [i,d] of dizi.entries()){await q.setContent(`<body style="margin:0;background:#998;display:grid;place-items:center;height:100vh"><div style="width:300px;transform:rotate(${i*7-15}deg)">${kareler[d]}`);await q.screenshot({path:`cikti/k${i}.png`});liste.push(`file 'k${i}.png'`,'duration 2')}
liste.push(`file 'k5.png'`);writeFileSync('cikti/liste.txt',liste.join('\n'));execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-i','cikti/liste.txt','-r','10','-pix_fmt','yuv420p','cikti/kam.y4m']);await q.close()
// 1) kameralı öğrenci (jsQR yolu), telefon
const b2=await puppeteer.launch({executablePath:C,headless:true,args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture='+process.cwd()+'/cikti/kam.y4m']})
const m=await b2.newPage();izle(m,'kamera');await m.evaluateOnNewDocument(()=>{delete window.BarcodeDetector});await m.evaluateOnNewDocument(()=>{window.izinSayisi=0;if(!navigator.mediaDevices)return;const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=x=>{window.izinSayisi++;return g(x)}});await m.setViewport({width:375,height:667,isMobile:true,hasTouch:true,deviceScaleFactor:2})
await m.goto(T+'#p='+S);await m.waitForSelector('#ekran-katil:not([hidden])');assert.equal(await m.$eval('#kod',e=>e.value),S);await tas(m,'katil 375');await cek(m,'m1-katil');assert.ok(await m.$eval('.ogretmen-link a',e=>e.offsetHeight>=44&&e.pathname==='/oryantiring/ogretmen/'))
await m.type('#ad','Hızlı Tilki');await m.type('#sinif','5-B');await m.$eval('#katil-dugme',e=>e.click());await m.waitForSelector('#ekran-kosu:not([hidden])');await cek(m,'m2-kosu');assert.equal(await m.$eval('.ogretmen-link',e=>e.offsetHeight),0)
const gor=[];await m.exposeFunction('_b',s=>gor.push(s));await m.evaluate(()=>new MutationObserver(()=>_b(document.getElementById('bildirim').textContent)).observe(document.getElementById('bildirim'),{childList:true}))
await m.$eval('#kamera-ac',e=>e.click());await m.waitForSelector('#okundu:not([hidden])');await cek(m,'m5-okundu')
const kam=()=>m.evaluate(()=>{const v=document.getElementById('video');return [v.paused,v.srcObject.getVideoTracks()[0].enabled,document.getElementById('kamera-ac').textContent]})
const gizle=h=>m.evaluate(h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});document.dispatchEvent(new Event('visibilitychange'))},h)
assert.deepEqual(await kam(),[true,false,'Sıradakini tara']);await gizle(true);await bekle(200);await gizle(false);await bekle(300);assert.deepEqual(await kam(),[true,false,'Sıradakini tara'])
await m.$eval('#kamera-ac',e=>e.click());await bekle(150);await gizle(true);await bekle(150);assert.equal((await kam())[1],false);await gizle(false);await bekle(150);assert.equal((await kam())[1],true)
await m.evaluate(()=>{setInterval(()=>{if(!document.getElementById('okundu').hidden){(window.okunanlar??=[]).push(document.getElementById('okundu-metin').textContent);document.getElementById('kamera-ac').click()}},120)})
await tas(m,'kosu 375');await cek(m,'m3-kamera');await m.waitForSelector('#ekran-sonuc:not([hidden])',{timeout:32000});console.log('okundu:',await m.evaluate(()=>okunanlar.join(' | ')));assert.equal(await m.evaluate(()=>izinSayisi),1);console.log('kamera izni 1 kez istendi');await cek(m,'m4-sonuc');console.log('kamera bildirimleri:',gor.join(' | '));console.log(await yazi(m,'sonuc-ozet'))
// 2) çevrimdışı takım, tablet yatay
const ctx=await b.createBrowserContext();const t=await ctx.newPage();izle(t,'tablet');await t.setViewport({width:1024,height:768,hasTouch:true});await t.goto(T+'#p='+F);await t.evaluate(()=>navigator.serviceWorker.ready);await bekle(1500)
await t.$eval('input[value=takim]',e=>e.click());await t.type('#ad','Şimşekler <b>');await t.type('#sinif','4-A');await t.click('#katil-dugme');await t.waitForSelector('#ekran-kosu:not([hidden])')
const okut=async s=>{await t.type('#elle-kod',s);await t.click('#elle-form button');await bekle(350)}
await okut(j[1]);assert.match(await yazi(t,'bildirim'),/Önce başlangıcı/);await okut(j[0]);await bekle(1000);await cek(t,'t1-kosu');await tas(t,'kosu 1024')
await t.setOfflineMode(true);await okut(j[3].toLowerCase());await okut(j[4]);console.log('yabancı:',await yazi(t,'bildirim'),'| bağlantı:',await yazi(t,'baglanti'))
await t.reload();await t.waitForSelector('#ekran-kosu:not([hidden])');await bekle(800);assert.equal(await yazi(t,'sayac'),'1/3');await okut(j[1]);await okut(j[5]);await t.waitForSelector('#onay[open]');await cek(t,'t2-eksik');await t.click('#onay-evet');await t.waitForSelector('#ekran-sonuc:not([hidden])');console.log('çevrimdışı bitti:',await yazi(t,'baglanti'));await cek(t,'t3-cevrimdisi')
await t.setOfflineMode(false);await olsun(t,'baglanti','Gönderildi');console.log('internet gelince: Gönderildi')
// 3) panel
await o.click('[data-sekme=sonuclar]');for(const [k,ad] of [[S,'Hızlı Tilki'],[F,'Şimşekler <b>']]){await o.select('#sonuc-parkur',k);await o.waitForFunction(a=>document.querySelector('#sonuc-tablo tbody').textContent.includes(a),{timeout:8000},ad);console.log(await o.$eval('#sonuc-tablo tbody',e=>e.innerText.replace(/\s+/g,' ')));await cek(o,'o6-sonuc-'+(k===S?'sirali':'serbest'))}
await o.click('#sonuc-tablo tbody tr td.ad');await bekle(400);await cek(o,'o7-ayrinti');await o.$eval('#ayrinti',d=>d.close())
await o.setViewport({width:375,height:667,isMobile:true});await bekle(300);await tas(o,'panel 375');await cek(o,'o8-telefon',{fullPage:true})
await t.click('#yeni-kosu');await bekle(300);assert.deepEqual(await t.evaluate(()=>[document.getElementById('ad').value,document.getElementById('sinif').value,document.querySelector('input[name=tur]:checked').value]),['','','birey']);await t.reload();await bekle(400);assert.equal(await t.$eval('#ad',e=>e.value),'');console.log('ortak tablet: ad temizlendi');for(const [w,h] of [[320,568],[768,1024]]){await t.setViewport({width:w,height:h});await bekle(200);await tas(t,'katil '+w)}
console.log('KONSOL HATALARI:',hatalar.length?hatalar.join('\n'):'yok');await b.close();await b2.close();console.log('toplam sn',(Date.now()-t0)/1000);process.exit(0)
