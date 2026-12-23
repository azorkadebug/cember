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
  getDocs, getCountFromServer,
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

const giris = (uid, saglayici, dogrulanmis = true) =>
  ortam.authenticatedContext(uid, {
    email: `${uid}@test.org`, email_verified: dogrulanmis, firebase: { sign_in_provider: saglayici },
  }).firestore();
const ogretmen = () => giris(OGRETMEN, 'password');
const anonim = () => ortam.unauthenticatedContext().firestore();
/** Öğretmen OLMAYAN ya da yanlış yolla girmiş kullanıcılar ve anonim. */
const yabancilar = () => ({
  'girişsiz': anonim(),
  'başka girişli kullanıcı': giris('baskasi', 'password'),
  'anonim auth': giris('anon1', 'anonymous'),
  'başka öğretmen (Google)': giris('ogretmen2', 'google.com'),
  'e-postası doğrulanmamış Google': giris('ogretmen3', 'google.com', false),
  'doğru uid, izinsiz sağlayıcı': giris(OGRETMEN, 'custom'),
});

const parkur = (ek = {}) => ({
  sahip: OGRETMEN, ad: 'Bahçe', mod: 'serbest', basla: 'a'.repeat(24), bitis: 'b'.repeat(24),
  hedefler: [{ no: 1, ad: 'Pota', o: 'c'.repeat(24) }],
  minAra: 5, acik: true, kapandi: null, olustu: Timestamp.now(), ...ek,
});
const kapali = (once) => parkur({ acik: false, kapandi: Timestamp.fromMillis(Date.now() - once) });

const sonuc = (ek = {}) => ({
  p: 'ABCDE', sahip: OGRETMEN, ad: 'Kartallar', tur: 'takim', sinif: '5/A', basla: Date.now(),
  okutma: [], yanlis: 0, bitis: null, durum: 'kosuyor', z: serverTimestamp(), ...ek,
});
const okutmalar = (n) => Array.from({ length: n }, (_, i) => ({ i, t: (i + 1) * 1000 }));

async function yerlestir(yol, veri) {
  await ortam.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), yol), veri));
}

beforeEach(async () => {
  await ortam.clearFirestore();
  await yerlestir('parkurlar/ABCDE', parkur());
  await yerlestir('noktalar/n1', { sahip: OGRETMEN, no: 1, ad: 'Pota', tur: 'hedef', jeton: 'ABCD2345' });
});

const yaz = (veri, db = anonim(), yol = YOL) => setDoc(doc(db, yol), veri);

describe('noktalar', () => {
  it('öğretmen okur, listeler, yazar, siler', async () => {
    const db = ogretmen();
    await assertSucceeds(getDoc(doc(db, 'noktalar/n1')));
    await assertSucceeds(getDocs(query(collection(db, 'noktalar'), where('sahip', '==', OGRETMEN))));
    await assertSucceeds(setDoc(doc(db, 'noktalar/n2'), { sahip: OGRETMEN, no: 2 }));
    await assertSucceeds(updateDoc(doc(db, 'noktalar/n1'), { ad: 'Yeni' }));
    await assertSucceeds(deleteDoc(doc(db, 'noktalar/n1')));
  });
  it('öğretmene bağlı Google hesabı (aynı uid) da girer', async () => {
    const db = giris(OGRETMEN, 'google.com');
    await assertSucceeds(getDocs(query(collection(db, 'noktalar'), where('sahip', '==', OGRETMEN))));
    await assertSucceeds(updateDoc(doc(db, 'noktalar/n1'), { ad: 'Yeni' }));
  });
  it('başkaları hiçbir şey yapamaz', async () => {
    for (const db of Object.values(yabancilar())) {
      await assertFails(getDoc(doc(db, 'noktalar/n1')));
      await assertFails(getDocs(collection(db, 'noktalar')));
      await assertFails(setDoc(doc(db, 'noktalar/n2'), { sahip: OGRETMEN, no: 2 }));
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
    await assertSucceeds(getDocs(query(collection(db, 'parkurlar'), where('sahip', '==', OGRETMEN))));
    await assertSucceeds(setDoc(doc(db, 'parkurlar/FGHJK'), parkur()));
    await assertSucceeds(updateDoc(doc(db, 'parkurlar/ABCDE'), { acik: false, kapandi: serverTimestamp() }));
    await assertSucceeds(deleteDoc(doc(db, 'parkurlar/ABCDE')));
  });
});

describe('profil', () => {
  const profil = { ad: 'Ayşe', okul: 'Okul', siniflar: ['5A'], adet: 7, mod: 'sirali', minAra: 5 };
  it('öğretmen yalnız kendi profilini yazar, okur, siler', async () => {
    const ref = doc(giris('ogretmen2', 'google.com'), 'profiller/ogretmen2');
    await assertSucceeds(setDoc(ref, profil));
    await assertSucceeds(getDoc(ref));
    await assertFails(getDoc(doc(ogretmen(), 'profiller/ogretmen2')));
    await assertFails(getDocs(collection(ogretmen(), 'profiller')));
    await assertFails(setDoc(doc(ogretmen(), 'profiller/ogretmen2'), profil));
    await assertFails(getDoc(doc(anonim(), 'profiller/ogretmen2')));
    await assertFails(setDoc(doc(giris('baskasi', 'password'), 'profiller/baskasi'), profil));
    await assertSucceeds(deleteDoc(ref));
  });
  it('parkurun okul ve sınıf alanları denetlenir', async () => {
    const ref = doc(ogretmen(), 'parkurlar/PRFLA');
    const p = { sahip: OGRETMEN, ad: 'P', hedefler: [], acik: true };
    await assertSucceeds(setDoc(ref, p));
    await assertSucceeds(updateDoc(ref, { okul: 'Okul', siniflar: Array(30).fill('12345678901Ş') }));
    for (const ek of [{ okul: 'x'.repeat(61) }, { okul: {} }, { siniflar: ['x'.repeat(13)] }, { siniflar: 'x' }]) await assertFails(updateDoc(ref, ek));
  });
  it('bozuk profil yazılmaz', async () => {
    const ref = doc(ogretmen(), `profiller/${OGRETMEN}`);
    for (const ek of [{ ad: 'x'.repeat(61) }, { okul: 5 }, { siniflar: Array(31).fill('5A') }, { siniflar: ['x'.repeat(13)] }, { siniflar: [''] }, { siniflar: [{ a: 1 }] }, { adet: 0 }, { adet: 41 }, { mod: 'x' }, { minAra: -1 }, { fazla: 1 }]) await assertFails(setDoc(ref, { ...profil, ...ek }));
  });
});

describe('parkur düzenleme', () => {
  it('sahibi ad, hedef ve düzeni değiştirir; sahipliği devredemez', async () => {
    const ref = doc(ogretmen(), 'parkurlar/ABCDE');
    await assertSucceeds(updateDoc(ref, { ad: 'Yeni', minAra: 3 }));
    await assertSucceeds(updateDoc(ref, { acik: false, kapandi: serverTimestamp() }));
    await assertSucceeds(updateDoc(ref, { mod: 'sirali', hedefler: [{ no: 2, ad: 'Kale', o: 'd'.repeat(24) }] }));
    await assertFails(updateDoc(ref, { sahip: 'baskasi' }));
    for (const db of Object.values(yabancilar())) await assertFails(updateDoc(doc(db, 'parkurlar/ABCDE'), { mod: 'serbest' }));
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
    'sahip parkurunkiyle uyuşmaz': { sahip: 'ogretmen2' },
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
    'sahip değişir': { sahip: 'ogretmen2' },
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
  const sorgu = (db) => query(collection(db, 'sonuclar'), where('sahip', '==', OGRETMEN), where('p', '==', 'ABCDE'));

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

describe('öğretmenler birbirinden ayrı', () => {
  const iki = () => giris('ogretmen2', 'google.com');
  it('ikinci öğretmen kendi noktasını, parkurunu, sonucunu yönetir', async () => {
    const db = iki();
    const s = { sahip: 'ogretmen2' };
    await assertSucceeds(setDoc(doc(db, 'noktalar/m1'), { ...s, no: 1 }));
    await assertSucceeds(setDoc(doc(db, 'parkurlar/KLMNP'), parkur(s)));
    await assertSucceeds(yaz(sonuc({ ...s, p: 'KLMNP' })));
    for (const c of ['noktalar', 'parkurlar', 'sonuclar']) {
      const q = query(collection(db, c), where('sahip', '==', 'ogretmen2'));
      await assertSucceeds(getDocs(q));
      await assertSucceeds(getCountFromServer(q));
    }
    await assertSucceeds(deleteDoc(doc(db, YOL)));
  });
  it('yönetici bile başkasının verisini listeleyemez, değiştiremez', async () => {
    await yerlestir('noktalar/m1', { sahip: 'ogretmen2', no: 1 });
    await yerlestir('parkurlar/KLMNP', parkur({ sahip: 'ogretmen2' }));
    await yerlestir(YOL, sonuc({ sahip: 'ogretmen2', p: 'KLMNP', z: Timestamp.now() }));
    const db = ogretmen();
    for (const c of ['noktalar', 'parkurlar', 'sonuclar']) {
      await assertFails(getDocs(query(collection(db, c), where('sahip', '==', 'ogretmen2'))));
    }
    await assertFails(updateDoc(doc(db, 'parkurlar/KLMNP'), { ad: 'x' }));
    await assertFails(deleteDoc(doc(db, 'noktalar/m1')));
  });
  it('sahiplik devredilemez, başkası adına yazılamaz', async () => {
    await assertFails(updateDoc(doc(ogretmen(), 'noktalar/n1'), { sahip: 'ogretmen2' }));
    await assertFails(updateDoc(doc(iki(), 'noktalar/n1'), { sahip: 'ogretmen2' }));
    await assertFails(setDoc(doc(iki(), 'parkurlar/ABCDE'), parkur({ sahip: 'ogretmen2' })));
  });
});

describe('kullanım kaydı', () => {
  const iki = () => giris('ogretmen2', 'google.com');
  const kisi = (ek = {}) => ({ eposta: 'ogretmen2@test.org', ilk: serverTimestamp(), son: serverTimestamp(), parkur: 1, kosu: 2, ...ek });
  const gun = (ek = {}) => ({ u: 'ogretmen2', gun: '2026-12-23', sayi: 1, son: serverTimestamp(), ...ek });
  const K = 'kullanicilar/ogretmen2'; const G = 'girisler/ogretmen2_2026-12-23';

  it('öğretmen kendi satırını yazar, okur, siler; ilk giriş değişmez', async () => {
    const db = iki();
    await assertSucceeds(getDoc(doc(db, K)));
    await assertSucceeds(setDoc(doc(db, K), kisi()));
    const ilk = (await getDoc(doc(db, K))).data().ilk;
    await assertSucceeds(setDoc(doc(db, K), kisi({ ilk, kosu: 9 })));
    await assertFails(setDoc(doc(db, K), kisi({ ilk: Timestamp.fromMillis(0) })));
    await assertSucceeds(deleteDoc(doc(db, K)));
  });
  it('başkasının e-postası, fazla alan ya da başka uid yazılamaz', async () => {
    const db = iki();
    await assertFails(setDoc(doc(db, K), kisi({ eposta: 'sahte@test.org' })));
    await assertFails(setDoc(doc(db, K), kisi({ fazla: 1 })));
    await assertFails(setDoc(doc(db, `kullanicilar/${OGRETMEN}`), kisi()));
  });
  it('gün sayacı 1 ile başlar, birer artar', async () => {
    const db = iki();
    await assertSucceeds(getDoc(doc(db, G)));
    await assertFails(setDoc(doc(db, G), gun({ sayi: 5 })));
    await assertSucceeds(setDoc(doc(db, G), gun()));
    await assertSucceeds(setDoc(doc(db, G), gun({ sayi: 2 })));
    await assertFails(setDoc(doc(db, G), gun({ sayi: 9 })));
    await assertFails(setDoc(doc(db, 'girisler/ogretmen2_2026-12-24'), gun()));
    await assertSucceeds(getDocs(query(collection(db, 'girisler'), where('u', '==', 'ogretmen2'))));
  });
  it('hepsini yalnız yönetici okur', async () => {
    await yerlestir(K, kisi()); await yerlestir(G, gun());
    await assertSucceeds(getDocs(collection(ogretmen(), 'kullanicilar')));
    await assertSucceeds(getDocs(query(collection(ogretmen(), 'girisler'), where('gun', '>', '2026-01-01'))));
    for (const db of [giris('ogretmen4', 'google.com'), giris('baskasi', 'password'), anonim()]) {
      await assertFails(getDocs(collection(db, 'kullanicilar')));
      await assertFails(getDoc(doc(db, K)));
      await assertFails(getDocs(collection(db, 'girisler')));
      await assertFails(getDoc(doc(db, G)));
    }
  });
});
