// Eski öğrenci sayfasını önbelleğe almış tarayıcıda yeni öğretmen paneli açılır (boş sayfa kalmaz).
// Eski sürüm: ilk değişken ESKI (git kaydı). Emülatör gerekmez.
import puppeteer from 'puppeteer-core';import assert from 'node:assert/strict';import http from 'node:http';import {readFileSync} from 'node:fs';import {execFileSync} from 'node:child_process';import {homedir} from 'node:os'
const R=homedir()+'/cember-oryantiring/',ESKI=process.env.ESKI||'62c248c',TUR={js:'text/javascript',mjs:'text/javascript',css:'text/css',svg:'image/svg+xml',json:'application/json',html:'text/html'}
let eski=true
const oku=f=>eski?execFileSync('git',['-C',R,'show',ESKI+':web/oryantiring/'+f],{maxBuffer:1e7,stdio:['ignore','pipe','ignore']}):readFileSync(R+'web/oryantiring/'+f)
const s=http.createServer((q,r)=>{let f=new URL(q.url,'http://x').pathname.slice(13);if(!f||f.endsWith('/'))f+='index.html';try{const g=oku(f);r.writeHead(200,{'content-type':TUR[f.split('.').pop()]||'application/octet-stream','cache-control':'no-cache'});r.end(g)}catch{r.writeHead(404);r.end()}})
await new Promise(r=>s.listen(0,'127.0.0.1',r));const A='http://127.0.0.1:'+s.address().port+'/oryantiring/'
const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});const son=async k=>{await b.close().catch(()=>{});process.exit(k)}
setTimeout(()=>{console.log('SÜRE AŞILDI');son(3)},40000);for(const e of ['uncaughtException','unhandledRejection'])process.on(e,x=>{console.log('HATA',x.message.slice(0,300));son(1)})
const p=await b.newPage(),h=[];p.on('pageerror',e=>h.push(String(e)))
await p.goto(A);await p.evaluate(()=>navigator.serviceWorker.ready);await new Promise(r=>setTimeout(r,1000));await p.reload();assert.ok(await p.evaluate(()=>!!navigator.serviceWorker.controller))
eski=false;await p.goto(A+'ogretmen/');await p.waitForSelector('#ekran-giris:not([hidden])',{timeout:9000}).catch(()=>{throw Error('panel boş kaldı: '+h.join(' | '))});assert.deepEqual(h,[]);console.log('eski önbellekle yeni panel açılıyor');await son(0)
