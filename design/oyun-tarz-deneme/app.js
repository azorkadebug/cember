{
const METIN = {
  tr: {
    sekme: 'Mantar · Çember', aciklama: 'Mantar oyunu nasıl oynanır: vurulan oturup mantar olur, animasyonlu anlatım.',
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Mantar nasıl oynanır?',
    giris: 'Herkes kendi için oynar. Topu kapan atıcı olur, vurduğu oyuncu yere oturup mantar olur. Mantar, yanından geçen ayaktaki birine dokunursa yer değiştirirler: dokunulan oturur, mantar kalkar. Mantarlar topu ele geçirip aralarında paslaşırsa hepsi ayağa kalkar. Ayakta kalan son oyuncu kazanır.',
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: 'Mantar oyununun salondan üstten animasyonu',
    ayakta: 'Ayakta', mantar: 'Mantar',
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
const TZ = window.TARZ || {};
// Oyuncu anahtar kareleri: [zaman, x, y, mantar(1)/ayakta(0)]
// Oyuncu anahtar kareleri: [zaman, x, y, mantar(1)/ayakta(0)]
// Akış: 6 kişi vurulur (P2, P4, P1, P0, P9, P7; P2 arada yer değiştirip kalkar, P5 mantar olur) → 6 mantar 5 pasla kalkar
const P = [
  [[0,430,250,0],[1.6,470,290,0],[2.2,488,300,0],[2.6,488,300,0],[2.8,505,300,0],[3,505,300,0],[3.2,520,300,0],[3.4,520,300,0],[3.6,535,300,0],[8,525,285,0],[11.9,520,280,0],[11.9,520,280,1],[19.6,520,280,0],[20.8,510,290,0],[21.2,510,290,1]],
  [[0,580,360,0],[1.6,525,325,0],[2.4,545,350,0],[5,585,400,0],[9.9,585,400,0],[9.9,585,400,1],[19.6,585,400,0],[20.8,590,410,0],[21.6,590,410,1]],
  [[0,700,380,0],[4.4,700,380,1],[7.95,700,380,0],[8.8,725,235,0],[16,720,240,0],[19.6,725,235,0],[24.4,610,165,0]],
  [[0,780,240,0],[4.4,775,260,0],[5.4,752,412,0],[6.2,752,412,0],[8.2,820,540,0],[9,905,532,0],[9.4,905,532,0],[10.4,780,525,0],[16.2,780,525,0],[19.4,740,420,0],[20.8,740,420,0],[22,740,420,1]],
  [[0,860,470,0],[6.7,860,470,1],[19.6,860,470,0],[20.8,850,460,0],[22.4,850,460,1]],
  [[0,600,190,0],[6.9,620,230,0],[7.9,660,330,0],[7.95,660,330,1],[19.6,660,330,0],[20.8,650,320,0],[22.8,650,320,1]],
  [[0,300,420,0],[13.8,280,410,0],[14.4,150,385,0],[14.8,150,385,0],[20.8,160,395,0],[23.2,160,395,1]],
  [[0,220,200,0],[11,330,210,0],[12.8,480,235,0],[13.2,480,235,0],[15.4,470,222,0],[15.4,470,222,1],[19.6,470,222,0],[20.8,460,215,0],[23.6,460,215,1]],
  [[0,380,500,0],[10.2,450,475,0],[10.8,547,456,0],[11.4,547,456,0],[20.8,540,462,0],[24,540,462,1]],
  [[0,150,350,0],[12,170,330,0],[13.8,170,330,0],[13.8,170,330,1],[19.6,170,330,0],[20.8,175,335,0],[24.2,175,335,1]]
];
const W = 2; // son ayakta kalan
// Yarı saha: sahne x'leri oynanan sağ yarıya (500–960) sıkıştırılır
const X = x => x; // yarı saha artık çerçevenin tamamı
const st = (p, tt) => { const k = P[p]; let i = 0; while (i < k.length - 1 && k[i + 1][0] <= tt) i++; const a = k[i], b = k[i + 1];
  if (!b) return { x: X(a[1]), y: a[2], m: a[3], since: tt - a[0] };
  const u = (tt - a[0]) / (b[0] - a[0]); let j = i; while (j > 0 && k[j - 1][3] === a[3]) j--;
  return { x: X(a[1] + (b[1] - a[1]) * u), y: a[2] + (b[2] - a[2]) * u, m: a[3], since: tt - k[j][0] }; };
const hand = (p, tt) => { const s = st(p, tt); return s.m ? [s.x + 20, s.y - 2] : [s.x + 13, s.y - 11]; };
// Pas evresi
const N = 5; // sınıf seviyesine göre artırılabilir (metinde not olarak)
const HOLD = [0, 7, 9, 1, 5, 4];
const PA = 16.2, D = .4 + N * .6, PB = PA + D, BEND = PB + 2, SONRA = PB + 1.2, KAZAN = PB + 4.8, LEN = PB + 8.8;
// Top: tutma (h), uçuş (f), yuvarlanma/boşta (r)
const B = [
  { a: 0, b: 1.5, f: [[500, 585], [492, 300]], arc: 90 },
  { a: 1.5, b: 2.2, r: [[492, 300], [494, 300]] },
  { a: 2.2, b: 3.8, h: 0 },
  { a: 3.8, b: 4.4, f: [null, [700, 392]], arc: 20 },
  { a: 4.4, b: 5.4, r: [[700, 392], [752, 425]] },
  { a: 5.4, b: 6.2, h: 3 },
  { a: 6.2, b: 6.7, f: [null, [860, 482]], arc: 20 },
  { a: 6.7, b: 7.8, r: [[860, 482], [918, 521]] },
  { a: 7.8, b: 9, r: [[918, 521], [918, 521]] },
  { a: 9, b: 9.4, h: 3 },
  { a: 9.4, b: 9.9, f: [null, [585, 412]], arc: 25 },
  { a: 9.9, b: 10.8, r: [[585, 412], [560, 445]] },
  { a: 10.8, b: 11.4, h: 8 },
  { a: 11.4, b: 11.9, f: [null, [520, 292]], arc: 25 },
  { a: 11.9, b: 12.8, r: [[520, 292], [493, 224]] },
  { a: 12.8, b: 13.2, h: 7 },
  { a: 13.2, b: 13.8, f: [null, [170, 342]], arc: 30 },
  { a: 13.8, b: 14.4, r: [[170, 342], [163, 374]] },
  { a: 14.4, b: 14.8, h: 6 },
  { a: 14.8, b: 15.4, f: [null, [470, 234]], arc: 40 },
  { a: 15.4, b: PA, r: [[470, 234], [540, 278]] },
  { a: PA, b: PB + .3, h: HOLD[N % HOLD.length] },
  { a: PB + .3, b: PB + 1.1, f: [null, [600, 300]], arc: 60 },
  { a: PB + 1.1, b: BEND, r: [[600, 300], [615, 310]] }
];
const ballAt = tt => { const g = B.find(g => tt < g.b) || B[B.length - 1], u = Math.max(0, Math.min(1, (tt - g.a) / (g.b - g.a)));
  if (g.h != null) return { p: hand(g.h, tt), z: 0 };
  if (g.r) return { p: [X(g.r[0][0] + (g.r[1][0] - g.r[0][0]) * u), g.r[0][1] + (g.r[1][1] - g.r[0][1]) * u], z: 0 };
  const a = g.f[0] ? [X(g.f[0][0]), g.f[0][1]] : hand(B[B.indexOf(g) - 1].h, g.a), b = [X(g.f[1][0]), g.f[1][1]];
  return { p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - g.arc * 4 * u * (1 - u)], z: 4 * u * (1 - u) }; };
const ballTau = x => { if (x < PA || x >= PB) return ballAt(x); const u = x - PA;
  if (u < .4) return { p: hand(HOLD[0], x), z: 0 };
  const j = Math.floor((u - .4) / .6), r = (u - .4) - j * .6, a = HOLD[j % HOLD.length], b = HOLD[(j + 1) % HOLD.length];
  if (r >= .45) return { p: hand(b, x), z: 0 };
  const k = r / .45, A = hand(a, x), Bp = hand(b, x); return { p: [A[0] + (Bp[0] - A[0]) * k, A[1] + (Bp[1] - A[1]) * k - 35 * 4 * k * (1 - k)], z: 4 * k * (1 - k) }; };
const EV = [[2.2, 0, 'kapti'], [4.4, 2, 'vuruldu'], [6.7, 4, 'vuruldu'], [7.95, 5, 'ebelendi'], [8.05, 2, 'serbest'], [9.9, 1, 'vuruldu'], [11.9, 0, 'vuruldu'], [13.8, 9, 'vuruldu'], [15.4, 7, 'vuruldu'], [PA, HOLD[0], 'mantarTop']];
for (let j = 0; j < N; j++) EV.push([PA + .4 + j * .6 + .45, HOLD[(j + 1) % HOLD.length], `${j + 1}/${N}`]);
EV.push([PB, -1, 'kalkin']);
// Adım eşlemesi: [başlangıç, adım]; 8.6–PA arası "oyun sürüyor" (adım 3 yeniden)
const PH = [[0, 0], [2.2, 1], [4.4, 2], [7.6, 3], [8.6, 2], [PA, 4], [SONRA, 5]];
const RENK = ['#0b9e9e', '#e8475f', '#3d6fd8', '#f2a516', '#7b4bc4', '#2fa84f', '#ff7a2b', '#d63e9a', '#24366b', '#9a6a34'];
const SAC = ['#2b1d14', '#5a3a1e', '#1b1b1b', '#b0702a', '#3a2418', '#1b1b1b', '#6b3f1f', '#2b1d14', '#c08a3e', '#1b1b1b'];
// Üstten çocuk: omuzlar (forma rengi), eller, baş, saç
const kid = TZ.kid ? TZ.kid : (x, y, i, thr = false, win = false) => `<g transform="translate(${x} ${y}) scale(1.3)"><ellipse cx="3" cy="6" rx="17" ry="12" fill="#000" opacity=".2"/>${win ? '<circle r="27" fill="none" stroke="var(--ball)" stroke-width="5"/>' : ''}${thr ? '<circle r="23" fill="none" stroke="var(--or)" stroke-width="4" stroke-dasharray="7 5"/>' : ''}<circle cx="-17" cy="3" r="4.5" fill="#f1c7a0" stroke="#c99b75"/><circle cx="17" cy="3" r="4.5" fill="#f1c7a0" stroke="#c99b75"/><ellipse rx="16" ry="11" fill="${RENK[i]}" stroke="#fff" stroke-width="2"/><circle r="8" fill="#f1c7a0"/><path d="M-8 1A8 8 0 0 1 8 1Q8 -3 4 -5Q0 -2 -8 1Z" fill="${SAC[i]}"/><path d="M-8 1A8 8 0 0 1 8 1" fill="none" stroke="${SAC[i]}" stroke-width="3"/></g>`;
// Mantar: şapka kırmızı, sapta oturan çocuğun forma rengi
const shroom = TZ.shroom ? TZ.shroom : (x, y, s = 1, i = 0) => `<g transform="translate(${x} ${y}) scale(${1.25 * s})"><ellipse cx="2" cy="12" rx="18" ry="6" fill="#000" opacity=".2"/><rect x="-7" y="-2" width="14" height="14" rx="5" fill="#f6ead3" stroke="#c9b28f" stroke-width="1.5"/><rect x="-7" y="5" width="14" height="4" fill="${RENK[i]}"/><path d="M-20 2 A20 17 0 0 1 20 2 Z" fill="#d2553a"/><path d="M-20 2 A20 17 0 0 1 20 2" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><circle cx="-8" cy="-6" r="3.2" fill="#fff"/><circle cx="5" cy="-10" r="2.6" fill="#fff"/><circle cx="11" cy="-3" r="2.2" fill="#fff"/></g>`;
const burst = TZ.burst ? TZ.burst : (x, y, k) => { let d = ''; for (let a = 0; a < 8; a++) { const r = a * Math.PI / 4, r1 = 18 + 14 * k, r2 = 26 + 22 * k; d += `M${(x + Math.cos(r) * r1).toFixed(1)} ${(y + Math.sin(r) * r1).toFixed(1)}L${(x + Math.cos(r) * r2).toFixed(1)} ${(y + Math.sin(r) * r2).toFixed(1)}`; } return `<path d="${d}" stroke="var(--ball)" stroke-width="4" stroke-linecap="round" opacity="${1 - k}"/>`; };
const ball = TZ.ball ? TZ.ball : (x, y, s = 1, op = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><circle r="8" fill="var(--ball)" stroke="#b8860b" stroke-width="1.5"/><path d="M-8 0Q0 -5 8 0M0 -8Q-4 0 0 8" stroke="#b8860b" stroke-width="1.2" fill="none"/></g>`;
// Dünya: oynanan yarı saha x 40–960 (orta çizgi x=40), diğer yarı aynalı x -880–40; kamera girişte tüm sahayı gösterip bu yarıya yaklaşır
let floor = ''; for (let x = -920; x < 1000; x += 46) floor += `<rect x="${x}" y="-120" width="2" height="840" fill="var(--plank)"/>`;
const yari = '<path d="M960 60H800A330 230 0 0 0 800 520H960"/><rect x="700" y="215" width="260" height="150"/><circle cx="700" cy="290" r="75" stroke-dasharray="10 8"/><line x1="905" y1="258" x2="905" y2="322" stroke-width="6"/><circle cx="880" cy="290" r="14" stroke="var(--or)"/>';
floor += `<g fill="none" stroke="var(--line)" stroke-width="4"><rect x="-880" y="30" width="1840" height="520" rx="4"/><line x1="40" y1="30" x2="40" y2="550"/><circle cx="40" cy="290" r="70"/>${yari}<g transform="translate(80 0) scale(-1 1)">${yari}</g></g>`;
if (TZ.floor) floor = TZ.floor(floor);
const INTRO = 2.2, ease = u => u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
const kamera = T => { const u = ease(Math.max(0, Math.min(1, (T - .6) / 1.4))), k = .5 + .5 * u; return { k, tx: 480 * (1 - u), ty: 155 * (1 - u), u }; };
let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0;
$('scrub').max = LEN + INTRO;
if (!play) tNow = INTRO + PA + 1.5;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = q0; play = false; }
function draw() {
  const T0 = Math.max(0, tNow - INTRO), tt = T0; let h = '', up = 0;
  const c = kamera(tNow); $('cam').setAttribute('transform', `translate(${c.tx.toFixed(1)} ${c.ty.toFixed(1)}) scale(${c.k.toFixed(4)})`);
  if (c.u < 1) h += `<rect x="40" y="30" width="920" height="520" fill="none" stroke="var(--tq)" stroke-width="10" opacity="${(1 - c.u).toFixed(2)}"/>`;
  const thrower = T0 >= PA && T0 < PB ? null : (B.find(g => tt < g.b) || {}).h;
  const S = P.map((_, i) => st(i, tt));
  if (tt > 7.55 && tt < 8.4) { const a = S[2], b = S[5]; h += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#d2553a" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>`; }
  if (tt > 2.6 && tt < 4.6) [[505, '1', 2.8], [520, '2', 3.2], [535, '3', 3.6]].forEach(([x, n, a]) => { if (tt >= a) h += `<text class="sm" x="${X(x)}" y="330" text-anchor="middle" style="fill:var(--or);opacity:1">${n}</text>`; });
  if (TZ.yol) h += TZ.yol(tt, st, P.length, RENK, ballTau, BEND);
  S.forEach((s, i) => {
    if (s.m) h += shroom(s.x, s.y, s.since < .3 ? .4 + 2 * s.since : 1, i);
    else { up++; const pop = s.since < .3 && tt > 1 ? 1.3 - s.since : 1; h += `<g transform="translate(${s.x} ${s.y}) scale(${pop}) translate(${-s.x} ${-s.y})">${kid(s.x, s.y, i, thrower === i && !S[i].m, i === W && tt >= KAZAN)}</g>`; }
  });
  h += `<g transform="translate(500 572)"><rect x="-46" y="-14" width="92" height="28" rx="14" fill="var(--bg)" opacity=".85"/><text class="sm" text-anchor="middle" y="6">${e(t('ogretmen'))}</text></g>`;
  for (const [a, p, k] of EV) if ((k === 'vuruldu' || k === 'ebelendi') && T0 >= a && T0 < a + .5) h += burst(S[p].x, S[p].y, (T0 - a) / .5);
  if (tt < BEND && ballTau(T0).z > 0) for (let k = 1; k <= 6; k++) { const b = ballTau(T0 - k * .04); if (b.z > 0) h += `<circle cx="${b.p[0]}" cy="${b.p[1]}" r="${7 - k}" fill="var(--ball)" opacity="${.5 - k * .07}"/>`; }
  if (tt < BEND) { const b = ballTau(T0); h += ball(b.p[0], b.p[1], 1 + .5 * b.z, tt > BEND - .4 ? (BEND - tt) / .4 : 1); }
  for (const [a, p, k] of EV) if (T0 >= a && T0 < a + (k.includes('/') ? .55 : 1.3)) {
    const lab = k.includes('/') ? k : t(k), pos = p < 0 ? [X(760), 250] : [S[p].x, S[p].y + (k.includes('/') ? 48 : -34)];
    h += `<text class="lbl" x="${pos[0]}" y="${pos[1]}" text-anchor="middle" style="fill:${k === 'kazandi' || k === 'kalkin' || k === 'serbest' ? 'var(--tq)' : k.includes('/') ? 'var(--or)' : '#d2553a'}">${e(lab)}</text>`;
  }
  if (tt >= KAZAN) h += `<text class="lbl" x="${S[W].x}" y="${S[W].y + 52}" text-anchor="middle" style="fill:var(--tq);font-size:26px">${e(t('kazandi'))}</text>`;
  if (tt >= SONRA && tt < SONRA + 3) h += `<g transform="translate(500 70)"><rect x="-90" y="-22" width="180" height="40" rx="20" fill="var(--ink)" opacity=".8"/><text class="lbl" text-anchor="middle" y="6" style="fill:var(--bg)">${e(t('sonra'))}</text></g>`;
  $('dyn').innerHTML = h;
  let ph = 0; PH.forEach(([a, i]) => { if (T0 >= a) ph = i; });
  const msg = tNow < INTRO ? t('kamera') : T0 >= PA && T0 < PB ? t('pasDevam') : T0 >= 8.6 && T0 < PA ? t('devam').replace('{m}', P.length - up) : t('durum')[ph].replace('{n}', N); if ($('status').textContent !== msg) $('status').textContent = msg;
  const sc = `<span class="t">${e(t('ayakta'))} ${up}</span> · <span style="color:#d2553a">${e(t('mantar'))} ${P.length - up}</span>`;
  if ($('score').innerHTML !== sc) $('score').innerHTML = sc;
  [...$('steps').children].forEach((li, i) => li.classList.toggle('on', i === ph));
  $('scrub').value = tNow;
}
function etiketler() {
  $('play').textContent = play ? t('durdur') : t('oynat');
  $('spd').textContent = `${t('hiz')} ${String(sp).replace('.', Dil.dil === 'en' ? '.' : ',')}×`;
  $('scrub').setAttribute('aria-label', t('zaman'));
  $('svg').setAttribute('aria-label', t('sahne'));
}
const jump = i => { tNow = INTRO + (i === 5 ? KAZAN + .2 : i === 0 ? 0 : PH.find(x => x[1] === i)[0] + .05); };
function dilDegisti() {
  $('st').innerHTML = floor;
  $('steps').innerHTML = t('adim').map(([b, s]) => `<li tabindex="0"><div><b>${e(b)}</b><span>${e(s.replace('{n}', N))}</span></div></li>`).join('');
  [...$('steps').children].forEach((li, i) => { li.onclick = () => jump(i); li.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); jump(i); } }; });
  etiketler(); draw();
}
function loop(ms) { const dt = last ? Math.min(.1, (ms - last) / 1000) : 0; last = ms; if (play) { tNow += dt * sp; if (tNow > LEN + INTRO) tNow = 0; } draw(); requestAnimationFrame(loop); }
$('play').onclick = () => { play = !play; etiketler(); };
const SP = [1, 2, .5]; $('spd').onclick = () => { sp = SP[(SP.indexOf(sp) + 1) % 3]; etiketler(); };
$('scrub').oninput = ev => { tNow = +ev.target.value; };
Dil.basla(METIN, dilDegisti);
requestAnimationFrame(loop);
}
