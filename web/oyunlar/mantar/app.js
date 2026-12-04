{
const METIN = {
  tr: {
    sekme: 'Mantar · Çember', aciklama: 'Mantar oyunu nasıl oynanır: vurulan oturup mantar olur, animasyonlu anlatım.',
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Mantar nasıl oynanır?',
    giris: 'Herkes kendi için oynar. Topu kapan atıcı olur, vurduğu oyuncu yere oturup mantar olur. Mantarlar oturdukları yerden ebeleyebilir, topu ele geçirip aralarında paslaşırsa hepsi ayağa kalkar. Ayakta kalan son oyuncu kazanır.',
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: 'Mantar oyununun salondan üstten animasyonu',
    ayakta: 'Ayakta', mantar: 'Mantar',
    ogretmen: 'öğretmen', kapti: 'Topu kaptı', vuruldu: 'Vuruldu!', ebelendi: 'Ebelendi!', mantarTop: 'Mantar topu aldı', kalkin: 'Hepsi kalkıyor!', sonra: 'Bir süre sonra…', kazandi: 'Kazandı!',
    adim: [
      ['Dağılın, top ortaya', 'Oyuncular salona dağılır. Öğretmen sünger topu ortaya atar, herkes topa koşabilir.'],
      ['Topu kapan atıcı olur', 'Atıcı topla en fazla 3 adım atar ve istediği oyuncuya atar. Hedef dizden aşağısı.'],
      ['Vurulan mantar olur', 'Top değen oyuncu olduğu yere oturur: artık mantardır. Boşta kalan topu ayaktaki herkes kapabilir.'],
      ['Mantar oturarak ebeler', 'Mantar yerinden kalkmadan, yanından geçen oyuncuya dokunabilir. Dokunulan da oturur.'],
      ['Mantarlar paslaşırsa kalkar', 'Mantar boşta kalan topu alırsa mantarlar aralarında paslaşır. Araya girilmeden {n} pas yaparlarsa hepsi kalkar. Pas sayısı sınıf seviyesine göre 5–8.'],
      ['Son ayakta kalan kazanır', 'Herkes mantar olunca ayakta kalan tek oyuncu turu kazanır, yeni tur başlar.']
    ],
    durum: ['Öğretmen topu ortaya atıyor. En yakındaki oyuncular topa koşuyor.', 'Topu kapan atıcı oldu: 1, 2, 3 adım… ve dizden aşağı atış.', 'Vurulan oyuncu oturdu, mantar oldu. Boştaki topu başka bir oyuncu kapıp atıyor.', 'Topa koşan oyuncu mantarın yanından geçti: mantar oturduğu yerden dokundu, o da mantar oldu.', 'Mantar boştaki topu aldı ve paslaşıyorlar. Ayaktaki oyuncu araya giremedi: {n} pas tamamlandı, hepsi kalkıyor!', 'Oyun böyle sürer. Herkes mantar olunca ayakta kalan son oyuncu kazanır.'],
    bilgi: 'Kurallar ve öneriler', kurulumB: 'Kurulum', yorumB: 'Ayrıntılar', uyarlaB: 'Derse uyarlama',
    kurulum: ['4–8. sınıf (9–14 yaş) için önerilir', '1 sünger top, salon ya da bahçe', 'Bütün sınıf birlikte oynar, takım yok', 'Başlangıç: öğretmen topu ortaya atar'],
    yorum: ['Atıcı topla en fazla 3 adım atar', 'Güvenli hedef konuşulur: dizden aşağı', 'Mantar yerinden kalkamaz ama uzanıp dokunabilir', 'Pas sayısı sınıf seviyesine göre 5 ile 8 arasında seçilir: küçük sınıflarda 5, büyüklerde 8', 'Mantarların pası ayaktaki biri tarafından kapılırsa sayım bozulur, mantarlar oturmaya devam eder'],
    uyarla: ['Kalabalık sınıfta 2 top kullanın', 'Pas sayısını sınıfa göre ayarlayın: mantarlar çok çabuk kalkıyorsa artırın, hiç kalkamıyorsa azaltın', 'Küçük yaşlarda alanı daraltın, topu yalnız yuvarlayarak atın', 'Turu uzatmamak için süre koyun: süre bitince ayakta kalanlar kazanır'],
    not: 'Kurallar PhysEdGames’in “Mushroom Ball” oyunundan (fikir: Eric Grohs) alınmıştır. 5–8 pas kuralı bizim okul uyarlamamızdır.', pasEt: 'Kalkmak için pas'
  },
  en: {
    sekme: 'Mushroom Ball · Çember', aciklama: 'How to play Mushroom Ball: get hit and you sit down as a mushroom, explained with an animation.',
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play Mushroom Ball',
    giris: 'Everyone plays for themselves. Whoever grabs the ball becomes the thrower, and anyone they hit sits down as a mushroom. Mushrooms can tag from where they sit, and if they get the ball and pass it among themselves, they all stand up. The last player standing wins.',
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time', sahne: 'Top-down animation of a Mushroom Ball game in a gym',
    ayakta: 'Standing', mantar: 'Mushrooms',
    ogretmen: 'teacher', kapti: 'Got the ball', vuruldu: 'Hit!', ebelendi: 'Tagged!', mantarTop: 'A mushroom has the ball', kalkin: 'All stand up!', sonra: 'Some time later…', kazandi: 'Winner!',
    adim: [
      ['Spread out, toss-in', 'Players spread around the gym. The teacher tosses the foam ball into the middle and anyone can go for it.'],
      ['Whoever gets it throws', 'The thrower may take up to 3 steps, then throws at any player. Aim below the knee.'],
      ['Hit? You are a mushroom', 'A player who is hit sits down on the spot: now a mushroom. Any standing player can pick up the loose ball.'],
      ['Mushrooms tag sitting down', 'Without getting up, a mushroom can tag a player who passes close by. That player sits down too.'],
      ['Pass it round to stand up', 'If a mushroom gets a loose ball, the mushrooms pass it among themselves. {n} passes without an interception and they all stand up. Choose 5–8 passes by grade level.'],
      ['Last one standing wins', 'When everyone else is a mushroom, the last player standing wins and a new round starts.']
    ],
    durum: ['The teacher tosses the ball in. The nearest players run for it.', 'The player who got it is the thrower: 1, 2, 3 steps… and a throw below the knee.', 'The player who was hit sits down as a mushroom. Another player grabs the loose ball and throws.', 'A player runs past a mushroom: the mushroom tags from where it sits, and that player becomes a mushroom too.', 'A mushroom got the loose ball and they pass it round. The standing player is too late to intercept: {n} passes done, and they all stand up!', 'Play goes on like this. When everyone else is a mushroom, the last player standing wins.'],
    bilgi: 'Rules and tips', kurulumB: 'Setup', yorumB: 'Details', uyarlaB: 'Adapting it for class',
    kurulum: ['Suggested for grades 4–8 (ages 9–14)', '1 foam ball, gym or field', 'The whole class plays together, no teams', 'Start: the teacher tosses the ball in'],
    yorum: ['The thrower may take up to 3 steps with the ball', 'Agree on safe targets: below the knee', 'A mushroom cannot move, but may reach out to tag', 'The number of passes is set between 5 and 8 by grade level: 5 for younger classes, 8 for older ones', 'If a standing player intercepts a pass, the count is broken and the mushrooms stay down'],
    uyarla: ['Use 2 balls with a big class', 'Tune the pass count to the class: raise it if mushrooms get up too easily, lower it if they never do', 'With younger children, shrink the area and roll the ball only', 'Set a time limit: everyone still standing at the end wins'],
    not: 'Rules from “Mushroom Ball” on PhysEdGames (game idea by Eric Grohs). The 5–8 pass rule is our school adaptation.', pasEt: 'Passes to stand up'
  },
  fr: {
    sekme: 'Balle champignon · Çember', aciklama: "Comment jouer à la balle champignon : touché, on s'assoit en champignon. Expliqué en animation.",
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember : une application de gestion de classe',
    baslik: 'Comment jouer à la balle champignon ?',
    giris: "Chacun joue pour soi. Celui qui attrape le ballon devient tireur, et le joueur touché s'assoit : c'est un champignon. Les champignons peuvent toucher sans se lever, et s'ils récupèrent le ballon et se le passent, ils se relèvent tous. Le dernier debout gagne.",
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps', sahne: 'Animation vue de dessus d’une partie de balle champignon',
    ayakta: 'Debout', mantar: 'Champignons',
    ogretmen: 'enseignant', kapti: 'A le ballon', vuruldu: 'Touché !', ebelendi: 'Attrapé !', mantarTop: 'Un champignon a le ballon', kalkin: 'Tous debout !', sonra: 'Un peu plus tard…', kazandi: 'Gagné !',
    adim: [
      ['Dispersion, lancer au centre', "Les joueurs se dispersent dans le gymnase. L'enseignant lance le ballon en mousse au centre, tout le monde peut aller le chercher."],
      ['Qui l’attrape devient tireur', 'Le tireur peut faire 3 pas au maximum, puis il tire sur le joueur de son choix. On vise sous le genou.'],
      ['Touché ? Champignon !', "Le joueur touché s'assoit sur place : c'est un champignon. Tout joueur debout peut ramasser le ballon libre."],
      ['Le champignon touche assis', "Sans se lever, le champignon peut toucher un joueur qui passe près de lui. Ce joueur s'assoit à son tour."],
      ['Des passes pour se relever', "Si un champignon récupère un ballon libre, les champignons se font des passes. Après {n} passes sans interception, ils se relèvent tous. De 5 à 8 passes selon le niveau."],
      ['Le dernier debout gagne', 'Quand tous les autres sont des champignons, le dernier joueur debout gagne et une nouvelle manche commence.']
    ],
    durum: ["L'enseignant lance le ballon au centre. Les joueurs les plus proches courent le chercher.", 'Celui qui l’a attrapé est le tireur : 1, 2, 3 pas… et un tir sous le genou.', "Le joueur touché s'assoit : c'est un champignon. Un autre joueur ramasse le ballon libre et tire.", "Un joueur passe près d'un champignon : le champignon le touche sans se lever, il devient champignon lui aussi.", "Un champignon a récupéré le ballon et ils se font des passes. Le joueur debout arrive trop tard : {n} passes réussies, ils se relèvent tous !", 'Le jeu continue ainsi. Quand tous les autres sont des champignons, le dernier debout gagne.'],
    bilgi: 'Règles et conseils', kurulumB: 'Mise en place', yorumB: 'Détails', uyarlaB: 'Adapter en classe',
    kurulum: ['Conseillé de 9 à 14 ans', '1 ballon en mousse, gymnase ou terrain', 'Toute la classe joue ensemble, sans équipes', "Départ : l'enseignant lance le ballon au centre"],
    yorum: ['Le tireur fait 3 pas au maximum avec le ballon', 'On convient des zones sûres : sous le genou', 'Un champignon ne bouge pas, mais peut tendre le bras pour toucher', 'Le nombre de passes se choisit entre 5 et 8 selon le niveau : 5 pour les plus jeunes, 8 pour les plus grands', "Si un joueur debout intercepte une passe, le compte est rompu et les champignons restent assis"],
    uyarla: ['Avec une grande classe, 2 ballons', 'Adapter le nombre de passes : l’augmenter si les champignons se relèvent trop vite, le baisser s’ils n’y arrivent jamais', 'Avec les plus jeunes, réduire l’espace et faire rouler le ballon', 'Fixer une durée : ceux encore debout à la fin gagnent'],
    not: "Règles tirées de « Mushroom Ball » sur PhysEdGames (idée d'Eric Grohs). La règle des 5 à 8 passes est notre adaptation.", pasEt: 'Passes pour se relever'
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
// Oyuncu anahtar kareleri: [zaman, x, y, mantar(1)/ayakta(0)]
const P = [
  [[0,430,250,0],[1.6,470,290,0],[2.2,488,300,0],[2.6,488,300,0],[2.8,505,300,0],[3,505,300,0],[3.2,520,300,0],[3.4,520,300,0],[3.6,535,300,0],[12,520,280,0],[13,520,280,1]],
  [[0,580,360,0],[1.6,525,325,0],[2.4,545,350,0],[5,585,400,0],[12,595,405,0],[13.4,595,405,1]],
  [[0,700,380,0],[4.4,700,380,1],[11.2,700,380,0],[12,690,390,0],[13.8,690,390,1]],
  [[0,780,240,0],[4.4,775,260,0],[5.4,752,412,0],[6.2,752,412,0],[9,790,300,0],[12,790,300,0],[14.2,790,300,1]],
  [[0,860,470,0],[6.7,860,470,1],[11.2,860,470,0],[12,850,460,0],[14.6,850,460,1]],
  [[0,600,190,0],[6.9,620,230,0],[7.9,660,330,0],[7.95,660,330,1],[11.2,660,330,0],[12,640,320,0],[15,640,320,1]],
  [[0,300,420,0],[8.8,560,430,0],[10.4,745,445,0],[12,740,440,0],[15.4,740,440,1]],
  [[0,220,200,0],[12,240,220,0],[16,320,240,0]],
  [[0,380,500,0],[12,400,470,0],[15.8,400,470,1]],
  [[0,150,350,0],[12,170,330,0],[12.6,170,330,1]]
];
const st = (p, tt) => { const k = P[p]; let i = 0; while (i < k.length - 1 && k[i + 1][0] <= tt) i++; const a = k[i], b = k[i + 1];
  if (!b) return { x: a[1], y: a[2], m: a[3], since: tt - a[0] };
  const u = (tt - a[0]) / (b[0] - a[0]); let j = i; while (j > 0 && k[j - 1][3] === a[3]) j--;
  return { x: a[1] + (b[1] - a[1]) * u, y: a[2] + (b[2] - a[2]) * u, m: a[3], since: tt - k[j][0] }; };
const hand = (p, tt) => { const s = st(p, tt); return s.m ? [s.x + 20, s.y - 2] : [s.x + 13, s.y - 11]; };
// Top: tutma (h), uçuş (f), yuvarlanma/boşta (r)
const B = [
  { a: 0, b: 1.5, f: [[500, 585], [492, 300]], arc: 90 },
  { a: 1.5, b: 2.2, r: [[492, 300], [494, 300]] },
  { a: 2.2, b: 3.8, h: 0 },
  { a: 3.8, b: 4.4, f: [null, [700, 392]], arc: 20 },
  { a: 4.4, b: 5.4, r: [[700, 392], [752, 425]] },
  { a: 5.4, b: 6.2, h: 3 },
  { a: 6.2, b: 6.7, f: [null, [860, 482]], arc: 20 },
  { a: 6.7, b: 7.6, r: [[860, 482], [885, 500]] },
  { a: 7.6, b: 9, r: [[885, 500], [885, 500]] },
  { a: 9, b: 9.4, h: 4 },
  { a: 9.4, b: 9.9, f: [null, [720, 378]], arc: 40 },
  { a: 9.9, b: 10.3, h: 2 },
  { a: 10.3, b: 10.7, f: [null, [680, 328]], arc: 30 },
  { a: 10.7, b: 11.4, h: 5 },
  { a: 11.4, b: 12.2, f: [null, [520, 420]], arc: 60 },
  { a: 12.2, b: 13.2, r: [[520, 420], [545, 432]] }
];
const ballAt = tt => { const g = B.find(g => tt < g.b) || B[B.length - 1], u = Math.max(0, Math.min(1, (tt - g.a) / (g.b - g.a)));
  if (g.h != null) return { p: hand(g.h, tt), z: 0 };
  if (g.r) return { p: [g.r[0][0] + (g.r[1][0] - g.r[0][0]) * u, g.r[0][1] + (g.r[1][1] - g.r[0][1]) * u], z: 0 };
  const a = g.f[0] || hand(B[B.indexOf(g) - 1].h, g.a), b = g.f[1];
  return { p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - g.arc * 4 * u * (1 - u)], z: 4 * u * (1 - u) }; };
// Pas evresi: özgün zamanda 9–11.2; ekranda N pasa göre uzar (D saniye)
const PA = 9, PB = 11.2, HOLD = [4, 2, 5];
let N = 5; try { const v = +localStorage.getItem('mantar-pas'); if (v >= 5 && v <= 8) N = v; } catch (x) {}
let D, LEN, EV, STEP;
const orig = x => x < PA ? x : x < PA + D ? PA + (x - PA) * (PB - PA) / D : x - D + (PB - PA);
const tau = a => a < PA ? a : a >= PB ? a - (PB - PA) + D : PA + (a - PA) * D / (PB - PA);
function setN(n) {
  N = n; D = .4 + N * .6; LEN = tau(20);
  B[13].h = HOLD[N % 3];
  EV = [[2.2, 0, 'kapti'], [4.4, 2, 'vuruldu'], [6.7, 4, 'vuruldu'], [7.95, 5, 'ebelendi'], [PA, 4, 'mantarTop']];
  for (let j = 0; j < N; j++) EV.push([PA + .4 + j * .6 + .45, HOLD[(j + 1) % 3], `${j + 1}/${N}`]);
  EV.push([PA + D, -1, 'kalkin']);
  STEP = [0, 2.2, 4.4, 7.6, PA, tau(12.4)];
  $('scrub').max = LEN;
}
const ballTau = x => { if (x < PA || x >= PA + D) return ballAt(orig(x)); const u = x - PA, o = orig(x);
  if (u < .4) return { p: hand(4, o), z: 0 };
  const j = Math.floor((u - .4) / .6), r = (u - .4) - j * .6, a = HOLD[j % 3], b = HOLD[(j + 1) % 3];
  if (r >= .45) return { p: hand(b, o), z: 0 };
  const k = r / .45, A = hand(a, o), Bp = hand(b, o); return { p: [A[0] + (Bp[0] - A[0]) * k, A[1] + (Bp[1] - A[1]) * k - 35 * 4 * k * (1 - k)], z: 4 * k * (1 - k) }; };
const RENK = ['#0b9e9e', '#e8475f', '#3d6fd8', '#f2a516', '#7b4bc4', '#2fa84f', '#ff7a2b', '#d63e9a', '#24366b', '#9a6a34'];
const SAC = ['#2b1d14', '#5a3a1e', '#1b1b1b', '#b0702a', '#3a2418', '#1b1b1b', '#6b3f1f', '#2b1d14', '#c08a3e', '#1b1b1b'];
// Üstten çocuk: omuzlar (forma rengi), eller, baş, saç
const kid = (x, y, i, thr = false, win = false) => `<g transform="translate(${x} ${y}) scale(1.3)"><ellipse cx="3" cy="6" rx="17" ry="12" fill="#000" opacity=".2"/>${win ? '<circle r="27" fill="none" stroke="var(--ball)" stroke-width="5"/>' : ''}${thr ? '<circle r="23" fill="none" stroke="var(--or)" stroke-width="4" stroke-dasharray="7 5"/>' : ''}<circle cx="-17" cy="3" r="4.5" fill="#f1c7a0" stroke="#c99b75"/><circle cx="17" cy="3" r="4.5" fill="#f1c7a0" stroke="#c99b75"/><ellipse rx="16" ry="11" fill="${RENK[i]}" stroke="#fff" stroke-width="2"/><circle r="8" fill="#f1c7a0"/><path d="M-8 1A8 8 0 0 1 8 1Q8 -3 4 -5Q0 -2 -8 1Z" fill="${SAC[i]}"/><path d="M-8 1A8 8 0 0 1 8 1" fill="none" stroke="${SAC[i]}" stroke-width="3"/></g>`;
// Mantar: şapka kırmızı, sapta oturan çocuğun forma rengi
const shroom = (x, y, s = 1, i = 0) => `<g transform="translate(${x} ${y}) scale(${1.25 * s})"><ellipse cx="2" cy="12" rx="18" ry="6" fill="#000" opacity=".2"/><rect x="-7" y="-2" width="14" height="14" rx="5" fill="#f6ead3" stroke="#c9b28f" stroke-width="1.5"/><rect x="-7" y="5" width="14" height="4" fill="${RENK[i]}"/><path d="M-20 2 A20 17 0 0 1 20 2 Z" fill="#d2553a"/><path d="M-20 2 A20 17 0 0 1 20 2" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><circle cx="-8" cy="-6" r="3.2" fill="#fff"/><circle cx="5" cy="-10" r="2.6" fill="#fff"/><circle cx="11" cy="-3" r="2.2" fill="#fff"/></g>`;
const burst = (x, y, k) => { let d = ''; for (let a = 0; a < 8; a++) { const r = a * Math.PI / 4, r1 = 18 + 14 * k, r2 = 26 + 22 * k; d += `M${(x + Math.cos(r) * r1).toFixed(1)} ${(y + Math.sin(r) * r1).toFixed(1)}L${(x + Math.cos(r) * r2).toFixed(1)} ${(y + Math.sin(r) * r2).toFixed(1)}`; } return `<path d="${d}" stroke="var(--ball)" stroke-width="4" stroke-linecap="round" opacity="${1 - k}"/>`; };
const ball = (x, y, s = 1, op = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><circle r="8" fill="var(--ball)" stroke="#b8860b" stroke-width="1.5"/><path d="M-8 0Q0 -5 8 0M0 -8Q-4 0 0 8" stroke="#b8860b" stroke-width="1.2" fill="none"/></g>`;
let floor = ''; for (let x = 0; x < 1000; x += 46) floor += `<rect x="${x}" y="0" width="2" height="600" fill="var(--plank)"/>`;
floor += '<g fill="none" stroke="var(--line)" stroke-width="4"><rect x="40" y="30" width="920" height="520" rx="4"/><line x1="500" y1="30" x2="500" y2="550"/><circle cx="500" cy="290" r="70"/></g>';

let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0;
setN(N);
if (!play) tNow = PA + 1.5;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = q0; play = false; }
function draw() {
  const T0 = tNow, tt = orig(T0); let h = '', up = 0;
  const thrower = (B.find(g => tt < g.b) || {}).h;
  const S = P.map((_, i) => st(i, tt));
  if (tt > 7.55 && tt < 8.4) { const a = S[2], b = S[5]; h += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#d2553a" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>`; }
  if (tt > 2.6 && tt < 4.6) [[505, '1', 2.8], [520, '2', 3.2], [535, '3', 3.6]].forEach(([x, n, a]) => { if (tt >= a) h += `<text class="sm" x="${x}" y="330" text-anchor="middle" style="fill:var(--or);opacity:1">${n}</text>`; });
  S.forEach((s, i) => {
    if (s.m) h += shroom(s.x, s.y, s.since < .3 ? .4 + 2 * s.since : 1, i);
    else { up++; const pop = s.since < .3 && tt > 1 ? 1.3 - s.since : 1; h += `<g transform="translate(${s.x} ${s.y}) scale(${pop}) translate(${-s.x} ${-s.y})">${kid(s.x, s.y, i, thrower === i && !S[i].m, i === 7 && tt >= 16)}</g>`; }
  });
  h += `<g transform="translate(500 572)"><rect x="-46" y="-14" width="92" height="28" rx="14" fill="var(--bg)" opacity=".85"/><text class="sm" text-anchor="middle" y="6">${e(t('ogretmen'))}</text></g>`;
  for (const [a, p, k] of EV) if ((k === 'vuruldu' || k === 'ebelendi') && T0 >= a && T0 < a + .5) h += burst(S[p].x, S[p].y, (T0 - a) / .5);
  if (tt < 13.2 && ballTau(T0).z > 0) for (let k = 1; k <= 6; k++) { const b = ballTau(T0 - k * .04); if (b.z > 0) h += `<circle cx="${b.p[0]}" cy="${b.p[1]}" r="${7 - k}" fill="var(--ball)" opacity="${.5 - k * .07}"/>`; }
  if (tt < 13.2) { const b = ballTau(T0); h += ball(b.p[0], b.p[1], 1 + .5 * b.z, tt > 12.8 ? (13.2 - tt) / .4 : 1); }
  for (const [a, p, k] of EV) if (T0 >= a && T0 < a + (k.includes('/') ? .55 : 1.3)) {
    const lab = k.includes('/') ? k : t(k), pos = p < 0 ? [760, 250] : [S[p].x, S[p].y + (k.includes('/') ? 48 : -34)];
    h += `<text class="lbl" x="${pos[0]}" y="${pos[1]}" text-anchor="middle" style="fill:${k === 'kazandi' || k === 'kalkin' ? 'var(--tq)' : k.includes('/') ? 'var(--or)' : '#d2553a'}">${e(lab)}</text>`;
  }
  if (tt >= 16) h += `<text class="lbl" x="${S[7].x}" y="${S[7].y + 52}" text-anchor="middle" style="fill:var(--tq);font-size:26px">${e(t('kazandi'))}</text>`;
  if (tt >= 12.4 && tt < 15.4) h += `<g transform="translate(500 70)"><rect x="-90" y="-22" width="180" height="40" rx="20" fill="var(--ink)" opacity=".8"/><text class="lbl" text-anchor="middle" y="6" style="fill:var(--bg)">${e(t('sonra'))}</text></g>`;
  $('dyn').innerHTML = h;
  let ph = 0; STEP.forEach((s, i) => { if (T0 >= s) ph = i; });
  const msg = t('durum')[ph].replace('{n}', N); if ($('status').textContent !== msg) $('status').textContent = msg;
  const sc = `<span class="t">${e(t('ayakta'))} ${up}</span> · <span style="color:#d2553a">${e(t('mantar'))} ${P.length - up}</span>`;
  if ($('score').innerHTML !== sc) $('score').innerHTML = sc;
  [...$('steps').children].forEach((li, i) => li.classList.toggle('on', i === ph));
  $('scrub').value = T0;
}
function etiketler() {
  $('play').textContent = play ? t('durdur') : t('oynat');
  $('spd').textContent = `${t('hiz')} ${String(sp).replace('.', Dil.dil === 'en' ? '.' : ',')}×`;
  $('scrub').setAttribute('aria-label', t('zaman'));
  $('svg').setAttribute('aria-label', t('sahne'));
}
const jump = i => { tNow = i === 5 ? tau(16.3) : STEP[i] + .05; };
function dilDegisti() {
  $('st').innerHTML = floor;
  $('steps').innerHTML = t('adim').map(([b, s]) => `<li tabindex="0"><div><b>${e(b)}</b><span>${e(s.replace('{n}', N))}</span></div></li>`).join('');
  [...$('steps').children].forEach((li, i) => { li.onclick = () => jump(i); li.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); jump(i); } }; });
  $('pasEt').textContent = t('pasEt');
  $('pas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === N));
  etiketler(); draw();
}
function loop(ms) { const dt = last ? Math.min(.1, (ms - last) / 1000) : 0; last = ms; if (play) { tNow += dt * sp; if (tNow > LEN) tNow = 0; } draw(); requestAnimationFrame(loop); }
$('play').onclick = () => { play = !play; etiketler(); };
const SP = [1, 2, .5]; $('spd').onclick = () => { sp = SP[(SP.indexOf(sp) + 1) % 3]; etiketler(); };
$('scrub').oninput = ev => { tNow = +ev.target.value; };
$('pas').innerHTML = [5, 6, 7, 8].map(n => `<button type="button" data-n="${n}">${n}</button>`).join('');
$('pas').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const old = tNow >= PA + D ? tNow - D : null; setN(+b.dataset.n); if (old != null) tNow = old + D; try { localStorage.setItem('mantar-pas', N); } catch (x) {} dilDegisti(); };
Dil.basla(METIN, dilDegisti);
requestAnimationFrame(loop);
}
