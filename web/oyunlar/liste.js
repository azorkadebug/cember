{
const METIN = {
  tr: { sekme: 'Oyunlar · Çember', aciklama: 'Beden eğitimi dersleri için oyunlar, animasyonlu anlatımlarıyla.', oyunlar: 'Oyunlar', baslik: 'Oyunlar', giris: 'Beden eğitimi dersleri için oyunlar. Bir oyunu açın, nasıl oynandığını animasyonla adım adım izleyin.', git: 'Animasyonu izle →', yakinda: 'Yeni oyunlar yakında eklenecek.', alt: 'Çember: sınıf yönetimi uygulaması' },
  en: { sekme: 'Games · Çember', aciklama: 'Games for PE lessons, explained with animations.', oyunlar: 'Games', baslik: 'Games', giris: 'Games for physical education lessons. Open a game and watch how it is played, step by step, in an animation.', git: 'Watch the animation →', yakinda: 'More games are on the way.', alt: 'Çember: a classroom management app' },
  fr: { sekme: 'Jeux · Çember', aciklama: "Des jeux pour les cours d'EPS, expliqués en animation.", oyunlar: 'Jeux', baslik: 'Jeux', giris: "Des jeux pour les cours d'EPS. Ouvrez un jeu et regardez comment il se joue, étape par étape, en animation.", git: "Voir l'animation →", yakinda: "D'autres jeux arrivent bientôt.", alt: 'Çember : une application de gestion de classe' }
};
const el = document.getElementById('kartlar');
function ciz(l) {
  const e = Dil.esc;
  el.innerHTML = window.OYUNLAR.map(o => `<a class="kart" href="/oyunlar/${e(o.yol)}/">
    <div class="kapak">${o.resim ? `<img src="/oyunlar/kapak/${e(o.yol)}.webp?v=${o.kv || 1}" alt="" loading="lazy" width="960" height="540">` : o.kapak ? `<svg viewBox="0 0 320 180" aria-hidden="true">${o.kapak}</svg>` : ''}</div>
    <div class="ic"><h2>${e(o.ad[l] || o.ad.tr)}</h2><p>${e((o.ozet[l] || o.ozet.tr))}</p>
    <div class="cipler">${(o.cipler[l] || o.cipler.tr).map(c => `<span class="cip">${e(c)}</span>`).join('')}</div>
    <span class="git">${e(Dil.t('git'))}</span></div></a>`).join('')
    + `<div class="kart yakinda">${e(Dil.t('yakinda'))}</div>`;
}
Dil.basla(METIN, ciz);
}
