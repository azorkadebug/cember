import test,{beforeEach} from 'node:test'
import assert from 'node:assert/strict'
import {esitleyici} from '../../web/oryantiring/esitle.js'
import {yeniKosu,ozet} from '../../web/oryantiring/cekirdek.js'
let db,a,k,hata
beforeEach(()=>{
  db=new Map()
  globalThis.localStorage={getItem:key=>db.get(key)??null,setItem:(key,v)=>db.set(key,v)}
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:true}})
  hata=0
  a=esitleyici(()=>hata++)
  k={...yeniKosu({kod:'ABCDE',sahip:'o1',tur:'birey',ad:'A'}),basla:100,surum:1}
})
test('çevrimdışı kuyruk ve kayıp yanıt sonrası tekrar',async()=>{
  await a.kaydet(k,null)
  let sunucu,n=0
  globalThis.fetch=async(url,opt)=>{
    n++
    sunucu=JSON.parse(opt.body).writes[0]
    if(n===1) throw Error()
    return {ok:true}
  }
  navigator.onLine=false
  await a.dene()
  assert.equal(n,0)
  navigator.onLine=true
  await a.dene()
  assert.equal(a.kuyruk().length,1)
  assert.equal(sunucu.update.fields.basla.integerValue,'100')
  assert.equal(sunucu.updateTransforms[0].setToServerValue,'REQUEST_TIME')
  const once=sunucu
  await a.dene(true)
  assert.deepEqual(sunucu,once)
  assert.equal(n,2)
  assert.equal(a.kuyruk().length,0)
})
test('iki sekme ve gönderim sırasında yeni okutma',async()=>{
  const b=esitleyici(assert.fail)
  await a.kaydet(k,null)
  let bitir
  globalThis.fetch=()=>new Promise(resolve=>bitir=resolve)
  const is=a.dene()
  const yeni={...k,surum:2,okutma:[{i:0,t:123}]}
  await b.kaydet(yeni,k)
  assert.equal(await a.kaydet({...k,surum:2,yanlis:1},k),false)
  bitir({ok:true})
  await is
  assert.deepEqual(a.kuyruk(),[yeni])
  assert.equal(a.oku('kosu').gonderildi,false)
})
test('403 ve bulunamayan sonuç korunur',async()=>{
  await a.kaydet(k,null)
  globalThis.fetch=async url=>({status:url.endsWith(':commit')?403:404})
  await a.dene()
  assert.ok(a.kuyruk()[0].reddedildi)
})
test('bozuk localStorage ve kota',async()=>{
  db.set('ory.kuyruk','{')
  assert.deepEqual(a.kuyruk(),[])
  localStorage.setItem=()=>{throw Error()}
  assert.equal(await a.kaydet(k,null),false)
  assert.ok(hata>=2)
})
test('sahte DOM ile ilk hash, hashchange ve yenileme',async t=>{
  const nodes={},events={}
  const get=id=>nodes[id]??={dataset:{},addEventListener(){},replaceChildren(){},hasAttribute:()=>false}
  globalThis.document={getElementById:get,querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>({}),addEventListener(){}}
  globalThis.addEventListener=(name,fn)=>events[name]=fn
  globalThis.location={hash:'#q=abcdefgh',pathname:'/oryantiring/',search:''}
  globalThis.history={replaceState(){location.hash=''}}
  t.mock.method(globalThis,'setInterval',()=>0)
  navigator.onLine=false
  await import('../../web/oryantiring/app.js')
  assert.match(get('katil-hata').textContent,/Önce parkura katıl/)
  assert.equal(location.hash,'')
  a.yaz('parkur.ABCDE',{basla:await ozet(k.kod,'ABCDEFGH'),hedefler:[]})
  a.yaz('kosu',{...k,basla:null})
  events.storage()
  location.hash='#q=abcdefgh'
  events.hashchange()
  for(let j=0;j<50 && !a.oku('kosu').basla;j++) await new Promise(r=>setTimeout(r,5))
  assert.ok(a.oku('kosu').basla)
  assert.equal(location.hash,'')
  events.hashchange()
  assert.equal(a.oku('kosu').surum,2)
})
test('ortak tablette iki sonuç ve 400 sonrası sunucudaki eşleşen kayıt',async()=>{
  const son={...k,durum:'bitti',bitis:500}
  await a.kaydet(son,null)
  await a.kaydet(null,son)
  await a.kaydet({...k,id:'a'.repeat(20)},null)
  assert.equal(a.kuyruk().length,2)
  let belge
  globalThis.fetch=async(url,opt)=>{
    if(url.endsWith(':commit')) {
      belge=JSON.parse(opt.body).writes[0].update
      return {status:400}
    }
    return {ok:true,json:async()=>belge}
  }
  await a.dene()
  assert.deepEqual(a.kuyruk(),[])
  assert.ok(a.oku('kosu').gonderildi)
})
test('sunucuda eski hâli duran koşu kural reddinde sonsuza dek denenmez, silinebilir',async()=>{
  await a.kaydet({...k,durum:'bitti',bitis:500},null)
  let n=0
  globalThis.fetch=async url=>{ n++; return url.endsWith(':commit') ? {status:403} :
    {ok:true,status:200,json:async()=>({fields:{durum:{stringValue:'kosuyor'},bitis:{nullValue:null},yanlis:{integerValue:'0'},okutma:{arrayValue:{}}}})} }
  await a.dene(true)
  assert.ok(a.kuyruk()[0].reddedildi)
  const once=n; await a.dene(true); assert.equal(n,once)
  await a.reddedileniSil(k.id); assert.deepEqual(a.kuyruk(),[])
})
test('ilk sürümün sahipsiz reddedilmiş koşusu parkurdan tamamlanıp gönderilir',async()=>{
  const {sahip,...eski}=k
  const kur=()=>localStorage.setItem('ory.kuyruk',JSON.stringify([{...eski,durum:'bitti',bitis:500,reddedildi:true}]))
  kur()
  let giden,n=0
  globalThis.fetch=async (url,o)=>{ n++
    if (url.endsWith(':commit')) { giden=JSON.parse(o.body).writes[0].update.fields; return {ok:true,status:200} }
    assert.ok(url.endsWith('/parkurlar/'+eski.p)); return {ok:true,status:200,json:async()=>({fields:{sahip:{stringValue:'ogretmen'}}})} }
  await a.dene(true)
  assert.equal(giden.sahip.stringValue,'ogretmen'); assert.deepEqual(a.kuyruk(),[])
  // parkur silinmişse bir kez denenir, kayıt cihazda kalır
  kur(); n=0; globalThis.fetch=async()=>{ n++; return {ok:false,status:404} }
  await a.dene(true); await a.dene(true)
  assert.equal(n,1); assert.ok(a.kuyruk()[0].reddedildi)
})

test('gönderim sürerken okutulan hedef 15 saniye beklemeden gider',async()=>{
  await a.kaydet(k,null)
  let birak
  const giden=[]
  globalThis.fetch=async(url,opt)=>{
    giden.push(JSON.parse(opt.body).writes[0].update.fields.okutma.arrayValue.values.length)
    if(giden.length===1) await new Promise(r=>{birak=r})
    return {ok:true}
  }
  const ilk=a.dene()
  await new Promise(r=>setTimeout(r,5))
  await a.kaydet({...k,surum:2,okutma:[{i:0,t:9000}]},k)
  await a.dene()
  birak()
  await ilk
  await new Promise(r=>setTimeout(r,20))
  assert.deepEqual(giden,[0,1])
  assert.equal(a.kuyruk().length,0)
})
