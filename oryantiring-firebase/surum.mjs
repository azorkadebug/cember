// Öğrenci kabuğu değişince çalıştır: sw.js içindeki SURUM'u dosyaların özetine eşitler.
// `--denetle` yazmadan yalnız karşılaştırır (cikis 1 = güncel değil).
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
const W=new URL('../web/oryantiring/',import.meta.url),sw=new URL('sw.js',W)
const s=readFileSync(sw,'utf8'),govde=s.replace(/const SURUM='[^']*'/,"const SURUM=''")
const kabuk=s.match(/const kabuk=\[([^\]]*)\]/)[1].match(/[\w./-]+\.\w+/g)
const html=new URL('index.html',W),h0=readFileSync(html,'utf8'),META=/(name="surum" content=")\w*/
const h=createHash('sha256').update(govde).update(h0.replace(META,'$1'))
for (const f of kabuk) h.update(readFileSync(new URL(f,W)))
const surum=h.digest('hex').slice(0,12)
if (s.includes("SURUM='"+surum+"'") && h0.includes('content="'+surum+'"')) process.exit(0)
if (process.argv.includes('--denetle')) { console.error('sw.js SURUM güncel değil: node oryantiring-firebase/surum.mjs'); process.exit(1) }
writeFileSync(sw,s.replace(/const SURUM='[^']*'/,"const SURUM='"+surum+"'"))
writeFileSync(html,h0.replace(META,'$1'+surum))
console.log('SURUM',surum)
