// web/stats dosyalarının özetini sw.js'e yazar. Sayfa dosyası değişince ŞART, yoksa telefonlar eski sürümde kalır.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
const kok = new URL('../web/stats/', import.meta.url)
const h = createHash('sha256')
for (const f of readdirSync(kok, { recursive: true }).sort())
  if (f !== 'sw.js' && /\.\w+$/.test(f)) h.update(f).update(readFileSync(new URL(f, kok)))
const swYol = new URL('sw.js', kok), eski = readFileSync(swYol, 'utf8')
const yeni = eski.replace(/const SURUM = '.*'/, `const SURUM = '${h.digest('hex').slice(0, 12)}'`)
if (process.argv.includes('--denetle')) { if (eski !== yeni) { console.error('sw.js sürümü eski: node basketbol-istatistik/surum.mjs'); process.exit(1) } }
else writeFileSync(swYol, yeni)
