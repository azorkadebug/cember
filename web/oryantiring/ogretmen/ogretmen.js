// Çember Oryantiring — öğretmen paneli (bkz. oryantiring-firebase/SOZLESME.md).
// Kullanıcı verisi yalnız textContent/value ile basılır.

import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, inMemoryPersistence,
  connectAuthEmulator, onAuthStateChanged, signInWithEmailAndPassword, signOut,
  browserPopupRedirectResolver, GoogleAuthProvider, signInWithPopup, linkWithPopup, unlink,
  reauthenticateWithPopup, deleteUser,
} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';
import {
  getFirestore, connectFirestoreEmulator, collection, doc, query, where, onSnapshot,
  getDocFromServer, getDocsFromServer, getCountFromServer, updateDoc, deleteDoc, writeBatch, runTransaction,
  serverTimestamp, Timestamp,
} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js';
import { FIREBASE, YONETICI } from '/oryantiring/ogretmen/ortak/ayar.js';
import { jetonUret, numaraUret, ozet, saatFarkiOlc, saatKaymasi, sirala, sinifListesi, sinifOzu, supheli, sureYaz, csv } from '/oryantiring/ogretmen/ortak/cekirdek.js';
import { qrcode } from '/oryantiring/kutuphane/qrcode.mjs';
import { baskiPdf } from '/oryantiring/ogretmen/baski-pdf.js';

const ADRES = 'https://cember.org/oryantiring/';
const EN_COK_HEDEF = 40;
const KOD_DESENI = /^[A-HJ-NP-Z2-9]{5}$/;

const $ = (id) => document.getElementById(id);

const app = initializeApp(FIREBASE);
// Çözümleyici baştan verilir: Safari, tıklamadan sonra yüklenirse pencereyi engelliyor.
const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence, inMemoryPersistence],
  popupRedirectResolver: browserPopupRedirectResolver,
});
const db = getFirestore(app);
if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

const VARSAYILAN = { ad: '', okul: '', siniflar: [], adet: 10, mod: 'sirali', minAra: 5 }; // profil

const durum = {
  noktalar: [],
  parkurlar: [],
  sonuclar: [],          // seçili parkurun ham belgeleri
  seciliKod: '',
  sinif: null,           // null: tümü
  ayrintiId: null,
  dinleyiciler: [],
  sonucDinleyici: null,
  form: null,            // açık parkur formunun durumu
  profil: { ...VARSAYILAN },
  profilHazir: false,    // sunucudaki profil görülmeden hiçbir şey yazılmaz
};
const sureHucreleri = new Map(); // id -> {hucre, sonuc}
const mesajlar = new Map();      // anahtar -> metin

/* ---------- genel yardımcılar ---------- */

function el(etiket, sinif, metin) {
  const e = document.createElement(etiket);
  if (sinif) e.className = sinif;
  if (metin !== undefined) e.textContent = metin;
  return e;
}

function dugme(metin, islem, sinif) {
  const b = el('button', sinif, metin);
  b.type = 'button';
  b.addEventListener('click', (olay) => {
    olay.stopPropagation();
    islem(b);
  });
  return b;
}

function mesaj(anahtar, metin) {
  if (metin) mesajlar.set(anahtar, metin);
  else mesajlar.delete(anahtar);
  const kutu = $('panel-hata');
  kutu.textContent = [...mesajlar.values()].join(' ');
  kutu.hidden = mesajlar.size === 0;
}

function hataMetni(hata) {
  const kod = (hata && hata.code) || '';
  if (kod.includes('permission-denied')) {
    const uid = auth.currentUser ? ` (uid: ${auth.currentUser.uid})` : '';
    return `Bu hesabın bu işleme yetkisi yok${uid}.`;
  }
  if (kod.includes('unavailable') || kod.includes('network') || kod.includes('deadline')) {
    return 'Sunucuya ulaşılamadı. İnternet bağlantını kontrol et.';
  }
  if (kod.includes('resource-exhausted')) return 'Günlük kullanım kotası doldu. Daha sonra yeniden dene.';
  if (kod.includes('not-found')) return 'Kayıt bulunamadı; başka bir cihazdan silinmiş olabilir.';
  return (hata && hata.message) || 'Bilinmeyen hata.';
}

/** Yazma işlemini sarar: gecikirse ve hata verirse görünür biçimde söyler. */
async function islem(ne, calistir, hataGoster) {
  mesaj('islem', '');
  let uyarildi = false;
  const bekle = setTimeout(() => {
    const metin = `${ne}: sunucu yanıt vermiyor, internet bağlantını kontrol et. İşlem beklemede.`;
    if (hataGoster) { uyarildi = true; hataGoster(metin); } else mesaj('bekleme', metin);
  }, 8000);
  try {
    await calistir();
    if (uyarildi) hataGoster('');
    return true;
  } catch (hata) {
    console.error(hata);
    const metin = `${ne} yapılamadı. ${hataMetni(hata)}`;
    if (hataGoster) hataGoster(metin);
    else mesaj('islem', metin);
    return false;
  } finally {
    clearTimeout(bekle);
    mesaj('bekleme', '');
  }
}

function ac(dialog) {
  if (dialog.open) return;
  if (dialog.showModal) dialog.showModal();
  else dialog.setAttribute('open', '');
}

function kapat(dialog) {
  if (!dialog.open) return;
  if (dialog.close) dialog.close();
  else {
    dialog.removeAttribute('open');
    dialog.dispatchEvent(new Event('close'));
  }
}

function onayla(baslik, metin, evetMetni = 'Sil') {
  const d = $('onay');
  if (d.open) return Promise.resolve(false);
  $('onay-baslik').textContent = baslik;
  $('onay-metin').textContent = metin;
  $('onay-evet').textContent = evetMetni;
  return new Promise((coz) => {
    let cevap = false;
    const evet = (o) => { o.preventDefault(); cevap = true; kapat(d); };
    const hayir = (o) => { o.preventDefault(); kapat(d); };
    const bitti = () => {
      $('onay-evet').removeEventListener('click', evet);
      $('onay-hayir').removeEventListener('click', hayir);
      d.removeEventListener('close', bitti);
      coz(cevap);
    };
    $('onay-evet').addEventListener('click', evet);
    $('onay-hayir').addEventListener('click', hayir);
    d.addEventListener('close', bitti);
    ac(d);
  });
}

function qrSvg(metin, etiket) {
  const qr = qrcode(0, 'Q');
  qr.addData(metin);
  qr.make();
  const n = qr.getModuleCount();
  const bosluk = 4;
  const boy = n + 2 * bosluk;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${boy} ${boy}`);
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', etiket);
  const zemin = document.createElementNS(NS, 'rect');
  zemin.setAttribute('width', String(boy));
  zemin.setAttribute('height', String(boy));
  zemin.setAttribute('fill', '#fff');
  let yol = '';
  for (let s = 0; s < n; s += 1) {
    for (let k = 0; k < n; k += 1) {
      if (qr.isDark(s, k)) yol += `M${k + bosluk} ${s + bosluk}h1v1h-1z`;
    }
  }
  const kareler = document.createElementNS(NS, 'path');
  kareler.setAttribute('d', yol);
  kareler.setAttribute('fill', '#000');
  svg.append(zemin, kareler);
  return svg;
}

/** Kurallar yalnız sahibinin belgelerini listeletir; her sorgu bununla başlar. */
const benimkiler = (ad) => query(collection(db, ad), where('sahip', '==', auth.currentUser.uid));

const parkurBul = (kod) => durum.parkurlar.find((p) => p.kod === kod) || null;
const hedefleri = (p) => (Array.isArray(p && p.hedefler) ? p.hedefler : []);

/* ---------- giriş ve oturum ---------- */

$('giris-form').addEventListener('submit', async (olay) => {
  olay.preventDefault();
  const kutu = $('giris-hata');
  kutu.textContent = '';
  kutu.hidden = true;
  const dugmesi = olay.target.querySelector('[type=submit], button:not([type])');
  if (dugmesi) dugmesi.disabled = true;
  try {
    await signInWithEmailAndPassword(auth, $('eposta').value.trim(), $('sifre').value);
    $('sifre').value = '';
  } catch (hata) {
    console.error(hata);
    const kod = hata.code || '';
    let metin = 'Giriş yapılamadı. ' + (hata.message || '');
    if (/invalid-credential|wrong-password|user-not-found|invalid-email|missing-password/.test(kod)) {
      metin = 'E-posta ya da şifre hatalı.';
    } else if (kod.includes('too-many-requests')) {
      metin = 'Çok fazla deneme yapıldı. Biraz bekleyip yeniden deneyin.';
    } else if (kod.includes('network')) {
      metin = 'Sunucuya ulaşılamadı. İnternet bağlantısını kontrol edin.';
    }
    kutu.textContent = metin;
    kutu.hidden = false;
  } finally {
    if (dugmesi) dugmesi.disabled = false;
  }
});

$('cikis').addEventListener('click', () => {
  canliKapat();
  signOut(auth).catch((hata) => mesaj('islem', 'Çıkış yapılamadı. ' + hataMetni(hata)));
});

/* Google ile giren herkes KENDİ alanı olan bir öğretmendir. Yönetici (Sabri) kendi
   Google hesabını şifreli hesabına bağlar; uid aynı kaldığı için yetkisi korunur. */
const bagli = (kullanici, saglayici) => kullanici.providerData.some((p) => p.providerId === saglayici);

function googleSaglayici() {
  const g = new GoogleAuthProvider();
  g.setCustomParameters({ prompt: 'select_account' });
  return g;
}

function googleHatasi(hata) {
  const kod = (hata && hata.code) || '';
  if (/popup-closed-by-user|cancelled-popup-request/.test(kod)) return '';
  console.error(hata);
  if (kod.includes('popup-blocked')) return 'Tarayıcı Google penceresini engelledi. Açılır pencerelere izin verip yeniden dene.';
  if (/credential-already-in-use|email-already-in-use/.test(kod)) return 'Bu Google hesabıyla önce ayrı bir öğretmen hesabı açılmış. O hesapla girip Profil bölümünden “Hesabımı sil” de, sonra yeniden bağla.';
  return hataMetni(hata);
}

$('google-giris').addEventListener('click', async () => {
  const kutu = $('giris-hata');
  const goster = (metin) => { kutu.textContent = metin; kutu.hidden = !metin; };
  goster('');
  $('google-giris').disabled = true;
  try {
    await signInWithPopup(auth, googleSaglayici());
  } catch (hata) {
    goster(googleHatasi(hata));
  } finally {
    $('google-giris').disabled = false;
  }
});

function googleDugmesiCiz() {
  const k = auth.currentUser;
  const yonetici = !!k && k.uid === YONETICI;
  $('google-bagla').hidden = !yonetici;
  $('hesap-sil').hidden = !k || yonetici;
  document.querySelector('[data-sekme=kullanim]').hidden = !yonetici;
  if (yonetici) $('google-bagla-yazi').textContent = bagli(k, 'google.com') ? 'Google bağlı ✓' : 'Google hesabımı bağla';
}

$('google-bagla').addEventListener('click', async () => {
  const k = auth.currentUser;
  mesaj('islem', '');
  try {
    if (!bagli(k, 'google.com')) await linkWithPopup(k, googleSaglayici());
    else if (await onayla('Google bağlantısı kaldırılsın mı?', 'Bundan sonra yalnız e-posta ve şifreyle girebilirsiniz.', 'Kaldır')) await unlink(k, 'google.com');
  } catch (hata) {
    const metin = googleHatasi(hata);
    if (metin) mesaj('islem', 'Google bağlantısı değiştirilemedi. ' + metin);
  }
  googleDugmesiCiz();
});

onAuthStateChanged(auth, (gelen) => {
  // Dışarıdan açılmış e-posta/şifre hesapları öğretmen değildir (kurallar da reddeder).
  const kullanici = gelen && (gelen.uid === YONETICI || bagli(gelen, 'google.com')) ? gelen : null;
  durdur();
  googleDugmesiCiz();
  $('ekran-giris').hidden = !!kullanici;
  $('ekran-panel').hidden = true;
  $('acilis').hidden = true;
  if (kullanici) {
    sekmeAc('sonuclar');
    // Tablet yenilendiyse panel hiç görünmeden canlı ekrana dönülür.
    canliGeriAc(kullanici.uid);
    saatiOlc();
    baslat();
    profilDinle(kullanici);
    girisKaydet(kullanici);
  }
});

function durdur() {
  durum.dinleyiciler.forEach((b) => b());
  durum.dinleyiciler = [];
  if (durum.sonucDinleyici) durum.sonucDinleyici();
  durum.sonucDinleyici = null;
  durum.noktalar = [];
  durum.parkurlar = [];
  durum.parkurHazir = false;
  durum.sonuclar = [];
  durum.seciliKod = '';
  durum.sinif = null;
  durum.form = null;
  durum.profil = { ...VARSAYILAN };
  canliKapat(false);
  kaymalar.clear();
  durum.profilHazir = false;
  profilCiz();
  ['pf-ad', 'pf-harf', 'pf-okul', 'pf-eposta'].forEach((id) => { $(id).textContent = ''; });
  ['pd-ad', 'pd-okul', 'pd-sinif'].forEach((id) => { $(id).value = ''; });
  $('pd-siniflar').replaceChildren();
  ['pf-kosu', 'pf-biten'].forEach((id) => { $(id).textContent = '–'; });
  mesajlar.clear();
  mesaj('islem', '');
  document.querySelectorAll('dialog[open]').forEach(kapat);
  $('parkur-liste').replaceChildren();
  $('baski').replaceChildren();
  $('kullanim-tablo').tBodies[0].replaceChildren();
  $('sonuc-parkur').replaceChildren();
  $('gun-tablo').tBodies[0].replaceChildren();
  sonuclariCiz();
}

function dinle(anahtar, hedef, ad, geldi) {
  return onSnapshot(hedef, { includeMetadataChanges: true }, (anlik) => {
    mesaj(anahtar, anlik.metadata.fromCache
      ? `${ad}: sunucuya bağlanılamadı ya da bekleniyor; liste güncel olmayabilir.` : '');
    geldi(anlik.docs, anlik.metadata);
  }, (hata) => {
    console.error(hata);
    mesaj(anahtar, `${ad} alınamadı. ${hataMetni(hata)} Sayfayı yenileyin.`);
  });
}

function baslat() {
  durum.dinleyiciler.push(dinle('d-nokta', benimkiler('noktalar'), 'Noktalar', (belgeler) => {
    const sira = { basla: 0, hedef: 1, bitis: 2 };
    durum.noktalar = belgeler.map((b) => ({ ...b.data(), id: b.id }))
      .sort((a, b) => (sira[a.tur] - sira[b.tur]) || (a.no - b.no));
    noktaSecimiCiz(); // sıra listesine dokunma: sürükleme ya da yazma yarıda kalır
  }));
  durum.dinleyiciler.push(dinle('d-parkur', benimkiler('parkurlar'), 'Parkurlar', (belgeler, bilgi) => {
    const zaman = (p) => (p.olustu && p.olustu.toMillis ? p.olustu.toMillis() : Date.now());
    durum.parkurlar = belgeler.map((b) => ({ ...b.data(), kod: b.id }))
      .sort((a, b) => zaman(b) - zaman(a));
    if (!bilgi.fromCache) durum.parkurHazir = true;
    parkurlariCiz();
    parkurSecimiCiz();
    profilCiz();
  }));
}

/* ---------- kullanım kaydı ve yönetici görünümü ---------- */

const GUN_SINIRI = 90;
/** Türkiye saatiyle YYYY-AA-GG. */
const gunYaz = (tarih) => tarih.toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });
const gunOnce = (n) => gunYaz(new Date(Date.now() - n * 86400000));
const gunOku = (gun) => gun.split('-').reverse().join('.');

const DENEME_HEDEF = 5;
/** Yeni öğretmenin listesinde hazır duran parkur; `deneme` işareti ilk düzenlemede kalkar. */
async function denemeParkuru(uid) {
  const kod = jetonUret(5);
  const nokta = (tur, no, ad) => ({ id: doc(collection(db, 'noktalar')).id, no, ad, tur, jeton: jetonUret(8) });
  const basla = nokta('basla', 0, 'Başlangıç');
  const bitis = nokta('bitis', 0, 'Bitiş');
  const hedefler = [...numaraUret(DENEME_HEDEF - 1, [SON_NO]), SON_NO].map((no) => nokta('hedef', no, `Hedef ${no}`));
  return {
    ref: doc(db, 'parkurlar', kod),
    noktalar: [basla, bitis, ...hedefler],
    veri: {
      sahip: uid, ad: 'Deneme Parkuru', deneme: true, mod: 'sirali', minAra: 0,
      ...okulAlanlari(VARSAYILAN),
      ...await ozetliAlanlar(kod, basla, bitis, hedefler),
      acik: true, kapandi: null, olustu: serverTimestamp(),
    },
  };
}

/** Panelin her açılışında bir kez: bugünün sayacı + toplamlar. Panel bunu beklemez. */
async function girisKaydet(k) {
  try {
    const [tumParkur, tumKosu, denemeler] = await Promise.all([
      getCountFromServer(benimkiler('parkurlar')), getCountFromServer(benimkiler('sonuclar')),
      getDocsFromServer(query(benimkiler('parkurlar'), where('deneme', '==', true)))]);
    // Hazır gelen deneme parkuru ve koşuları kullanım sayılmaz.
    const denemeKosu = await Promise.all(denemeler.docs.map((b) => (
      getCountFromServer(query(benimkiler('sonuclar'), where('p', '==', b.id))))));
    const parkur = tumParkur.data().count - denemeler.size;
    const kosu = denemeKosu.reduce((n, c) => n - c.data().count, tumKosu.data().count);
    const hazir = k.uid !== YONETICI && !tumParkur.data().count ? await denemeParkuru(k.uid) : null;
    const gun = gunYaz(new Date());
    const kisi = doc(db, 'kullanicilar', k.uid);
    const bugun = doc(db, 'girisler', `${k.uid}_${gun}`);
    const eklendi = await runTransaction(db, async (t) => {
      const [eski, sayac] = [await t.get(kisi), await t.get(bugun)];
      // Yalnız ilk girişte, kullanıcı kaydıyla aynı işlemde: iki sekmede çoğalmaz, silinince geri gelmez.
      const ekle = !!hazir && !eski.exists() && !(await t.get(hazir.ref)).exists();
      if (ekle) {
        t.set(hazir.ref, hazir.veri);
        hazir.noktalar.forEach(({ id, ...n }) => t.set(doc(db, 'noktalar', id), { sahip: k.uid, ...n, olustu: serverTimestamp() }));
      }
      t.set(kisi, {
        eposta: k.email,
        ilk: eski.exists() ? eski.data().ilk : serverTimestamp(),
        son: serverTimestamp(),
        parkur,
        kosu,
      });
      t.set(bugun, {
        u: k.uid, gun, sayi: (sayac.exists() ? sayac.data().sayi : 0) + 1, son: serverTimestamp(),
      });
      return ekle;
    });
    // Yeni öğretmen boş Sonuçlar yerine hazır parkurunu görsün; başka yere geçtiyse karışma.
    if (eklendi && auth.currentUser?.uid === k.uid && !$('sekme-sonuclar').hidden
      && !document.querySelector('dialog[open]')) sekmeAc('parkurlar');
  } catch (hata) {
    console.warn('Giriş kaydı yazılamadı', hata);
  }
}

function satirYaz(hucreler) {
  const tr = el('tr');
  tr.append(...hucreler.map(([etiket, metin]) => {
    const td = el('td', '', metin);
    td.dataset.etiket = etiket;
    return td;
  }));
  return tr;
}

async function kullanimGetir() {
  await islem('Kullanım bilgisini alma', async () => {
    const [kisiler, girisler] = (await Promise.all([
      getDocsFromServer(collection(db, 'kullanicilar')),
      getDocsFromServer(query(collection(db, 'girisler'), where('gun', '>', gunOnce(GUN_SINIRI)))),
    ])).map((s) => s.docs.map((b) => ({ ...b.data(), id: b.id })));
    const farkli = (gunler) => new Set(girisler.filter((g) => g.gun > gunOnce(gunler)).map((g) => g.u)).size;
    $('k-toplam').textContent = kisiler.length;
    $('k-bugun').textContent = farkli(1);
    $('k-hafta').textContent = farkli(7);
    $('k-ay').textContent = farkli(30);
    const zaman = (z) => (z && z.toDate ? z.toDate().toLocaleString('tr-TR',
      { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—');
    kisiler.sort((a, b) => (b.son?.toMillis?.() || 0) - (a.son?.toMillis?.() || 0));
    $('kullanim-tablo').tBodies[0].replaceChildren(...kisiler.map((k) => {
      const onun = girisler.filter((g) => g.u === k.id).sort((a, b) => b.gun.localeCompare(a.gun));
      const tr = satirYaz([
        ['E-posta', k.id === YONETICI ? `${k.eposta} (sen)` : String(k.eposta)],
        ['İlk giriş', zaman(k.ilk)], ['Son giriş', zaman(k.son)],
        ['Girdiği gün', String(onun.length)],
        ['Açılış', String(onun.reduce((t, g) => t + g.sayi, 0))],
        ['Parkur', String(k.parkur)], ['Koşu', String(k.kosu)],
      ]);
      const td = el('td');
      td.dataset.etiket = '';
      td.append(dugme('Günleri gör', () => gunleriAc(k, onun), 'dugme dugme-ikincil'));
      tr.append(td);
      return tr;
    }));
    const gunler = [...new Set(girisler.map((g) => g.gun))].sort().reverse();
    $('gun-tablo').tBodies[0].replaceChildren(...gunler.map((gun) => {
      const o = girisler.filter((g) => g.gun === gun);
      return satirYaz([['Gün', gunOku(gun)], ['Öğretmen', String(o.length)],
        ['Açılış', String(o.reduce((t, g) => t + g.sayi, 0))]]);
    }));
  });
}

function gunleriAc(k, girisler) {
  $('gunler-baslik').textContent = k.eposta;
  $('gunler-liste').replaceChildren(...girisler.map((g) => {
    const li = el('li');
    li.append(el('span', 'ad', gunOku(g.gun)), el('span', 'ara', `${g.sayi} kez`));
    return li;
  }));
  if (!girisler.length) $('gunler-liste').append(el('li', '', `Son ${GUN_SINIRI} günde giriş yok.`));
  ac($('gunler'));
}
$('gunler-kapat').addEventListener('click', () => kapat($('gunler')));
$('kullanim-yenile').addEventListener('click', kullanimGetir);

$('hesap-sil').addEventListener('click', async () => {
  const k = auth.currentUser;
  if (!k || k.uid === YONETICI) return;
  if (!await onayla('Hesabın silinsin mi?',
    `${k.email} hesabı; profili, bütün noktaları, parkurları, öğrenci sonuçları ve giriş kayıtlarıyla kalıcı olarak silinecek. Basılı QR’lar çalışmaz olur. Onaylarsan Google bir kez daha hesabını soracak.`)) return;
  let kimlik = false;
  try {
    // Hesap silme taze giriş ister; veriden ÖNCE sorulur ki yarıda kalmasın.
    await reauthenticateWithPopup(k, googleSaglayici());
    kimlik = true;
  } catch (hata) {
    const metin = googleHatasi(hata);
    if (metin) mesaj('islem', 'Hesap silinmedi. ' + metin);
  }
  if (!kimlik) return;
  await islem('Hesabı silme', async () => {
    for (const p of durum.parkurlar) await updateDoc(doc(db, 'parkurlar', p.kod), { acik: false, kapandi: Timestamp.fromMillis(0) });
    for (const c of ['sonuclar', 'parkurlar', 'noktalar']) await partilerleSil((await getDocsFromServer(benimkiler(c))).docs);
    await partilerleSil((await getDocsFromServer(query(collection(db, 'girisler'), where('u', '==', k.uid)))).docs);
    await deleteDoc(doc(db, 'profiller', k.uid));
    await deleteDoc(doc(db, 'kullanicilar', k.uid));
    await deleteUser(k);
  });
});

/* ---------- profil ---------- */

const EN_COK_SINIF = 30;
/** Öğrenci sayfasının parkurla birlikte okuduğu alanlar. */
const okulAlanlari = (pf) => ({ okul: pf.okul, siniflar: pf.siniflar });

function profilDinle(k) {
  durum.dinleyiciler.push(onSnapshot(doc(db, 'profiller', k.uid), { includeMetadataChanges: true }, (b) => {
    // Çevrimdışıyken gelen "belge yok" bilgisi gerçek sayılmaz.
    if (b.exists() || !b.metadata.fromCache) durum.profilHazir = true;
    durum.profil = { ...VARSAYILAN, ...(b.exists() ? b.data() : {}) };
    profilCiz();
  }, (hata) => {
    console.error(hata);
    durum.profilHazir = false;
    profilCiz();
    mesaj('d-profil', `Profil alınamadı. ${hataMetni(hata)}`);
  }));
}

function profilCiz() {
  const k = auth.currentUser;
  const pf = durum.profil;
  const ad = pf.ad || (k && (k.displayName || k.email)) || '';
  $('pf-ad').textContent = ad;
  $('pf-harf').textContent = ad.trim().charAt(0).toLocaleUpperCase('tr');
  const hazir = durum.profilHazir;
  ['pf-hesap', 'pf-sinif', 'pf-ayar'].forEach((id) => { $(id).disabled = !hazir; });
  $('pf-okul').textContent = hazir ? pf.okul || 'Okulunu ekle' : 'Yükleniyor…';
  $('pf-eposta').textContent = k ? k.email : '';
  $('pf-parkur').textContent = durum.parkurlar.length;
  const ilk = pf.siniflar.slice(0, 3).join(', ');
  $('pf-sinif-ozet').textContent = !hazir ? '' : !pf.siniflar.length ? 'Ekle'
    : pf.siniflar.length > 3 ? `${ilk} +${pf.siniflar.length - 3}` : ilk;
  $('pf-ayar-ozet').textContent = !hazir ? '' : `${pf.adet} nokta, ${pf.mod === 'sirali' ? 'sıralı' : 'serbest'}`;
}

async function profilSayilari() {
  const { uid } = auth.currentUser;
  try {
    const [kosu, biten] = (await Promise.all([benimkiler('sonuclar'),
      query(benimkiler('sonuclar'), where('durum', '==', 'bitti'))].map((s) => getCountFromServer(s))))
      .map((c) => c.data().count);
    if (!auth.currentUser || auth.currentUser.uid !== uid) return;
    $('pf-kosu').textContent = kosu;
    $('pf-biten').textContent = biten;
  } catch (hata) {
    console.warn('Profil sayıları alınamadı', hata);
  }
}

const BOLUMLER = { hesap: 'Adım ve okulum', sinif: 'Sınıflarım', ayar: 'Parkur ayarlarım' };
let formSiniflar = [];
let formIlk = null; // açılıştaki değerler: yalnız değişen yazılır

function profilHatasi(metin) {
  $('pd-hata').textContent = metin;
  $('pd-hata').hidden = !metin;
}

function profilFormuAc(bolum) {
  if (!durum.profilHazir) return;
  const pf = durum.profil;
  const k = auth.currentUser;
  $('pd-baslik').textContent = BOLUMLER[bolum];
  document.querySelectorAll('#profil-form [data-bolum]').forEach((b) => { b.hidden = b.dataset.bolum !== bolum; });
  $('pd-ad').value = pf.ad || (k && k.displayName) || '';
  $('pd-okul').value = pf.okul;
  $('pd-sinif').value = '';
  $('pd-adet').value = pf.adet;
  $('pd-mod').value = pf.mod;
  $('pd-minara').value = pf.minAra;
  formSiniflar = sinifListesi(pf.siniflar);
  formIlk = { ad: $('pd-ad').value, okul: pf.okul, siniflar: formSiniflar };
  siniflariCiz();
  profilHatasi('');
  $('profil-form').dataset.acik = bolum;
  ac($('profil-dialog'));
  if (bolum === 'sinif') $('pd-baslik').focus(); // ilk odak "sınıfı çıkar" düğmesine düşmesin
}

function siniflariCiz() {
  $('pd-siniflar').replaceChildren(...formSiniflar.map((s) => {
    const li = el('li', '', s);
    const sil = dugme('✕', () => { 
      const i = formSiniflar.indexOf(s);
      formSiniflar = formSiniflar.filter((x) => x !== s);
      siniflariCiz();
      const kalan = $('pd-siniflar').children;
      (kalan.length ? kalan[Math.min(i, kalan.length - 1)].querySelector('button') : $('pd-sinif')).focus();
    }, 'sinif-sil');
    sil.setAttribute('aria-label', `${s} sınıfını çıkar`);
    li.append(sil);
    return li;
  }));
}

/** Kutudaki sınıfları listeye alır; sorun varsa false. */
function sinifEkle() {
  const girilen = $('pd-sinif').value.normalize('NFC').trim();
  // "5A 5B 6C" de ayrı sınıflardır; "5 B" ya da "Hazırlık A" değildir.
  const ayrac = /^\d+\p{L}([\s,;]+\d+\p{L})+$/u.test(girilen) ? /[\s,;]+/ : /[,;\n]+/;
  const yeni = girilen.split(ayrac).map((s) => s.trim().replace(/\s+/g, ' ').toLocaleUpperCase('tr')).filter(Boolean);
  if (yeni.some((s) => s.length > 12 || !sinifOzu(s))) { profilHatasi('Sınıf adı en çok 12 karakter olabilir; birden çok sınıfı virgülle ayır.'); return false; }
  const liste = [...formSiniflar];
  yeni.forEach((s) => { if (!liste.some((x) => sinifOzu(x) === sinifOzu(s))) liste.push(s); });
  if (liste.length > EN_COK_SINIF) { profilHatasi(`En çok ${EN_COK_SINIF} sınıf ekleyebilirsin.`); return false; }
  formSiniflar = liste.sort((a, b) => a.localeCompare(b, 'tr', { numeric: true }));
  $('pd-sinif').value = '';
  profilHatasi('');
  siniflariCiz();
  return true;
}

$('pd-sinif-ekle').addEventListener('click', () => { sinifEkle(); $('pd-sinif').focus(); });
$('pd-sinif').addEventListener('keydown', (o) => { if (o.key === 'Enter') { o.preventDefault(); sinifEkle(); } });
$('pf-hesap').addEventListener('click', () => profilFormuAc('hesap'));
$('pf-sinif').addEventListener('click', () => profilFormuAc('sinif'));
$('pf-ayar').addEventListener('click', () => profilFormuAc('ayar'));
$('pd-vazgec').addEventListener('click', () => kapat($('profil-dialog')));
// Kayıt sürerken pencere kapanmaz: "vazgeçilen" değişiklik arkadan yazılmasın.
$('profil-dialog').addEventListener('cancel', (o) => { if ($('pd-kaydet').disabled) o.preventDefault(); });

$('profil-form').addEventListener('submit', async (olay) => {
  olay.preventDefault();
  if ($('pd-kaydet').disabled || !durum.profilHazir) return;
  const bolum = $('profil-form').dataset.acik;
  const ilk = formIlk;
  const degisen = {};
  if (bolum === 'hesap') {
    ['ad', 'okul'].forEach((a) => {
      const deger = $(`pd-${a}`).value.trim();
      if (deger !== ilk[a]) degisen[a] = deger;
    });
  } else if (bolum === 'sinif') {
    if (!sinifEkle()) return;
  } else {
    degisen.adet = Number($('pd-adet').value);
    degisen.mod = $('pd-mod').value;
    degisen.minAra = Number($('pd-minara').value);
    if (!adetUygun(degisen.adet)) { profilHatasi(ADET_HATASI); return; }
    if ($('pd-minara').value === '' || !Number.isInteger(degisen.minAra) || degisen.minAra < 0 || degisen.minAra > 3600) {
      profilHatasi('En kısa ara 0–3600 saniye arasında bir tam sayı olmalı.');
      return;
    }
  }
  const siniflar = formSiniflar;
  const iceriyor = (liste, s) => liste.some((x) => sinifOzu(x) === sinifOzu(s));
  const dugmeler = [$('pd-kaydet'), $('pd-vazgec')];
  profilHatasi('');
  dugmeler.forEach((b) => { b.disabled = true; });
  const oldu = await islem('Profili kaydetme', async () => {
    if (!navigator.onLine) throw new Error('İnternet bağlantısı yok; değişiklik kaydedilmedi.');
    const ref = doc(db, 'profiller', auth.currentUser.uid);
    // Okul ve sınıflar parkurlara da işlenir ki öğrenci hemen görsün.
    const parkurlar = bolum === 'ayar' ? [] : (await getDocsFromServer(benimkiler('parkurlar'))).docs;
    // Sunucudaki son hal okunup yalnız değişen yazılır; başka cihazdaki düzenleme ezilmez.
    await runTransaction(db, async (t) => {
      const b = await t.get(ref);
      const yeni = { ...VARSAYILAN, ...(b.exists() ? b.data() : {}), ...degisen };
      if (bolum === 'sinif') {
        const kalan = yeni.siniflar.filter((s) => iceriyor(siniflar, s) || !iceriyor(ilk.siniflar, s));
        yeni.siniflar = [...kalan, ...siniflar.filter((s) => !iceriyor(kalan, s) && !iceriyor(ilk.siniflar, s))]
          .sort((x, y) => x.localeCompare(y, 'tr', { numeric: true }));
        if (yeni.siniflar.length > EN_COK_SINIF) throw new Error(`En çok ${EN_COK_SINIF} sınıf ekleyebilirsin.`);
      }
      t.set(ref, yeni);
      parkurlar.forEach((p) => t.update(p.ref, okulAlanlari(yeni)));
    });
  }, profilHatasi);
  dugmeler.forEach((b) => { b.disabled = false; });
  if (oldu) kapat($('profil-dialog'));
});

/* ---------- tavsiye ---------- */

const OGRETMEN_ADRESI = `${ADRES}ogretmen/`;
const TAVSIYE = 'Okul bahçesinde QR kodlu oryantiring için Çember Oryantiring’i kullanıyorum. Çocuklar uygulama indirmeden telefondan katılıyor, sonuçları canlı izliyorum. Google hesabınla girip kendi parkurunu kurabilirsin:';

$('pf-tavsiye').addEventListener('click', () => {
  $('tavsiye-qr').replaceChildren(qrSvg(OGRETMEN_ADRESI, 'Öğretmen girişi QR kodu'));
  $('tavsiye-paylas').hidden = !navigator.share;
  $('tavsiye-wa').className = navigator.share ? 'dugme dugme-ikincil' : 'dugme dugme-ana';
  $('tavsiye-wa').href = `https://wa.me/?text=${encodeURIComponent(`${TAVSIYE} ${OGRETMEN_ADRESI}`)}`;
  $('tavsiye-kopya').textContent = 'Metni kopyala';
  ac($('tavsiye-dialog'));
});
$('tavsiye-paylas').addEventListener('click', () => {
  navigator.share({ title: 'Çember Oryantiring', text: TAVSIYE, url: OGRETMEN_ADRESI }).catch(() => {});
});
$('tavsiye-kopya').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(`${TAVSIYE} ${OGRETMEN_ADRESI}`);
    $('tavsiye-kopya').textContent = 'Kopyalandı ✓';
  } catch {
    $('tavsiye-kopya').textContent = 'Kopyalanamadı';
  }
});
$('tavsiye-kapat').addEventListener('click', () => kapat($('tavsiye-dialog')));

/* ---------- sekmeler ---------- */

const sekmeDugmeleri = [...document.querySelectorAll('button[data-sekme]')];

function sekmeAc(ad) {
  sekmeDugmeleri.forEach((b) => {
    const secili = b.dataset.sekme === ad;
    b.setAttribute('aria-selected', String(secili));
    $(`sekme-${b.dataset.sekme}`).hidden = !secili;
  });
  if (ad === 'kullanim') kullanimGetir();
  if (ad === 'profil' && auth.currentUser) { profilCiz(); profilSayilari(); }
}
sekmeDugmeleri.forEach((b) => b.addEventListener('click', () => sekmeAc(b.dataset.sekme)));
sekmeAc('sonuclar');

/* ---------- sonuçlar ---------- */

/**
 * Kurallar okutma öğelerinin içini doğrulayamaz; bozuk, sınır dışı ve
 * yinelenen öğeler burada ayıklanır.
 */
function temizle(ham, parkur) {
  const hedefSayisi = hedefleri(parkur).length;
  const gorulen = new Set();
  let bozuk = false;
  const okutma = [];
  (Array.isArray(ham.okutma) ? ham.okutma : []).forEach((o) => {
    if (o && Number.isInteger(o.i) && o.i >= 0 && o.i < hedefSayisi
        && Number.isFinite(o.t) && o.t >= 0 && o.t <= 604800000 && !gorulen.has(o.i)) {
      gorulen.add(o.i);
      okutma.push(o.e === 1 ? { i: o.i, t: o.t, e: 1 } : { i: o.i, t: o.t });
    } else {
      bozuk = true;
    }
  });
  return {
    ...ham,
    ad: String(ham.ad || ''),
    sinif: String(ham.sinif || ''),
    okutma,
    bozuk,
    yanlis: Number.isFinite(ham.yanlis) ? ham.yanlis : 0,
    bitis: Number.isFinite(ham.bitis) ? ham.bitis : null,
    basla: Number.isFinite(ham.basla) ? ham.basla : Date.now(),
    durum: ['kosuyor', 'bitti', 'birakti'].includes(ham.durum) ? ham.durum : 'birakti',
  };
}

function gorunenSonuclar(parkur) {
  return durum.sonuclar
    .map((s) => temizle(s, parkur))
    .filter((s) => durum.sinif === null || s.sinif === durum.sinif);
}

/* Süre, telefonun ve bu cihazın saat hatasından arındırılır. */
let sunucuFarki = 0;           // sunucu saati - bu cihazın saati
const kaymalar = new Map();    // koşu kimliği -> telefonun saat kayması
let sonIletisim = 0;           // sunucunun en son yanıt verdiği an (performance.now)
async function saatiOlc() {
  try {
    const fark = await saatFarkiOlc();
    sonIletisim = performance.now();
    if (fark === null || fark === sunucuFarki) return;
    sunucuFarki = fark;
    canliCiz();
  } catch { /* ulaşılamadı: son ölçüm kalır, canliBag gösterir */ }
}
const kosuSuresi = (s) => Math.max(0, Date.now() + sunucuFarki - s.basla - (kaymalar.get(s.id) || 0));

function gecenSure(s) {
  if (s.durum === 'kosuyor') return sureYaz(kosuSuresi(s));
  if (s.bitis !== null) return sureYaz(s.bitis);
  return '—';
}

function parkurSecimiCiz() {
  const secim = $('sonuc-parkur');
  secim.replaceChildren(...durum.parkurlar.map((p) => {
    const o = el('option', '', `${p.ad} (${p.kod})${p.acik ? '' : ' — kapalı'}`);
    o.value = p.kod;
    return o;
  }));
  if (!durum.parkurlar.length) {
    const o = el('option', '', 'Henüz parkur yok');
    o.value = '';
    secim.append(o);
  }
  // Canlı ekran kendi parkurunda kalır: silinirse başkasına geçmez.
  const kod = canli ? (parkurBul(canli.kod) ? canli.kod : '') : parkurBul(durum.seciliKod) ? durum.seciliKod
    : ((durum.parkurlar.find((p) => p.acik) || durum.parkurlar[0] || {}).kod || '');
  secim.value = kod;
  if (kod !== durum.seciliKod) parkurSec(kod);
  else sonuclariCiz();
}

function parkurSec(kod) {
  if (durum.sonucDinleyici) durum.sonucDinleyici();
  durum.sonucDinleyici = null;
  durum.seciliKod = kod;
  durum.sonuclar = [];
  durum.sinif = canli ? canli.sinif : null;
  mesaj('d-sonuc', '');
  kapat($('ayrinti'));
  sonuclariCiz();
  if (!kod) return;
  durum.sonucDinleyici = dinle('d-sonuc', query(benimkiler('sonuclar'), where('p', '==', kod)),
    'Sonuçlar', (belgeler) => {
      durum.sonuclar = belgeler.map((b) => ({ ...b.data(), id: b.id }));
      durum.sonuclar.forEach((h) => {
        const s = temizle(h, parkurBul(kod));
        const k = saatKaymasi(s, h.z && h.z.toMillis ? h.z.toMillis() : NaN);
        if (k < (kaymalar.get(h.id) || 0)) kaymalar.set(h.id, k);
      });
      sonuclariCiz();
    });
}

$('sonuc-parkur').addEventListener('change', (o) => parkurSec(o.target.value));
$('sinif-suz').addEventListener('change', (o) => {
  const secilen = o.target.selectedOptions[0];
  durum.sinif = secilen && secilen.dataset.sinif !== undefined ? secilen.dataset.sinif : null;
  sonuclariCiz();
});

function sinifSecimiCiz() {
  const siniflar = [...new Set(durum.sonuclar.map((s) => String(s.sinif || '')))];
  if (durum.sinif !== null && !siniflar.includes(durum.sinif)) siniflar.push(durum.sinif);
  siniflar.sort((a, b) => a.localeCompare(b, 'tr', { numeric: true }));
  const tumu = el('option', '', 'Tüm sınıflar');
  tumu.value = 'tumu';
  $('sinif-suz').replaceChildren(tumu, ...siniflar.map((s) => {
    const o = el('option', '', s || '(sınıf yazılmamış)');
    o.value = `s:${s}`;
    o.dataset.sinif = s;
    return o;
  }));
  $('sinif-suz').value = durum.sinif === null ? 'tumu' : `s:${durum.sinif}`;
}

const DURUM_ADI = { kosuyor: 'Koşuyor', bitti: 'Bitirdi', birakti: 'Bıraktı' };

function uyariMetni(parkur, s) {
  const uyari = [];
  const kisa = supheli(parkur, s).length;
  if (kisa) uyari.push(`${kisa} kısa ara`);
  if (s.durum === 'bitti' && s.okutma.length < hedefleri(parkur).length) uyari.push('eksik hedef');
  const elle = s.okutma.filter((o) => o.e === 1).length;
  if (elle) uyari.push(`${elle} kod elle`);
  if (s.bozuk) uyari.push('bozuk kayıt');
  return uyari.join(', ');
}

function sonuclariCiz() {
  const parkur = parkurBul(durum.seciliKod);
  sinifSecimiCiz();
  sureHucreleri.clear();
  const liste = parkur ? gorunenSonuclar(parkur) : [];
  const sirali = parkur ? sirala(parkur, liste) : [];
  $('ozet-kosan').textContent = liste.filter((s) => s.durum === 'kosuyor').length;
  $('ozet-biten').textContent = liste.filter((s) => s.durum === 'bitti').length;
  $('ozet-birakan').textContent = liste.filter((s) => s.durum === 'birakti').length;
  $('sonuc-bos').textContent = !parkur ? 'Henüz parkur yok.'
    : durum.sinif === null ? 'Bu parkurda henüz sonuç yok.' : 'Bu sınıfta sonuç yok.';
  $('sonuc-bos').hidden = sirali.length > 0;
  $('canli-ac').disabled = !parkur;
  $('csv-indir').disabled = !liste.length;
  $('sonuclari-sil').disabled = !durum.sonuclar.length;

  const odakli = document.activeElement && document.activeElement.closest('#sonuc-tablo tr');
  const odakId = odakli ? odakli.dataset.id : null;
  const govde = $('sonuc-tablo').tBodies[0] || $('sonuc-tablo');
  govde.replaceChildren(...sirali.map((s) => {
    const satir = el('tr');
    satir.dataset.id = s.id;
    satir.dataset.durum = s.durum; // ogretmen.css durum sütununu buradan boyar
    satir.tabIndex = 0;
    const sureHucresi = el('td', 'sure', gecenSure(s));
    if (s.durum === 'kosuyor') sureHucreleri.set(s.id, { hucre: sureHucresi, sonuc: s });
    const uyari = uyariMetni(parkur, s);
    const islemHucresi = el('td', 'islem');
    islemHucresi.append(dugme('Sil', () => sonucSil(s.id), 'dugme dugme-tehlike-cizgi'));
    satir.append(
      el('td', 'sira', s.durum === 'bitti' && s.sira != null ? String(s.sira) : '—'),
      el('td', 'ad', s.tur === 'takim' ? `${s.ad} (takım)` : s.ad),
      el('td', 'sinif', s.sinif),
      el('td', 'durum', DURUM_ADI[s.durum]),
      el('td', 'bulunan', `${s.okutma.length}/${hedefleri(parkur).length}`),
      sureHucresi,
      el('td', 'yanlis', String(s.yanlis)),
      el('td', uyari ? 'uyari supheli' : 'uyari', uyari),
      islemHucresi,
    );
    satir.addEventListener('click', () => ayrintiAc(s.id));
    satir.addEventListener('keydown', (o) => {
      if (o.target === satir && (o.key === 'Enter' || o.key === ' ')) {
        o.preventDefault();
        ayrintiAc(s.id);
      }
    });
    return satir;
  }));
  if (odakId) {
    const satir = [...govde.children].find((tr) => tr.dataset.id === odakId);
    if (satir) satir.focus({ preventScroll: true });
  }
  if ($('ayrinti').open) ayrintiCiz();
  canliCiz();
}

setInterval(() => {
  sureHucreleri.forEach(({ hucre, sonuc }) => { hucre.textContent = gecenSure(sonuc); });
}, 1000);

/* ---------- canlı ekran ---------- */

const CANLI_ANAHTAR = 'ory.canli';
const CANLI_SINIR = 3 * 3600000; // telefonu kapanmış eski koşu ekranda kalmasın
let canli = null;                // açıkken {uid, kod, sinif}
let uyanikKilidi = null;
let kilitIsteniyor = false;
let sekmeKilidiBirak = null;
const canliSatirlari = new Map(); // id -> {li, sure, sonuc, sayi}

async function uyanikTut() {
  if (!canli || document.hidden || uyanikKilidi || kilitIsteniyor || !navigator.wakeLock) return;
  kilitIsteniyor = true;
  try {
    const kilit = await navigator.wakeLock.request('screen');
    if (!canli) { kilit.release().catch(() => {}); return; }
    uyanikKilidi = kilit;
    kilit.addEventListener('release', () => { if (uyanikKilidi === kilit) uyanikKilidi = null; });
  } catch { /* pil tasarrufu: sonraki dokunuşta ya da turda yeniden denenir */ } finally {
    kilitIsteniyor = false;
  }
}
function tamEkran() {
  const e = document.documentElement;
  if (document.fullscreenElement || document.webkitFullscreenElement) return;
  const iste = e.requestFullscreen || e.webkitRequestFullscreen;
  if (iste) Promise.resolve(iste.call(e)).catch(() => {});
}

/* Kayıt iki yerde durur: sekmeninki yenilemeyi, ortak olan tabletin kapanıp açılmasını
   karşılar. Başka bir sekme zaten canlıysa (kilit onda) yeni sekme panel olarak açılır. */
function canliKaydi(depo, uid) {
  try {
    const k = JSON.parse(depo().getItem(CANLI_ANAHTAR));
    return k && k.uid === uid && typeof k.kod === 'string' ? { uid, kod: k.kod, sinif: typeof k.sinif === 'string' ? k.sinif : null } : null;
  } catch { return null; }
}
function canliYaz(deger) {
  [() => sessionStorage, () => localStorage].forEach((depo) => {
    try {
      if (deger) depo().setItem(CANLI_ANAHTAR, JSON.stringify(deger));
      else depo().removeItem(CANLI_ANAHTAR);
    } catch { /* özel pencere */ }
  });
}

function canliAc(kayit, dokunusla) {
  document.querySelectorAll('dialog[open]').forEach(kapat);
  canli = kayit;
  canliYaz(kayit);
  if (navigator.locks && !sekmeKilidiBirak) {
    navigator.locks.request(CANLI_ANAHTAR, { mode: 'shared' }, () => new Promise((birak) => {
      if (canli) sekmeKilidiBirak = birak; else birak();
    })).catch(() => {});
  }
  $('canli').hidden = false;
  $('ekran-panel').hidden = true;
  $('acilis').hidden = true;
  document.documentElement.classList.add('canli-acik');
  history.pushState(null, ''); // geri tuşu sayfadan çıkarmasın
  if (dokunusla) tamEkran();
  uyanikTut();
  saatiOlc();
  canliCiz();
}

function canliKapat(unut = true) {
  if (unut) canliYaz(null);
  if (!canli) return;
  canli = null;
  if (sekmeKilidiBirak) sekmeKilidiBirak();
  sekmeKilidiBirak = null;
  $('canli').hidden = true;
  $('ekran-panel').hidden = !auth.currentUser;
  document.documentElement.classList.remove('canli-acik');
  canliSatirlari.clear();
  document.querySelectorAll('#canli ul').forEach((u) => u.replaceChildren());
  if (uyanikKilidi) uyanikKilidi.release().catch(() => {});
  uyanikKilidi = null;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else if (document.webkitFullscreenElement) document.webkitExitFullscreen();
  if (unut && auth.currentUser) parkurSecimiCiz();
}

/** Oturum açılınca bir kez: canlı ekran kaldığı yerden döner, yoksa panel gösterilir. */
async function canliGeriAc(uid) {
  let kayit = canliKaydi(() => sessionStorage, uid);
  if (!kayit) {
    kayit = canliKaydi(() => localStorage, uid);
    if (kayit && navigator.locks && navigator.locks.query) {
      $('acilis').hidden = false;
      const { held } = await navigator.locks.query().catch(() => ({ held: [] }));
      if (held.some((k) => k.name === CANLI_ANAHTAR)) kayit = null;
      if (!auth.currentUser || auth.currentUser.uid !== uid) return;
      $('acilis').hidden = true;
    }
  }
  if (!kayit) { $('ekran-panel').hidden = false; return; }
  canliAc(kayit, false);
  parkurSecimiCiz();
}

function canliSatir(s, toplam) {
  let satir = canliSatirlari.get(s.id);
  if (!satir) {
    const li = el('li', 'canli-satir');
    satir = { li, sira: el('span', 'c-sira'), ad: el('span', 'c-ad'), sinif: el('span', 'c-sinif'), cubuk: el('span', 'c-cubuk'), sayac: el('span', 'c-sayac'), sure: el('span', 'c-sure'), sayi: null };
    satir.cubuk.append(el('i'));
    li.append(satir.sira, satir.ad, satir.sinif, satir.sure, satir.cubuk, satir.sayac);
    li.addEventListener('animationend', () => li.classList.remove('yeni'));
    canliSatirlari.set(s.id, satir);
  }
  const sayi = `${s.durum}${s.okutma.length}`;
  if (satir.sayi !== null && satir.sayi !== sayi) satir.li.classList.add('yeni');
  satir.sayi = sayi;
  satir.sonuc = s;
  satir.li.dataset.durum = s.durum;
  satir.sira.textContent = s.durum === 'bitti' ? String(s.sira) : '';
  satir.ad.textContent = s.ad;
  satir.sinif.textContent = durum.sinif === null ? s.sinif : '';
  satir.cubuk.firstChild.style.width = `${toplam ? (100 * s.okutma.length) / toplam : 0}%`;
  satir.sayac.textContent = s.durum === 'bitti' && s.okutma.length >= toplam ? '' : `${s.okutma.length}/${toplam}`;
  satir.sure.textContent = gecenSure(s);
  return satir.li;
}

/** Yalnız yeri değişeni taşır: söküp takılan satırın yanması ve çubuğu baştan başlar. */
function canliDiz(ul, satirlar) {
  satirlar.forEach((li, i) => { if (ul.children[i] !== li) ul.insertBefore(li, ul.children[i] || null); });
  while (ul.children.length > satirlar.length) ul.lastChild.remove();
}

/** Herkes sığana dek yazıyı küçültür; yine sığmayan "+N kişi daha" olur. */
function canliSigdir() {
  const govde = $('canli');
  const bolumler = [...document.querySelectorAll('.canli-bolum')].filter((b) => !b.hidden);
  bolumler.forEach((b) => {
    [...b.querySelector('ul').children].forEach((li) => { li.hidden = false; });
    b.querySelector('.canli-fazla').hidden = true;
  });
  const tasan = () => bolumler.filter((b) => { const u = b.querySelector('ul'); return u.scrollHeight > u.clientHeight + 1; });
  const dar = (olcek) => [...canliSatirlari.values()].some(({ li, ad }) => (
    li.scrollWidth > li.clientWidth + 1 || (ad.scrollWidth > ad.clientWidth + 1 && ad.clientWidth < 150 * olcek)));
  const uygula = (siki, olcek) => {
    govde.classList.toggle('siki', siki);
    govde.style.setProperty('--olcek', olcek / 10);
  };
  // Önce ilerleme çubuklu rahat satır, kalabalıkta tek satırlık sıkı düzen.
  let sigan = null;
  for (const [siki, enBuyuk, enKucuk] of [[false, 15, 8], [true, 11, 6]]) {
    for (let olcek = enBuyuk; olcek >= enKucuk; olcek -= 1) {
      uygula(siki, olcek);
      if (!tasan().length) {
        if (!dar(olcek / 10)) return;
        sigan = sigan || [siki, olcek];
      }
    }
  }
  // Adları kısalmadan sığdıran ölçek yok: boyu sığanların en büyüğü.
  if (sigan) { uygula(...sigan); return; }
  tasan().forEach((b) => {
    const u = b.querySelector('ul');
    const not = b.querySelector('.canli-fazla');
    not.hidden = false;
    let gizli = 0;
    for (let i = u.children.length - 1; i > 0 && u.scrollHeight > u.clientHeight + 1; i -= 1) {
      u.children[i].hidden = true;
      gizli += 1;
      not.textContent = `+${gizli} kişi daha`;
    }
  });
}

function canliCiz() {
  if (!canli) return;
  const parkur = parkurBul(canli.kod);
  const simdi = Date.now() + sunucuFarki;
  const bugun = gunYaz(new Date(simdi));
  const basi = (s) => s.basla + (kaymalar.get(s.id) || 0);
  const liste = parkur ? sirala(parkur, gorunenSonuclar(parkur).filter((s) => simdi - basi(s) < CANLI_SINIR
    || (s.durum !== 'kosuyor' && gunYaz(new Date(basi(s))) === bugun))) : [];
  const toplam = hedefleri(parkur).length;
  const kosan = liste.filter((s) => s.durum === 'kosuyor');
  const biten = liste.filter((s) => s.durum === 'bitti');
  const birakan = liste.filter((s) => s.durum === 'birakti').length;
  $('canli-ad').textContent = parkur ? parkur.ad : 'Canlı ekran';
  $('canli-alt').textContent = [canli.sinif === null ? 'Tüm sınıflar' : canli.sinif || 'Sınıfı yazılmamış', `Kod ${canli.kod}`,
    birakan ? `${birakan} bırakan` : ''].filter(Boolean).join(' · ');
  [['canli-kosan', kosan], ['canli-biten', biten]].forEach(([id, l]) => {
    const b = $(id);
    // Bitiren sütunu koşu sürerken hep durur: ilk bitende ekran yer değiştirmesin.
    b.hidden = !l.length && (id === 'canli-kosan' || !kosan.length);
    b.style.flexGrow = Math.max(1, l.length);
    b.querySelector('h3 b').textContent = l.length;
    canliDiz(b.querySelector('ul'), l.map((s) => canliSatir(s, toplam)));
  });
  $('canli-yok').hidden = biten.length > 0;
  const gorunen = new Set([...kosan, ...biten].map((s) => s.id));
  [...canliSatirlari.keys()].forEach((id) => { if (!gorunen.has(id)) canliSatirlari.delete(id); });
  $('canli-bos').hidden = gorunen.size > 0;
  $('canli-bos').textContent = parkur ? 'Koşucu bekleniyor. İlk BAŞLA okutulunca burada görünecek.'
    : durum.parkurHazir ? 'Bu parkur silinmiş. Çıkmak için sağ üstteki düğmeyi basılı tut.' : 'Bağlanıyor…';
  canliBag();
  canliSigdir();
}

function canliBag() {
  const kopuk = !navigator.onLine || mesajlar.has('d-sonuc') || !durum.parkurHazir
    || performance.now() - sonIletisim > 50000;
  $('canli-bag').textContent = kopuk ? 'Bağlantı bekleniyor' : 'Canlı';
  $('canli-bag').dataset.kopuk = String(kopuk);
}

setInterval(() => {
  if (!canli) return;
  canliSatirlari.forEach(({ sure, sonuc }) => {
    const yeni = gecenSure(sonuc);
    if (sure.textContent !== yeni) sure.textContent = yeni;
  });
  canliBag();
}, 200);
setInterval(() => { if (canli) { saatiOlc(); uyanikTut(); } }, 20000);
setInterval(() => { if (canli) canliCiz(); }, 60000);
['online', 'offline'].forEach((o) => window.addEventListener(o, () => { if (canli) { canliBag(); saatiOlc(); } }));
window.addEventListener('resize', () => { if (canli) canliSigdir(); });
window.addEventListener('popstate', () => { if (canli) history.pushState(null, ''); });
document.addEventListener('visibilitychange', () => { if (canli && !document.hidden) { uyanikTut(); saatiOlc(); } });
$('canli-ac').addEventListener('click', () => {
  if (parkurBul(durum.seciliKod)) canliAc({ uid: auth.currentUser.uid, kod: durum.seciliKod, sinif: durum.sinif }, true);
});
$('canli').addEventListener('click', (o) => { if (!$('canli-cik').contains(o.target)) { tamEkran(); uyanikTut(); } });
$('canli').addEventListener('contextmenu', (o) => o.preventDefault());
// Tablet ortada durur: tek dokunuş panele döndürmez. 1,5 sn basılı tutup bırakınca çıkılır;
// parmak düğmeden kayarsa vazgeçilir.
{
  const cik = $('canli-cik');
  const YAZI = cik.textContent;
  let sayac = null;
  let hazir = false;
  const birak = () => {
    clearTimeout(sayac);
    sayac = null;
    hazir = false;
    cik.classList.remove('basili');
    cik.textContent = YAZI;
  };
  cik.addEventListener('pointerdown', () => {
    birak();
    cik.style.minWidth = `${cik.offsetWidth}px`; // yazı değişince parmağın altından kaymasın
    cik.classList.add('basili');
    sayac = setTimeout(() => { hazir = true; cik.textContent = 'Bırak, çıkılsın'; }, 1500);
  });
  cik.addEventListener('pointermove', (o) => {
    if (sayac === null) return;
    const k = cik.getBoundingClientRect();
    if (o.clientX < k.left || o.clientX > k.right || o.clientY < k.top || o.clientY > k.bottom) birak();
  });
  cik.addEventListener('pointerup', () => {
    const cikilsin = hazir;
    birak();
    if (!cikilsin) return;
    // Parmağın kalkışı, açılan panelde aynı yerdeki düğmeye basmasın.
    const yut = (o) => { o.preventDefault(); o.stopPropagation(); };
    window.addEventListener('click', yut, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', yut, true), 500);
    canliKapat();
  });
  ['pointercancel', 'pointerleave'].forEach((o) => cik.addEventListener(o, birak));
  cik.addEventListener('click', (o) => { if (o.detail === 0) canliKapat(); }); // klavye
}

function ayrintiAc(id) {
  durum.ayrintiId = id;
  ayrintiCiz();
  if (durum.sonuclar.some((s) => s.id === id)) ac($('ayrinti'));
}

function ayrintiCiz() {
  const parkur = parkurBul(durum.seciliKod);
  const ham = durum.sonuclar.find((s) => s.id === durum.ayrintiId);
  if (!parkur || !ham) {
    kapat($('ayrinti'));
    return;
  }
  const s = temizle(ham, parkur);
  const kisalar = new Set(supheli(parkur, s));
  $('ayrinti-baslik').textContent = `${s.ad}${s.sinif ? ' · ' + s.sinif : ''} — ${DURUM_ADI[s.durum]}`;
  const satir = (no, ad, ara, kisa) => {
    const li = el('li', kisa ? 'supheli' : '');
    li.append(el('span', 'no', no), el('span', 'ad', ad), el('span', 'ara', kisa ? `⚠ ${ara}` : ara));
    return li;
  };
  let onceki = 0;
  const satirlar = s.okutma.map((o, k) => {
    const hedef = hedefleri(parkur)[o.i];
    const li = satir(String(hedef.no), o.e === 1 ? `${hedef.ad} ✍ elle yazıldı` : hedef.ad, `${sureYaz(Math.max(0, o.t - onceki))} (${sureYaz(o.t)})`, kisalar.has(k));
    onceki = o.t;
    return li;
  });
  if (s.durum === 'bitti' && s.bitis !== null) {
    satirlar.push(satir('', 'Bitiş', `${sureYaz(Math.max(0, s.bitis - onceki))} (${sureYaz(s.bitis)})`,
      kisalar.has(s.okutma.length)));
  }
  if (!satirlar.length) satirlar.push(satir('', 'Henüz hedef okutulmadı', '', false));
  $('ayrinti-liste').replaceChildren(...satirlar);
}

// Ayrıntı penceresi: HTML'de kapatma düğmesi yoksa ekle; boşluğa dokununca kapat.
(function ayrintiKapatma() {
  const d = $('ayrinti');
  if (!d.querySelector('form[method=dialog], #ayrinti-kapat')) {
    const b = dugme('Kapat', () => kapat(d));
    b.id = 'ayrinti-kapat';
    ($('ayrinti-sil').parentNode || d).append(b);
  } else if ($('ayrinti-kapat')) {
    $('ayrinti-kapat').addEventListener('click', () => kapat(d));
  }
  d.addEventListener('click', (o) => {
    if (o.target !== d) return;
    const k = d.getBoundingClientRect();
    if (o.clientX < k.left || o.clientX > k.right || o.clientY < k.top || o.clientY > k.bottom) kapat(d);
  });
}());

async function sonucSil(id) {
  const s = durum.sonuclar.find((x) => x.id === id);
  if (!s) return;
  const uyari = s.durum === 'kosuyor'
    ? ' Koşu sürüyor: öğrencinin cihazı sonucu yeniden gönderebilir.' : '';
  if (!await onayla('Sonuç silinsin mi?', `“${String(s.ad)}” sonucu kalıcı olarak silinecek.${uyari}`)) return;
  if (await islem('Silme', () => deleteDoc(doc(db, 'sonuclar', id))) && durum.ayrintiId === id) {
    kapat($('ayrinti'));
  }
}

$('ayrinti-sil').addEventListener('click', (o) => {
  o.preventDefault();
  const id = durum.ayrintiId;
  kapat($('ayrinti'));
  sonucSil(id);
});

const sonucBelgeleri = async (kod) => (
  await getDocsFromServer(query(benimkiler('sonuclar'), where('p', '==', kod)))
).docs;

async function partilerleSil(belgeler) {
  for (let i = 0; i < belgeler.length; i += 500) {
    const parti = writeBatch(db);
    belgeler.slice(i, i + 500).forEach((b) => parti.delete(b.ref));
    await parti.commit();
  }
}

$('sonuclari-sil').addEventListener('click', async () => {
  const kod = durum.seciliKod;
  const parkur = parkurBul(kod);
  if (!parkur) return;
  const uyari = parkur.acik ? ' Parkur açık: koşan cihazlar sonucunu yeniden gönderebilir.' : '';
  const tamam = await onayla('Bütün sonuçlar silinsin mi?',
    `“${parkur.ad}” parkurunun TÜM sonuçları (sınıf süzgecinden bağımsız, ${durum.sonuclar.length} kayıt) kalıcı olarak silinecek.${uyari}`);
  if (!tamam) return;
  await islem('Sonuçları silme', async () => partilerleSil(await sonucBelgeleri(kod)));
});

$('csv-indir').addEventListener('click', () => {
  const parkur = parkurBul(durum.seciliKod);
  if (!parkur) return;
  const metin = csv(parkur, gorunenSonuclar(parkur));
  const adres = URL.createObjectURL(new Blob([metin], { type: 'text/csv;charset=utf-8' }));
  const a = el('a');
  a.href = adres;
  const sinif = durum.sinif ? '-' + durum.sinif.replace(/[^\p{L}\p{N}]+/gu, '') : '';
  a.download = `oryantiring-${parkur.kod}${sinif}.csv`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(adres), 10000);
});

/* ---------- parkurlar ---------- */

function parkurlariCiz() {
  const liste = $('parkur-liste');
  if (!durum.parkurlar.length) {
    liste.replaceChildren(el('li', 'bos-durum', 'Henüz parkur yok. “Yeni Parkur” ile başlayın; noktalar orada kendiliğinden üretilir.'));
    return;
  }
  liste.replaceChildren(...durum.parkurlar.map((p) => {
    const kart = el('li', 'parkur-kart');
    kart.dataset.acik = String(!!p.acik);
    const ust = el('div', 'parkur-kart-ust');
    ust.append(el('h3', '', p.ad), el('span', 'durum', p.acik ? 'Açık' : 'Kapalı'));
    const bilgi = el('div', 'parkur-meta');
    bilgi.append(el('code', 'parkur-kod', p.kod),
      el('span', '', `${p.mod === 'sirali' ? 'Sıralı' : 'Serbest'} · ${hedefleri(p).length} hedef`));
    const dugmeler = el('div', 'parkur-eylem');
    dugmeler.append(
      dugme('Katılma QR’ı', () => katilmaAc(p.kod), 'dugme dugme-ana'),
      dugme('QR’ları Yazdır', () => parkurYazdir(p.kod), 'dugme dugme-turuncu'),
      dugme('Düzenle', () => parkurFormuAc(p.kod, false), 'dugme dugme-ikincil'),
      dugme('Kopyala', () => parkurFormuAc(p.kod, true), 'dugme dugme-ikincil'),
      dugme(p.acik ? 'Kapat' : 'Aç', (b) => acKapat(p.kod, b), 'dugme dugme-ikincil'),
      dugme('Sil', () => parkurSil(p.kod), 'dugme dugme-tehlike-cizgi'),
    );
    kart.append(ust, bilgi);
    if (p.deneme) {
      kart.append(el('p', 'parkur-not', 'Hazır parkur: QR’ları yazdır ya da ekranda aç, telefonunla okutup dene.'));
      dugmeler.prepend(dugme('Ekranda Dene', () => denemeAc(p.kod), 'dugme dugme-ana'));
    }
    kart.append(dugmeler);
    return kart;
  }));
}

function katilmaAc(kod) {
  $('katilma-qr').replaceChildren(qrSvg(`${ADRES}#p=${kod}`, `${kod} parkuruna katılma QR kodu`));
  $('katilma-kod').textContent = kod;
  $('katilma-okul').textContent = durum.profil.okul;
  $('katilma-okul').hidden = !durum.profil.okul;
  ac($('katilma'));
}
$('katilma-kapat').addEventListener('click', (o) => { o.preventDefault(); kapat($('katilma')); });

/* Deneme parkurunun QR'ları tek tek: kamera yan yana duran kodları karıştırmasın. */
let denemeAdimlari = [];
let denemeSira = 0;

function denemeCiz() {
  const a = denemeAdimlari[denemeSira];
  $('deneme-baslik').textContent = a.baslik;
  $('deneme-metin').textContent = a.metin;
  $('deneme-qr').replaceChildren(qrSvg(a.adres, `${a.baslik} QR kodu`));
  $('deneme-kod').textContent = a.kod;
  $('deneme-adim').textContent = `${denemeSira + 1} / ${denemeAdimlari.length}`;
  $('deneme-geri').disabled = denemeSira === 0;
  $('deneme-ileri').textContent = denemeSira === denemeAdimlari.length - 1 ? 'Sonucu Gör' : 'Sonraki';
}

async function denemeAc(kod) {
  const p = parkurBul(kod);
  if (!p) return;
  const harita = await ozetler(kod);
  const noktalar = [p.basla, ...hedefleri(p).map((h) => h.o), p.bitis].map((o) => harita.get(o));
  if (noktalar.some((n) => !n)) {
    mesaj('islem', 'Bu parkurun bazı noktaları silinmiş ya da henüz yüklenmedi.');
    return;
  }
  const metin = { basla: 'Uygulamadaki kamerayla okut, süre başlasın.', hedef: 'Bu hedefi okut, sonra “Sonraki”ye bas.', bitis: 'Son olarak bitişi okut.' };
  denemeAdimlari = [
    { baslik: 'Parkura Katıl', metin: 'Telefonunun kamerasıyla okut, bir takma ad yazıp katıl.', adres: `${ADRES}#p=${kod}`, kod },
    ...noktalar.map((n) => ({ baslik: noktaBasligi(n), metin: metin[n.tur], adres: `${ADRES}#q=${n.jeton}`, kod: n.jeton })),
  ];
  denemeSira = 0;
  $('deneme-dialog').dataset.kod = kod;
  denemeCiz();
  ac($('deneme-dialog'));
}
$('deneme-geri').addEventListener('click', () => { if (denemeSira) { denemeSira -= 1; denemeCiz(); } });
$('deneme-ileri').addEventListener('click', () => {
  if (denemeSira < denemeAdimlari.length - 1) { denemeSira += 1; denemeCiz(); return; }
  kapat($('deneme-dialog'));
  $('sonuc-parkur').value = $('deneme-dialog').dataset.kod;
  parkurSec($('deneme-dialog').dataset.kod);
  sekmeAc('sonuclar');
});
$('deneme-kapat').addEventListener('click', () => kapat($('deneme-dialog')));

async function acKapat(kod, b) {
  const p = parkurBul(kod);
  if (!p) return;
  b.disabled = true;
  await islem(p.acik ? 'Parkuru kapatma' : 'Parkuru açma', () => updateDoc(doc(db, 'parkurlar', kod),
    { acik: !p.acik, kapandi: p.acik ? serverTimestamp() : null }));
  b.disabled = false;
}

/** Verilen hedef noktalardan hiçbir parkurda kullanılmayanlar (liste sunucudan). */
async function kullanilmayanlar(noktalar) {
  const parkurlar = (await getDocsFromServer(benimkiler('parkurlar'))).docs;
  const dolu = new Set();
  await Promise.all(parkurlar.flatMap((b) => {
    const olan = new Set(hedefleri(b.data()).map((h) => h.o));
    return noktalar.map(async (n) => { if (olan.has(await ozet(b.id, n.jeton))) dolu.add(n.id); });
  }));
  return noktalar.filter((n) => n.tur === 'hedef' && !dolu.has(n.id));
}

const noktalariSil = (noktalar) => islem('Noktaları silme',
  () => partilerleSil(noktalar.map((n) => ({ ref: doc(db, 'noktalar', n.id) }))));

$('p-temizle').addEventListener('click', async () => {
  const form = durum.form;
  if (!form) return;
  let bos = [];
  if (!await islem('Noktaları denetleme', async () => {
    bos = await kullanilmayanlar(durum.noktalar.filter((n) => !form.secili.some((h) => h.id === n.id)));
  }, formHatasi)) return;
  if (!bos.length) { formHatasi('Silinecek nokta yok; hepsi bir parkurda kullanılıyor ya da bu listede seçili.'); return; }
  if (await onayla('Noktalar silinsin mi?',
    `Hiçbir parkurda olmayan ${bos.length} nokta silinecek: ${bos.map((n) => n.no).join(', ')}. Basılı QR’ları bir daha kullanılamaz.`)) await noktalariSil(bos);
});

async function parkurSil(kod) {
  const p = parkurBul(kod);
  if (!p) return;
  let sayi = 0;
  if (!await islem('Sonuç sayısını alma', async () => { sayi = (await sonucBelgeleri(kod)).length; })) return;
  if (!await onayla('Parkur silinsin mi?', `“${p.ad}” (${kod}) ve ${sayi} sonucu kalıcı olarak silinecek.`)) return;
  const harita = await ozetler(kod);
  const noktalar = hedefleri(p).map((h) => harita.get(h.o)).filter(Boolean);
  let bos = [];
  const silindi = await islem('Parkuru silme', async () => {
    const ref = doc(db, 'parkurlar', kod);
    // Önce geçmiş tarihle kapat ki silerken yeni sonuç gelmesin; yarıda
    // kalırsa parkur listede durur ve yeniden silinebilir.
    await updateDoc(ref, { acik: false, kapandi: Timestamp.fromMillis(0) });
    await partilerleSil(await sonucBelgeleri(kod));
    await deleteDoc(ref);
  });
  if (!silindi) return;
  if (!await islem('Noktaları denetleme', async () => { bos = await kullanilmayanlar(noktalar); }) || !bos.length) return;
  if (await onayla('QR noktaları da silinsin mi?',
    `Bu parkurun ${bos.length} noktası başka parkurda yok: ${bos.map((n) => n.no).join(', ')}. Astığınız QR’ları yeniden kullanacaksanız “Vazgeç”e basın.`)) await noktalariSil(bos);
}

function formHatasi(metin) {
  $('p-hata').textContent = metin;
  $('p-hata').hidden = !metin;
}

const ozetler = async (kod) => new Map(await Promise.all(
  durum.noktalar.map(async (n) => [await ozet(kod, n.jeton), n])));

// Sonuçlar hedefi SIRASIYLA saklar: koşu varken sıra ya da nokta değişirse sonuçlar kayar.
const kosuVar = async (kod) => (await getCountFromServer(
  query(benimkiler('sonuclar'), where('p', '==', kod)))).data().count > 0;

let formAciliyor = false;

async function parkurFormuAc(kod, kopya) {
  if (formAciliyor) return;
  formAciliyor = true;
  try {
    const p = kod ? parkurBul(kod) : null;
    if (kod && !p) return;
    const form = { kod: p && !kopya ? kod : null, kilitli: false, secili: [], fazla: [] };
    let baglantiYok = false;
    if (form.kod) {
      try { form.kilitli = await kosuVar(kod); } catch { form.kilitli = true; baglantiYok = true; }
    }
    if (p) {
      const harita = await ozetler(kod);
      form.secili = hedefleri(p).map((h) => {
        const n = harita.get(h.o);
        return n && n.tur === 'hedef' ? { id: n.id, ad: n.ad, no: n.no } : { id: null, ad: h.ad, no: h.no };
      });
      // Kopyada artık geçerli olmayan hedefler alınmaz.
      if (kopya) form.secili = form.secili.filter((h) => h.id);
    }
    durum.form = form;
    $('parkur-form').reset();
    $('p-ad').value = p ? (kopya ? `${p.ad} (kopya)` : p.ad) : '';
    const mod = p ? p.mod : durum.profil.mod;
    document.querySelectorAll('#parkur-form input[name=mod]').forEach((r) => {
      r.checked = r.value === mod;
      r.disabled = form.kilitli;
    });
    $('p-minara').value = p ? (Number.isFinite(p.minAra) ? p.minAra : 5) : durum.profil.minAra;
    $('p-kaydet').disabled = false;
    formHatasi(!form.kilitli ? ''
      : baglantiYok ? 'Koşu kaydı olup olmadığı denetlenemedi; noktaları düzenlemek için bağlantıyı denetleyip yeniden açın.'
        : 'Bu parkurda koşu kaydı var; sonuçlar bozulmasın diye noktalar kilitli. Düzenlemek için önce Sonuçlar bölümünden bu parkurun sonuçlarını silin ya da “Kopyala” ile yenisini açın.');
    $('p-uret').hidden = form.kilitli;
    $('p-ekle').hidden = form.kilitli;
    $('p-yer-not').hidden = form.kilitli;
    $('p-eski').open = false;
    if (!p) hedefEkle(form, durum.profil.adet);
    $('p-adet').value = form.secili.length;
    formHedefleriCiz();
    ac($('parkur-dialog'));
  } finally {
    formAciliyor = false;
  }
}

function satirEkle(kap, oge) {
  if (kap.tagName === 'UL' || kap.tagName === 'OL') {
    const li = el('li');
    li.append(oge);
    kap.append(li);
  } else {
    kap.append(oge);
  }
}

/** Kaydedilince noktaya dönüşecek taslak; kimliği baştan belli, yeniden denemede çoğalmaz. */
function taslakNoktalar(adet) {
  const dolu = [...durum.noktalar, ...durum.form.secili, ...durum.form.fazla].map((n) => n.no).concat(SON_NO);
  return numaraUret(adet, dolu).map(taslakNokta);
}

const taslakNokta = (no) => (
  { id: doc(collection(db, 'noktalar')).id, yeni: true, no, ad: `Hedef ${no}`, jeton: jetonUret(8) });

/** Oryantiring geleneği: bitişten önceki son hedef yeni parkurlarda 100'dür; tek QR hepsinde ortaktır. */
const SON_NO = 100;
const sonMu = (h) => Number(h.no) === SON_NO;
/** Yeni hedefler 100'ün önüne girer; 100 sonda değilse (öğretmen taşıdıysa) listenin sonuna. */
const eklemeYeri = (l) => (l.length && sonMu(l[l.length - 1]) ? l.length - 1 : l.length);

function hedefEkle(form, adet) {
  if (adet < 1) return;
  // Var olan parkur (form.kod) olduğu gibi kalır; kural yeni parkur ve kopyada geçerlidir.
  if (!form.kod && !form.secili.some(sonMu)) {
    const asili = durum.noktalar.find((n) => n.tur === 'hedef' && sonMu(n));
    form.secili.push(form.fazla.find(sonMu)
      || (asili ? { id: asili.id, ad: asili.ad, no: asili.no } : taslakNokta(SON_NO)));
    form.fazla = form.fazla.filter((h) => !sonMu(h));
    adet -= 1;
  }
  const gelen = form.fazla.splice(0, adet);
  form.secili.splice(eklemeYeri(form.secili), 0, ...gelen, ...taslakNoktalar(adet - gelen.length));
}

const adetUygun = (n) => Number.isInteger(n) && n >= 1 && n <= EN_COK_HEDEF;
const ADET_HATASI = `Nokta sayısı 1–${EN_COK_HEDEF} arasında bir tam sayı olmalı.`;

/** Liste yazılan sayıya hemen uyar. Çıkan noktalar saklanır: "12" yazarken "1"de adlar kaybolmaz. */
function adetUygula() {
  const form = durum.form;
  if (!form || form.kilitli) return;
  const adet = Number($('p-adet').value);
  if (!adetUygun(adet)) {
    formHatasi($('p-adet').value ? ADET_HATASI : '');
    return;
  }
  const cikan = form.secili.length - adet;
  if (cikan > 0) form.fazla.unshift(...form.secili.splice(eklemeYeri(form.secili) - cikan, cikan));
  form.fazla = form.fazla.filter((h) => !form.secili.some((x) => x.id === h.id)
    && (h.yeni || durum.noktalar.some((n) => n.id === h.id)));
  hedefEkle(form, adet - form.secili.length);
  formHatasi('');
  formHedefleriCiz();
}

/** Yeni noktalara başka numara verir; yer adları, sıra ve önceden asılmış noktalar kalır. */
function numaralariYenile() {
  const form = durum.form;
  if (!form || form.kilitli) return;
  const taze = taslakNoktalar(form.secili.filter((h) => h.yeni && !sonMu(h)).length);
  form.secili = form.secili.map((h) => {
    if (!h.yeni || sonMu(h)) return h;
    const t = taze.shift();
    return h.ad === `Hedef ${h.no}` ? t : { ...t, ad: h.ad };
  });
  formHedefleriCiz();
}

function noktaEkle() {
  const form = durum.form;
  if (!form || form.kilitli) return;
  if (form.secili.length >= EN_COK_HEDEF) {
    formHatasi(`Bir parkurda en çok ${EN_COK_HEDEF} hedef olabilir.`);
    return;
  }
  const once = new Set(form.secili);
  // Düğme hep yeni nokta verir; sayı azaltılınca saklananlar yerinde kalır.
  const saklanan = form.fazla.filter((h) => !sonMu(h));
  form.fazla = form.fazla.filter(sonMu);
  hedefEkle(form, 1);
  form.fazla = saklanan;
  formHatasi('');
  siraCiz();
  const li = $('p-sira').children[form.secili.findIndex((h) => !once.has(h))];
  if (li) li.scrollIntoView({ block: 'nearest' });
}

$('p-uret-dugme').addEventListener('click', numaralariYenile);
$('p-adet').addEventListener('input', adetUygula);
$('p-adet').addEventListener('keydown', (o) => { if (o.key === 'Enter') o.preventDefault(); });
$('p-ekle').addEventListener('click', noktaEkle);

function formHedefleriCiz() {
  if (!durum.form) return;
  noktaSecimiCiz();
  siraCiz();
}

function noktaSecimiCiz() {
  const form = durum.form;
  if (!form) return;
  const secimKabi = $('p-noktalar');
  secimKabi.replaceChildren();
  const hedefNoktalar = durum.noktalar.filter((n) => n.tur === 'hedef');
  $('p-eski').hidden = form.kilitli || !hedefNoktalar.length;
  hedefNoktalar.forEach((n) => {
    const etiket = el('label', 'nokta-sec');
    const kutu = el('input');
    kutu.type = 'checkbox';
    kutu.value = n.id;
    kutu.checked = form.secili.some((h) => h.id === n.id);
    kutu.addEventListener('change', () => {
      if (kutu.checked) {
        if (form.secili.length >= EN_COK_HEDEF) {
          kutu.checked = false;
          formHatasi(`Bir parkurda en çok ${EN_COK_HEDEF} hedef olabilir.`);
          return;
        }
        form.secili.splice(sonMu(n) ? form.secili.length : eklemeYeri(form.secili), 0, { id: n.id, ad: n.ad, no: n.no });
      } else {
        form.secili = form.secili.filter((h) => h.id !== n.id);
      }
      formHatasi('');
      siraCiz();
    });
    etiket.append(kutu, el('span', '', `${n.no} : ${n.ad}`));
    satirEkle(secimKabi, etiket);
  });
}

function siraCiz() {
  const form = durum.form;
  const tasi = (i, yon) => {
    const j = i + yon;
    if (j < 0 || j >= form.secili.length) return;
    [form.secili[i], form.secili[j]] = [form.secili[j], form.secili[i]];
    siraCiz();
    const yeni = $('p-sira').children[j];
    if (yeni) yeni.querySelector('.tutamac').focus();
  };
  $('p-sayi').textContent = String(form.secili.length);
  if (Number($('p-adet').value) !== form.secili.length) $('p-adet').value = form.secili.length;
  $('p-sira').replaceChildren(...form.secili.map((h, i) => {
    const li = el('li');
    const varsayilan = `Hedef ${h.no}`;
    const metin = el('span', 'ad');
    metin.append(el('strong', '', String(h.no)));
    li.append(el('span', 'sira-no', `#${i + 1}`), metin);
    if (form.kilitli) {
      metin.append(` : ${h.ad === varsayilan ? 'Hedef' : h.ad}`);
      return li;
    }
    const girdi = el('input', 'nokta-adi');
    girdi.type = 'text';
    girdi.maxLength = 40;
    girdi.placeholder = 'ör. Kantin';
    girdi.value = h.ad === varsayilan ? '' : h.ad;
    girdi.setAttribute('aria-label', `${h.no} numaralı noktanın yeri`);
    girdi.addEventListener('input', () => { h.ad = girdi.value.trim() || varsayilan; });
    girdi.addEventListener('keydown', (o) => { if (o.key === 'Enter') { o.preventDefault(); girdi.blur(); } });
    metin.append(girdi);
    const tutamac = el('span', 'tutamac', '⠿');
    tutamac.tabIndex = 0;
    tutamac.setAttribute('role', 'button');
    tutamac.setAttribute('aria-label', `${h.no}: sırasını değiştir (sürükle ya da yukarı/aşağı ok tuşu)`);
    tutamac.addEventListener('keydown', (o) => {
      if (o.key !== 'ArrowUp' && o.key !== 'ArrowDown') return;
      o.preventDefault();
      tasi(i, o.key === 'ArrowUp' ? -1 : 1);
    });
    tutamac.addEventListener('pointerdown', (o) => surukle(o, li, h));
    li.prepend(tutamac);
    const cikar = dugme('✕', () => {
      form.secili.splice(i, 1);
      formHedefleriCiz();
    }, 'satir-sil');
    cikar.setAttribute('aria-label', `${h.no}: listeden çıkar`);
    li.append(cikar);
    return li;
  }));
}

/** Tutamaçtan sürükleyip sıralama; fare ve dokunmatikte aynı. */
function surukle(olay, li, h) {
  const form = durum.form;
  if (olay.button) return;
  olay.preventDefault();
  const kutu = $('parkur-dialog');
  const digerleri = [...$('p-sira').children].filter((x) => x !== li);
  const ilkKaydirma = kutu.scrollTop;
  let yer = form.secili.indexOf(h);
  let sonY = olay.clientY;
  li.classList.add('suruklenen');
  // Satır DOM'da taşınmaz, yalnız kaydırılır: dokunma olayı yarıda kesilmesin.
  const oynat = (o) => {
    if (o.pointerId !== olay.pointerId) return;
    const sinir = kutu.getBoundingClientRect();
    if (o.clientY < sonY && o.clientY < sinir.top + 60) kutu.scrollTop -= 14;
    else if (o.clientY > sonY && o.clientY > sinir.bottom - 60) kutu.scrollTop += 14;
    sonY = o.clientY;
    li.style.transform = `translateY(${o.clientY - olay.clientY + kutu.scrollTop - ilkKaydirma}px)`;
    yer = digerleri.filter((x) => {
      const k = x.getBoundingClientRect();
      return k.top + k.height / 2 < o.clientY;
    }).length;
    digerleri.forEach((x, n) => {
      x.classList.toggle('yer-ust', n === yer);
      x.classList.toggle('yer-alt', yer === digerleri.length && n === yer - 1);
    });
  };
  const birak = (o) => {
    if (o.pointerId !== olay.pointerId) return;
    window.removeEventListener('pointermove', oynat);
    window.removeEventListener('pointerup', birak);
    window.removeEventListener('pointercancel', birak);
    if (durum.form !== form || !li.isConnected) return;
    if (o.type === 'pointercancel') { siraCiz(); return; }
    form.secili = form.secili.filter((x) => x !== h);
    form.secili.splice(yer, 0, h);
    siraCiz();
  };
  window.addEventListener('pointermove', oynat);
  window.addEventListener('pointerup', birak);
  window.addEventListener('pointercancel', birak);
}

/** Formdaki seçimden parkur belgesinin kodla özetlenen alanlarını üretir. */
async function ozetliAlanlar(kod, basla, bitis, hedefNoktalar) {
  return {
    basla: await ozet(kod, basla.jeton),
    bitis: await ozet(kod, bitis.jeton),
    hedefler: await Promise.all(hedefNoktalar.map(async (n) => (
      { no: n.no, ad: n.ad, o: await ozet(kod, n.jeton) }))),
  };
}

async function parkurKaydet() {
  const form = durum.form;
  const ad = $('p-ad').value.trim();
  if (!ad) throw new Error('Parkura bir ad verin.');
  const minAra = Number($('p-minara').value);
  if (!Number.isInteger(minAra) || minAra < 0 || minAra > 3600) {
    throw new Error('En kısa ara 0–3600 saniye arasında bir tam sayı olmalı.');
  }
  if (form.kilitli) {
    await updateDoc(doc(db, 'parkurlar', form.kod), { ad, minAra, deneme: false });
    return;
  }
  const secilenMod = document.querySelector('#parkur-form input[name=mod]:checked');
  if (!secilenMod) throw new Error('Sıralı ya da serbest modunu seçin.');
  if (!form.secili.length) throw new Error('En az bir nokta ekleyin.');
  if (Number($('p-adet').value) !== form.secili.length) throw new Error(ADET_HATASI);
  if (form.secili.length > EN_COK_HEDEF) throw new Error(`En çok ${EN_COK_HEDEF} hedef olabilir.`);
  const uid = auth.currentUser.uid;
  // Güncel liste sunucudan: eski listeyle ikinci bir başlangıç ya da aynı numara üretilmesin.
  const mevcut = (await getDocsFromServer(benimkiler('noktalar'))).docs.map((b) => ({ ...b.data(), id: b.id }));
  const yeniNoktalar = [];
  const adlar = [];
  const ucNokta = (tur, isim) => {
    const var_ = mevcut.find((n) => n.tur === tur);
    if (var_) return var_;
    form[tur] = form[tur] || { id: doc(collection(db, 'noktalar')).id, no: 0, ad: isim, tur, jeton: jetonUret(8) };
    yeniNoktalar.push(form[tur]);
    return form[tur];
  };
  const basla = ucNokta('basla', 'Başlangıç');
  const bitis = ucNokta('bitis', 'Bitiş');
  const secilenler = form.secili.map((h) => {
    const n = mevcut.find((x) => x.id === h.id && x.tur === 'hedef');
    if (n && n.ad !== h.ad) adlar.push({ id: n.id, ad: h.ad });
    if (n || !h.yeni) return n && { ...n, ad: h.ad };
    // Liste gelmeden açılan formda 100 taslak kalmış olabilir: asılı olan kullanılır.
    const asili = sonMu(h) && mevcut.find((x) => x.tur === 'hedef' && sonMu(x));
    if (asili) {
      if (h.ad === `Hedef ${h.no}` || h.ad === asili.ad) return asili;
      adlar.push({ id: asili.id, ad: h.ad });
      return { ...asili, ad: h.ad };
    }
    if (mevcut.some((x) => x.no === h.no)) throw new Error(`${h.no} numarası başka bir noktada var; ✕ ile çıkarıp yenisini ekleyin.`);
    const taslak = { id: h.id, no: h.no, ad: h.ad, tur: 'hedef', jeton: h.jeton };
    yeniNoktalar.push(taslak);
    return taslak;
  });
  // Profil daha gelmediyse sunucudan okunur; okunamazsa var olan parkurun okuluna dokunulmaz.
  let profil = durum.profilHazir ? durum.profil : null;
  if (!profil) {
    try {
      profil = { ...VARSAYILAN, ...(await getDocFromServer(doc(db, 'profiller', uid))).data() };
    } catch (hata) {
      console.warn('Profil okunamadı', hata);
      if (!form.kod) throw new Error('Profilin henüz alınamadı; birkaç saniye sonra yeniden dene.');
    }
  }
  if (secilenler.some((n) => !n)) throw new Error('Listede QR’ı silinmiş hedef var; ✕ ile çıkarın.');
  const ortak = { ad, mod: secilenMod.value, minAra, ...(profil ? okulAlanlari(profil) : {}) };
  const noktalariYaz = (t) => {
    yeniNoktalar.forEach(({ id, ...n }) => t.set(doc(db, 'noktalar', id), { sahip: uid, ...n, olustu: serverTimestamp() }));
    adlar.forEach(({ id, ad: yeniAd }) => t.update(doc(db, 'noktalar', id), { ad: yeniAd }));
  };

  if (form.kod) {
    const alanlar = { ...ortak, deneme: false, ...await ozetliAlanlar(form.kod, basla, bitis, secilenler) };
    if (await kosuVar(form.kod)) throw new Error('Siz düzenlerken bu parkurda koşu başladı; noktalar artık değiştirilemez. “Kopyala” ile yeni parkur açın.');
    const toplu = writeBatch(db);
    toplu.update(doc(db, 'parkurlar', form.kod), alanlar);
    noktalariYaz(toplu);
    await toplu.commit();
    return;
  }

  for (let deneme = 0; deneme < 5; deneme += 1) {
    const kod = jetonUret(5);
    if (!KOD_DESENI.test(kod)) throw new Error('Geçersiz parkur kodu üretildi.');
    const veri = {
      sahip: uid,
      ...ortak,
      ...await ozetliAlanlar(kod, basla, bitis, secilenler),
      acik: true,
      kapandi: null,
      olustu: serverTimestamp(),
    };
    const ref = doc(db, 'parkurlar', kod);
    const yazildi = await runTransaction(db, async (t) => {
      if ((await t.get(ref)).exists()) return false;
      t.set(ref, veri);
      noktalariYaz(t);
      return true;
    });
    if (yazildi) return;
  }
  throw new Error('Boş parkur kodu bulunamadı; yeniden deneyin.');
}

$('parkur-yeni').addEventListener('click', () => parkurFormuAc(null, false));
$('p-vazgec').addEventListener('click', (o) => { o.preventDefault(); kapat($('parkur-dialog')); });
$('parkur-dialog').addEventListener('close', () => { durum.form = null; });

$('parkur-form').addEventListener('submit', async (olay) => {
  olay.preventDefault();
  if (!durum.form || $('p-kaydet').disabled) return;
  $('p-kaydet').disabled = true;
  formHatasi('');
  const tamam = await islem('Kaydetme', parkurKaydet, formHatasi);
  $('p-kaydet').disabled = false;
  if (tamam) kapat($('parkur-dialog'));
});
// #p-kaydet form dışına ya da type=button olarak konmuşsa da çalışsın.
if ($('p-kaydet').type !== 'submit' || $('p-kaydet').form !== $('parkur-form')) {
  $('p-kaydet').addEventListener('click', (o) => {
    o.preventDefault();
    $('parkur-form').dispatchEvent(new Event('submit', { cancelable: true }));
  });
}

/* ---------- baskı ---------- */

const noktaBasligi = (n) => (n.tur === 'basla' ? 'BAŞLA' : n.tur === 'bitis' ? 'BİTİŞ' : String(n.no));

/** Sayfada 1: tam sayfa afiş; 4 ya da 8: kesilip kaplanacak kartlar. */
function baskiyiDoldur(noktalar, adet) {
  const kartlar = noktalar.map((n) => {
    const kart = el('article', adet === 1 ? 'baski-sayfa' : 'baski-kart');
    kart.dataset.tur = n.tur;
    const kare = el('div', 'baski-qr');
    kare.append(qrSvg(`${ADRES}#q=${n.jeton}`, `${noktaBasligi(n)} noktasının QR kodu`));
    const marka = $('baski-marka').content.firstElementChild.cloneNode(true);
    if (durum.profil.okul) marka.append(el('span', 'baski-okul', durum.profil.okul));
    const alt = el('div', 'baski-alt');
    const not = el('div', 'baski-not', 'Okul etkinliği, lütfen sökmeyin.');
    not.append(el('b', '', 'cember.org/oryantiring'));
    alt.append(el('div', 'baski-jeton', n.jeton), not);
    // "Hedef 339" adı numarayı yineler; yalnız öğretmenin yazdığı yer basılır.
    const yer = n.tur === 'hedef' && n.ad !== `Hedef ${n.no}` ? n.ad : '';
    kart.append(marka, el('div', 'baski-no', noktaBasligi(n)), el('div', 'baski-ad', yer), kare, alt);
    return kart;
  });
  if (adet === 1) {
    $('baski').replaceChildren(...kartlar);
    return;
  }
  const yapraklar = [];
  for (let i = 0; i < kartlar.length; i += adet) {
    const yaprak = el('div', `baski-yaprak yaprak-${adet}`);
    yaprak.append(...kartlar.slice(i, i + adet));
    yapraklar.push(yaprak);
  }
  $('baski').replaceChildren(...yapraklar);
}

/** Yalnız bu parkurun kartları: başlangıç, hedefler (parkur sırasıyla), bitiş. */
async function parkurYazdir(kod) {
  const p = parkurBul(kod);
  if (!p) return;
  const harita = await ozetler(kod);
  const noktalar = [p.basla, ...hedefleri(p).map((h) => h.o), p.bitis].map((o) => harita.get(o));
  if (noktalar.some((n) => !n)) {
    mesaj('islem', 'Bu parkurun bazı noktaları silinmiş; QR seti eksiksiz basılamıyor.');
    return;
  }
  baskiNoktalari = noktalar;
  $('baski-secim-metin').textContent = `“${p.ad}”: başlangıç, ${noktalar.length - 2} hedef ve bitiş. ${MOBIL ? 'Seçtiğiniz düzende A4 PDF hazırlanır.' : 'Yazdırma penceresinden PDF olarak da kaydedebilirsiniz.'}`;
  baskiPdfKapat();
  baskiAdi = p.ad;
  ac($('baski-secim'));
}

// Telefon ve tablette window.print() güvenilir değil (kimi tarayıcıda hiç açılmıyor): PDF verilir.
const MOBIL = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad/i.test(navigator.userAgent);
let baskiNoktalari = [];
let baskiAdi = '';
let baskiDosya = null;
let baskiSira = 0; // pencere kapanırsa ya da yeniden açılırsa süren hazırlık geçersiz sayılır

function baskiPdfKapat() {
  baskiSira += 1;
  baskiDosya = null;
  if ($('baski-indir').href) URL.revokeObjectURL($('baski-indir').href);
  $('baski-indir').removeAttribute('href');
  $('baski-pdf').hidden = true;
  const duzenler = document.querySelector('#baski-secim .baski-duzenler');
  duzenler.hidden = false;
  duzenler.querySelectorAll('button').forEach((b) => { b.disabled = false; });
}

async function baskiPdfHazirla(adet) {
  const sira = baskiSira;
  const duzenler = document.querySelector('#baski-secim .baski-duzenler');
  duzenler.querySelectorAll('button').forEach((b) => { b.disabled = true; });
  $('baski-secim-metin').textContent = 'PDF hazırlanıyor…';
  try {
    const pdf = await baskiPdf(baskiNoktalari, adet, durum.profil.okul, ADRES);
    if (sira !== baskiSira) return;
    const ad = `${baskiAdi.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'Parkur'} QR.pdf`;
    baskiDosya = new File([pdf], ad, { type: 'application/pdf' });
    $('baski-indir').href = URL.createObjectURL(baskiDosya);
    $('baski-indir').download = ad;
    $('baski-paylas').hidden = !navigator.canShare?.({ files: [baskiDosya] });
    $('baski-secim-metin').textContent = `PDF hazır: ${Math.ceil(baskiNoktalari.length / adet)} sayfa, A4. Yazıcıya gönderin ya da indirip açın.`;
    duzenler.hidden = true;
    $('baski-pdf').hidden = false;
  } catch (hata) {
    if (sira !== baskiSira) return;
    console.error(hata);
    baskiPdfKapat();
    $('baski-secim-metin').textContent = 'PDF hazırlanamadı. Yeniden deneyin ya da bilgisayardan yazdırın.';
  }
}

$('baski-paylas').addEventListener('click', async () => {
  try {
    await navigator.share({ files: [baskiDosya] });
  } catch (hata) {
    if (hata.name !== 'AbortError') $('baski-secim-metin').textContent = 'Paylaşım açılamadı. “PDF’i İndir” ile açıp yazdırın.';
  }
});
$('baski-secim').addEventListener('close', baskiPdfKapat);

document.querySelectorAll('#baski-secim [data-duzen]').forEach((b) => b.addEventListener('click', () => {
  if (MOBIL) { baskiPdfHazirla(Number(b.dataset.duzen)); return; }
  baskiyiDoldur(baskiNoktalari, Number(b.dataset.duzen));
  kapat($('baski-secim'));
  window.print();
}));
$('baski-vazgec').addEventListener('click', () => kapat($('baski-secim')));
