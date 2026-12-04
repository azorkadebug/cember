{
const METIN = {
  tr: {
    sekme: 'Mafya Topu · Çember', aciklama: 'Mafya Topu nasıl oynanır: küçük takımlarla yakar top, tutuşla arkadaşını geri getir.',
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Mafya Topu nasıl oynanır?',
    giris: 'Küçük takımlarla oynanan bir yakar top. Vurulan kenara çıkar; takım arkadaşı atılan topu doğrudan tutarsa geri girer. Herkesin tek dönüş hakkı var. Sahada oyuncusu kalan son takım kazanır.',
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: 'Mafya Topu oyununun salondan üstten animasyonu',
    takim: ['Kırmızı', 'Mavi', 'Sarı', 'Mor'], kenar: 'Kenar: çıkanlar burada bekler',
    pas: 'Pas', vuruldu: 'Vuruldu!', tuttu: 'Tuttu!', cikti: 'Atan çıkar', geriGir: 'Geri giriyor!', ikinci: '2. kez: bu tur dışarıda', sonra: 'Bir süre sonra…', kazandi: 'Kırmızı takım kazandı!',
    adim: [
      ['Küçük takımlar', "Sınıf 2–5 kişilik takımlara ayrılır (20 kişiye 3'lü takımlar). Herkes sahada istediği yerden başlar, ortaya 3–5 sünger top atılır."],
      ['Topla koşulmaz', 'Topu tutan koşamaz; ancak pas verebilir ya da atabilir. Takım arkadaşları paslaşarak atış fırsatı yaratır.'],
      ['Vurulan kenara çıkar', 'Top değen oyuncu saha kenarına çıkar ve bekler.'],
      ['Tutuş arkadaşını geri getirir', 'Takım arkadaşın atılan topu yere ya da duvara değmeden tutarsa sahaya geri girersin; topu atan da çıkar.'],
      ['Tek dönüş hakkı', 'Her oyuncunun bir kez geri dönme hakkı var. İkinci kez vurulan, tur bitene kadar dışarıda kalır.'],
      ['Son kalan takım kazanır', 'Sahada oyuncusu kalan son takım turu kazanır, takımlar karışıp yeni tur başlar.']
    ],
    durum: ['Takımlar 3 kişilik ve herkes sahaya dağıldı. Topu tutan kırmızı oyuncu koşamaz, yerinde durur.', 'Topla koşmak yok: kırmızı oyuncu takım arkadaşına pas verdi, o da maviye attı.', 'Mavi oyuncu vuruldu ve kenara çıktı. Boştaki topu sarı oyuncu aldı.', 'Mavi oyuncu sarının attığı topu havada tuttu! Atan sarı çıkıyor, kenarda bekleyen mavi takım arkadaşı sahaya geri giriyor.', 'Geri dönen mavi oyuncu ikinci kez vuruldu: dönüş hakkını kullandığı için bu tur dışarıda.', 'Oyun böyle sürer. Sahada yalnız kırmızılar kalınca kırmızı takım turu kazanır.'],
    bilgi: 'Kurallar ve öneriler', kurulumB: 'Kurulum', yorumB: 'Ayrıntılar', uyarlaB: 'Derse uyarlama',
    kurulum: ['4–8. sınıf (9–14 yaş) için önerilir', 'Sünger toplar: 20 kişiye 4 top (3–5 arası)', '2–5 kişilik takımlar, takım yelekleri', 'Tüm salon; kenarda bekleme alanı'],
    yorum: ['Yalnız doğrudan tutuş sayılır: yerden ya da duvardan seken top tutulursa geçmez', 'Tutulan topu atan oyuncu çıkar', 'Kenarda birden fazla takım arkadaşı bekliyorsa en uzun bekleyen girer', 'Oyuncu sayısı azalınca topla 3–5 adım atmaya ya da koşmaya izin verilebilir'],
    uyarla: ['Kalabalık sınıfta takım ve top sayısını birlikte artırın', 'Güvenli hedef konuşulur: omuz altı ya da dizden aşağı', 'Tur uzarsa süre koyun: süre bitince sahada en çok oyuncusu olan takım kazanır', 'Her turda takımları değiştirin'],
    not: 'Kurallar PhysEdGames’in “Mafia Ball” oyunundan (Avusturyalı öğretmen Marius’un fikri) alınmıştır. Animasyonda sade olsun diye 4 takım ve tek top gösteriliyor.'
  },
  en: {
    sekme: 'Mafia Ball · Çember', aciklama: 'How to play Mafia Ball: dodgeball in small teams where a catch brings a teammate back.',
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play Mafia Ball',
    giris: 'Dodgeball in small teams. Get hit and you go to the side; if a teammate catches a thrown ball cleanly, you come back in. Everyone gets one comeback. The last team with players on the court wins.',
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time', sahne: 'Top-down animation of a Mafia Ball game in a gym',
    takim: ['Red', 'Blue', 'Yellow', 'Purple'], kenar: 'Sideline: players who are out wait here',
    pas: 'Pass', vuruldu: 'Hit!', tuttu: 'Caught!', cikti: 'Thrower is out', geriGir: 'Back in!', ikinci: 'Hit twice: out this round', sonra: 'Some time later…', kazandi: 'Red team wins!',
    adim: [
      ['Small teams', 'Split the class into teams of 2–5 (teams of 3 for 20 players). Everyone starts anywhere on the court; toss in 3–5 foam balls.'],
      ['No running with the ball', 'A player holding the ball may not run, only pass or throw. Teammates pass to set up a throw.'],
      ['Hit? Go to the side', 'A player who is hit goes to the sideline and waits.'],
      ['A catch brings a teammate back', 'If your teammate catches a thrown ball before it touches the floor or a wall, you come back in, and the thrower is out.'],
      ['One comeback each', 'Every player can come back once. Hit a second time and you are out until the round ends.'],
      ['Last team standing wins', 'The last team with players on the court wins the round; mix the teams and play again.']
    ],
    durum: ['Teams of 3, spread over the court. The red player holding the ball may not run, so stays put.', 'No running with the ball: the red player passes to a teammate, who throws at blue.', 'The blue player is hit and goes to the side. A yellow player picks up the loose ball.', 'A blue player catches yellow’s throw on the fly! The yellow thrower is out, and the waiting blue teammate comes back in.', 'The blue player who came back is hit again: the comeback is used, so out for this round.', 'Play goes on like this. When only red players are left on the court, red wins the round.'],
    bilgi: 'Rules and tips', kurulumB: 'Setup', yorumB: 'Details', uyarlaB: 'Adapting it for class',
    kurulum: ['Suggested for grades 4–8 (ages 9–14)', 'Foam balls: 4 balls for 20 players (3–5)', 'Teams of 2–5, with bibs', 'Whole gym, waiting area on the sideline'],
    yorum: ['Only a direct catch counts: not off the floor or a wall', 'The player whose throw is caught is out', 'If several teammates are waiting, the one who has waited longest comes back first', 'When few players are left, allow 3–5 steps with the ball, or running'],
    uyarla: ['With a big class, add teams and balls together', 'Agree on safe targets: below the shoulders or below the knee', 'If a round drags on, set a time limit: the team with most players on court wins', 'Change the teams every round'],
    not: 'Rules from “Mafia Ball” on PhysEdGames (an idea from Marius, a teacher in Austria). The animation shows 4 teams and one ball to keep it clear.'
  },
  fr: {
    sekme: 'Balle mafia · Çember', aciklama: "Comment jouer à la balle mafia : une balle au prisonnier en petites équipes où un ballon attrapé fait revenir un coéquipier.",
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember : une application de gestion de classe',
    baslik: 'Comment jouer à la balle mafia ?',
    giris: "Une balle au prisonnier en petites équipes. Touché, on sort sur le côté ; si un coéquipier attrape un ballon de volée, on revient en jeu. Chacun n'a qu'un retour. La dernière équipe encore sur le terrain gagne.",
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps', sahne: 'Animation vue de dessus d’une partie de balle mafia',
    takim: ['Rouge', 'Bleu', 'Jaune', 'Violet'], kenar: 'Bord : les joueurs éliminés attendent ici',
    pas: 'Passe', vuruldu: 'Touché !', tuttu: 'Attrapé !', cikti: 'Le tireur sort', geriGir: 'Il revient !', ikinci: '2e fois : éliminé pour la manche', sonra: 'Un peu plus tard…', kazandi: "L'équipe rouge gagne !",
    adim: [
      ['Petites équipes', "On forme des équipes de 2 à 5 (équipes de 3 pour 20 élèves). Chacun se place où il veut sur le terrain ; on lance 3 à 5 ballons en mousse."],
      ['Pas de course avec le ballon', "Le joueur qui a le ballon ne peut pas courir, seulement passer ou tirer. Les coéquipiers se font des passes pour tirer."],
      ['Touché ? Sur le côté', 'Le joueur touché sort sur le bord du terrain et attend.'],
      ['Un ballon attrapé fait revenir', "Si ton coéquipier attrape un ballon avant qu'il touche le sol ou un mur, tu reviens en jeu, et le tireur sort."],
      ['Un seul retour', "Chaque joueur peut revenir une fois. Touché une deuxième fois, il reste dehors jusqu'à la fin de la manche."],
      ['La dernière équipe gagne', "La dernière équipe qui a encore des joueurs sur le terrain gagne ; on mélange les équipes et on recommence."]
    ],
    durum: ['Équipes de 3, dispersées sur le terrain. Le joueur rouge qui a le ballon ne peut pas courir, il reste sur place.', 'Pas de course avec le ballon : le joueur rouge fait une passe à un coéquipier, qui tire sur un bleu.', 'Le joueur bleu est touché et sort sur le côté. Un joueur jaune ramasse le ballon libre.', "Un joueur bleu attrape le tir du jaune de volée ! Le tireur jaune sort, et le coéquipier bleu qui attendait revient en jeu.", 'Le joueur bleu revenu est touché à nouveau : il a déjà utilisé son retour, il est éliminé pour la manche.', "Le jeu continue ainsi. Quand il ne reste que des rouges sur le terrain, l'équipe rouge gagne la manche."],
    bilgi: 'Règles et conseils', kurulumB: 'Mise en place', yorumB: 'Détails', uyarlaB: 'Adapter en classe',
    kurulum: ['Conseillé de 9 à 14 ans', 'Ballons en mousse : 4 pour 20 élèves (3 à 5)', 'Équipes de 2 à 5, avec chasubles', 'Tout le gymnase, zone d’attente sur le côté'],
    yorum: ['Seul un ballon attrapé de volée compte : pas après le sol ou un mur', 'Le joueur dont le tir est attrapé est éliminé', "Si plusieurs coéquipiers attendent, celui qui attend depuis le plus longtemps revient en premier", "Quand il reste peu de joueurs, autoriser 3 à 5 pas avec le ballon, voire la course"],
    uyarla: ['Avec une grande classe, augmenter les équipes et les ballons', 'Convenir des zones sûres : sous les épaules ou sous le genou', "Si la manche s'éternise, fixer une durée : l'équipe la plus nombreuse sur le terrain gagne", 'Changer les équipes à chaque manche'],
    not: "Règles tirées de « Mafia Ball » sur PhysEdGames (une idée de Marius, enseignant en Autriche). L'animation montre 4 équipes et un seul ballon pour rester lisible."
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
const TR = ['#e8475f', '#3d6fd8', '#f2a516', '#7b4bc4'];
const SAC = ['#2b1d14', '#5a3a1e', '#1b1b1b', '#b0702a', '#3a2418', '#1b1b1b', '#6b3f1f', '#2b1d14', '#c08a3e', '#1b1b1b', '#5a3a1e', '#2b1d14'];
const takimOf = i => Math.floor(i / 3);
// Kenar (bekleme) yuvaları
const S = i => [90 + i * 56, 555];
const s = (k, i, m) => [k, S(i)[0], S(i)[1], m];
// Oyuncu anahtar kareleri: [zaman, x, y, durum] — 0 sahada, 1 kenarda bekliyor (dönüş hakkı var), 2 bu tur dışarıda
const P = [
  [[0,200,150,0],[2.2,200,150,0],[11,230,250,0],[13.6,260,330,0]],
  [[0,330,250,0],[3.3,330,250,0],[10,350,280,0],[12.8,370,295,0]],
  [[0,180,380,0],[11,190,390,0],[11.01,190,390,2],s(12.4,9,2)],
  [[0,520,330,0],[3.9,520,330,0],[3.95,520,330,1],s(5.6,0,1),s(6.6,0,1),s(6.65,0,0),[8.2,420,420,0],[9.5,420,420,0],[9.55,420,420,2],s(11,2,2)],
  [[0,640,180,0],[11.1,640,180,0],[11.11,640,180,2],s(12.3,3,2)],
  [[0,760,420,0],[11.2,760,420,0],[11.21,760,420,2],s(12.5,4,2)],
  [[0,450,120,0],[4.8,548,290,0],[6.3,548,290,0],[6.35,548,290,1],s(8,1,1),s(11.3,1,1),s(11.31,1,2)],
  [[0,860,120,0],[11.3,850,140,0],[11.31,850,140,2],s(12.8,5,2)],
  [[0,600,450,0],[11.4,610,440,0],[11.41,610,440,2],s(12.6,6,2)],
  [[0,830,300,0],[7.6,830,300,0],[8.2,890,370,0],[11.5,880,360,0],[11.51,880,360,2],s(12.9,7,2)],
  [[0,300,440,0],[12,420,420,0],[13.5,520,420,0],[14.5,520,420,0],[14.55,520,420,2],s(15.8,10,2)],
  [[0,700,80,0],[11.6,700,90,0],[11.61,700,90,2],s(13,8,2)]
];
const st = (p, tt) => { const k = P[p]; let i = 0; while (i < k.length - 1 && k[i + 1][0] <= tt) i++; const a = k[i], b = k[i + 1];
  if (!b) return { x: a[1], y: a[2], m: a[3] };
  const u = (tt - a[0]) / (b[0] - a[0]); return { x: a[1] + (b[1] - a[1]) * u, y: a[2] + (b[2] - a[2]) * u, m: a[3] }; };
const hand = (p, tt) => { const q = st(p, tt); return [q.x + 13, q.y - 11]; };
// Top: tutma (h), uçuş (f), yuvarlanma/boşta (r)
const B = [
  { a: 0, b: 2.2, h: 0 },
  { a: 2.2, b: 2.7, f: [null, [343, 239]], arc: 30 },
  { a: 2.7, b: 3.3, h: 1 },
  { a: 3.3, b: 3.9, f: [null, [520, 330]], arc: 25 },
  { a: 3.9, b: 4.8, r: [[520, 330], [561, 279]] },
  { a: 4.8, b: 5.8, h: 6 },
  { a: 5.8, b: 6.3, f: [null, [653, 169]], arc: 25 },
  { a: 6.3, b: 7.2, h: 4 },
  { a: 7.2, b: 7.7, f: [null, [880, 250]], arc: 25 },
  { a: 7.7, b: 8.2, r: [[880, 250], [903, 359]] },
  { a: 8.2, b: 8.8, h: 9 },
  { a: 8.8, b: 9.5, f: [null, [420, 420]], arc: 40 },
  { a: 9.5, b: 10.6, r: [[420, 420], [383, 284]] },
  { a: 10.6, b: 12.8, r: [[383, 284], [383, 284]] },
  { a: 12.8, b: 13.2, h: 1 },
  { a: 13.2, b: 13.6, f: [null, [273, 319]], arc: 25 },
  { a: 13.6, b: 14, h: 0 },
  { a: 14, b: 14.5, f: [null, [520, 420]], arc: 25 },
  { a: 14.5, b: 15.3, r: [[520, 420], [560, 470]] }
];
const ballAt = tt => { const g = B.find(g => tt < g.b) || B[B.length - 1], u = Math.max(0, Math.min(1, (tt - g.a) / (g.b - g.a)));
  if (g.h != null) return { p: hand(g.h, tt), z: 0, h: g.h };
  if (g.r) return { p: [g.r[0][0] + (g.r[1][0] - g.r[0][0]) * u, g.r[0][1] + (g.r[1][1] - g.r[0][1]) * u], z: 0 };
  const a = g.f[0] || hand(B[B.indexOf(g) - 1].h, g.a), b = g.f[1];
  return { p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - g.arc * 4 * u * (1 - u)], z: 4 * u * (1 - u) }; };
const EV = [[2.7, 1, 'pas', 'var(--ink)'], [3.9, 3, 'vuruldu', '#d2553a'], [6.3, 4, 'tuttu', 'var(--tq)'], [6.4, 6, 'cikti', '#d2553a'], [6.7, 3, 'geriGir', 'var(--tq)'], [9.5, 3, 'ikinci', '#d2553a'], [13.6, 0, 'pas', 'var(--ink)'], [14.5, 10, 'vuruldu', '#d2553a']];
const PH = [[0, 0], [2, 1], [3.9, 2], [6.3, 3], [9.5, 4], [11, 5]], SONRA = 11, KAZAN = 15, LEN = 19;
const kid = (x, y, i, o = {}) => { const c = TR[takimOf(i)];
  return `<g transform="translate(${x} ${y}) scale(1.3)" opacity="${o.op || 1}"><ellipse cx="3" cy="6" rx="17" ry="12" fill="#000" opacity=".2"/>${o.thr ? '<circle r="23" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="6 5"/>' : ''}<circle cx="-17" cy="3" r="4.5" fill="#f1c7a0" stroke="#c99b75"/><circle cx="17" cy="3" r="4.5" fill="#f1c7a0" stroke="#c99b75"/><ellipse rx="16" ry="11" fill="${c}" stroke="#fff" stroke-width="2"/><circle r="8" fill="#f1c7a0"/><path d="M-8 1A8 8 0 0 1 8 1Q8 -3 4 -5Q0 -2 -8 1Z" fill="${SAC[i]}"/><path d="M-8 1A8 8 0 0 1 8 1" fill="none" stroke="${SAC[i]}" stroke-width="3"/>${o.x ? '<path d="M-12 -12L12 12M12 -12L-12 12" stroke="#d2553a" stroke-width="4" stroke-linecap="round"/>' : ''}</g>`; };
const ball = (x, y, sc = 1, op = 1) => `<g transform="translate(${x} ${y}) scale(${sc})" opacity="${op}"><circle r="8" fill="var(--ball)" stroke="#b8860b" stroke-width="1.5"/><path d="M-8 0Q0 -5 8 0M0 -8Q-4 0 0 8" stroke="#b8860b" stroke-width="1.2" fill="none"/></g>`;
const burst = (x, y, k, col) => { let d = ''; for (let a = 0; a < 8; a++) { const r = a * Math.PI / 4, r1 = 18 + 14 * k, r2 = 26 + 22 * k; d += `M${(x + Math.cos(r) * r1).toFixed(1)} ${(y + Math.sin(r) * r1).toFixed(1)}L${(x + Math.cos(r) * r2).toFixed(1)} ${(y + Math.sin(r) * r2).toFixed(1)}`; } return `<path d="${d}" stroke="${col}" stroke-width="4" stroke-linecap="round" opacity="${1 - k}"/>`; };
let floor = ''; for (let x = 0; x < 1000; x += 46) floor += `<rect x="${x}" y="0" width="2" height="600" fill="var(--plank)"/>`;
floor += '<g fill="none" stroke="var(--line)" stroke-width="4"><rect x="40" y="30" width="920" height="470" rx="4"/><line x1="500" y1="30" x2="500" y2="500"/><circle cx="500" cy="265" r="70"/></g><rect x="40" y="520" width="920" height="70" rx="12" fill="var(--line)" opacity=".28"/>';

let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0;
if (!play) tNow = 6.8;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = q0; play = false; }
$('scrub').max = LEN;
function draw() {
  const tt = tNow; let h = '';
  const S0 = P.map((_, i) => st(i, tt)), b = tt < 15.6 ? ballAt(tt) : null;
  const say = [0, 0, 0, 0];
  S0.forEach((q, i) => { if (q.m === 0) say[takimOf(i)]++;
    h += kid(q.x, q.y, i, { op: q.m === 2 ? .45 : 1, x: q.m === 2, thr: b && b.h === i }); });
  for (const [a, p, k, col] of EV) if ((k === 'vuruldu' || k === 'ikinci' || k === 'tuttu') && tt >= a && tt < a + .5) h += burst(S0[p].x, S0[p].y, (tt - a) / .5, k === 'tuttu' ? 'var(--tq)' : 'var(--ball)');
  if (b) { if (b.z > 0) for (let k = 1; k <= 6; k++) { const q = ballAt(tt - k * .04); if (q.z > 0) h += `<circle cx="${q.p[0]}" cy="${q.p[1]}" r="${7 - k}" fill="var(--ball)" opacity="${.5 - k * .07}"/>`; }
    h += ball(b.p[0], b.p[1], 1 + .5 * b.z, tt > 15.2 ? (15.6 - tt) / .4 : 1); }
  for (const [a, p, k, col] of EV) if (tt >= a && tt < a + 1.4) h += `<text class="lbl" x="${S0[p].x}" y="${S0[p].y - 36}" text-anchor="middle" style="fill:${col};paint-order:stroke;stroke:var(--floor);stroke-width:5px">${e(t(k))}</text>`;
  if (tt >= SONRA && tt < SONRA + 2) h += `<g transform="translate(500 70)"><rect x="-90" y="-22" width="180" height="40" rx="20" fill="var(--ink)" opacity=".8"/><text class="lbl" text-anchor="middle" y="6" style="fill:var(--bg)">${e(t('sonra'))}</text></g>`;
  if (tt >= KAZAN) h += `<g transform="translate(500 70)"><rect x="-130" y="-24" width="260" height="44" rx="22" fill="${TR[0]}"/><text class="lbl" text-anchor="middle" y="7" style="fill:#fff;font-size:24px">${e(t('kazandi'))}</text></g>`;
  $('dyn').innerHTML = h;
  let ph = 0; PH.forEach(([a, i]) => { if (tt >= a) ph = i; });
  const msg = t('durum')[ph]; if ($('status').textContent !== msg) $('status').textContent = msg;
  const sc = t('takim').map((n, i) => `<span style="color:${TR[i]}">${e(n)} ${say[i]}</span>`).join(' · ');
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
const jump = i => { tNow = i === 5 ? KAZAN + .3 : PH.find(x => x[1] === i)[0] + .05; };
function dilDegisti() {
  $('st').innerHTML = floor + `<text class="sm" x="944" y="561" text-anchor="end">${e(t('kenar'))}</text>`;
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
