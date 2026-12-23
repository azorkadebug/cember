import test from 'node:test'
import assert from 'node:assert/strict'
import {okut,yeniKosu,qrOku,csv,sirala,sureYaz,supheli,ozet,saatKur,numaraUret,sinifOzu,sinifListesi,saatKaymasi} from '../../web/oryantiring/cekirdek.js'
const p={basla:'s',bitis:'b',mod:'sirali',hedefler:[{o:'x'},{o:'y'}]}
const ilk=yeniKosu({kod:'ABCDE',ad:'Ali',tur:'birey'})
const k=okut(p,ilk,'s',100).kosu
test('sıra yanlışı, yabancı, tekrar ve değişmezlik',()=>{
  assert.equal(okut(p,ilk,'x',0).olay,'once-basla')
  const r=okut(p,k,'y',200)
  assert.equal(r.olay,'sira-yanlis')
  assert.equal(r.kosu.yanlis,1)
  assert.equal(okut(p,k,'z',200).kosu.yanlis,0)
  const a=okut(p,k,'x',300).kosu
  assert.equal(okut(p,a,'x',400).olay,'tekrar')
  assert.deepEqual(k.okutma,[])
})
test('serbest mod ve kısa aralar',()=>{
  const f={...p,mod:'serbest'}
  const a=okut(f,k,'y',5100).kosu
  const b=okut(f,a,'x',6000).kosu
  assert.deepEqual(b.okutma.map(a=>a.i),[1,0])
  assert.deepEqual(supheli(f,b),[1])
})
test('eksik bitiş, kapanmış koşu ve eşit süre',()=>{
  assert.equal(okut(p,k,'b',300).olay,'bitis-eksik')
  const b=okut(p,k,'b',300,{eksikleBitir:true}).kosu
  assert.equal(okut(p,b,'x',400).olay,'kosu-kapali')
  assert.deepEqual(sirala(p,[k,b,b,{...b,bitis:201}]).map(a=>a.sira),[1,1,3,undefined])
  assert.equal(sureYaz(3729000),'1:02:09')
})
test('alan adı, küçük harf ve özet',async()=>{
  assert.equal(qrOku('https://evil.org/oryantiring/#q=abcdefgh'),null)
  assert.equal(qrOku('https://cember.org/oryantiring/#q=abcdefgh').jeton,'ABCDEFGH')
  assert.equal(qrOku('#p=abcde').kod,'ABCDE')
  assert.equal((await ozet('ABCDE','ABCDEFGH')).length,24)
})
test('CSV formül koruması',()=>{
  for(const s of '=+-@') {
    const c=csv(p,[{...k,ad:s+'1',sinif:'  '+s+'2'}])
    assert.ok(c.startsWith('\uFEFF') && c.includes("'"+s+'1') && c.includes("'  "+s+'2'))
  }
})
test('elle yazılan kod işaretlenir ve CSV içinde sayılır',()=>{
  const e=okut(p,k,'x',300,{elle:true}).kosu
  assert.deepEqual(e.okutma,[{i:0,t:200,e:1}])
  assert.deepEqual(okut(p,k,'x',300).kosu.okutma,[{i:0,t:200}])
  assert.ok(csv(p,[e]).endsWith(';"1"'))
})
test('saat değişse de süre doğru; uykuda geçen süre sayılır',()=>{
  let d=1e12,s=0
  const saat=saatKur(()=>d,()=>s),gec=(ms,kay=0,uyku=0)=>{ d+=ms+kay+uyku; s+=ms }
  const t0=saat.simdi()
  gec(1000); assert.equal(saat.simdi()-t0,1000)
  gec(1000,-300000); assert.equal(saat.simdi()-t0,2000)
  gec(1000,600000); assert.equal(saat.simdi()-t0,3000)
  saat.gizlen(); gec(1000,0,60000); assert.equal(saat.simdi()-t0,64000)
  // yenileme: düzeltme saklanır, yeni sayaçla sürer
  s=0; const yeni=saatKur(()=>d,()=>s,saat.duzelt()); assert.equal(yeni.simdi()-t0,64000)
})
test('sw.js sürümü kabuk dosyalarıyla uyumlu',async()=>{
  const {execFileSync}=await import('node:child_process')
  execFileSync(process.execPath,[new URL('../surum.mjs',import.meta.url).pathname,'--denetle'])
})
test('rastgele numaralar üç rakamlı, benzersiz ve doluları atlar',()=>{
  const a=numaraUret(40,[925,'850',1]);assert.equal(new Set(a).size,40)
  assert.ok(a.every(n=>Number.isInteger(n) && n>=100 && n<=999 && n!==925 && n!==850))
  assert.equal(new Set(numaraUret(900)).size,900)
  assert.throws(()=>numaraUret(1,Array.from({length:900},(_,i)=>i+100)))
})

test('sınıf adları: yazım farkı aynı, 10-1 ile 101 ayrı; bozuk liste süzülür',()=>{
  assert.equal(new Set(['5a','5-A','5 a','5_A'].map(sinifOzu)).size,1)
  assert.notEqual(sinifOzu('10-1'),sinifOzu('101'))
  assert.equal(sinifOzu('5S\u0327'),sinifOzu('5Ş'))
  assert.notEqual(sinifOzu('5S'),sinifOzu('5Ş'))
  assert.deepEqual(sinifListesi([5,null,{},'','5A','x'.repeat(13)]),['5A'])
  assert.deepEqual(sinifListesi('5A'),[])
})

test('ileri telefon saati düzeltilir, gecikmeli gönderim saat hatası sayılmaz',()=>{
  const r={basla:1000000,bitis:null,okutma:[{i:0,t:20000}]}
  assert.equal(saatKaymasi(r,1020500-300000),-299500)
  assert.equal(saatKaymasi(r,1020500+90000),0)
  assert.equal(saatKaymasi(r,NaN),0)
})
