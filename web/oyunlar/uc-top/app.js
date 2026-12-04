{
const METIN = {
  tr: {
    sekme: 'Üç Top · Çember', aciklama: 'Üç Top nasıl oynanır: üç topla herkes tek başına; vurulan dışarı çıkar, dışarıdan vurarak ya da ebeleyerek geri girer.',
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Üç Top nasıl oynanır?',
    giris: 'Herkesin tek başına oynadığı, üç toplu bir yakar top. Vurulan sahadan çıkar ama oyundan çıkmaz: dışarı kaçan topla içeridekini vurursa ya da kenara yaklaşanı ebelerse yer değiştirip geri girer. Sahada kalan son oyuncu kazanır.',
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: 'Üç Top oyununun salondan üstten animasyonu',
    sahada: 'Sahada', disarida: 'Dışarıda', disAlan: 'Dışarıdakiler saha çevresinde bekler, sahaya basmaz',
    basla: 'Düdük: herkes sahaya!', vuruldu: 'Vuruldu: dışarı', yurudu: 'Topla adım attı: dışarı', degisti: 'Dışarıdan vurdu: yer değiştiler', ebele: 'Kenarda ebelendi: yer değiştiler', tuttu: 'Tuttu! Atan dışarı', disari: 'Dışarıda topla yürünebilir', basket: 'Basket! Dışarıdakilerin hepsi içeri', sonra: 'Bir süre sonra…', kazandi: 'Son kalan kazandı!',
    adim: [
      ['Herkes dışarıda başlar', 'Üç sünger top: ikisi serbest atış çizgilerinde, biri ortada. Herkes saha dışında bekler; düdükle sahaya girer. Herkes tek başınadır.'],
      ['Vurulan dışarı', 'Top değen, topla adım atan (pivot serbest) ya da sahanın dışına basan oyuncu sahadan çıkar.'],
      ['Dışarıdan geri dönüş', 'Dışarı kaçan topu alıp içeridekini vurursan yer değiştirirsin. Kenara çok yaklaşanı ebelersen yine yer değiştirirsin. Dışarıdakiler sahaya basamaz.'],
      ['Tutuş', 'Atılan top tutulursa atan dışarı çıkar. Topu dışarıdaki biri tutarsa atanla yer değiştirir.'],
      ['Basket bonusu', 'Dışarıdakilerden biri sahaya basmadan basket atarsa dışarıdakilerin hepsi geri girer. Dışarıda topla yürünebilir ama top 5 saniyeden fazla tutulmaz.'],
      ['Son kalan kazanır', 'Sahada kalan son oyuncu turu kazanır.']
    ],
    durum: ['Herkes saha dışında. Düdükle içeri koşuyorlar; üç topu ilk ulaşanlar alıyor.', 'Mavi oyuncu vuruldu ve çıktı. Turuncu topla adım attı: o da dışarı.', 'Kaçan top dışarıdaki maviye geldi. İçerideki pembeyi vurdu: yer değiştirdiler. Sonra dışarıdaki oyuncu kenara yaklaşanı ebeledi: yine yer değişti.', 'Gri oyuncu attı, kahverengi tuttu: atan gri dışarı çıkıyor.', 'Çoğu oyuncu dışarıda. Dışarıdaki oyuncu topla yürüyüp potaya yaklaştı ve basket attı: dışarıdakilerin hepsi geri giriyor.', 'Oyun böyle sürer. Sahada tek oyuncu kalınca o kazanır.'],
    bilgi: 'Kurallar ve öneriler', kurulumB: 'Kurulum', yorumB: 'Ayrıntılar', uyarlaB: 'Derse uyarlama',
    kurulum: ['4–8. sınıf (9–14 yaş) için önerilir', '3 sünger top', 'Basketbol sahası (çizgiler saha sınırı)', 'İki top serbest atış çizgilerine, biri orta noktaya'],
    yorum: ['Top tutan pivot yapabilir ama adım atamaz', 'İçerideki oyuncu hiçbir nedenle dışarı basamaz', 'Dışarıdakiler sahaya girmeden ebeler ve atar', 'Basket bonusu isteğe bağlıdır'],
    uyarla: ['Kalabalık sınıfta dördüncü top eklenebilir', 'Güvenli hedef: omuz altı', 'Kazanana puan ya da bir sonraki turda bir ayrıcalık verin', 'Tur uzarsa basket bonusunu kaldırın ya da süre koyun'],
    not: 'PhysEdGames’in “3 Ball” oyunundan (Steve Mercado’nun fikri), video anlatımına göre hazırlandı. Coach Paulie’nin aynı oyun videosu da aynı kuralları anlatıyor.'
  },
  en: {
    sekme: '3 Ball · Çember', aciklama: 'How to play 3 Ball: three balls, every player for themselves; hit players leave the court and win their way back by hitting or tagging.',
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play 3 Ball',
    giris: 'Every-player-for-themselves dodgeball with three balls. Get hit and you leave the court, but you are not done: hit someone inside with a ball that rolled out, or tag a player who comes too close to the edge, and you swap places. The last player on the court wins.',
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time', sahne: 'Top-down animation of a 3 Ball game in a gym',
    sahada: 'On court', disarida: 'Out', disAlan: 'Players who are out wait around the court and may not step on it',
    basla: 'Whistle: everyone on court!', vuruldu: 'Hit: out', yurudu: 'Stepped with the ball: out', degisti: 'Hit from outside: swap', ebele: 'Tagged at the edge: swap', tuttu: 'Caught! Thrower out', disari: 'Out players may walk with the ball', basket: 'Basket! Everyone out comes back in', sonra: 'Some time later…', kazandi: 'Last one standing wins!',
    adim: [
      ['Everyone starts outside', 'Three foam balls: two on the free-throw lines, one in the centre. Everyone waits outside the court and runs in on the whistle. Every player for themselves.'],
      ['Hit? Out', 'A player who is hit, steps with a ball (pivoting is fine) or steps off the court leaves the court.'],
      ['Getting back in', 'Grab a ball that rolled out and hit someone inside: you swap. Tag a player who is too close to the edge: you swap too. Out players may not step on the court.'],
      ['Catching', 'If a throw is caught, the thrower is out. If someone outside catches it, they swap with the thrower.'],
      ['Basket bonus', 'If any out player sinks a basket without stepping on the court, everyone out comes back in. Out players may walk with a ball, but must throw within 5 seconds.'],
      ['Last one standing wins', 'The last player on the court wins the round.']
    ],
    durum: ['Everyone outside. On the whistle they run in; the first to reach the three balls pick them up.', 'Blue is hit and leaves. Orange steps with the ball: out too.', 'A loose ball comes to blue outside, who hits pink inside: they swap. Then an out player tags someone too close to the edge: another swap.', 'Grey throws, brown catches: grey, the thrower, goes out.', 'Most players are out. One walks with the ball to the hoop and scores: everyone outside comes back in.', 'Play goes on like this. When one player is left on the court, they win.'],
    bilgi: 'Rules and tips', kurulumB: 'Setup', yorumB: 'Details', uyarlaB: 'Adapting it for class',
    kurulum: ['Suggested for grades 4–8 (ages 9–14)', '3 foam balls', 'Basketball court (its lines are the boundary)', 'Two balls on the free-throw lines, one on the centre spot'],
    yorum: ['A player with the ball may pivot but not step', 'Players inside may not step out for any reason', 'Out players tag and throw without entering the court', 'The basket bonus is optional'],
    uyarla: ['Add a fourth ball for a big class', 'Safe target: below the shoulders', 'Give the winner a point or a small privilege next round', 'If rounds drag on, drop the basket bonus or set a time limit'],
    not: 'Based on the video of “3 Ball” on PhysEdGames (an idea from Steve Mercado). Coach Paulie’s video of the game gives the same rules.'
  },
  fr: {
    sekme: 'Trois ballons · Çember', aciklama: 'Comment jouer à Trois ballons : trois ballons, chacun pour soi ; les joueurs touchés sortent et reviennent en touchant ou en attrapant.',
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember : une application de gestion de classe',
    baslik: 'Comment jouer à Trois ballons ?',
    giris: "Une balle au prisonnier chacun pour soi, avec trois ballons. Touché, on sort du terrain, mais le jeu continue : touche un joueur du terrain avec un ballon sorti, ou touche de la main un joueur trop près du bord, et vous échangez vos places. Le dernier joueur sur le terrain gagne.",
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps', sahne: "Animation vue de dessus d'une partie de Trois ballons",
    sahada: 'Sur le terrain', disarida: 'Dehors', disAlan: 'Les joueurs éliminés attendent autour du terrain sans y entrer',
    basla: 'Coup de sifflet : tous sur le terrain !', vuruldu: 'Touché : dehors', yurudu: 'Pas avec le ballon : dehors', degisti: 'Touché depuis dehors : échange', ebele: 'Touché au bord : échange', tuttu: 'Attrapé ! Le tireur sort', disari: 'Dehors, on peut marcher avec le ballon', basket: 'Panier ! Tous les éliminés reviennent', sonra: 'Un peu plus tard…', kazandi: 'Le dernier debout gagne !',
    adim: [
      ['Tout le monde part de l’extérieur', "Trois ballons en mousse : deux sur les lignes de lancer franc, un au centre. Tout le monde attend hors du terrain et entre au coup de sifflet. Chacun pour soi."],
      ['Touché : dehors', "Le joueur touché, qui fait un pas avec le ballon (pivoter est permis) ou qui sort du terrain, quitte le terrain."],
      ['Revenir en jeu', "Prends un ballon sorti et touche un joueur du terrain : vous échangez. Touche de la main un joueur trop près du bord : vous échangez aussi. Les éliminés n'entrent pas sur le terrain."],
      ['Attraper', "Si un tir est attrapé, le tireur sort. Si un joueur dehors l'attrape, il échange avec le tireur."],
      ['Bonus panier', "Si un éliminé marque un panier sans entrer sur le terrain, tous les éliminés reviennent. Dehors, on peut marcher avec le ballon, mais il faut tirer en 5 secondes."],
      ['Le dernier gagne', 'Le dernier joueur sur le terrain gagne la manche.']
    ],
    durum: ['Tout le monde est dehors. Au coup de sifflet, ils entrent ; les premiers arrivés prennent les trois ballons.', "Le bleu est touché et sort. L'orange fait un pas avec le ballon : dehors aussi.", "Un ballon sorti arrive au bleu dehors, qui touche le rose sur le terrain : ils échangent. Puis un éliminé touche un joueur trop près du bord : nouvel échange.", "Le gris tire, le marron attrape : le gris, le tireur, sort.", "La plupart des joueurs sont dehors. L'un d'eux marche avec le ballon vers le panier et marque : tous les éliminés reviennent.", "Le jeu continue ainsi. Quand il ne reste qu'un joueur sur le terrain, il gagne."],
    bilgi: 'Règles et conseils', kurulumB: 'Mise en place', yorumB: 'Détails', uyarlaB: 'Adapter en classe',
    kurulum: ['Conseillé de 9 à 14 ans', '3 ballons en mousse', 'Terrain de basket (ses lignes sont les limites)', 'Deux ballons sur les lignes de lancer franc, un au centre'],
    yorum: ['Avec le ballon, on peut pivoter mais pas marcher', "Sur le terrain, on ne sort jamais, sous aucun prétexte", 'Les éliminés touchent et tirent sans entrer sur le terrain', 'Le bonus panier est facultatif'],
    uyarla: ['Ajouter un quatrième ballon pour une grande classe', 'Zone sûre : sous les épaules', 'Donner un point ou un petit privilège au gagnant', "Si les manches s'éternisent, retirer le bonus panier ou fixer une durée"],
    not: "D'après la vidéo de « 3 Ball » sur PhysEdGames (une idée de Steve Mercado). La vidéo de Coach Paulie donne les mêmes règles."
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
const RENK = ['#e8475f', '#3d6fd8', '#0b9e9e', '#d63e9a', '#ff7a2b', '#2fa84f', '#7b4bc4', '#9a6a34', '#24366b', '#f2a516', '#5fb3e6', '#8c8c8c'];
const SAC = ['#2b1d14', '#5a3a1e', '#1b1b1b', '#b0702a', '#3a2418', '#1b1b1b', '#6b3f1f', '#2b1d14', '#c08a3e', '#1b1b1b', '#5a3a1e', '#2b1d14'];
const icerde = q => q.x > 90 && q.x < 910 && q.y > 70 && q.y < 510;
const SON = 11.8, BIT = 16.2, E = .01;
const P = [
  [[0,200,40],[1.2,200,40],[2.6,250,282],[SON-E,250,282],[SON,300,250],[BIT-E,300,250],[BIT,300,40]],
  [[0,350,40],[1.2,350,40],[2.6,380,160],[3.7,380,160],[4.4,420,40],[7.4,420,40],[8.2,430,150],[SON-E,430,150],[SON,300,40],[14.4,300,40],[15.4,330,130],[BIT-E,330,130],[BIT,400,40]],
  [[0,500,40],[1.2,500,40],[2.6,488,300],[SON-E,488,300],[SON,500,40],[14.4,500,40],[15.4,470,170],[BIT-E,470,170],[BIT,500,40]],
  [[0,650,40],[1.2,650,40],[2.6,620,170],[5,620,170],[5.4,650,200],[7.4,650,200],[8.2,650,40],[SON-E,650,40],[SON,700,40],[14.4,700,40],[15.4,680,160],[BIT-E,680,160],[BIT,600,40]],
  [[0,800,40],[1.2,800,40],[2.6,728,300],[4,728,300],[4.6,700,310],[4.8,700,310],[5.6,945,380],[8,945,380],[8.6,945,470],[9.1,945,470],[9.7,840,430],[SON-E,840,430],[SON,945,200],[14.4,945,200],[15.4,820,220],[BIT-E,820,220],[BIT,700,40]],
  [[0,200,545],[1.2,200,545],[2.6,240,420],[SON-E,240,420],[SON,450,400],[BIT-E,450,400],[BIT,300,545]],
  [[0,350,545],[1.2,350,545],[2.6,360,380],[SON-E,360,380],[SON,55,180],[14.4,55,180],[15.4,200,200],[BIT-E,200,200],[BIT,55,200]],
  [[0,500,545],[1.2,500,545],[2.6,520,430],[SON-E,520,430],[SON,600,300],[BIT-E,600,300],[BIT,500,290]],
  [[0,650,545],[1.2,650,545],[2.6,640,390],[SON-E,640,390],[SON,55,420],[12.4,55,420],[13.2,55,330],[14.4,55,330],[15.4,210,360],[BIT-E,210,360],[BIT,55,380]],
  [[0,800,545],[1.2,800,545],[2.6,860,470],[8,860,470],[8.6,893,485],[9.1,893,485],[9.7,945,500],[SON-E,945,500],[SON,300,545],[14.4,300,545],[15.4,330,450],[BIT-E,330,450],[BIT,450,545]],
  [[0,55,290],[1.2,55,290],[2.6,160,340],[SON-E,160,340],[SON,500,545],[14.4,500,545],[15.4,560,460],[BIT-E,560,460],[BIT,600,545]],
  [[0,945,290],[1.2,945,290],[2.6,830,200],[5.2,830,200],[6,700,290],[10.5,700,290],[11.3,945,200],[SON-E,945,200],[SON,700,545],[14.4,700,545],[15.4,760,400],[BIT-E,760,400],[BIT,945,300]]
];
const st = (p, tt) => { const k = P[p]; let i = 0; while (i < k.length - 1 && k[i + 1][0] <= tt) i++; const a = k[i], b = k[i + 1];
  if (!b) return { x: a[1], y: a[2] };
  const u = (tt - a[0]) / (b[0] - a[0]); return { x: a[1] + (b[1] - a[1]) * u, y: a[2] + (b[2] - a[2]) * u }; };
const hand = (p, tt) => { const q = st(p, tt); return [q.x + 13, q.y - 11]; };
const S = (a, b, p) => ({ a, b, r: [p, p] });
const TOPLAR = [
  [S(0, 2.6, [260, 290]), { a: 2.6, b: 3, h: 0 }, { a: 3, b: 3.5, f: [380, 160], arc: 30 }, { a: 3.5, b: 4.1, r: [[380, 160], [330, 120]] }, S(4.1, BIT, [330, 120]), S(BIT, 99, [380, 200])],
  [S(0, 2.6, [500, 290]), { a: 2.6, b: 5, h: 2 }, { a: 5, b: 5.5, f: [610, 140], arc: 30 }, { a: 5.5, b: 6.2, r: [[610, 140], [428, 52]] }, S(6.2, 6.4, [428, 52]), { a: 6.4, b: 6.8, h: 1 }, { a: 6.8, b: 7.2, f: [650, 200], arc: 25 }, { a: 7.2, b: 7.8, r: [[650, 200], [690, 240]] }, S(7.8, SON, [690, 240]),
    { a: SON, b: 13.4, h: 8 }, { a: 13.4, b: 14, f: [132, 290], arc: 60 }, { a: 14, b: 14.6, r: [[132, 290], [170, 320]] }, S(14.6, BIT, [170, 320]), S(BIT, 99, [640, 380])],
  [S(0, 2.6, [740, 290]), { a: 2.6, b: 4.6, h: 4 }, S(4.6, 6, [713, 299]), { a: 6, b: 9.8, h: 11 }, { a: 9.8, b: 10.3, f: [533, 419], arc: 25 }, { a: 10.3, b: 99, h: 7 }]
];
const topAt = (L, tt) => { const g = L.find(g => tt < g.b) || L[L.length - 1], u = Math.max(0, Math.min(1, (tt - g.a) / (g.b - g.a)));
  if (g.h != null) return { p: hand(g.h, tt), z: 0, h: g.h };
  if (g.r) return { p: [g.r[0][0] + (g.r[1][0] - g.r[0][0]) * u, g.r[0][1] + (g.r[1][1] - g.r[0][1]) * u], z: 0 };
  const a = hand(L[L.indexOf(g) - 1].h, g.a), b = g.f;
  return { p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - g.arc * 4 * u * (1 - u)], z: 4 * u * (1 - u) }; };
const EV = [[3.5, 1, 'vuruldu', '#d2553a'], [4.6, 4, 'yurudu', '#d2553a', 64], [7.2, 3, 'degisti', 'var(--tq)', 64], [8.9, 9, 'ebele', 'var(--tq)', 0], [10.3, 7, 'tuttu', 'var(--tq)'], [12.4, 8, 'disari', 'var(--ink)'], [14, 8, 'basket', 'var(--tq)']];
const PATLA = [[3.5, 1], [7.2, 3]];
const PH = [[0, 0], [3, 1], [6.2, 2], [9.8, 3], [SON, 4], [BIT, 5]], LEN = 20;
const kid = (x, y, i, thr, win) => `<g transform="translate(${x} ${y}) scale(1.25)"><ellipse cx="3" cy="6" rx="17" ry="12" fill="#000" opacity=".2"/>${win ? '<circle r="27" fill="none" stroke="var(--ball)" stroke-width="5"/>' : ''}${thr ? '<circle r="23" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="6 5"/>' : ''}<circle cx="-17" cy="3" r="4.5" fill="#f1c7a0" stroke="#c99b75"/><circle cx="17" cy="3" r="4.5" fill="#f1c7a0" stroke="#c99b75"/><ellipse rx="16" ry="11" fill="${RENK[i]}" stroke="#fff" stroke-width="2"/><circle r="8" fill="#f1c7a0"/><path d="M-8 1A8 8 0 0 1 8 1Q8 -3 4 -5Q0 -2 -8 1Z" fill="${SAC[i]}"/><path d="M-8 1A8 8 0 0 1 8 1" fill="none" stroke="${SAC[i]}" stroke-width="3"/></g>`;
const ball = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="8" fill="var(--ball)" stroke="#b8860b" stroke-width="1.5"/><path d="M-8 0Q0 -5 8 0M0 -8Q-4 0 0 8" stroke="#b8860b" stroke-width="1.2" fill="none"/></g>`;
const burst = (x, y, k, col = 'var(--ball)') => { let d = ''; for (let a = 0; a < 8; a++) { const r = a * Math.PI / 4, r1 = 18 + 14 * k, r2 = 26 + 22 * k; d += `M${(x + Math.cos(r) * r1).toFixed(1)} ${(y + Math.sin(r) * r1).toFixed(1)}L${(x + Math.cos(r) * r2).toFixed(1)} ${(y + Math.sin(r) * r2).toFixed(1)}`; } return `<path d="${d}" stroke="${col}" stroke-width="4" stroke-linecap="round" opacity="${1 - k}"/>`; };
const pota = (x, s) => `<line x1="${x}" y1="268" x2="${x}" y2="312" stroke="var(--line)" stroke-width="6"/><circle cx="${x + 20 * s}" cy="290" r="12" fill="none" stroke="var(--or)" stroke-width="3.5"/>`;
const yari = '<path d="M90 100H160A240 190 0 0 1 160 480H90"/><rect x="90" y="225" width="160" height="130"/><circle cx="250" cy="290" r="60" stroke-dasharray="10 8"/>';
let floor = ''; for (let x = 0; x < 1000; x += 46) floor += `<rect x="${x}" y="0" width="2" height="600" fill="var(--plank)"/>`;
floor += '<rect x="0" y="0" width="1000" height="600" fill="#000" opacity=".12"/><rect x="90" y="70" width="820" height="440" fill="var(--floor)"/>';
for (let x = 92; x < 910; x += 46) floor += `<rect x="${x}" y="70" width="2" height="440" fill="var(--plank)"/>`;
floor += `<g fill="none" stroke="var(--line)" stroke-width="4"><rect x="90" y="70" width="820" height="440" rx="4"/><line x1="500" y1="70" x2="500" y2="510"/><circle cx="500" cy="290" r="60"/>${yari}<g transform="translate(1000 0) scale(-1 1)">${yari}</g></g>` + pota(112, 1) + pota(888, -1);
let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0;
if (!play) tNow = 7.4;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = q0; play = false; }
$('scrub').max = LEN;
function draw() {
  const tt = tNow; let h = '';
  const S0 = P.map((_, i) => st(i, tt)), B = TOPLAR.map(L => topAt(L, tt)), tutan = B.map(b => b.h);
  let ic = 0;
  if (tt > 8.7 && tt < 9.2) { const a = S0[4], b = S0[9]; h += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#d2553a" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>`; }
  S0.forEach((q, i) => { if (icerde(q)) ic++; h += kid(q.x, q.y, i, tutan.includes(i) && tt < BIT, i === 7 && tt >= BIT); });
  for (const [a, p] of PATLA) if (tt >= a && tt < a + .5) h += burst(S0[p].x, S0[p].y, (tt - a) / .5);
  if (tt >= 14 && tt < 14.6) h += burst(132, 290, (tt - 14) / .6, 'var(--tq)');
  B.forEach(b => { h += ball(b.p[0], b.p[1], 1 + .45 * b.z); });
  if (tt >= 1.2 && tt < 2.6) h += `<g transform="translate(500 290)"><rect x="-130" y="-20" width="260" height="38" rx="19" fill="var(--ink)" opacity=".85"/><text class="lbl" text-anchor="middle" y="6" style="fill:var(--bg)">${e(t('basla'))}</text></g>`;
  for (const [a, p, k, col, dy = 0] of EV) if (tt >= a && tt < a + 1.5) h += `<text class="lbl" x="${Math.min(770, Math.max(230, S0[p].x))}" y="${Math.max(100, S0[p].y - 36 + dy)}" text-anchor="middle" style="fill:${col};paint-order:stroke;stroke:var(--floor);stroke-width:5px">${e(t(k))}</text>`;
  if (tt >= SON && tt < SON + 1.4) h += `<g transform="translate(500 290)"><rect x="-90" y="-20" width="180" height="38" rx="19" fill="var(--ink)" opacity=".85"/><text class="lbl" text-anchor="middle" y="6" style="fill:var(--bg)">${e(t('sonra'))}</text></g>`;
  if (tt >= BIT) h += `<g transform="translate(500 220)"><rect x="-130" y="-22" width="260" height="42" rx="21" fill="var(--tq)"/><text class="lbl" text-anchor="middle" y="7" style="fill:#fff;font-size:24px">${e(t('kazandi'))}</text></g>`;
  $('dyn').innerHTML = h;
  let ph = 0; PH.forEach(([a, i]) => { if (tt >= a) ph = i; });
  const msg = t('durum')[ph]; if ($('status').textContent !== msg) $('status').textContent = msg;
  const sc = `<span class="t">${e(t('sahada'))} ${ic}</span> · <span style="color:#d2553a">${e(t('disarida'))} ${P.length - ic}</span>`;
  if ($('score').innerHTML !== sc) $('score').innerHTML = sc;
  [...$('steps').children].forEach((li, i) => li.classList.toggle('on', i === ph));
  $('scrub').value = tt;
}
function etiketler() {
  $('play').textContent = play ? t('durdur') : t('oynat');
  $('spd').textContent = `${t('hiz')} ${String(sp).replace('.', Dil.dil === 'en' ? '.' : ',')}×`;
  $('scrub').setAttribute('aria-label', t('zaman'));
  $('svg').setAttribute('aria-label', t('sahne'));
}
const jump = i => { tNow = i === 5 ? BIT + .3 : PH.find(x => x[1] === i)[0] + .05; };
function dilDegisti() {
  $('st').innerHTML = floor + `<text class="sm" x="500" y="590" text-anchor="middle">${e(t('disAlan'))}</text>`;
  $('steps').innerHTML = t('adim').map(([bb, ss]) => `<li tabindex="0"><div><b>${e(bb)}</b><span>${e(ss)}</span></div></li>`).join('');
  [...$('steps').children].forEach((li, i) => { li.onclick = () => jump(i); li.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); jump(i); } }; });
  etiketler(); draw();
}
function loop(ms) { const dt = last ? Math.min(.1, (ms - last) / 1000) : 0; last = ms; if (play) { tNow += dt * sp; if (tNow > LEN) tNow = 0; } draw(); requestAnimationFrame(loop); }
$('play').onclick = () => { play = !play; etiketler(); };
const SP = [1, 2, .5]; $('spd').onclick = () => { sp = SP[(SP.indexOf(sp) + 1) % 3]; etiketler(); };
$('scrub').oninput = ev => { tNow = +ev.target.value; };
Dil.basla(METIN, dilDegisti);
requestAnimationFrame(loop);
}
