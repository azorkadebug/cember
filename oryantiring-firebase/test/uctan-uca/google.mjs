// Google girişi (auth emülatörünün sahte Google penceresiyle).
import puppeteer from 'puppeteer-core';import assert from 'node:assert/strict'
let o
const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
const son=async k=>{await b.close().catch(()=>{});process.exit(k)}
setTimeout(()=>{console.log('SÜRE AŞILDI');son(3)},55000);for(const e of ['uncaughtException','unhandledRejection'])process.on(e,x=>{console.log('HATA',x.stack);o.evaluate(()=>[document.getElementById('panel-hata').textContent,document.getElementById('giris-hata').textContent,document.getElementById('onay').open,document.querySelectorAll('.parkur-kart').length,[...document.querySelectorAll('.ekran:not([hidden])')].map(e=>e.id)]).then(d=>console.log('DURUM',JSON.stringify(d))).finally(()=>son(1))})
const A='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/demo-oryantiring/accounts',H={'content-type':'application/json',authorization:'Bearer owner'}
await fetch(A,{method:'POST',headers:H,body:JSON.stringify({localId:'ogretmen1',email:'o@test.org',password:'deneme123'})})
const hesaplar=async()=>(await (await fetch(A+':query',{method:'POST',headers:H,body:'{}'})).json()).userInfo.map(u=>u.localId+':'+u.providerUserInfo.map(p=>p.providerId).sort())
const err=[];o=await b.newPage();o.on('console',m=>m.type()==='error'&&err.push(m.text()));o.on('console',m=>/warn/.test(m.type())&&console.log('uyarı:',m.text()));o.on('pageerror',e=>err.push(e.message))
await o.goto('http://127.0.0.1:5055/oryantiring/ogretmen/');await o.waitForSelector('#ekran-giris:not([hidden])');await o.screenshot({path:'cikti/g1.png'})
// Pencere betiği geç yüklenebilir: form açılana dek tıklanır.
const pencere=async(dugme,eposta)=>{const p=new Promise(r=>o.once('popup',r));await o.click(dugme);const w=await p;await w.waitForSelector('.js-reuse-account,#add-account-button',{visible:true});
 const var_=(await w.$$('.js-reuse-account'));for(const x of var_)if((await x.evaluate(e=>e.textContent)).includes(eposta))return x.evaluate(e=>e.click())
 await w.waitForFunction(()=>{const f=document.getElementById('add-user');if(f&&getComputedStyle(f).display!=='none')return true;document.getElementById('add-account-button').click()},{polling:300,timeout:12000});await w.type('#email-input',eposta);await w.waitForSelector('#sign-in:not([disabled])');await w.$eval('#sign-in',e=>e.click())}
const nokta=async()=>((await (await fetch('http://127.0.0.1:8080/v1/projects/demo-oryantiring/databases/(default)/documents/noktalar',{headers:{authorization:'Bearer owner'}})).json()).documents??[]).length
const uret=async()=>{await o.click('[data-sekme=parkurlar]');await o.click('#parkur-yeni');await o.waitForSelector('#parkur-dialog[open]');await o.$eval('#p-adet',e=>{e.value='1';e.dispatchEvent(new Event('input'))});await o.type('#p-ad','P');await o.click('#p-kaydet');await o.waitForFunction(()=>document.querySelectorAll('.parkur-kart').length===1,{timeout:9000});assert.equal(await nokta(),3)}
const panel=()=>o.waitForSelector('#ekran-panel:not([hidden])',{timeout:9000}),giris=()=>o.waitForSelector('#ekran-giris:not([hidden])',{timeout:9000})
const gizli=s=>o.$eval(s,e=>e.hidden)
// Panelin açılışı sunucuya yazılana dek bekler (hemen çıkılırsa kayıt düşmez).
const sayac=async n=>{for(let i=0;i<40;i++){const r=(await (await fetch('http://127.0.0.1:8080/v1/projects/demo-oryantiring/databases/(default)/documents/girisler',{headers:H})).json()).documents??[];if(r.reduce((t,x)=>t+Number(x.fields.sayi.integerValue),0)>=n)return;await new Promise(r=>setTimeout(r,250))}throw Error('sayaç '+n+' olmadı')}
// 1) yeni öğretmen
await pencere('#google-giris','ayse@test.org');await panel();assert.equal(await gizli('[data-sekme=kullanim]'),true);assert.equal(await gizli('#google-bagla'),true);assert.equal(await gizli('#hesap-sil'),false)
await uret();console.log('yeni öğretmen kendi noktalarını üretti');await o.click('[data-sekme=profil]');await o.waitForFunction(()=>!document.getElementById('pf-hesap').disabled,{timeout:9000});await o.click('#pf-hesap');await o.waitForSelector('#profil-dialog[open]');await o.type('#pd-okul','Okul');await o.click('#pd-kaydet');await o.waitForFunction(()=>!document.querySelector('dialog[open]')&&document.getElementById('pf-okul').textContent==='Okul',{timeout:8000});await sayac(1);await o.reload();await panel();await sayac(2);await o.click('[data-sekme=profil]');await o.click('#cikis');await giris()
// 2) yönetici: başkasının noktasını görmez, kullanımı görür, Google bağlar
await o.click('#yonetici-giris summary');await o.type('#eposta','o@test.org');await o.type('#sifre','deneme123');await o.click('#giris-form button');await panel();await sayac(3)
assert.equal(await o.$$eval('.parkur-kart',a=>a.length),0);console.log('yönetici başkasının noktalarını görmüyor')
await o.click('[data-sekme=profil]');await pencere('#google-bagla','sahip@test.org');await o.waitForFunction(()=>document.getElementById('google-bagla').textContent.includes('✓'),{timeout:9000})
await o.click('[data-sekme=kullanim]');await o.waitForFunction(()=>document.querySelectorAll('#kullanim-tablo tbody tr').length===2,{timeout:9000})
console.log(await o.$eval('#kullanim-tablo tbody',e=>e.innerText.replace(/\s+/g,' ')),'| toplam/bugün',await o.$eval('#k-toplam',e=>e.textContent),await o.$eval('#k-bugun',e=>e.textContent),'|',await o.$eval('#gun-tablo tbody',e=>e.innerText.replace(/\s+/g,' ')))
await o.screenshot({path:'cikti/g2.png'});await o.evaluate(()=>[...document.querySelectorAll('#kullanim-tablo tr')].find(t=>t.textContent.includes('ayse')).querySelector('button').click());await o.waitForSelector('#gunler[open]');console.log('günler:',await o.$eval('#gunler-liste',e=>e.innerText.replace(/\s+/g,' ')));await o.click('#gunler-kapat')
await o.setViewport({width:375,height:667,isMobile:true});await new Promise(r=>setTimeout(r,300));console.log('telefon yatay taşma',await o.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await o.screenshot({path:'cikti/g3.png',fullPage:true});await o.setViewport({width:1100,height:825})
await o.click('[data-sekme=profil]');await o.click('#cikis');await giris();await pencere('#google-giris','sahip@test.org');await panel();assert.equal(await gizli('[data-sekme=kullanim]'),false);console.log('yönetici Google ile girdi, yetkisi duruyor');await o.click('[data-sekme=profil]');await o.click('#cikis');await giris()
// 3) öğretmen hesabını siler
await pencere('#google-giris','ayse@test.org');await panel();await o.waitForFunction(()=>document.querySelectorAll('.parkur-kart').length===1,{timeout:9000});await o.click('[data-sekme=profil]');await o.click('#hesap-sil');await o.waitForSelector('#onay[open]');await pencere('#onay-evet','ayse@test.org');await giris()
assert.deepEqual(await hesaplar(),['ogretmen1:google.com,password']);const F='http://127.0.0.1:8080/v1/projects/demo-oryantiring/databases/(default)/documents/';const kalan=[];for(const c of ['noktalar','parkurlar','kullanicilar','girisler','profiller'])kalan.push(((await (await fetch(F+c,{headers:H})).json()).documents??[]).length);assert.deepEqual(kalan,[0,0,1,1,0]);console.log('hesap silindi, geride veri yok')
console.log('konsol:',err.length?err:'yok');await son(0)
