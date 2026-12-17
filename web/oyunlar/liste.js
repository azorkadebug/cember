{
const METIN = {
  tr: { sekme: 'Oyunlar · Çember', aciklama: 'Beden eğitimi dersleri için oyunlar, animasyonlu anlatımlarıyla.', oyunlar: 'Oyunlar', baslik: 'Oyunlar', giris: 'Beden eğitimi dersleri için oyunlar. Bir oyunu açın, nasıl oynandığını animasyonla adım adım izleyin.', git: 'Animasyonu izle →', yakinda: 'Yeni oyunlar yakında eklenecek.', alt: 'Çember: sınıf yönetimi uygulaması',
    ara: 'Oyun, malzeme ya da kural ara… (ör. çember, sünger top)', araEt: 'Oyun ara', zar: 'Rastgele seç', zarEt: 'Rastgele bir oyun aç', fav: 'Favoriler', favEkle: 'favorilere ekle', favCikar: 'favorilerden çıkar',
    kat: { hepsi: 'Hepsi', takim: 'Takım', bireysel: 'Herkes tek', yakar: 'Yakar top', topsuz: 'Topsuz', parkur: 'Parkur' }, filtreEt: 'Oyun türü',
    bos: 'Bu aramaya uyan oyun yok.', favBos: 'Henüz favorin yok. Kartlardaki kalbe dokun.', sifirla: 'Tüm oyunları göster', sayi: n => `${n} oyun`, sunum: 'Projeksiyonda göster' },
  en: { sekme: 'Games · Çember', aciklama: 'Games for PE lessons, explained with animations.', oyunlar: 'Games', baslik: 'Games', giris: 'Games for physical education lessons. Open a game and watch how it is played, step by step, in an animation.', git: 'Watch the animation →', yakinda: 'More games are on the way.', alt: 'Çember: a classroom management app',
    ara: 'Search games, equipment or rules… (e.g. hoop, foam ball)', araEt: 'Search games', zar: 'Random game', zarEt: 'Open a random game', fav: 'Favourites', favEkle: 'add to favourites', favCikar: 'remove from favourites',
    kat: { hepsi: 'All', takim: 'Team', bireysel: 'Solo', yakar: 'Dodgeball', topsuz: 'No ball', parkur: 'Obstacle course' }, filtreEt: 'Game type',
    bos: 'No game matches this search.', favBos: 'No favourites yet. Tap the heart on a card.', sifirla: 'Show all games', sayi: n => `${n} game${n === 1 ? '' : 's'}`, sunum: 'Show on projector' },
  fr: { sekme: 'Jeux · Çember', aciklama: "Des jeux pour les cours d'EPS, expliqués en animation.", oyunlar: 'Jeux', baslik: 'Jeux', giris: "Des jeux pour les cours d'EPS. Ouvrez un jeu et regardez comment il se joue, étape par étape, en animation.", git: "Voir l'animation →", yakinda: "D'autres jeux arrivent bientôt.", alt: 'Çember : une application de gestion de classe',
    ara: 'Chercher un jeu, du matériel ou une règle… (ex. cerceau, ballon en mousse)', araEt: 'Chercher un jeu', zar: 'Au hasard', zarEt: 'Ouvrir un jeu au hasard', fav: 'Favoris', favEkle: 'ajouter aux favoris', favCikar: 'retirer des favoris',
    kat: { hepsi: 'Tous', takim: 'En équipe', bireysel: 'Chacun pour soi', yakar: 'Balle au prisonnier', topsuz: 'Sans ballon', parkur: 'Parcours' }, filtreEt: 'Type de jeu',
    bos: 'Aucun jeu ne correspond à cette recherche.', favBos: 'Pas encore de favoris. Touchez le cœur sur une carte.', sifirla: 'Afficher tous les jeux', sayi: n => `${n} jeu${n === 1 ? '' : 'x'}`, sunum: 'Projeter' }
};
const KATLAR = ['hepsi', 'takim', 'bireysel', 'yakar', 'topsuz', 'parkur'];
const $ = id => document.getElementById(id);
const el = $('kartlar');
const kalp = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 4 12.6A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8 6.6z"/></svg>';
const proj = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>';
// Arama: büyük/küçük harf ve aksan (ç, ş, ı, é…) farkı gözetilmez
const kucult = s => String(s).toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/\p{M}/gu, '');
// Aranan metin: ad, özet, çipler, anahtar kelimeler (kural/malzeme) ve kategori adları (üç dilde)
const metin = o => kucult([...Object.values(o.ad), ...Object.values(o.ozet), ...Object.values(o.cipler).flat(), o.yol, o.ara || '',
  ...(o.kat || []).flatMap(k => Object.values(METIN).map(m => m.kat[k]))].join(' '));
// Sınıf araması: "5. sınıf", "5 sinif", "grade 5", "5e" → çipteki "4–8. sınıf" aralığıyla eşleşir
const SINIF = /(?:^|\s)(?:([1-8])\.?\s*sinif|grade\s*([1-8])|([1-8])\s*(?:e|eme)\s*(?:annee|classe)?)(?=\s|$)/;
function sinifAyir(q) {
  const m = q.match(SINIF); if (!m) return [q, 0];
  return [q.replace(m[0], ' ').trim(), +(m[1] || m[2] || m[3])];
}
function sinifUyar(o, n) {
  const m = (o.cipler.tr || []).join(' ').match(/(\d)\s*[–-]\s*(\d)\.\s*sınıf/);
  return !m || (n >= +m[1] && n <= +m[2]); // sınıf çipi yoksa her yaşa uygun sayılır
}

let fav = new Set();
try { fav = new Set(JSON.parse(localStorage.getItem('oyunlar-fav') || '[]')); } catch (e) {}
let kat = 'hepsi', sadeceFav = false, dil = 'tr';
const T = k => (METIN[dil] || METIN.tr)[k];

function liste() {
  const [q, sinif] = sinifAyir(kucult($('ara').value.trim()));
  // Favoriler açıkken kategori filtresi uygulanmaz (düğmelerde de seçili görünmüyor)
  return window.OYUNLAR.filter(o => (sadeceFav ? fav.has(o.yol) : (kat === 'hepsi' || (o.kat || []).includes(kat)))
    && (!sinif || sinifUyar(o, sinif)) && (!q || q.split(/\s+/).every(w => metin(o).includes(w))));
}

function ciz() {
  const e = Dil.esc, l = dil, k = T('kat'), lst = liste();
  $('ara').placeholder = T('ara'); $('ara').setAttribute('aria-label', T('araEt'));
  $('zar').setAttribute('aria-label', T('zarEt')); $('zarYazi').textContent = T('zar');
  $('favYazi').textContent = T('fav'); $('favSayi').textContent = fav.size;
  $('favSekme').setAttribute('aria-pressed', sadeceFav);
  $('filtre').setAttribute('aria-label', T('filtreEt'));
  $('filtre').innerHTML = KATLAR.map(id => {
    const n = id === 'hepsi' ? window.OYUNLAR.length : window.OYUNLAR.filter(o => (o.kat || []).includes(id)).length;
    return n ? `<button type="button" data-kat="${id}" aria-pressed="${!sadeceFav && kat === id}">${e(k[id])}<small>${n}</small></button>` : '';
  }).join('');
  $('sayi').textContent = T('sayi')(lst.length);
  $('zar').disabled = !lst.length; // sonuç yoksa rastgele seçim de yok
  const suzuldu = kat !== 'hepsi' || sadeceFav || $('ara').value.trim();
  el.innerHTML = lst.map(o => `<div class="kart-k" data-yol="${e(o.yol)}"><a class="kart" href="/oyunlar/${e(o.yol)}/">
    <div class="kapak">${o.resim ? `<img src="/oyunlar/kapak/${e(o.yol)}.webp?v=${o.kv || 1}" alt="" loading="lazy" width="960" height="540">` : o.kapak ? `<svg viewBox="0 0 320 180" aria-hidden="true">${o.kapak}</svg>` : ''}</div>
    <div class="ic"><h2>${e(o.ad[l] || o.ad.tr)}</h2><p>${e((o.ozet[l] || o.ozet.tr))}</p>
    <div class="cipler">${(o.cipler[l] || o.cipler.tr).map(c => `<span class="cip">${e(c)}</span>`).join('')}</div>
    <span class="git">${e(T('git'))}</span></div></a>
    <div class="kart-dugme">
      <a class="yuvarlak" href="/oyunlar/${e(o.yol)}/#sunum" title="${e(T('sunum'))}" aria-label="${e((o.ad[l] || o.ad.tr) + ': ' + T('sunum'))}">${proj}</a>
      <button type="button" class="yuvarlak kalp" data-fav="${e(o.yol)}" aria-pressed="${fav.has(o.yol)}" aria-label="${e((o.ad[l] || o.ad.tr) + ': ' + T(fav.has(o.yol) ? 'favCikar' : 'favEkle'))}">${kalp}</button>
    </div></div>`).join('')
    + (lst.length ? (suzuldu ? '' : `<div class="kart yakinda">${e(T('yakinda'))}</div>`)
      : `<div class="bos"><p>${e(sadeceFav && !fav.size ? T('favBos') : T('bos'))}</p><button type="button" id="sifirla">${e(T('sifirla'))}</button></div>`);
}

document.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.kat) { kat = b.dataset.kat; sadeceFav = false; ciz(); const s = $('filtre').querySelector(`[data-kat="${kat}"]`); if (s) s.focus(); }
  else if (b.dataset.fav) {
    const y = b.dataset.fav; fav.has(y) ? fav.delete(y) : fav.add(y);
    try { localStorage.setItem('oyunlar-fav', JSON.stringify([...fav])); } catch (e) {}
    const sira = [...el.querySelectorAll('[data-fav]')].findIndex(x => x.dataset.fav === y);
    ciz();
    // Odak kaybolmasın: aynı kalbe; favorilerden kalktıysa sıradaki karta, yoksa Favoriler düğmesine
    const hepsi = el.querySelectorAll('[data-fav]');
    (el.querySelector(`[data-fav="${y}"]`) || hepsi[Math.min(sira, hepsi.length - 1)] || $('favSekme')).focus();
  }
  else if (b.id === 'favSekme') { sadeceFav = !sadeceFav; ciz(); }
  else if (b.id === 'sifirla') { kat = 'hepsi'; sadeceFav = false; $('ara').value = ''; ciz(); $('ara').focus(); }
  else if (b.id === 'zar') {
    const havuz = liste(); if (!havuz.length) return;
    const o = havuz[Math.floor(Math.random() * havuz.length)];
    b.classList.remove('salla'); void b.offsetWidth; b.classList.add('salla');
    const k = el.querySelector(`[data-yol="${o.yol}"]`);
    if (k) { k.scrollIntoView({ behavior: 'smooth', block: 'center' }); k.classList.add('secildi'); }
    setTimeout(() => { location.href = `/oyunlar/${o.yol}/`; }, 1100);
  }
});
$('ara').addEventListener('input', ciz);
$('ara').addEventListener('keydown', ev => { if (ev.key === 'Enter') { const a = el.querySelector('a.kart'); if (a && liste().length === 1) a.click(); } });

Dil.basla(METIN, l => { dil = l; ciz(); });
}
