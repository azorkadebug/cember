// Yeni öğretmene hazır deneme parkuru: bir kez eklenir, ekranda denenir, kullanım sayılmaz, silinince dönmez.
import puppeteer from 'puppeteer-core';import assert from 'node:assert/strict'
const T='http://127.0.0.1:5055/oryantiring/',D='http://127.0.0.1:8080/v1/projects/demo-oryantiring/databases/(default)/documents/',H={authorization:'Bearer owner'},bekle=ms=>new Promise(r=>setTimeout(r,ms))
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
const son=async k=>{await b.close().catch(()=>{});process.exit(k)};setTimeout(()=>{console.log('SÜRE AŞILDI');son(3)},80000)
for(const e of ['uncaughtException','unhandledRejection'])process.on(e,x=>{console.log('HATA',x.stack);son(1)})
const belge=async c=>((await (await fetch(D+c+'?pageSize=100',{headers:H})).json()).documents??[]).map(d=>({...d.fields,id:d.name.split('/').pop()}))
const h=[],o=await b.newPage();for(const p of [o]){p.on('pageerror',e=>h.push(String(e)));p.on('console',m=>/error|warn/.test(m.type())&&h.push(m.text()))}
const yazi=s=>o.$eval(s,e=>e.textContent),tikla=(kart,ad)=>o.evaluate((k,a)=>[...[...document.querySelectorAll('.parkur-kart')].find(e=>e.querySelector('h3').textContent===k).querySelectorAll('button')].find(e=>e.textContent===a).click(),kart,ad)
const acilis=async n=>{for(let i=0;i<40;i++){if((await belge('girisler')).reduce((t,x)=>t+Number(x.sayi.integerValue),0)>=n)return;await bekle(250)}throw Error('sayaç '+n)}
const tasma=async()=>assert.equal(await o.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
await o.setViewport({width:1280,height:900});await o.goto(T+'ogretmen/');await o.waitForSelector('#ekran-giris:not([hidden])')
const p=new Promise(r=>o.once('popup',r));await o.click('#google-giris');const w=await p;await w.waitForSelector('#add-account-button',{visible:true})
await w.waitForFunction(()=>{const f=document.getElementById('add-user');if(f&&getComputedStyle(f).display!=='none')return true;document.getElementById('add-account-button').click()},{polling:300});await w.type('#email-input','yeni@test.org');await w.waitForSelector('#sign-in:not([disabled])');await w.$eval('#sign-in',e=>e.click())
await o.waitForSelector('.parkur-kart',{visible:true,timeout:15000});await acilis(1)
let pk=await belge('parkurlar');assert.equal(pk.length,1);const kod=pk[0].id,no=pk[0].hedefler.arrayValue.values.map(v=>+v.mapValue.fields.no.integerValue);assert.equal(no.length,5);assert.equal(no[4],100);assert.equal(new Set(no).size,5)
assert.match(await yazi('.parkur-not'),/yazdır/);await o.screenshot({path:'cikti/d1-liste.png'})
await tikla('Deneme Parkuru','Ekranda Dene');await o.waitForSelector('#deneme-dialog[open]');await o.screenshot({path:'cikti/d2-katil.png'})
const adimlar=[];for(let i=0;i<8;i++){adimlar.push([await yazi('#deneme-baslik'),await yazi('#deneme-kod')]);if(i===1)await o.screenshot({path:'cikti/d3-basla.png'});if(i<7)await o.click('#deneme-ileri')}
assert.deepEqual(adimlar.map(a=>a[0]),['Parkura Katıl','BAŞLA',...no.map(String),'BİTİŞ'])
await o.setViewport({width:375,height:667});await bekle(200);await tasma();await o.screenshot({path:'cikti/d4-telefon.png'});await o.setViewport({width:1280,height:900})
// öğrenci aynı kodlarla koşup bitirir
const t=await b.newPage();t.on('pageerror',e=>h.push(String(e)));await t.goto(T);await t.type('#kod',kod);await t.type('#ad','Tilki');await t.click('#katil-dugme');await t.waitForSelector('#ekran-kosu:not([hidden])')
for(const [,j] of adimlar.slice(1)){await t.waitForSelector('#elle-kod');await t.$eval('#elle-kod',(e,j)=>{e.value=j;e.form.requestSubmit()},j);await bekle(300)}
await t.waitForSelector('#ekran-sonuc:not([hidden])',{timeout:9000});for(let i=0;i<40&&(await belge('sonuclar'))[0]?.durum.stringValue!=='bitti';i++)await bekle(250)
await o.bringToFront();await o.click('#deneme-ileri');await o.waitForFunction(()=>/Tilki/.test(document.getElementById('sonuc-tablo').innerText),{timeout:9000});assert.equal(await o.$eval('#sonuc-parkur',e=>e.value),kod);await o.screenshot({path:'cikti/d5-sonuc.png'})
// kullanım sayılmaz, ikinci kez eklenmez
await o.reload();await acilis(2);let k=(await belge('kullanicilar'))[0];assert.deepEqual([k.parkur.integerValue,k.kosu.integerValue],['0','0']);assert.equal((await belge('parkurlar')).length,1)
// adı değişince öğretmenin kendi parkuru olur ve sayılır
await o.waitForSelector('.parkur-kart');await o.click('[data-sekme=parkurlar]');await tikla('Deneme Parkuru','Düzenle');await o.waitForSelector('#parkur-dialog[open]');await o.type('#p-ad',' 2');await o.click('#p-kaydet');await o.waitForFunction(()=>!document.querySelector('dialog[open]')&&!document.querySelector('.parkur-not'),{timeout:9000})
await o.reload();await acilis(3);k=(await belge('kullanicilar'))[0];assert.deepEqual([k.parkur.integerValue,k.kosu.integerValue],['1','1'])
// silinince geri gelmez
await o.waitForSelector('.parkur-kart');await o.click('[data-sekme=parkurlar]');await tikla('Deneme Parkuru 2','Sil');await o.waitForSelector('#onay[open]');await o.click('#onay-evet');for(let i=0;i<40&&(await belge('parkurlar')).length;i++)await bekle(250)
await o.waitForFunction(()=>document.getElementById('onay').open&&/noktaları/.test(document.getElementById('onay').textContent));await o.click('#onay-evet');await bekle(800);await o.reload();await acilis(4);await bekle(500);assert.equal((await belge('parkurlar')).length,0)
console.log('deneme parkuru tamam | hatalar',h);await son(h.length?1:0)
