{
const METIN = {
  tr: {
    sekme: 'Üç Top · Çember', aciklama: 'Üç Top nasıl oynanır: üç topla herkes tek başına; vurulan dışarı çıkar, dışarıdan vurarak ya da ebeleyerek geri girer.',
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Üç Top nasıl oynanır?',
    giris: 'Herkesin tek başına oynadığı, üç toplu bir yakar top. Vurulan sahadan çıkar ama oyundan çıkmaz: dışarı kaçan topla içeridekini vurursa ya da kenara yaklaşanı ebelerse yer değiştirip geri girer. Sahada kalan son oyuncu kazanır.',
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: 'Üç Top oyununun salondan üstten animasyonu',
    sahada: 'Sahada', disarida: 'Dışarıda', disAlan: 'Dışarıdakiler saha çevresinde bekler, sahaya basmaz',
    basla: 'Düdük: herkes sahaya!', vuruldu: 'Vuruldu: dışarı', yurudu: 'Topla adım attı: dışarı', degisti: 'Dışarıdan vurdu: yer değiştiler', ebele: 'Kenarda ebelendi: yer değiştiler', tuttu: 'Tuttu! Atan dışarı', disari: 'Dışarıda topla yürünebilir', basket: 'Sepete girdi! Dışarıdakilerin hepsi içeri', sonra: 'Bir süre sonra…', kazandi: 'Son kalan kazandı!',
    adim: [
      ['Herkes dışarıda başlar', 'Üç sünger top: ikisi serbest atış çizgilerinde, biri ortada. Herkes saha dışında bekler; düdükle sahaya girer. Herkes tek başınadır.'],
      ['Vurulan dışarı', 'Top değen, topla adım atan (pivot serbest) ya da sahanın dışına basan oyuncu sahadan çıkar.'],
      ['Dışarıdan geri dönüş', 'Dışarı kaçan topu alıp içeridekini vurursan yer değiştirirsin. Kenara çok yaklaşanı ebelersen yine yer değiştirirsin. Dışarıdakiler sahaya basamaz.'],
      ['Tutuş', 'Atılan top tutulursa atan dışarı çıkar. Topu dışarıdaki biri tutarsa atanla yer değiştirir.'],
      ['Sepet bonusu', 'Orta noktada bir top sepeti durur. Dışarıdakilerden biri sahaya basmadan topu sepete sokarsa dışarıdakilerin hepsi geri girer. Dışarıda topla yürünebilir ama top 5 saniyeden fazla tutulmaz.'],
      ['Son kalan kazanır', 'Sahada kalan son oyuncu turu kazanır.']
    ],
    durum: ['Herkes saha dışında. Düdükle içeri koşuyorlar; üç topu ilk ulaşanlar alıyor.', 'Mavi oyuncu vuruldu ve çıktı. Turuncu topla adım attı: o da dışarı.', 'Kaçan top dışarıdaki maviye geldi. İçerideki pembeyi vurdu: yer değiştirdiler. Sonra dışarıdaki oyuncu kenara yaklaşanı ebeledi: yine yer değişti.', 'Gri oyuncu attı, kahverengi tuttu: atan gri dışarı çıkıyor.', 'Çoğu oyuncu dışarıda. Dışarıdaki oyuncu topla kenar boyunca yürüdü, çizginin dışından orta sahadaki sepete attı ve soktu: dışarıdakilerin hepsi geri giriyor.', 'Oyun böyle sürer. Sahada tek oyuncu kalınca o kazanır.'],
    bilgi: 'Kurallar ve öneriler', kurulumB: 'Kurulum', yorumB: 'Ayrıntılar', uyarlaB: 'Derse uyarlama',
    kurulum: ['4–8. sınıf (9–14 yaş) için önerilir', '3 sünger top', 'Basketbol sahası (çizgiler saha sınırı)', 'Orta noktaya bir top sepeti; iki top serbest atış çizgilerine, üçüncüsü sepetin yanına'],
    yorum: ['Top tutan pivot yapabilir ama adım atamaz', 'İçerideki oyuncu hiçbir nedenle dışarı basamaz', 'Dışarıdakiler sahaya girmeden ebeler ve atar', 'Sepet bonusu isteğe bağlıdır'],
    uyarla: ['Kalabalık sınıfta dördüncü top eklenebilir', 'Güvenli hedef: omuz altı', 'Kazanana puan ya da bir sonraki turda bir ayrıcalık verin', 'Sepet yerine ya da yanında basketbol potalarını da hedef olarak kullanabilirsiniz', 'Tur uzarsa sepet bonusunu kaldırın ya da süre koyun'],
    not: 'PhysEdGames’in “3 Ball” oyunundan (Steve Mercado’nun fikri), video anlatımına göre hazırlandı. Coach Paulie’nin aynı oyun videosu da aynı kuralları anlatıyor. Orta sahadaki top sepeti (potaya atış yerine) bizim okul uyarlamamız.'
  },
  en: {
    sekme: '3 Ball · Çember', aciklama: 'How to play 3 Ball: three balls, every player for themselves; hit players leave the court and win their way back by hitting or tagging.',
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play 3 Ball',
    giris: 'Every-player-for-themselves dodgeball with three balls. Get hit and you leave the court, but you are not done: hit someone inside with a ball that rolled out, or tag a player who comes too close to the edge, and you swap places. The last player on the court wins.',
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time', sahne: 'Animation of a 3 Ball game in a gym',
    sahada: 'On court', disarida: 'Out', disAlan: 'Players who are out wait around the court and may not step on it',
    basla: 'Whistle: everyone on court!', vuruldu: 'Hit: out', yurudu: 'Stepped with the ball: out', degisti: 'Hit from outside: swap', ebele: 'Tagged at the edge: swap', tuttu: 'Caught! Thrower out', disari: 'Out players may walk with the ball', basket: 'In the basket! Everyone out comes back in', sonra: 'Some time later…', kazandi: 'Last one standing wins!',
    adim: [
      ['Everyone starts outside', 'Three foam balls: two on the free-throw lines, one in the centre. Everyone waits outside the court and runs in on the whistle. Every player for themselves.'],
      ['Hit? Out', 'A player who is hit, steps with a ball (pivoting is fine) or steps off the court leaves the court.'],
      ['Getting back in', 'Grab a ball that rolled out and hit someone inside: you swap. Tag a player who is too close to the edge: you swap too. Out players may not step on the court.'],
      ['Catching', 'If a throw is caught, the thrower is out. If someone outside catches it, they swap with the thrower.'],
      ['Basket bonus', 'A ball basket stands on the centre spot. If any out player lands a ball in it without stepping on the court, everyone out comes back in. Out players may walk with a ball, but must throw within 5 seconds.'],
      ['Last one standing wins', 'The last player on the court wins the round.']
    ],
    durum: ['Everyone outside. On the whistle they run in; the first to reach the three balls pick them up.', 'Blue is hit and leaves. Orange steps with the ball: out too.', 'A loose ball comes to blue outside, who hits pink inside: they swap. Then an out player tags someone too close to the edge: another swap.', 'Grey throws, brown catches: grey, the thrower, goes out.', 'Most players are out. One walks with the ball along the edge, throws from outside the line into the basket at centre court and scores: everyone outside comes back in.', 'Play goes on like this. When one player is left on the court, they win.'],
    bilgi: 'Rules and tips', kurulumB: 'Setup', yorumB: 'Details', uyarlaB: 'Adapting it for class',
    kurulum: ['Suggested for grades 4–8 (ages 9–14)', '3 foam balls', 'Basketball court (its lines are the boundary)', 'A ball basket on the centre spot; two balls on the free-throw lines, the third beside the basket'],
    yorum: ['A player with the ball may pivot but not step', 'Players inside may not step out for any reason', 'Out players tag and throw without entering the court', 'The basket bonus is optional'],
    uyarla: ['Add a fourth ball for a big class', 'Safe target: below the shoulders', 'Give the winner a point or a small privilege next round', 'You can also use the basketball hoops as targets, instead of or as well as the basket', 'If rounds drag on, drop the basket bonus or set a time limit'],
    not: 'Based on the video of “3 Ball” on PhysEdGames (an idea from Steve Mercado). Coach Paulie’s video of the game gives the same rules. The ball basket at centre court (instead of shooting at a hoop) is our school adaptation.'
  },
  fr: {
    sekme: 'Trois ballons · Çember', aciklama: 'Comment jouer à Trois ballons : trois ballons, chacun pour soi ; les joueurs touchés sortent et reviennent en touchant ou en attrapant.',
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember : une application de gestion de classe',
    baslik: 'Comment jouer à Trois ballons ?',
    giris: "Une balle au prisonnier chacun pour soi, avec trois ballons. Touché, on sort du terrain, mais le jeu continue : touche un joueur du terrain avec un ballon sorti, ou touche de la main un joueur trop près du bord, et vous échangez vos places. Le dernier joueur sur le terrain gagne.",
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps', sahne: "Animation vue de dessus d'une partie de Trois ballons",
    sahada: 'Sur le terrain', disarida: 'Dehors', disAlan: 'Les joueurs éliminés attendent autour du terrain sans y entrer',
    basla: 'Coup de sifflet : tous sur le terrain !', vuruldu: 'Touché : dehors', yurudu: 'Pas avec le ballon : dehors', degisti: 'Touché depuis dehors : échange', ebele: 'Touché au bord : échange', tuttu: 'Attrapé ! Le tireur sort', disari: 'Dehors, on peut marcher avec le ballon', basket: 'Dans le bac ! Tous les éliminés reviennent', sonra: 'Un peu plus tard…', kazandi: 'Le dernier debout gagne !',
    adim: [
      ['Tout le monde part de l’extérieur', "Trois ballons en mousse : deux sur les lignes de lancer franc, un au centre. Tout le monde attend hors du terrain et entre au coup de sifflet. Chacun pour soi."],
      ['Touché : dehors', "Le joueur touché, qui fait un pas avec le ballon (pivoter est permis) ou qui sort du terrain, quitte le terrain."],
      ['Revenir en jeu', "Prends un ballon sorti et touche un joueur du terrain : vous échangez. Touche de la main un joueur trop près du bord : vous échangez aussi. Les éliminés n'entrent pas sur le terrain."],
      ['Attraper', "Si un tir est attrapé, le tireur sort. Si un joueur dehors l'attrape, il échange avec le tireur."],
      ['Bonus bac', "Un bac à ballons est posé au point central. Si un éliminé y fait entrer un ballon sans entrer sur le terrain, tous les éliminés reviennent. Dehors, on peut marcher avec le ballon, mais il faut tirer en 5 secondes."],
      ['Le dernier gagne', 'Le dernier joueur sur le terrain gagne la manche.']
    ],
    durum: ['Tout le monde est dehors. Au coup de sifflet, ils entrent ; les premiers arrivés prennent les trois ballons.', "Le bleu est touché et sort. L'orange fait un pas avec le ballon : dehors aussi.", "Un ballon sorti arrive au bleu dehors, qui touche le rose sur le terrain : ils échangent. Puis un éliminé touche un joueur trop près du bord : nouvel échange.", "Le gris tire, le marron attrape : le gris, le tireur, sort.", "La plupart des joueurs sont dehors. L'un d'eux longe le bord avec le ballon, tire depuis l'extérieur dans le bac au centre et marque : tous les éliminés reviennent.", "Le jeu continue ainsi. Quand il ne reste qu'un joueur sur le terrain, il gagne."],
    bilgi: 'Règles et conseils', kurulumB: 'Mise en place', yorumB: 'Détails', uyarlaB: 'Adapter en classe',
    kurulum: ['Conseillé de 9 à 14 ans', '3 ballons en mousse', 'Terrain de basket (ses lignes sont les limites)', 'Un bac à ballons au point central ; deux ballons sur les lignes de lancer franc, le troisième à côté du bac'],
    yorum: ['Avec le ballon, on peut pivoter mais pas marcher', "Sur le terrain, on ne sort jamais, sous aucun prétexte", 'Les éliminés touchent et tirent sans entrer sur le terrain', 'Le bonus bac est facultatif'],
    uyarla: ['Ajouter un quatrième ballon pour une grande classe', 'Zone sûre : sous les épaules', 'Donner un point ou un petit privilège au gagnant', 'On peut aussi viser les paniers de basket, à la place du bac ou en plus', "Si les manches s'éternisent, retirer le bonus bac ou fixer une durée"],
    not: "D'après la vidéo de « 3 Ball » sur PhysEdGames (une idée de Steve Mercado). La vidéo de Coach Paulie donne les mêmes règles. Le bac à ballons au centre (au lieu du panier de basket) est notre adaptation."
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
// Sahne: izometrik 2.5D salon (sahne.js, Gemini 4 Neon çizimi). Sayfa yalnız çerçeveyi yönetir.
const S = window.UcTopSahne, LEN = S.DURATION, SON = LEN + 1.5;
let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0, ph = -1;
$('scrub').max = LEN;
if (!play) tNow = 14;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = Math.min(q0, LEN); play = false; }
function draw() {
  const s = S.render(Math.min(tNow, LEN)); if (!s) return;
  if ($('status').textContent !== s.statusText) $('status').textContent = s.statusText;
  const sc = `<span class="t">${e(t('sahada'))} ${s.onCourt}</span> · <span style="color:#d2553a">${e(t('disarida'))} ${s.outCount}</span>`;
  if ($('score').innerHTML !== sc) $('score').innerHTML = sc;
  if (s.ruleIdx !== ph) { ph = s.ruleIdx; [...$('steps').children].forEach((li, i) => li.classList.toggle('on', i === ph)); }
  $('scrub').value = Math.min(tNow, LEN);
}
function etiketler() {
  $('play').textContent = play ? t('durdur') : t('oynat');
  $('spd').textContent = `${t('hiz')} ${String(sp).replace('.', Dil.dil === 'en' ? '.' : ',')}×`;
  $('scrub').setAttribute('aria-label', t('zaman'));
  $('stage').setAttribute('aria-label', t('sahne'));
}
const jump = i => { tNow = S.RULES[i].jumpT; };
function dilDegisti() {
  $('steps').innerHTML = t('adim').map(([bb, ss]) => `<li tabindex="0"><div><b>${e(bb)}</b><span>${e(ss)}</span></div></li>`).join('');
  [...$('steps').children].forEach((li, i) => { li.onclick = () => jump(i); li.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); jump(i); } }; });
  ph = -1; etiketler(); draw();
}
function loop(ms) { const dt = last ? Math.min(.1, (ms - last) / 1000) : 0; last = ms; if (play) { tNow += dt * sp * (tNow < LEN ? S.rate(tNow) : 1); if (tNow > SON) tNow = 0; } draw(); requestAnimationFrame(loop); }
$('play').onclick = () => { play = !play; etiketler(); };
$('stage').onclick = () => { play = !play; etiketler(); };
const SP = [1, 2, .5]; $('spd').onclick = () => { sp = SP[(SP.indexOf(sp) + 1) % 3]; etiketler(); };
$('scrub').oninput = ev => { tNow = +ev.target.value; };
Dil.basla(METIN, dilDegisti);
requestAnimationFrame(loop);
}
