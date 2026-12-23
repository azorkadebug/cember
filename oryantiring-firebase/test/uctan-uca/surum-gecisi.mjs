// Service worker sürüm geçişi: yeni sürüm boş formda devreye girer, dolu formu bozmaz.
import puppeteer from 'puppeteer-core';import assert from 'node:assert/strict';import http from 'node:http';import {readFileSync} from 'node:fs';import {homedir} from 'node:os'
const W=homedir()+'/cember-oryantiring/web/oryantiring/',TUR={js:'text/javascript',css:'text/css',svg:'image/svg+xml',json:'application/json',html:'text/html'}
let v=1
const s=http.createServer((q,r)=>{const y=new URL(q.url,'http://x').pathname;if(!y.startsWith('/oryantiring/')){r.writeHead(404);return r.end()}const f=y.slice(13)||'index.html';let g;try{g=readFileSync(W+f)}catch{r.writeHead(404);return r.end()}
 if(f==='index.html')g=String(g).replace(/<title>[^<]*/,'<title>v'+v).replace(/(name="surum" content=")\w*/,'$1v'+v);if(f==='sw.js')g=String(g).replace(/const SURUM='[^']*'/,"const SURUM='v"+v+"'");r.writeHead(200,{'content-type':TUR[f.split('.').pop()]||'text/plain','cache-control':'no-cache'});r.end(g)})
await new Promise(r=>s.listen(0,'127.0.0.1',r));const A='http://127.0.0.1:'+s.address().port+'/oryantiring/'
const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});const son=async k=>{await b.close().catch(()=>{});process.exit(k)}
setTimeout(()=>{console.log('SÜRE AŞILDI');son(3)},70000);for(const e of ['uncaughtException','unhandledRejection'])process.on(e,x=>{console.log('HATA',x.stack);son(1)})
const p=await b.newPage(),bekle=ms=>new Promise(r=>setTimeout(r,ms));
// Chrome bekleyen sürümü eski worker boşa çıkınca (en çok ~30 sn) devreye alır; o ana dek sayfa eski sürümle tutarlıdır.
// Sayfa bu sırada kendini yenileyebilir: okuma hatası yeniden denenir.
const olana=async(f,x)=>{let g;for(let i=0;i<450;i++){g=await f().catch(()=>null);if(g===x)return;await bekle(100)}throw Error('beklenen '+x+', görülen '+g+' '+await p.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>JSON.stringify([r.installing?.state,r.waiting?.state,r.active?.state,sessionStorage.getItem('ory.surum')]))))}
const baslik=x=>olana(()=>p.title(),x)
await p.goto(A);await p.evaluate(()=>navigator.serviceWorker.ready);await bekle(700);assert.equal(await p.title(),'v1')
v=2;await p.goto('about:blank');await p.goto(A+'#p=ABCDE');await baslik('v2');await olana(()=>p.$eval('#kod',e=>e.value),'ABCDE');console.log('boş formda v2 devrede, parkur kodu korundu')
v=3;await p.evaluate(()=>{document.getElementById('ad').value='Tilki';return navigator.serviceWorker.getRegistration().then(r=>r.update())});await bekle(1500);assert.equal(await p.title(),'v2');assert.equal(await p.$eval('#ad',e=>e.value),'Tilki');console.log('dolu form bozulmadı')
await p.evaluate(()=>{document.getElementById('ad').value=''});await p.reload();await baslik('v3');s.closeAllConnections();s.close();await bekle(200);await p.reload();assert.equal(await p.title(),'v3');assert.equal((await p.evaluate(()=>caches.keys())).length,1);console.log('v3 çevrimdışı da açılıyor, eski önbellek silindi');await son(0)
