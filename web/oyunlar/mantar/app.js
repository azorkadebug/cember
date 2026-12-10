{
const METIN = {
  tr: {
    sekme: 'Mantar · Çember', aciklama: 'Mantar oyunu nasıl oynanır: vurulan oturup mantar olur, animasyonlu anlatım.',
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Mantar nasıl oynanır?',
    giris: 'Herkes kendi için oynar. Topu kapan atıcı olur, vurduğu oyuncu yere oturup mantar olur. Mantar, yanından geçen ayaktaki birine dokunursa yer değiştirirler: dokunulan oturur, mantar kalkar. Mantarlar topu ele geçirip aralarında paslaşırsa hepsi ayağa kalkar. Ayakta kalan son oyuncu kazanır.',
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: 'Mantar oyununun salondan üstten animasyonu',
    ayakta: 'Ayakta', mantar: 'Mantar',
    basla: "Başla!", pas: "{n}. pas!", yariSaha: "OYNANAN YARI SAHA →", ogretmenB: "Öğretmen",
    dn: ["Oyun basketbol yarı sahasında oynanır; oyuncular sahaya dağılır.", "Öğretmen sünger topu ortaya atar; en yakın oyuncular topa koşar!", "1 numaralı oyuncu topu kapıp atıcı olur.", "Atıcı topla en fazla 3 adım atarak hedefe yaklaşır.", "Dizden aşağısına doğru alçak bir atış yapar!", "4 numara vuruldu ve olduğu yere oturup mantar oldu! Boştaki topa koşuluyor.", "Ayaktakiler boştaki topu kapıp hızlı atışlarla başka oyuncuları da mantar yapıyor.", "1 numara kaçarken oturan 6 numaralı mantarın çok yakınından geçiyor…", "Mantar yerinden kalkmadan uzanıp dokundu! Yer değiştirdiler: 1 oturdu, 6 serbest kaldı.", "Yeni isabetlerle sahadaki mantar sayısı 6’ya ulaşıyor.", "8 numaralı mantar boştaki topu aldı! Mantarlar 5 pas için paslaşmaya başlıyor.", "Mantarlar yüksek paslarla aralarında paslaşıyor.", "Ayaktaki 5 numara 4. pası kesmek için atladı ama topa yetişemedi!", "5. pas tamamlandı, araya giren olmadı!", "Bütün mantarlar aynı anda zıplayarak ayağa kalkıyor!", "Bir süre sonra… Oyun son anlarına geldi.", "Ayakta yalnızca iki oyuncu kaldı! 5 numara son atışını yapıyor…", "Herkes mantar oldu: ayakta kalan son oyuncu (5 numara) oyunu kazandı!"],
    ogretmen: 'öğretmen', kamera: 'Oyun yarı sahada oynanır: kamera oynanan yarıya yaklaşıyor.', kapti: 'Topu kaptı', vuruldu: 'Vuruldu!', ebelendi: 'Ebelendi!', serbest: 'Serbest!', mantarTop: 'Mantar topu aldı', kalkin: 'Hepsi kalkıyor!', pasDevam: 'Mantar boştaki topu aldı: 6 mantar paslaşıyor. Ayaktakiler araya girmeye çalışıyor…', devam: 'Oyun sürüyor: topu kapan atıyor, vurulan oturup mantar oluyor. Şu an {m} mantar var.', sonra: 'Bir süre sonra…', kazandi: 'Kazandı!',
    adim: [
      ['Dağılın, top ortaya', 'Oyun yarı sahada oynanır. Oyuncular yarı sahaya dağılır. Öğretmen sünger topu ortaya atar, herkes topa koşabilir.'],
      ['Topu kapan atıcı olur', 'Atıcı topla en fazla 3 adım atar ve istediği oyuncuya atar. Hedef dizden aşağısı.'],
      ['Vurulan mantar olur', 'Top değen oyuncu olduğu yere oturur: artık mantardır. Boşta kalan topu ayaktaki herkes kapabilir.'],
      ['Mantar dokunursa yer değişir', 'Mantar yerinden kalkmadan, yanından geçen ayaktaki oyuncuya dokunabilir. Dokunulan oturup mantar olur, dokunan mantar serbest kalıp ayağa kalkar.'],
      ['Mantarlar paslaşırsa kalkar', 'Mantar boşta kalan topu alırsa mantarlar aralarında paslaşır. Araya girilmeden {n} pas yaparlarsa hepsi kalkar. Sınıf seviyesine göre pas sayısı artırılabilir.'],
      ['Son ayakta kalan kazanır', 'Herkes mantar olunca ayakta kalan tek oyuncu turu kazanır, yeni tur başlar.']
    ],
    durum: ['Öğretmen topu ortaya atıyor. En yakındaki oyuncular topa koşuyor.', 'Topu kapan atıcı oldu: 1, 2, 3 adım… ve dizden aşağı atış.', 'Vurulan oyuncu oturdu, mantar oldu. Boştaki topu başka bir oyuncu kapıp atıyor.', 'Topa koşan oyuncu mantarın yanından geçti: mantar oturduğu yerden dokundu. Yer değiştirdiler: dokunulan oturdu, mantar serbest kalıp kalktı.', 'Mantar boştaki topu aldı ve paslaşıyorlar. Ayaktaki oyuncu araya giremedi: {n} pas tamamlandı, hepsi kalkıyor!', 'Oyun böyle sürer. Herkes mantar olunca ayakta kalan son oyuncu kazanır.'],
    bilgi: 'Kurallar ve öneriler', kurulumB: 'Kurulum', yorumB: 'Ayrıntılar', uyarlaB: 'Derse uyarlama',
    kurulum: ['4–8. sınıf (9–14 yaş) için önerilir', '1 sünger top, yarı saha (salon ya da bahçe)', 'Bütün sınıf birlikte oynar, takım yok', 'Başlangıç: öğretmen topu ortaya atar'],
    yorum: ['Atıcı topla en fazla 3 adım atar', 'Güvenli hedef konuşulur: dizden aşağı', 'Mantar yerinden kalkamaz ama uzanıp dokunabilir; dokunduğu oyuncuyla yer değiştirir', 'Mantarların pası ayaktaki biri tarafından kapılırsa sayım bozulur, mantarlar oturmaya devam eder'],
    uyarla: ['Kalabalık sınıfta 2 top kullanın', 'Sınıf seviyesine göre pas sayısı artırılabilir: büyük sınıflarda 6–8 pas isteyin', 'Küçük yaşlarda alanı daraltın, topu yalnız yuvarlayarak atın', 'Turu uzatmamak için süre koyun: süre bitince ayakta kalanlar kazanır'],
    not: 'Kurallar PhysEdGames’in “Mushroom Ball” oyunundan (fikir: Eric Grohs) alınmıştır. 5 pas kuralı bizim okul uyarlamamızdır; sınıf seviyesine göre artırılabilir.'
  },
  en: {
    sekme: 'Mushroom Ball · Çember', aciklama: 'How to play Mushroom Ball: get hit and you sit down as a mushroom, explained with an animation.',
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play Mushroom Ball',
    giris: 'Everyone plays for themselves. Whoever grabs the ball becomes the thrower, and anyone they hit sits down as a mushroom. If a mushroom tags a standing player, they swap: the tagged player sits and the mushroom stands up. If mushrooms get the ball and pass it among themselves, they all stand up. The last player standing wins.',
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time', sahne: 'Top-down animation of a Mushroom Ball game in a gym',
    ayakta: 'Standing', mantar: 'Mushrooms',
    basla: "Go!", pas: "Pass {n}!", yariSaha: "HALF COURT IN PLAY →", ogretmenB: "Teacher",
    dn: ["The game is played on half a court; players spread out over it.", "The teacher tosses the foam ball into the middle; the nearest players run for it!", "Player 1 grabs the ball and becomes the thrower.", "The thrower takes up to 3 steps with the ball to get closer.", "A low throw, aimed below the knee!", "Player 4 is hit and sits down on the spot as a mushroom! Everyone runs for the loose ball.", "Standing players grab the loose ball and quickly turn more players into mushrooms.", "Player 1, running away, passes very close to mushroom number 6…", "Without getting up, the mushroom reaches out and tags! They swap: 1 sits down, 6 is free.", "More hits: there are now 6 mushrooms on the court.", "Mushroom 8 picks up the loose ball! The mushrooms start passing for 5 passes.", "The mushrooms pass the ball among themselves with high lobs.", "Standing player 5 jumps to intercept the 4th pass but is too late!", "Pass 5 done, nobody intercepted!", "All the mushrooms jump up at the same time!", "Some time later… the game is nearly over.", "Only two players are left standing! Number 5 takes the last throw…", "Everyone else is a mushroom: the last player standing (number 5) wins!"],
    ogretmen: 'teacher', kamera: 'The game is played on half a court: the camera zooms in on that half.', kapti: 'Got the ball', vuruldu: 'Hit!', ebelendi: 'Tagged!', serbest: 'Free!', mantarTop: 'A mushroom has the ball', kalkin: 'All stand up!', pasDevam: 'A mushroom got the loose ball: the 6 mushrooms pass it round while standing players try to intercept…', devam: 'Play goes on: whoever gets the ball throws, and anyone hit sits down as a mushroom. Mushrooms now: {m}.', sonra: 'Some time later…', kazandi: 'Winner!',
    adim: [
      ['Spread out, toss-in', 'The game is played on half a court. Players spread out over that half. The teacher tosses the foam ball into the middle and anyone can go for it.'],
      ['Whoever gets it throws', 'The thrower may take up to 3 steps, then throws at any player. Aim below the knee.'],
      ['Hit? You are a mushroom', 'A player who is hit sits down on the spot: now a mushroom. Any standing player can pick up the loose ball.'],
      ['A mushroom’s tag swaps places', 'Without getting up, a mushroom can tag a standing player who passes close by. The tagged player sits down as a mushroom, and the mushroom is free to stand up.'],
      ['Pass it round to stand up', 'If a mushroom gets a loose ball, the mushrooms pass it among themselves. {n} passes without an interception and they all stand up. The number can be raised for older classes.'],
      ['Last one standing wins', 'When everyone else is a mushroom, the last player standing wins and a new round starts.']
    ],
    durum: ['The teacher tosses the ball in. The nearest players run for it.', 'The player who got it is the thrower: 1, 2, 3 steps… and a throw below the knee.', 'The player who was hit sits down as a mushroom. Another player grabs the loose ball and throws.', 'A player runs past a mushroom: the mushroom tags from where it sits. They swap: the tagged player sits down and the mushroom is free to stand up.', 'A mushroom got the loose ball and they pass it round. The standing player is too late to intercept: {n} passes done, and they all stand up!', 'Play goes on like this. When everyone else is a mushroom, the last player standing wins.'],
    bilgi: 'Rules and tips', kurulumB: 'Setup', yorumB: 'Details', uyarlaB: 'Adapting it for class',
    kurulum: ['Suggested for grades 4–8 (ages 9–14)', '1 foam ball, half a court (gym or field)', 'The whole class plays together, no teams', 'Start: the teacher tosses the ball in'],
    yorum: ['The thrower may take up to 3 steps with the ball', 'Agree on safe targets: below the knee', 'A mushroom cannot move, but may reach out to tag; it then swaps places with that player', 'If a standing player intercepts a pass, the count is broken and the mushrooms stay down'],
    uyarla: ['Use 2 balls with a big class', 'The pass count can be raised by grade level: ask older classes for 6–8 passes', 'With younger children, shrink the area and roll the ball only', 'Set a time limit: everyone still standing at the end wins'],
    not: 'Rules from “Mushroom Ball” on PhysEdGames (game idea by Eric Grohs). The 5-pass rule is our school adaptation and can be raised by grade level.'
  },
  fr: {
    sekme: 'Balle champignon · Çember', aciklama: "Comment jouer à la balle champignon : touché, on s'assoit en champignon. Expliqué en animation.",
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember : une application de gestion de classe',
    baslik: 'Comment jouer à la balle champignon ?',
    giris: "Chacun joue pour soi. Celui qui attrape le ballon devient tireur, et le joueur touché s'assoit : c'est un champignon. Si un champignon touche un joueur debout, ils échangent : le joueur touché s'assoit et le champignon se relève. Si les champignons récupèrent le ballon et se le passent, ils se relèvent tous. Le dernier debout gagne.",
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps', sahne: 'Animation vue de dessus d’une partie de balle champignon',
    ayakta: 'Debout', mantar: 'Champignons',
    basla: "Partez !", pas: "Passe {n} !", yariSaha: "DEMI-TERRAIN DE JEU →", ogretmenB: "Enseignant",
    dn: ["On joue sur un demi-terrain ; les joueurs se dispersent.", "L'enseignant lance le ballon en mousse au centre ; les plus proches courent le chercher !", "Le joueur 1 attrape le ballon et devient tireur.", "Le tireur fait jusqu'à 3 pas avec le ballon pour se rapprocher.", "Un tir bas, sous le genou !", "Le joueur 4 est touché et s'assoit sur place : c'est un champignon ! Tout le monde court vers le ballon libre.", "Les joueurs debout récupèrent le ballon libre et transforment d'autres joueurs en champignons.", "Le joueur 1, en fuyant, passe tout près du champignon numéro 6…", "Sans se lever, le champignon tend le bras et le touche ! Ils échangent : 1 s'assoit, 6 est libre.", "Nouveaux tirs réussis : il y a maintenant 6 champignons sur le terrain.", "Le champignon 8 récupère le ballon libre ! Les champignons commencent leurs 5 passes.", "Les champignons se font des passes hautes.", "Le joueur 5, debout, saute pour intercepter la 4e passe, mais trop tard !", "5e passe réussie, personne n'a intercepté !", "Tous les champignons se relèvent d’un bond en même temps !", "Un peu plus tard… la partie touche à sa fin.", "Il ne reste que deux joueurs debout ! Le numéro 5 fait le dernier tir…", "Tous les autres sont des champignons : le dernier debout (numéro 5) gagne !"],
    ogretmen: 'enseignant', kamera: 'On joue sur un demi-terrain : la caméra se rapproche de cette moitié.', kapti: 'A le ballon', vuruldu: 'Touché !', ebelendi: 'Attrapé !', serbest: 'Libre !', mantarTop: 'Un champignon a le ballon', kalkin: 'Tous debout !', pasDevam: 'Un champignon a récupéré le ballon : les 6 champignons se font des passes, les joueurs debout tentent d’intercepter…', devam: 'Le jeu continue : qui attrape le ballon tire, et chaque joueur touché devient champignon. Champignons : {m}.', sonra: 'Un peu plus tard…', kazandi: 'Gagné !',
    adim: [
      ['Dispersion, lancer au centre', "On joue sur un demi-terrain. Les joueurs se dispersent dans cette moitié. L'enseignant lance le ballon en mousse au centre, tout le monde peut aller le chercher."],
      ['Qui l’attrape devient tireur', 'Le tireur peut faire 3 pas au maximum, puis il tire sur le joueur de son choix. On vise sous le genou.'],
      ['Touché ? Champignon !', "Le joueur touché s'assoit sur place : c'est un champignon. Tout joueur debout peut ramasser le ballon libre."],
      ['Le champignon touche : on échange', "Sans se lever, le champignon peut toucher un joueur debout qui passe près de lui. Le joueur touché s'assoit en champignon, et le champignon est libre de se relever."],
      ['Des passes pour se relever', "Si un champignon récupère un ballon libre, les champignons se font des passes. Après {n} passes sans interception, ils se relèvent tous. On peut augmenter le nombre selon le niveau."],
      ['Le dernier debout gagne', 'Quand tous les autres sont des champignons, le dernier joueur debout gagne et une nouvelle manche commence.']
    ],
    durum: ["L'enseignant lance le ballon au centre. Les joueurs les plus proches courent le chercher.", 'Celui qui l’a attrapé est le tireur : 1, 2, 3 pas… et un tir sous le genou.', "Le joueur touché s'assoit : c'est un champignon. Un autre joueur ramasse le ballon libre et tire.", "Un joueur passe près d'un champignon : le champignon le touche sans se lever. Ils échangent : le joueur touché s'assoit et le champignon se relève, libre.", "Un champignon a récupéré le ballon et ils se font des passes. Le joueur debout arrive trop tard : {n} passes réussies, ils se relèvent tous !", 'Le jeu continue ainsi. Quand tous les autres sont des champignons, le dernier debout gagne.'],
    bilgi: 'Règles et conseils', kurulumB: 'Mise en place', yorumB: 'Détails', uyarlaB: 'Adapter en classe',
    kurulum: ['Conseillé de 9 à 14 ans', '1 ballon en mousse, demi-terrain (gymnase ou extérieur)', 'Toute la classe joue ensemble, sans équipes', "Départ : l'enseignant lance le ballon au centre"],
    yorum: ['Le tireur fait 3 pas au maximum avec le ballon', 'On convient des zones sûres : sous le genou', 'Un champignon ne bouge pas, mais peut tendre le bras pour toucher ; il échange alors sa place avec ce joueur', "Si un joueur debout intercepte une passe, le compte est rompu et les champignons restent assis"],
    uyarla: ['Avec une grande classe, 2 ballons', 'Le nombre de passes peut augmenter avec le niveau : 6 à 8 passes pour les plus grands', 'Avec les plus jeunes, réduire l’espace et faire rouler le ballon', 'Fixer une durée : ceux encore debout à la fin gagnent'],
    not: "Règles tirées de « Mushroom Ball » sur PhysEdGames (idée d'Eric Grohs). La règle des 5 passes est notre adaptation ; on peut l’augmenter selon le niveau."
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
// Sahne: izometrik 2.5D salon (sahne.js, Gemini 4 Neon çizimi). Sayfa yalnız çerçeveyi yönetir.
const S = window.MantarSahne, LEN = S.DURATION, SON = LEN + 1.5;
let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0, ph = -1;
$('scrub').max = LEN;
if (!play) tNow = 18;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = Math.min(q0, LEN); play = false; }
function draw() {
  const s = S.render(Math.min(tNow, LEN)); if (!s) return;
  if ($('status').textContent !== s.statusText) $('status').textContent = s.statusText;
  const sc = `<span class="t">${e(t('ayakta'))} ${s.standingCount}</span> · <span style="color:#d2553a">${e(t('mantar'))} ${s.mushroomCount}</span>`;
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
  $('steps').innerHTML = t('adim').map(([b, s]) => `<li tabindex="0"><div><b>${e(b)}</b><span>${e(s.replace('{n}', 5))}</span></div></li>`).join('');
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
