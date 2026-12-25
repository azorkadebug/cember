// Yeni hesap: nokta üretmeden, formdan rastgele üç rakamlı parkur kurar.
import puppeteer from 'puppeteer-core';import assert from 'node:assert/strict'
const T='http://127.0.0.1:5055/oryantiring/',bekle=ms=>new Promise(r=>setTimeout(r,ms))
const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
const son=async k=>{await b.close().catch(()=>{});process.exit(k)};setTimeout(()=>{console.log('SÜRE AŞILDI');son(3)},50000)
for(const e of ['uncaughtException','unhandledRejection'])process.on(e,x=>{console.log('HATA',x.stack);son(1)})
await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/demo-oryantiring/accounts',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer owner'},body:JSON.stringify({localId:'ogretmen1',email:'o@test.org',password:'deneme123'})}).then(async r=>{if(!r.ok)console.log(await r.text())})
const o=await b.newPage(),h=[];o.on('pageerror',e=>h.push(String(e)));o.on('console',m=>m.type()==='error'&&h.push(m.text()))
await o.setViewport({width:1280,height:900});await o.goto(T+'ogretmen/');await o.waitForSelector('#ekran-giris:not([hidden])')
await o.click('#yonetici-giris summary');await o.type('#eposta','o@test.org');await o.type('#sifre','deneme123');await o.click('#giris-form button');await o.waitForSelector('#ekran-panel:not([hidden])')
const nokta=async()=>((await (await fetch('http://127.0.0.1:8080/v1/projects/demo-oryantiring/databases/(default)/documents/noktalar?pageSize=100',{headers:{authorization:'Bearer owner'}})).json()).documents??[]).map(d=>({no:+d.fields.no.integerValue,ad:d.fields.ad.stringValue}))
const dugmeBas=async(y,n=0)=>o.evaluate((y,n)=>[...document.querySelectorAll('.parkur-kart button')].filter(e=>e.textContent===y)[n].click(),y,n)
const nolar=()=>o.$$eval('#p-sira .ad strong',a=>a.map(e=>+e.textContent)),bas=(s,i=0)=>o.$$eval(s,(a,i)=>a[i].click(),i)
await o.click('[data-sekme=parkurlar]');await o.click('#parkur-yeni');await o.waitForSelector('#parkur-dialog[open]')
let n=await nolar();assert.equal(n.length,10);assert.ok(n.every(x=>x>99&&x<1000));assert.equal(new Set(n).size,10);assert.ok(await o.$eval('#p-eski',e=>e.hidden))
// son hedef hep 100: eklenen ve çoğaltılan noktalar onun önüne girer
const son100=a=>{assert.equal(a[a.length-1],100);assert.equal(a.filter(x=>x===100).length,1);return a.slice(0,-1)};son100(n)
// sayı yazmak yeter; "12"nin "1"inde adlar kaybolmaz, geçersiz sayıyla kaydedilmez
const adet=async x=>{await o.$eval('#p-adet',e=>{e.focus();e.select()});await o.keyboard.press('Backspace');await o.type('#p-adet',x)}
const ilk=n;await o.type('#p-sira li:nth-child(5) .nokta-adi','Havuz');await adet('12');n=await nolar();assert.equal(n.length,12);assert.deepEqual(son100(n).slice(0,9),son100(ilk));assert.equal(await o.$eval('#p-sira li:nth-child(5) .nokta-adi',e=>e.value),'Havuz')
await bas('#p-uret-dugme');n=await nolar();assert.equal(n.length,12);assert.ok(son100(n).every(x=>!ilk.includes(x)));assert.equal(await o.$eval('#p-sira li:nth-child(5) .nokta-adi',e=>e.value),'Havuz')
await adet('6');await o.keyboard.press('Enter');n=await nolar();assert.equal(n.length,6);assert.ok(await o.$eval('#parkur-dialog',e=>e.open))
await bas('#p-ekle');let m=await nolar();assert.deepEqual(son100(m).slice(0,5),son100(n));assert.equal(m.length,7)
assert.equal(await o.$('.satir-ekle'),null);await bas('#p-ekle');n=await nolar();assert.equal(n.length,8);assert.deepEqual(son100(n).slice(0,6),son100(m))
await bas('#p-sira .satir-sil',6);assert.deepEqual(await nolar(),m)
assert.equal(await o.$eval('#p-adet',e=>e.value),'7')
await adet('41');assert.deepEqual(await nolar(),[...m.slice(0,3),100]);assert.match(await o.$eval('#p-hata',e=>e.textContent),/1–40/);await o.type('#p-ad','X');await o.click('#p-kaydet');await bekle(400);assert.ok(await o.$eval('#parkur-dialog',e=>e.open));assert.match(h.pop(),/1–40/);await o.$eval('#p-ad',e=>{e.value=''});await adet('7');assert.deepEqual(await nolar(),m)
// sürükle: ilk satır üçüncü sıraya
await o.$eval('#p-sira',e=>e.scrollIntoView({block:'center'}));const k=await o.$$eval('#p-sira .tutamac',a=>a.map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}))
await o.mouse.move(...k[0]);await o.mouse.down();await o.mouse.move(k[1][0],k[1][1]+5,{steps:4});await o.mouse.move(k[2][0],k[2][1]+8,{steps:4});await o.mouse.up()
n=await nolar();assert.deepEqual(n,[m[1],m[2],m[0],...m.slice(3)]);
// sunucudan nokta gelmesi yazmayı ve sürüklemeyi bozmaz
{const g=await o.$$eval('#p-sira .tutamac',a=>a.map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}));await o.evaluate(()=>{window.satir=document.querySelector('#p-sira li')});await o.mouse.move(...g[0]);await o.mouse.down();await o.mouse.move(g[1][0],g[1][1]+5,{steps:3})
const N='http://127.0.0.1:8080/v1/projects/demo-oryantiring/databases/(default)/documents/noktalar',H={authorization:'Bearer owner','content-type':'application/json'}
await fetch(N+'?documentId=disaridan',{method:'POST',headers:H,body:JSON.stringify({fields:{sahip:{stringValue:'ogretmen1'},no:{integerValue:'999'},ad:{stringValue:'Dış'},tur:{stringValue:'hedef'},jeton:{stringValue:'ZZZZZZZZ'}}})});await o.waitForFunction(()=>document.querySelectorAll('#p-noktalar input').length===1,{timeout:8000})
assert.ok(await o.evaluate(()=>window.satir.isConnected));await o.mouse.up();assert.deepEqual((await nolar()).slice(0,2),[n[1],n[0]]);n=await nolar()
await fetch(N+'/disaridan',{method:'DELETE',headers:H});await o.waitForFunction(()=>!document.querySelector('#p-noktalar input'),{timeout:8000})}
console.log('üret, ekle, sil, sürükle tamam')
assert.equal(await o.$('[data-sekme=noktalar]'),null);await o.type('#p-sira li:nth-child(2) .nokta-adi','Kantin');await o.keyboard.press('Enter');assert.ok(await o.$eval('#parkur-dialog',e=>e.open));await o.type('#p-ad','Rastgele');await o.screenshot({path:'cikti/r1-form.png'});await o.setViewport({width:375,height:740});await bekle(200);
assert.equal(await o.$eval('#parkur-dialog',e=>e.scrollWidth-e.clientWidth),0);await o.setViewport({width:1280,height:900})
await o.click('#p-kaydet');await o.waitForFunction(()=>!document.getElementById('parkur-dialog').open,{timeout:8000});await bekle(500)
assert.equal((await nokta()).length,9) // 7 + başlangıç + bitiş
await o.evaluate(()=>{window.print=()=>{window.basildi=1}});await o.evaluate(()=>[...document.querySelectorAll('.parkur-kart button')].find(e=>e.textContent==='QR’ları Yazdır').click());await o.waitForSelector('#baski-secim[open]');await o.screenshot({path:'cikti/r6-baski-secim.png'});await o.click('#baski-secim [data-duzen="4"]');await o.waitForFunction(()=>window.basildi);assert.equal(await o.$$eval('#baski .baski-ad',a=>a[2].textContent),'Kantin')
assert.deepEqual(await o.$$eval('#baski .baski-no',a=>a.map(e=>e.textContent)),['BAŞLA',...n.map(String),'BİTİŞ']);await o.pdf({path:'cikti/r3-baski.pdf',format:'A4',printBackground:true});await o.screenshot({path:'cikti/r4-kart.png'})
// kopya aynı noktaları kullanır; ikinci başlangıç üretilmez
await o.evaluate(()=>[...document.querySelectorAll('.parkur-kart button')].find(e=>e.textContent==='Kopyala').click());await o.waitForSelector('#parkur-dialog[open]');assert.deepEqual(await nolar(),n);await bas('#p-ekle');await o.click('#p-kaydet');await o.waitForFunction(()=>!document.getElementById('parkur-dialog').open,{timeout:8000});await bekle(500)
assert.equal((await nokta()).length,10)
// koşu yokken düzenlenir: sıra değişir, nokta silinir; kod aynı kalır
await o.evaluate(()=>[...document.querySelectorAll('.parkur-kart button')].find(e=>e.textContent==='Düzenle').click());await o.waitForSelector('#parkur-dialog[open]');let d=await nolar();const kodlar=()=>o.$$eval('#parkur-liste .parkur-kod',a=>a.map(e=>e.textContent)),k0=await kodlar();await o.focus('#p-sira li:nth-child(1) .tutamac');await o.keyboard.press('ArrowUp');await o.keyboard.press('ArrowDown');assert.equal(await o.evaluate(()=>[...document.querySelectorAll('.tutamac')].indexOf(document.activeElement)),1);assert.equal(await o.$('.satir-ok'),null);await bas('#p-sira .satir-sil',2);d=[d[1],d[0],...d.slice(3)];assert.deepEqual(await nolar(),d)
const mod=()=>o.$eval('#parkur-form input[name=mod]:checked',e=>e.value);assert.equal(await mod(),'sirali');await o.evaluate(()=>document.querySelector('#parkur-form input[value=serbest]').closest('label').click())
await o.click('#p-kaydet');await o.waitForFunction(()=>!document.getElementById('parkur-dialog').open,{timeout:8000});await bekle(400);assert.deepEqual(await kodlar(),k0);await dugmeBas('Düzenle');await o.waitForSelector('#parkur-dialog[open]');assert.deepEqual(await nolar(),d);assert.equal((await nokta()).length,10);assert.equal(await mod(),'serbest')
// var olan parkura 100 kendiliğinden girmez
await bas('#p-sira .satir-sil',d.indexOf(100));await bas('#p-ekle');{const x=await nolar();assert.equal(x.length,d.length);assert.ok(!x.includes(100))}await o.click('#p-vazgec');console.log('koşusuz parkur düzenlendi')
// parkur silinince: kopyada kullanılan noktalar kalır, yalnız sahipsiz olan silinir
await dugmeBas('Sil',0);await o.waitForSelector('#onay[open]');await o.click('#onay-evet');await o.waitForFunction(()=>document.getElementById('onay').open&&document.getElementById('onay-baslik').textContent.startsWith('QR'),{timeout:8000});assert.match(await o.$eval('#onay-metin',e=>e.textContent),/ 1 noktası/);await o.click('#onay-evet');await bekle(900);assert.equal((await nokta()).length,9);assert.ok((await nokta()).some(x=>x.ad==='Kantin'))
// son parkur silinip noktalar bırakılınca formdan toplu temizlenir; başlangıç ve bitiş kalır
await dugmeBas('Sil',0);await o.waitForSelector('#onay[open]');await o.click('#onay-evet');await o.waitForFunction(()=>document.getElementById('onay').open&&document.getElementById('onay-baslik').textContent.startsWith('QR'),{timeout:8000});await o.click('#onay-hayir');await bekle(400);assert.equal((await nokta()).length,9)
await o.click('#parkur-yeni');await o.waitForSelector('#parkur-dialog[open]');await o.$eval('#p-eski',e=>{e.open=true});await bas('#p-noktalar input',1);await o.$eval('#p-temizle',e=>e.click());await o.waitForSelector('#onay[open]');await o.click('#onay-evet');await bekle(900);assert.equal((await nokta()).length,4);son100(await nolar());assert.equal((await nolar()).length,11);await o.type('#p-ad','Son');await o.click('#p-kaydet');await o.waitForFunction(()=>!document.getElementById('parkur-dialog').open,{timeout:8000});await bekle(400);assert.equal((await nokta()).length,13);console.log('ad verme, baskı seçimi, nokta temizliği tamam')
// telefonda parmakla sürükleme
const f=await b.newPage();f.on('pageerror',e=>h.push(String(e)));await f.setViewport({width:375,height:740,isMobile:true,hasTouch:true});await f.goto(T+'ogretmen/');await f.waitForSelector('#ekran-panel:not([hidden])');await f.$eval('[data-sekme=parkurlar]',e=>e.click());await f.$eval('#parkur-yeni',e=>e.click());await f.waitForSelector('#parkur-dialog[open]')
const fn=()=>f.$$eval('#p-sira .ad strong',a=>a.map(e=>+e.textContent)),f0=await fn();await f.$eval('#p-sira',e=>e.scrollIntoView());await bekle(200);const y=await f.$$eval('#p-sira .tutamac',a=>a.map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}))
await f.touchscreen.touchStart(...y[0]);for(let i=1;i<=8;i++)await f.touchscreen.touchMove(y[0][0],y[0][1]+(y[3][1]+8-y[0][1])*i/8);await f.screenshot({path:'cikti/r2-telefon.png'});await f.touchscreen.touchEnd()
assert.deepEqual(await fn(),[f0[1],f0[2],f0[3],f0[0],...f0.slice(4)]);assert.equal(await f.$eval('#parkur-dialog',e=>e.scrollWidth-e.clientWidth),0);console.log('parmakla sürükleme tamam')
// öğrenci ekranı üç rakamla
const kod=await o.$eval('#parkur-liste .parkur-kod',e=>e.textContent),t=await b.newPage();t.on('pageerror',e=>h.push(String(e)));await t.setViewport({width:320,height:640,isMobile:true,hasTouch:true});await t.goto(T+'#p='+kod);await t.type('#ad','Tilki');await t.click('#katil-dugme');await t.waitForSelector('#ekran-kosu:not([hidden])');await bekle(300);await t.screenshot({path:'cikti/r5-ogrenci.png'});assert.equal(await t.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
// koşu başlayınca noktalar kilitlenir, ad değişebilir
const D='http://127.0.0.1:8080/v1/projects/demo-oryantiring/databases/(default)/documents/',B={headers:{authorization:'Bearer owner'}},belge=async c=>((await (await fetch(D+c+'?pageSize=100',B)).json()).documents??[])
await t.type('#elle-kod',(await belge('noktalar')).find(x=>x.fields.tur.stringValue==='basla').fields.jeton.stringValue);await t.click('.dugme-elle');for(let i=0;i<30&&!(await belge('sonuclar')).length;i++)await bekle(200)
await o.bringToFront();await o.evaluate(k=>[...document.querySelectorAll('.parkur-kart')].find(e=>e.textContent.includes(k)).querySelectorAll('button').forEach(b=>b.textContent==='Düzenle'&&b.click()),kod);await o.waitForSelector('#parkur-dialog[open]');assert.ok(await o.$eval('#p-ekle',e=>e.hidden));assert.equal(await o.$('#p-sira button'),null);assert.match(await o.$eval('#p-hata',e=>e.textContent),/koşu kaydı var/);assert.equal(await o.$eval('.mod-secenek span',e=>getComputedStyle(e).opacity),'0.5');await o.type('#p-ad','2');await o.click('#p-kaydet');await o.waitForFunction(()=>!document.getElementById('parkur-dialog').open,{timeout:8000})
console.log('kaydet, yazdır, kopyala, kilit, numara, öğrenci tamam | hatalar',h);await son(h.length?1:0)
