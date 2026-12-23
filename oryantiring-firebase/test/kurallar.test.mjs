/**
 * Çember Oryantiring — Firestore kural testleri.
 *   cd oryantiring-firebase && npm install && npm test
 */
import { readFileSync } from 'node:fs';
import { after, before, beforeEach, describe, it } from 'node:test';

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';

const OGRETMEN = 'W6aLqx2wBxXLcSetevzdzE2pAQx1'; // firestore.rules → ogretmenUid()
const ID = '0123456789abcdef0123';
const YOL = `sonuclar/${ID}`;
const GUN = 24 * 60 * 60 * 1000;

let ortam;

before(async () => {
  ortam = await initializeTestEnvironment({
    projectId: 'demo-oryantiring',
    firestore: {
      rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'),
      host: '127.0.0.1',
      port: 8080,
    },
  });
});

after(async () => {
  await ortam?.cleanup();
});

const giris = (uid, saglayici) =>
  ortam.authenticatedContext(uid, { firebase: { sign_in_provider: saglayici } }).firestore();
const ogretmen = () => giris(OGRETMEN, 'password');
const anonim = () => ortam.unauthenticatedContext().firestore();
/** Öğretmen OLMAYAN ya da yanlış yolla girmiş kullanıcılar ve anonim. */
const yabancilar = () => ({
  'girişsiz': anonim(),
  'başka girişli kullanıcı': giris('baskasi', 'password'),
  'anonim auth': giris('anon1', 'anonymous'),
  'doğru uid, Google girişi': giris(OGRETMEN, 'google.com'),
});

const parkur = (ek = {}) => ({
  ad: 'Bahçe', mod: 'serbest', basla: 'a'.repeat(24), bitis: 'b'.repeat(24),
  hedefler: [{ no: 1, ad: 'Pota', o: 'c'.repeat(24) }],
  minAra: 5, acik: true, kapandi: null, olustu: Timestamp.now(), ...ek,
});
const kapali = (once) => parkur({ acik: false, kapandi: Timestamp.fromMillis(Date.now() - once) });

const sonuc = (ek = {}) => ({
  p: 'ABCDE', ad: 'Kartallar', tur: 'takim', sinif: '5/A', basla: Date.now(),
  okutma: [], yanlis: 0, bitis: null, durum: 'kosuyor', z: serverTimestamp(), ...ek,
});
const okutmalar = (n) => Array.from({ length: n }, (_, i) => ({ i, t: (i + 1) * 1000 }));

async function yerlestir(yol, veri) {
  await ortam.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), yol), veri));
}

beforeEach(async () => {
  await ortam.clearFirestore();
  await yerlestir('parkurlar/ABCDE', parkur());
  await yerlestir('noktalar/n1', { no: 1, ad: 'Pota', tur: 'hedef', jeton: 'ABCD2345' });
});

const yaz = (veri, db = anonim(), yol = YOL) => setDoc(doc(db, yol), veri);

describe('noktalar', () => {
  it('öğretmen okur, listeler, yazar, siler', async () => {
    const db = ogretmen();
    await assertSucceeds(getDoc(doc(db, 'noktalar/n1')));
    await assertSucceeds(getDocs(collection(db, 'noktalar')));
    await assertSucceeds(setDoc(doc(db, 'noktalar/n2'), { no: 2 }));
    await assertSucceeds(updateDoc(doc(db, 'noktalar/n1'), { ad: 'Yeni' }));
    await assertSucceeds(deleteDoc(doc(db, 'noktalar/n1')));
  });
  it('başkaları hiçbir şey yapamaz', async () => {
    for (const db of Object.values(yabancilar())) {
      await assertFails(getDoc(doc(db, 'noktalar/n1')));
      await assertFails(getDocs(collection(db, 'noktalar')));
      await assertFails(setDoc(doc(db, 'noktalar/n2'), { no: 2 }));
      await assertFails(deleteDoc(doc(db, 'noktalar/n1')));
    }
  });
});

describe('parkurlar', () => {
  it('kodu bilen herkes get yapar', async () => {
    for (const db of Object.values(yabancilar())) {
      await assertSucceeds(getDoc(doc(db, 'parkurlar/ABCDE')));
    }
  });
  it('başkaları listeleyemez, yazamaz, silemez', async () => {
    for (const db of Object.values(yabancilar())) {
      await assertFails(getDocs(collection(db, 'parkurlar')));
      await assertFails(setDoc(doc(db, 'parkurlar/FGHJK'), parkur()));
      await assertFails(updateDoc(doc(db, 'parkurlar/ABCDE'), { acik: false }));
      await assertFails(deleteDoc(doc(db, 'parkurlar/ABCDE')));
    }
  });
  it('öğretmen listeler, oluşturur, kapatır, siler', async () => {
    const db = ogretmen();
    await assertSucceeds(getDocs(collection(db, 'parkurlar')));
    await assertSucceeds(setDoc(doc(db, 'parkurlar/FGHJK'), parkur()));
    await assertSucceeds(updateDoc(doc(db, 'parkurlar/ABCDE'), { acik: false, kapandi: serverTimestamp() }));
    await assertSucceeds(deleteDoc(doc(db, 'parkurlar/ABCDE')));
  });
});

describe('sonuç oluşturma', () => {
  it('geçerli koşu yazılır (herkes)', async () => {
    let n = 0;
    for (const db of Object.values(yabancilar())) {
      await assertSucceeds(yaz(sonuc(), db, `sonuclar/${String(n++).padStart(20, '0')}`));
    }
  });
  it('sınır değerler kabul edilir', async () => {
    await assertSucceeds(yaz(sonuc({
      ad: 'x'.repeat(24), sinif: '', okutma: okutmalar(40), durum: 'bitti', bitis: 90000, tur: 'birey',
    })));
  });
  it('çevrimdışı bırakılmış koşu ilk kez yazılabilir', async () => {
    await assertSucceeds(yaz(sonuc({ durum: 'birakti' })));
  });

  const bozuk = {
    'fazla alan': { fazla: 1 },
    'boş ad': { ad: '' },
    'uzun ad': { ad: 'x'.repeat(25) },
    'ad sayı': { ad: 5 },
    'geçersiz tür': { tur: 'sinif' },
    'uzun sınıf': { sinif: 'x'.repeat(13) },
    'sınıf null': { sinif: null },
    'basla metin': { basla: '1' },
    'basla ondalık': { basla: Date.now() + 0.5 },
    'basla küçük': { basla: 1000 },
    'basla büyük': { basla: 5000000000000 },
    'okutma harita': { okutma: {} },
    'okutma 41 öğe': { okutma: okutmalar(41) },
    'yanlis negatif': { yanlis: -1 },
    'yanlis metin': { yanlis: '0' },
    'yanlis aşırı': { yanlis: 10001 },
    'geçersiz durum': { durum: 'hile' },
    'bitti ama bitis yok': { durum: 'bitti' },
    'koşuyor ama bitis var': { bitis: 5 },
    'bitis negatif': { durum: 'bitti', bitis: -1 },
    'bitis aşırı': { durum: 'bitti', bitis: 604800001 },
    'bitis metin': { durum: 'bitti', bitis: '5' },
    'z istemci saati': { z: Timestamp.fromMillis(Date.now() - 1000) },
    'kod biçimi': { p: 'abc' },
  };
  for (const [ad, ek] of Object.entries(bozuk)) {
    it(`reddedilir: ${ad}`, async () => {
      await assertFails(yaz(sonuc(ek)));
    });
  }
  it('reddedilir: eksik alan (her biri)', async () => {
    for (const alan of Object.keys(sonuc())) {
      const veri = sonuc();
      delete veri[alan];
      await assertFails(yaz(veri));
    }
  });
  it('reddedilir: kimlik 20 onaltılık değil', async () => {
    await assertFails(yaz(sonuc(), anonim(), 'sonuclar/kisa'));
    await assertFails(yaz(sonuc(), anonim(), 'sonuclar/zzzzzzzzzzzzzzzzzzzz'));
  });
  it('reddedilir: parkur yok', async () => {
    await assertFails(yaz(sonuc({ p: 'ZZZZZ' })));
  });
});

describe('parkur kapanışı', () => {
  it('2 gün içinde gönderim ve güncelleme kabul edilir', async () => {
    await yerlestir('parkurlar/ABCDE', kapali(2 * GUN - 60000));
    await assertSucceeds(yaz(sonuc()));
    await assertSucceeds(yaz(sonuc({ durum: 'bitti', bitis: 1000, basla: (await oku()).basla })));
  });
  it('2 gün geçince yeni koşu reddedilir', async () => {
    await yerlestir('parkurlar/ABCDE', kapali(2 * GUN + 60000));
    await assertFails(yaz(sonuc()));
  });
  it('kapalı ve kapandi null ise reddedilir', async () => {
    await yerlestir('parkurlar/ABCDE', parkur({ acik: false }));
    await assertFails(yaz(sonuc()));
  });
  it('2 gün geçince süren koşu ilerletilemez', async () => {
    const eski = sonuc({ z: Timestamp.now() });
    await yerlestir(YOL, eski);
    await yerlestir('parkurlar/ABCDE', kapali(3 * GUN));
    await assertFails(yaz({ ...eski, okutma: okutmalar(1), z: serverTimestamp() }));
  });
  it('2 gün geçse de bitmiş koşunun aynısı yeniden gönderilebilir', async () => {
    const eski = sonuc({ durum: 'bitti', bitis: 1000, z: Timestamp.now() });
    await yerlestir(YOL, eski);
    await yerlestir('parkurlar/ABCDE', kapali(3 * GUN));
    await assertSucceeds(yaz({ ...eski, z: serverTimestamp() }));
  });
});

async function oku() {
  return (await getDoc(doc(anonim(), YOL))).data();
}

describe('sonuç güncelleme', () => {
  let ilk;
  beforeEach(async () => {
    ilk = sonuc({ okutma: okutmalar(2), yanlis: 1, z: Timestamp.now() });
    await yerlestir(YOL, ilk);
  });
  const sonra = (ek = {}) => ({ ...ilk, z: serverTimestamp(), ...ek });

  it('ilerleyebilir, bitebilir', async () => {
    await assertSucceeds(yaz(sonra({ okutma: okutmalar(3), yanlis: 2 })));
    await assertSucceeds(yaz(sonra({ okutma: okutmalar(3), yanlis: 2, durum: 'bitti', bitis: 5000 })));
  });
  it('bırakılabilir', async () => {
    await assertSucceeds(yaz(sonra({ durum: 'birakti' })));
  });
  it('aynısı yeniden gönderilebilir', async () => {
    await assertSucceeds(yaz(sonra()));
  });
  for (const [ad, ek] of Object.entries({
    'p değişir': { p: 'FGHJK' },
    'ad değişir': { ad: 'Başkası' },
    'tur değişir': { tur: 'birey' },
    'sinif değişir': { sinif: '6/B' },
    'basla değişir': { basla: 1700000000000 },
    'okutma kısalır': { okutma: okutmalar(1) },
    'yanlis azalır': { yanlis: 0 },
    'fazla alan': { fazla: true },
    'z istemci saati': { z: Timestamp.fromMillis(1700000000000) },
  })) {
    it(`reddedilir: ${ad}`, async () => {
      await yerlestir('parkurlar/FGHJK', parkur());
      await assertFails(yaz(sonra(ek)));
    });
  }
  it('z yenilenmeden kısmi güncelleme reddedilir', async () => {
    await assertFails(updateDoc(doc(anonim(), YOL), { yanlis: 5 }));
  });

  for (const durum of ['bitti', 'birakti']) {
    it(`${durum}: koşu değiştirilemez, aynısı gönderilebilir`, async () => {
      ilk = { ...ilk, durum, bitis: durum === 'bitti' ? 9000 : null };
      await yerlestir(YOL, ilk);
      await assertSucceeds(yaz(sonra()));
      await assertFails(yaz(sonra({ okutma: okutmalar(3) })));
      await assertFails(yaz(sonra({ yanlis: 2 })));
      await assertFails(yaz(sonra({ durum: 'kosuyor', bitis: null })));
      if (durum === 'bitti') await assertFails(yaz(sonra({ bitis: 8000 })));
    });
  }
});

describe('sonuç okuma ve silme', () => {
  beforeEach(() => yerlestir(YOL, sonuc({ z: Timestamp.now() })));
  const sorgu = (db) => query(collection(db, 'sonuclar'), where('p', '==', 'ABCDE'));

  it('kimliği bilen get yapar', async () => {
    await assertSucceeds(getDoc(doc(anonim(), YOL)));
  });
  it('başkaları listeleyemez ve silemez', async () => {
    for (const db of Object.values(yabancilar())) {
      await assertFails(getDocs(collection(db, 'sonuclar')));
      await assertFails(getDocs(sorgu(db)));
      await assertFails(deleteDoc(doc(db, YOL)));
    }
  });
  it('öğretmen listeler ve siler', async () => {
    const db = ogretmen();
    await assertSucceeds(getDocs(sorgu(db)));
    await assertSucceeds(deleteDoc(doc(db, YOL)));
  });
  it('tanımsız koleksiyon kapalıdır', async () => {
    await assertFails(getDoc(doc(ogretmen(), 'baska/x')));
    await assertFails(setDoc(doc(anonim(), 'baska/x'), { a: 1 }));
  });
});
