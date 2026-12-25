// Tablet ortada saatlerce durur: parkur silinse, ağ yavaşlasa, ikinci sekme açılsa da panel çocuğa açılmaz.
import puppeteer from 'puppeteer-core';import assert from 'node:assert/strict'
const T='http://127.0.0.1:5055/oryantiring/',D='http://127.0.0.1:8080/v1/projects/demo-oryantiring/databases/(default)/documents/',H={'content-type':'application/json',authorization:'Bearer owner'},bekle=ms=>new Promise(r=>setTimeout(r,ms))
const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
const son=async k=>{await b.close().catch(()=>{});process.exit(k)};setTimeout(()=>{console.log('SÜRE AŞILDI');son(3)},60000)
for(const e of ['uncaughtException','unhandledRejection'])process.on(e,x=>{console.log('HATA',x.stack);son(1)})
await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/demo-oryantiring/accounts',{method:'POST',headers:H,body:JSON.stringify({localId:'ogretmen1',email:'o@test.org',password:'deneme123'})})
const s=x=>({stringValue:x}),n=x=>({integerValue:String(Math.round(x))}),A=a=>({arrayValue:{values:a}}),M=o=>({mapValue:{fields:o}})
const yaz=async(p,f)=>{const r=await fetch(D+p,{method:'PATCH',headers:H,body:JSON.stringify({fields:f})});assert.ok(r.ok,await r.text())}
const parkur=(kod,ad,t)=>yaz('parkurlar/'+kod,{sahip:s('ogretmen1'),ad:s(ad),mod:s('sirali'),minAra:n(5),okul:s('Okul'),siniflar:A([s('5A'),s('5B')]),basla:s('x'),bitis:s('y'),hedefler:A([...Array(10)].map((_,i)=>M({no:n(131+i),ad:s('H'),o:s('z'+i)}))),acik:{booleanValue:true},kapandi:{nullValue:null},olustu:{timestampValue:t}})
await parkur('ABCDE','Okul Bahçesi Turu','2026-12-01T10:00:00Z');await parkur('YYYYY','Yeni Parkur','2026-12-02T10:00:00Z')
const id=i=>i.toString(16).padStart(20,'0'),t0=Date.now()
// gecen: gerçek süre (ms); kay: telefon saatinin hatası
const kosu=(i,{ad,sinif='5A',gecen,bulunan,bitis=null,durum='kosuyor',kay=0,gonderim=Date.now()})=>{const okutma=[...Array(bulunan)].map((_,j)=>M({i:n(j),t:n((bitis??gonderim-(t0-gecen))*(j+1)/(bulunan+(durum==='bitti'?1:0)))}));return yaz('sonuclar/'+id(i),{p:s('ABCDE'),sahip:s('ogretmen1'),ad:s(ad),tur:s('birey'),sinif:s(sinif),basla:n(t0-gecen+kay),okutma:A(okutma),yanlis:n(0),bitis:bitis==null?{nullValue:null}:n(bitis),durum:s(durum),z:{timestampValue:new Date(gonderim).toISOString()}})}
const ADLAR='Hızlı Tilki,Şimşek,Kartal Göz,Rüzgâr,Pusula,Mavi Balina,Çita,Yıldırım,Ay Işığı,Kaplan,Kuzey,Fırtına,Atmaca,Gezgin,Orman Kâşifi,Panter,Kaptan,Roket,Baykuş,Dalga,Uçan Kaz,Zıpzıp,Güneş,Kirpi'.split(',')
const sil=p=>fetch(D+p,{method:'DELETE',headers:H})
await Promise.all(ADLAR.map((ad,i)=>i<4?kosu(i+1,{ad,gecen:3700000,bulunan:9}):kosu(i+1,{ad,gecen:5000000,bulunan:10,bitis:(3700+i)*1000,durum:'bitti'})))
await kosu(60,{ad:'Geri Saat',gecen:60000,bulunan:1})
const h=[],izle=async s=>{s.on('pageerror',e=>h.push(String(e)));await s.setViewport({width:1024,height:768,hasTouch:true})}
const o=await b.newPage();await izle(o)
await o.evaluateOnNewDocument(()=>{window.kilit=0;Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async()=>{await new Promise(r=>setTimeout(r,400));kilit++;return {addEventListener(){},release:async()=>{kilit--}}}}});window.panelGorundu=false;const bak=()=>{const p=document.getElementById('ekran-panel');if(p&&!p.hidden)window.panelGorundu=true;requestAnimationFrame(bak)};bak()})
await o.goto(T+'ogretmen/');await o.waitForSelector('#ekran-giris:not([hidden])');await o.click('#yonetici-giris summary');await o.type('#eposta','o@test.org');await o.type('#sifre','deneme123');await o.click('#giris-form button')
const durum=(s=o)=>s.evaluate(()=>({canli:!document.getElementById('canli').hidden,panel:!document.getElementById('ekran-panel').hidden,ad:document.getElementById('canli-ad').textContent,bos:document.getElementById('canli-bos').hidden?'':document.getElementById('canli-bos').textContent}))
const ac=async()=>{await o.waitForFunction(()=>document.querySelectorAll('#sonuc-parkur option').length>=1&&!document.getElementById('canli-ac').disabled);await o.select('#sonuc-parkur','ABCDE');await o.waitForFunction(()=>document.querySelectorAll('#sonuc-tablo tbody tr').length>=25);await o.click('#canli-ac')}
await ac();await o.click('#canli-ad');await o.click('#canli-ad');await bekle(900);assert.equal(await o.evaluate(()=>window.kilit),1,'tek ekran kilidi')
// 5 koşan + 20 biten, 1 saati geçen süreler: kimse gizlenmez, ad okunur, süre kesilmez
const olcu=()=>o.evaluate(()=>({gizli:document.querySelectorAll('.canli-satir[hidden]').length,ad:Math.min(...[...document.querySelectorAll('.c-ad')].map(e=>e.clientWidth/Math.min(e.scrollWidth,90))),tasan:[...document.querySelectorAll('.canli-satir')].filter(e=>e.scrollWidth>e.clientWidth+1).length,yazi:parseFloat(getComputedStyle(document.querySelector('.canli-satir')).fontSize)}))
for(const [w,y] of [[1024,768],[1180,820],[1280,800],[768,1024]]){await o.setViewport({width:w,height:y,hasTouch:true});await bekle(150);const m=await olcu();console.log(w+'x'+y,JSON.stringify(m));assert.equal(m.gizli,0);assert.equal(m.tasan,0);assert.ok(m.ad>=.6&&m.yazi>=16);await o.screenshot({path:'cikti/d'+w+'.png'})}
await o.setViewport({width:1024,height:768,hasTouch:true})
// başkasının güncellemesi yanan satırı baştan yakmaz
await kosu(1,{ad:ADLAR[0],gecen:3700000,bulunan:10});await o.waitForSelector('.canli-satir.yeni');const an=()=>o.evaluate(()=>document.querySelector('.canli-satir.yeni')?.getAnimations().find(a=>a.animationName==='canli-yeni')?.currentTime??-1)
await bekle(500);const a1=await an();await kosu(2,{ad:ADLAR[1],gecen:3700000,bulunan:10});await o.waitForFunction(()=>document.querySelectorAll('.canli-satir.yeni').length===2);const a2=await an();assert.ok(a2>a1&&a1>300,a1+' '+a2);console.log('yanma sürüyor, sığma tamam')
// geri tuşu, düğmeden kayan parmak, kısa dokunuş
await o.evaluate(()=>history.back());await bekle(300);assert.equal((await durum()).canli,true)
const r=await(await o.$('#canli-cik')).boundingBox(),x=r.x+20,y=r.y+15
await o.mouse.move(x,y);await o.mouse.down();await bekle(200);await o.mouse.move(400,400);await bekle(1500);await o.mouse.up();assert.equal((await durum()).canli,true,'kayan parmak')
// yenileme: yavaş ağda panel bir an bile görünmez
const c=await o.createCDPSession();await c.send('Network.emulateNetworkConditions',{offline:false,latency:500,downloadThroughput:-1,uploadThroughput:-1})
await o.reload();await o.waitForFunction(()=>document.querySelectorAll('.canli-satir').length===25,{timeout:15000});assert.equal(await o.evaluate(()=>window.panelGorundu),false,'panel göründü');await c.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});console.log('geri tuşu, kayan parmak, yavaş yenileme tamam')
// aynı tarayıcının ikinci sekmesi panel kalır
const p=await b.newPage();await izle(p);await p.goto(T+'ogretmen/');await p.waitForSelector('#ekran-panel:not([hidden])',{timeout:9000});await parkur('YYYYY','Adı Değişti','2026-12-02T10:00:00Z');await p.waitForFunction(()=>[...document.querySelectorAll('#sonuc-parkur option')].some(e=>e.textContent.includes('Değişti')));let d=await durum(p);assert.deepEqual([d.canli,d.panel],[false,true]);await p.close();await o.bringToFront()
// sekme kapanıp açılınca (tablet yeniden başladı) canlı ekran döner
const o2=await b.newPage();await izle(o2);await o.close();await bekle(200);await o2.goto(T+'ogretmen/');await o2.waitForSelector('#canli:not([hidden])',{timeout:9000});await o2.waitForFunction(()=>document.querySelectorAll('.canli-satir').length===25)
// parkur silinince başkasına geçmez, son parkur da silinse panel açılmaz
await sil('parkurlar/ABCDE');await o2.waitForFunction(()=>document.getElementById('canli-bos').textContent.includes('silinmiş')&&!document.getElementById('canli-bos').hidden);await sil('parkurlar/YYYYY');await bekle(500);d=await durum(o2);assert.deepEqual([d.canli,d.panel],[true,false]);await o2.reload();await o2.waitForFunction(()=>document.getElementById('canli-bos').textContent.includes('silinmiş'),{timeout:9000});assert.equal((await durum(o2)).panel,false);console.log('ikinci sekme, yeniden açılış, silinen parkur tamam')
// dokunuşla çıkış: parmağın kalkışı paneldeki düğmeye basmaz
await o2.evaluate(()=>{window.tik=0;document.getElementById('ekran-panel').addEventListener('click',()=>tik++)});await o2.touchscreen.touchStart(x,y);await bekle(1650);assert.equal((await durum(o2)).canli,true);await o2.touchscreen.touchEnd();await bekle(600);d=await durum(o2);assert.deepEqual([d.canli,d.panel],[false,true]);assert.equal(await o2.evaluate(()=>window.tik),0)
// panel açılamazsa boş sayfa değil, yazı
const q=await b.newPage();await q.setRequestInterception(true);q.on('request',i=>i.url().includes('gstatic')?i.abort():i.continue());await q.goto(T+'ogretmen/');await bekle(900);assert.match(await q.evaluate(()=>document.body.innerText),/Panel açılıyor/);await q.close()
// saati 1 saat geri/ileri telefon doğru süreyle katılır
await parkur('ABCDE','Okul','2026-12-01T10:00:00Z')
for(const kay of [-3600000,3600000]){const cx=await b.createBrowserContext(),m=await cx.newPage();m.on('pageerror',e=>h.push(String(e)));await m.evaluateOnNewDocument(k=>{const g=Date.now.bind(Date);Date.now=()=>g()+k},kay);await m.goto(T+'#p=ABCDE');await m.waitForSelector('#ekran-katil:not([hidden])');await m.type('#ad','Saat');await m.waitForSelector('#sinif-sec option[value="5A"]');await m.select('#sinif-sec','5A');await m.click('#katil-dugme');await m.waitForSelector('#ekran-kosu:not([hidden])');const f=await m.evaluate(()=>JSON.parse(localStorage.getItem('ory.saat')));assert.ok(Math.abs(f+kay)<1500,'fark '+f);await cx.close()}
console.log('çıkış, açılış yazısı, yanlış saatli telefon tamam | hatalar',h);await son(h.length?1:0)
