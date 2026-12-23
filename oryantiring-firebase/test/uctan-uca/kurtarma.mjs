// İlk sürümde (375f570, `v1/` altında) yapılıp reddedilen koşu, yeni sürüm açılınca kendiliğinden gönderilir.
import puppeteer from 'puppeteer-core';import assert from 'node:assert/strict';import http from 'node:http';import {readFileSync} from 'node:fs';import {homedir} from 'node:os';import {ozet} from './v1/web/oryantiring/cekirdek.js'
const TUR={js:'text/javascript',css:'text/css',svg:'image/svg+xml',json:'application/json',html:'text/html'},bekle=ms=>new Promise(r=>setTimeout(r,ms))
let kok='v1/web/oryantiring/'
const s=http.createServer((q,r)=>{const y=new URL(q.url,'http://x').pathname;try{if(!y.startsWith('/oryantiring/'))throw 0;const f=y.slice(13)||'index.html',g=readFileSync(kok+f);r.writeHead(200,{'content-type':TUR[f.split('.').pop()]||'text/plain','cache-control':'no-cache'});r.end(g)}catch{r.writeHead(404);r.end()}})
await new Promise(r=>s.listen(0,'127.0.0.1',r));const A='http://127.0.0.1:'+s.address().port+'/oryantiring/'
const K='http://127.0.0.1:8080/v1/projects/demo-oryantiring/databases/(default)/documents/',H={'content-type':'application/json',authorization:'Bearer owner'},m=x=>({stringValue:x}),j=['AAAAAAAA','BBBBBBBB','CCCCCCCC'],o=await Promise.all(j.map(x=>ozet('ABCDE',x)))
assert.ok((await fetch(K+'parkurlar?documentId=ABCDE',{method:'POST',headers:H,body:JSON.stringify({fields:{sahip:m('ogretmen1'),ad:m('P'),mod:m('sirali'),minAra:{integerValue:'0'},acik:{booleanValue:true},kapandi:{nullValue:null},basla:m(o[0]),bitis:m(o[2]),hedefler:{arrayValue:{values:[{mapValue:{fields:{no:{integerValue:'113'},ad:m('Hedef 113'),o:m(o[1])}}}]}}}})})).ok)
const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true}),son=async k=>{await b.close().catch(()=>{});process.exit(k)}
setTimeout(()=>{console.log('SÜRE AŞILDI');son(3)},30000);for(const e of ['uncaughtException','unhandledRejection'])process.on(e,x=>{console.log('HATA',x.stack);son(1)})
const p=await b.newPage(),yazi=()=>p.$eval('#baglanti',e=>e.textContent),olana=async x=>{for(let i=0;i<80;i++){if((await yazi().catch(()=>''))===x)return;await bekle(100)}throw Error('beklenen '+x+', görülen '+await yazi())}
await p.goto(A+'#p=ABCDE');await p.type('#ad','Tilki');await p.click('#katil-dugme');await p.waitForSelector('#ekran-kosu:not([hidden])')
for(const k of j){await p.$eval('#elle-kod',(e,k)=>{e.value=k;e.form.requestSubmit()},k);await bekle(400)}
await olana('Gönderilemeyen kayıt var');console.log('ilk sürüm: uyarı aynen çıktı')
const say=async()=>((await (await fetch(K+'sonuclar',{headers:H})).json()).documents||[]);assert.equal((await say()).length,0)
kok=homedir()+'/cember-oryantiring/web/oryantiring/';await p.reload();await olana('Gönderildi');const d=await say();assert.equal(d.length,1);assert.equal(d[0].fields.sahip.stringValue,'ogretmen1');assert.equal(d[0].fields.durum.stringValue,'bitti');console.log('yeni sürüm: koşu kurtarıldı ve sunucuda');await son(0)
