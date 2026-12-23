// Öğrenci kabuğu değişince çalıştır: sw.js içindeki SURUM'u dosyaların özetine eşitler.
// `--denetle` yazmadan yalnız karşılaştırır (cikis 1 = güncel değil).
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
const W=new URL('../web/oryantiring/',import.meta.url),sw=new URL('sw.js',W)
const s=readFileSync(sw,'utf8'),govde=s.replace(/const SURUM='[^']*'/,"const SURUM=''")
const kabuk=s.match(/const kabuk=\[([^\]]*)\]/)[1].match(/[\w./-]+\.\w+/g)
const html=new URL('index.html',W),h0=readFileSync(html,'utf8'),META=/(name="surum" content=")\w*/
const h=createHash('sha256').update(govde).update(h0.replace(META,'$1'))
for (const f of kabuk) h.update(readFileSync(new URL(f,W)))
// Panel bu dosyaları kendi klasöründen alır: /oryantiring/ altındakiler, öğrenci sayfasının
// ESKİ service worker'ından eski sürümüyle gelebilir ve panel hiç açılmaz.
const denetle=process.argv.includes('--denetle')
for (const f of ['cekirdek.js','ayar.js']) {
  const hedef=new URL('ogretmen/ortak/'+f,W),icerik=readFileSync(new URL(f,W),'utf8')
  let var_=null
  try { var_=readFileSync(hedef,'utf8') } catch {}
  if (var_===icerik) continue
  if (denetle) { console.error('ogretmen/ortak/'+f+' güncel değil: node oryantiring-firebase/surum.mjs'); process.exit(1) }
  mkdirSync(new URL('./',hedef),{recursive:true})
  writeFileSync(hedef,icerik)
}
// Panel, öğrencinin kabuğundan doğrudan dosya almamalı (bkz. yukarısı).
const panel=readFileSync(new URL('ogretmen/ogretmen.js',W),'utf8')+readFileSync(new URL('ogretmen/index.html',W),'utf8')
for (const f of kabuk) if (/\.(js|css)$/.test(f) && panel.includes('/oryantiring/'+f)) {
  console.error('Panel /oryantiring/'+f+' dosyasını kullanıyor; ogretmen/ortak/ altından al.'); process.exit(1)
}
const surum=h.digest('hex').slice(0,12)
if (s.includes("SURUM='"+surum+"'") && h0.includes('content="'+surum+'"')) process.exit(0)
if (denetle) { console.error('sw.js SURUM güncel değil: node oryantiring-firebase/surum.mjs'); process.exit(1) }
writeFileSync(sw,s.replace(/const SURUM='[^']*'/,"const SURUM='"+surum+"'"))
writeFileSync(html,h0.replace(META,'$1'+surum))
console.log('SURUM',surum)
