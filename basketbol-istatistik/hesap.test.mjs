// node --test basketbol-istatistik/hesap.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { hesapla, sezon, kadroCoz, kisaAdlar, verim, saatYaz } from '../web/stats/hesap.js'
const o = 'abcdef'.split('').map((id, i) => ({ id, no: String(i + 4), ad: 'Oyuncu ' + id }))
const mac = (olaylar, ek) => ({ id: 'm', sure: 600, oyuncular: o, ilk5: ['a', 'b', 'c', 'd', 'e'], olaylar, gecen: 0, ...ek })
const e = (t, oy, p = 1, s = 0, ek) => ({ i: Math.random() + '', t, o: oy, p, s, ...ek })

test('sayı, atış, ribaund ve takım toplamı', () => {
  const h = hesapla(mac([e('s2+', 'a'), e('s3+', 'a'), e('s3-', 'a'), e('s1+', 'b'), e('s1-', 'b'), e('hr', 'c'), e('sr', 'c'), e('as', 'd'), e('tk', 'd'), e('r3'), e('r1')]))
  assert.equal(h.oyuncu.a.say, 5); assert.deepEqual([h.oyuncu.a.i3, h.oyuncu.a.d3], [1, 2])
  assert.deepEqual([h.oyuncu.b.say, h.oyuncu.b.i1, h.oyuncu.b.d1], [1, 1, 2])
  assert.deepEqual([h.oyuncu.c.hr, h.oyuncu.c.sr], [1, 1])
  assert.deepEqual([h.biz, h.rakip, h.takim.say], [6, 4, 6])
  assert.equal(verim(h.oyuncu.a), 4); assert.equal(verim(h.oyuncu.d), 0)
})
test('süre ve +/− değişiklikte ve periyot geçişinde doğru bölünür', () => {
  const m = mac([e('s2+', 'a', 1, 60), e('dg', null, 1, 100, { l: ['f', 'b', 'c', 'd', 'e'] }), e('r3', null, 1, 200), e('pr', null, 2, 600), e('s2+', 'f', 2, 10)])
  const h = hesapla(m, 50)
  assert.deepEqual([h.oyuncu.a.dk, h.oyuncu.f.dk, h.oyuncu.b.dk, h.takim.dk], [100, 550, 650, 650])
  assert.deepEqual([h.oyuncu.a.ar, h.oyuncu.f.ar, h.oyuncu.b.ar], [2, -1, 1])
  assert.deepEqual(h.periyotlar, [{ p: 1, biz: 2, rakip: 3 }, { p: 2, biz: 2, rakip: 0 }])
})
test('saat geri alınınca süre iki kez sayılmaz, küsurat yukarı yuvarlanmaz', () => {
  const m = mac([e('dg', null, 1, 300, { l: ['f', 'b', 'c', 'd', 'e'] }), e('dg', null, 1, 150, { l: ['a', 'b', 'c', 'd', 'e'] })])
  const h = hesapla(m, 600)
  assert.deepEqual([h.takim.dk, h.oyuncu.b.dk, h.oyuncu.a.dk], [600, 600, 600])
  assert.equal(saatYaz(2400.0000000000005), '40:00')
})
test('takım faulü periyotta sıfırlanır, uzatmada 4. periyottan sürer', () => {
  const l = [e('fa', 'a'), e('fa', 'b'), e('pr', null, 2, 0)]
  assert.equal(hesapla(mac(l)).faulBiz, 0)
  l.push(e('pr', null, 3), e('pr', null, 4), e('fa', 'a', 4), e('rf', null, 4), e('pr', null, 5), e('fa', 'a', 5))
  const h = hesapla(mac(l)); assert.deepEqual([h.faulBiz, h.faulRakip, h.oyuncu.a.fa], [2, 1, 3])
})
test('sezon oynamayanı saymaz, yalnız biten maçı sonuç sayar', () => {
  const z = sezon([mac([e('s2+', 'a')], { bitti: true }), mac([e('r2')], { bitti: true }), mac([e('s3+', 'a')]), mac([])])
  assert.deepEqual([z.mac, z.galibiyet, z.maglubiyet], [3, 1, 1])
  assert.equal(z.oyuncular[0].say, 5); assert.equal(z.oyuncular[0].mac, 3)
  assert.ok(!z.oyuncular.some(x => x.id === 'f'))
})
test('kadro metni ve kısa adlar', () => {
  assert.deepEqual(kadroCoz('7 Ali Can\n\n#11 - Ece Su\nVeli Ak 9\nCan Er'), [{ no: '7', ad: 'Ali Can' }, { no: '11', ad: 'Ece Su' }, { no: '9', ad: 'Veli Ak' }, { no: '', ad: 'Can Er' }])
  assert.deepEqual(kisaAdlar([{ id: 1, ad: 'Can Ege Er' }, { id: 2, ad: 'Can Öz' }, { id: 3, ad: 'Ali Su' }]), { 1: 'Can E.', 2: 'Can Ö.', 3: 'Ali' })
  assert.equal(saatYaz(599.2), '10:00')
})
