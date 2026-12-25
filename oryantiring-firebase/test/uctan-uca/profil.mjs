// Profil: okul, sınıflar ve varsayılanlar kaydolur; öğrenci sınıfını listeden seçer.
import puppeteer from 'puppeteer-core';import assert from 'node:assert/strict'
const T='http://127.0.0.1:5055/oryantiring/',D='http://127.0.0.1:8080/v1/projects/demo-oryantiring/databases/(default)/documents/',H={'content-type':'application/json',authorization:'Bearer owner'},bekle=ms=>new Promise(r=>setTimeout(r,ms))
const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
const son=async k=>{await b.close().catch(()=>{});process.exit(k)};setTimeout(()=>{console.log('SÜRE AŞILDI');son(3)},45000)
for(const e of ['uncaughtException','unhandledRejection'])process.on(e,x=>{console.log('HATA',x.stack);son(1)})
await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/demo-oryantiring/accounts',{method:'POST',headers:H,body:JSON.stringify({localId:'ogretmen1',email:'o@test.org',password:'deneme123'})})
const belge=async c=>((await (await fetch(D+c+'?pageSize=100',{headers:H})).json()).documents??[]).map(d=>d.fields)
const h=[],o=await b.newPage();o.on('pageerror',e=>h.push(String(e)));o.on('console',m=>m.type()==='error'&&h.push(m.text()))
await o.setViewport({width:390,height:844,deviceScaleFactor:2});await o.goto(T+'ogretmen/');await o.waitForSelector('#ekran-giris:not([hidden])')
await o.click('#yonetici-giris summary');await o.type('#eposta','o@test.org');await o.type('#sifre','deneme123');await o.click('#giris-form button');await o.waitForSelector('#ekran-panel:not([hidden])')
const tasma=async(p=o)=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0),kapandi=()=>o.waitForFunction(()=>!document.querySelector('dialog[open]'),{timeout:8000}),yazi=s=>o.$eval(s,e=>e.textContent)
const yazdir=async(s,x)=>{await o.$eval(s,e=>{e.value=''});await o.type(s,x)}
await o.click('[data-sekme=profil]');await o.waitForFunction(()=>!document.getElementById('pf-hesap').disabled,{timeout:9000});await tasma();assert.equal(await yazi('#pf-okul'),'Okulunu ekle')
// profil henüz boşken açılan parkur, okul ve sınıf girilince onları alır
await o.click('[data-sekme=parkurlar]');await o.click('#parkur-yeni');await o.waitForSelector('#parkur-dialog[open]');await o.type('#p-ad','Bahçe Turu');await o.click('#p-kaydet');await kapandi()
await o.click('[data-sekme=profil]');await o.click('#pf-hesap');await o.waitForSelector('#profil-dialog[open]');await o.type('#pd-ad','Deniz Öğretmen');await o.type('#pd-okul','Örnek Ortaokulu');await o.click('#pd-kaydet');await kapandi()
await o.click('#pf-sinif');await o.waitForSelector('#profil-dialog[open]');await o.type('#pd-sinif','5a, 5 B, 5-a, 6C');await o.keyboard.press('Enter');assert.deepEqual(await o.$$eval('#pd-siniflar li',a=>a.map(e=>e.firstChild.textContent)),['5 B','5A','6C'])
await o.click('#pd-siniflar li:nth-child(1) button');await o.type('#pd-sinif','5B');await o.screenshot({path:'cikti/p2-sinif.png'});await o.click('#pd-kaydet');await kapandi() // kutuda kalan da eklenir
await o.click('#pf-ayar');await o.waitForSelector('#profil-dialog[open]');await yazdir('#pd-adet','41');await o.click('#pd-kaydet');assert.match(await yazi('#pd-hata'),/1–40/);await yazdir('#pd-adet','7');await o.select('#pd-mod','serbest');await o.click('#pd-kaydet');await kapandi();await bekle(400)
assert.equal(await yazi('#pf-sinif-ozet'),'5A, 5B, 6C');assert.equal(await yazi('#pf-ayar-ozet'),'7 nokta, serbest');assert.equal(await yazi('#pf-parkur'),'1');await tasma();await o.screenshot({path:'cikti/p1-profil.png',fullPage:true})
const p1=(await belge('parkurlar'))[0];assert.equal(p1.okul.stringValue,'Örnek Ortaokulu');assert.equal(p1.siniflar.arrayValue.values.length,3)
await o.click('#pf-tavsiye');await o.waitForSelector('#tavsiye-dialog[open]');assert.match(decodeURIComponent(await o.$eval('#tavsiye-wa',e=>e.href)),/^https:\/\/wa\.me\/\?text=.*cember\.org\/oryantiring\/ogretmen\/$/);await o.screenshot({path:'cikti/p3-tavsiye.png'});await o.click('#tavsiye-kapat')
// yeni parkur varsayılanlarla açılır
await o.click('[data-sekme=parkurlar]');await o.click('#parkur-yeni');await o.waitForSelector('#parkur-dialog[open]');assert.equal(await o.$$eval('#p-sira li',a=>a.length),7);assert.equal(await o.$eval('#parkur-form input[name=mod]:checked',e=>e.value),'serbest');await o.click('#p-vazgec')
const kod=await yazi('.parkur-kod');await o.evaluate(()=>[...document.querySelectorAll('.parkur-kart button')].find(e=>e.textContent==='Katılma QR’ı').click());assert.equal(await yazi('#katilma-okul'),'Örnek Ortaokulu');await o.click('#katilma-kapat')
await o.evaluate(()=>{window.print=()=>{window.basildi=1}});await o.evaluate(()=>[...document.querySelectorAll('.parkur-kart button')].find(e=>e.textContent==='QR’ları Yazdır').click());await o.click('#baski-secim [data-duzen="4"]');await o.waitForFunction(()=>window.basildi);assert.equal(await yazi('.baski-okul'),'Örnek Ortaokulu');await o.pdf({path:'cikti/p-baski4.pdf',format:'A4',printBackground:true})
await o.evaluate(()=>[...document.querySelectorAll('.parkur-kart button')].find(e=>e.textContent==='QR’ları Yazdır').click());await o.click('#baski-secim [data-duzen="8"]');await bekle(300);await o.pdf({path:'cikti/p-baski8.pdf',format:'A4',printBackground:true})
console.log('profil, sınıflar, varsayılanlar, tavsiye, baskı tamam')
// öğrenci: elle yazılan kod sınıf listesini getirir
const t=await b.newPage();t.on('pageerror',e=>h.push(String(e)));await t.setViewport({width:375,height:760,deviceScaleFactor:2,isMobile:true,hasTouch:true});await t.goto(T);await t.type('#sinif','5-a');await t.type('#kod',kod);await t.waitForSelector('#sinif-sec:not([hidden])')
assert.equal(await t.$eval('#sinif-sec',e=>e.value),'5A');assert.equal(await t.$eval('#sinif',e=>e.hidden),true);assert.equal(await t.$eval('#kod-bilgi',e=>e.textContent),'Bahçe Turu · Örnek Ortaokulu');await tasma(t);await t.select('#sinif-sec','6C');await t.type('#ad','Tilki');await t.screenshot({path:'cikti/p4-ogrenci.png'})
await t.click('#katil-dugme');await t.waitForSelector('#ekran-kosu:not([hidden])')
const bas=(await belge('noktalar')).find(x=>x.tur.stringValue==='basla').jeton.stringValue;await t.type('#elle-kod',bas);await t.click('.dugme-elle');let r=[];for(let i=0;i<30&&!r.length;i++){await bekle(200);r=await belge('sonuclar')}assert.equal(r[0].sinif.stringValue,'6C')
await o.bringToFront();await o.click('[data-sekme=profil]');await o.waitForFunction(()=>document.getElementById('pf-kosu').textContent==='1');assert.equal(await yazi('#pf-biten'),'0')
await o.setViewport({width:1280,height:900});await bekle(200);await o.screenshot({path:'cikti/p5-genis.png'});await o.click('#cikis');await o.waitForSelector('#ekran-giris:not([hidden])')
console.log('öğrenci listeden seçti, çıkış tamam | hatalar',h);await son(h.length?1:0)
