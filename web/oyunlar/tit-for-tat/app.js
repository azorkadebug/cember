{
const METIN = {
  tr: {
    sekme: 'Tit for Tat · Çember', aciklama: 'Tit for Tat nasıl oynanır: Yoshi’nin puanlı çeşidi; rakip yarıdaki puan bölgelerine ulaş, çemberlerde nefes al, süre bitince donun ve sayın.',
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Tit for Tat nasıl oynanır?',
    giris: 'Yoshi’nin puanlı çeşidi. Her takım oyuncularını rakip yarının ucundaki puan bölgelerine sokmaya çalışır: köşeler 2, ortadaki büyük alan 1 puan. Rakip yarıda ebelenen oturur, arkadaşı kurtarır; yerdeki çemberler geçici güvenli alandır. Süre bitince herkes donar, bölgelerdeki oyuncular sayılır.',
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: 'Tit for Tat oyununun salondan üstten animasyonu',
    tq: 'Turkuaz', bd: 'Bordo', puan: 'Puan', yariT: 'Turkuaz takımın yarısı', yariB: 'Bordo takımın yarısı', cember: 'Güvenli çember',
    cemberde: 'Çemberde: güvende', bir: '1 puanlık bölge', iki: '2 puanlık bölge', ebelendi: 'Ebelendi: oturur', kurtardi: 'Kurtardı!', serbest: 'Serbest yürüyüş', gecis: '2 puanlığa geçiyor', sonra: 'Bir süre sonra…', donun: 'Düdük: herkes donar!', kazandi: 'Turkuaz 6 – Bordo 4',
    adim: [
      ['İki yarı, puan bölgeleri', 'Her takım kendi yarısında başlar. Rakip yarının ucunda puan bölgeleri var: köşeler 2, ortadaki büyük alan 1 puan. İki yarıya da çemberler serpilir.'],
      ['Kendi yarında güvendesin', 'Kendi yarında ebelenmezsin ve oraya gelen rakibi ebelersin. Orta çizgiyi geçince sen ebelenebilirsin.'],
      ['Çember: geçici güvenli alan', 'Rakip yarıdaki bir çemberin içinde ebelenmezsin. Orada soluklanıp bir sonraki koşunu seçersin.'],
      ['Ebelenen oturur, arkadaşı kurtarır', 'Rakip yarıda ebelenen olduğu yere oturur. Takım arkadaşı ebelenmeden ulaşırsa ikisi serbest yürüyüşle kendi yarısına döner.'],
      ['Puan bölgesi de güvenli', 'Puan bölgesindeki oyuncu ebelenmez. İsterse çıkıp daha değerli bir bölgeye geçmeyi dener.'],
      ['Süre biter: donun ve sayın', 'Tur 3–5 dakika sürer. Düdükte herkes donar; puan bölgelerindeki oyuncular sayılır, puanı çok olan takım kazanır.']
    ],
    durum: ['İki takım kendi yarısında. Turkuazın puan bölgeleri sağda, bordonun puan bölgeleri solda.', 'Turkuaz oyuncu bordoların arasından sıyrılıp 1 puanlık bölgeye ulaştı.', 'Başka bir turkuaz rakip yarıdaki çembere girdi: orada güvende. Sonra fırsatını kollayıp 2 puanlık köşeye koştu.', 'Bir turkuaz ebelendi ve oturdu. Takım arkadaşı ebelenmeden ona ulaştı: ikisi serbest yürüyüşle dönüyor. Bu arada bir bordo da 1 puanlığa girdi.', '1 puanlık bölgedeki turkuaz, yol açılınca çıkıp 2 puanlık köşeye geçti.', 'Süre bitti, düdükte herkes dondu. Turkuaz: 2+2+1+1 = 6, bordo: 2+1+1 = 4. Turkuaz kazandı.'],
    bilgi: 'Kurallar ve öneriler', kurulumB: 'Kurulum', yorumB: 'Ayrıntılar', uyarlaB: 'Derse uyarlama',
    kurulum: ['4–8. sınıf (9–14 yaş) için önerilir', 'Puan bölgeleri için minder ya da huni; takım yelekleri', 'Her yarıya birkaç çember (hula hoop)', 'Salon ya da açık alan ikiye bölünür (enine ya da boyuna)'],
    yorum: ['Puan bölgesinden çıkan oyuncu yine ebelenebilir', 'Kurtaran ve kurtarılan dönüşte ebelenemez', 'Çemberde ve puan bölgesinde kalış süresi sınırsız', 'Puan, süre bitince bölgelerde duran oyunculara göre sayılır'],
    uyarla: ['Tur 3–5 dakika olsun; turlar arasında takımlarla strateji konuşun (kim hücum, kim savunma)', 'Kalabalıkta futbol ya da basketbol sahası kullanın', 'Çember sayısıyla zorluğu ayarlayın', 'Önce Yoshi’yi oynatın, sonra bu çeşide geçin'],
    not: 'PhysEdGames’in “Tit for Tat” oyunundan (Marshall’ın Yoshi uyarlaması), video anlatımına göre hazırlandı.'
  },
  en: {
    sekme: 'Tit for Tat · Çember', aciklama: 'How to play Tit for Tat: a points version of Yoshi; reach the scoring zones in the other half, rest in the hoops, freeze and count when time is up.',
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play Tit for Tat',
    giris: 'A points version of Yoshi. Each team tries to get players into the scoring zones at the far end of the other half: corners are worth 2, the big middle zone 1. Tagged on the other side, you sit until a teammate saves you; hoops on the floor are temporary safe spots. When time is up everyone freezes and players in the zones are counted.',
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time', sahne: 'Top-down animation of a Tit for Tat game in a gym',
    tq: 'Teal', bd: 'Maroon', puan: 'Points', yariT: 'Teal team’s half', yariB: 'Maroon team’s half', cember: 'Safe hoop',
    cemberde: 'In a hoop: safe', bir: '1-point zone', iki: '2-point zone', ebelendi: 'Tagged: sits down', kurtardi: 'Saved!', serbest: 'Free walk back', gecis: 'Moving to 2 points', sonra: 'Some time later…', donun: 'Whistle: everyone freezes!', kazandi: 'Teal 6 – Maroon 4',
    adim: [
      ['Two halves, scoring zones', 'Each team starts in its own half. At the far end of the other half are scoring zones: corners 2 points, the big middle zone 1 point. Hoops are scattered in both halves.'],
      ['Safe in your own half', 'In your own half you cannot be tagged, and you tag opponents who come in. Cross the centre line and you can be tagged.'],
      ['Hoops: a temporary safe spot', 'Inside a hoop in the other half you cannot be tagged. Catch your breath and pick your next run.'],
      ['Tagged? Sit until saved', 'A player tagged in the other half sits down. If a teammate reaches them untagged, both take a free walk back to their own half.'],
      ['Scoring zones are safe too', 'A player in a scoring zone cannot be tagged. They may leave to try for a more valuable zone.'],
      ['Time up: freeze and count', 'Rounds last 3–5 minutes. On the whistle everyone freezes; players in scoring zones are counted and the team with more points wins.']
    ],
    durum: ['Both teams in their own half. Teal’s scoring zones are on the right, maroon’s on the left.', 'A teal player slips through the maroon players and reaches the 1-point zone.', 'Another teal player steps into a hoop in the other half: safe there. Then, seeing a gap, they run to a 2-point corner.', 'A teal player is tagged and sits. A teammate reaches them untagged: both walk back free. Meanwhile a maroon player reaches a 1-point zone.', 'The teal player in the 1-point zone sees the way clear and moves to a 2-point corner.', 'Time is up and everyone freezes. Teal: 2+2+1+1 = 6, maroon: 2+1+1 = 4. Teal wins.'],
    bilgi: 'Rules and tips', kurulumB: 'Setup', yorumB: 'Details', uyarlaB: 'Adapting it for class',
    kurulum: ['Suggested for grades 4–8 (ages 9–14)', 'Mats or cones for the scoring zones; bibs', 'A few hoops in each half', 'Gym or field split in two (lengthwise or widthwise)'],
    yorum: ['A player who leaves a scoring zone can be tagged again', 'Rescuer and rescued cannot be tagged on the walk back', 'No time limit in hoops or zones', 'Points are counted from the players standing in zones when time is up'],
    uyarla: ['Play 3–5 minute rounds and talk strategy between rounds (who attacks, who defends)', 'With a big group, use a soccer field or basketball court', 'Change the number of hoops to change the difficulty', 'Play Yoshi first, then move on to this version'],
    not: 'Based on the video of “Tit for Tat” on PhysEdGames (Marshall’s version of Yoshi).'
  },
  fr: {
    sekme: 'Tit for Tat · Çember', aciklama: "Comment jouer à Tit for Tat : la version à points de Yoshi ; atteindre les zones de points du camp adverse, souffler dans les cerceaux, se figer et compter à la fin.",
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember : une application de gestion de classe',
    baslik: 'Comment jouer à Tit for Tat ?',
    giris: "La version à points de Yoshi. Chaque équipe essaie d'amener ses joueurs dans les zones de points au bout du camp adverse : les coins valent 2, la grande zone du milieu 1. Touché chez l'adversaire, on s'assoit jusqu'à être libéré ; les cerceaux au sol sont des refuges temporaires. À la fin du temps, tout le monde se fige et on compte les joueurs dans les zones.",
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps', sahne: "Animation vue de dessus d'une partie de Tit for Tat",
    tq: 'Turquoise', bd: 'Bordeaux', puan: 'Points', yariT: 'Camp turquoise', yariB: 'Camp bordeaux', cember: 'Cerceau refuge',
    cemberde: 'Dans un cerceau : protégé', bir: 'Zone à 1 point', iki: 'Zone à 2 points', ebelendi: "Touché : il s'assoit", kurtardi: 'Libéré !', serbest: 'Retour libre', gecis: 'Vers les 2 points', sonra: 'Un peu plus tard…', donun: 'Coup de sifflet : on se fige !', kazandi: 'Turquoise 6 – Bordeaux 4',
    adim: [
      ['Deux camps, des zones de points', "Chaque équipe commence dans son camp. Au bout du camp adverse, des zones de points : les coins valent 2, la grande zone du milieu 1. Des cerceaux sont dispersés dans les deux camps."],
      ['Protégé dans ton camp', "Dans ton camp, on ne peut pas te toucher et tu touches les adversaires qui y entrent. Passe la ligne médiane et tu peux être touché."],
      ['Le cerceau : refuge temporaire', "Dans un cerceau du camp adverse, on ne peut pas te toucher. Souffle et choisis ta prochaine course."],
      ['Touché : assis jusqu’à être libéré', "Le joueur touché dans le camp adverse s'assoit. Si un coéquipier le rejoint sans être touché, les deux rentrent librement dans leur camp."],
      ['Les zones de points protègent aussi', "Dans une zone de points, on ne peut pas être touché. On peut en sortir pour tenter une zone plus rentable."],
      ['Fin du temps : on se fige et on compte', "Une manche dure 3 à 5 minutes. Au coup de sifflet tout le monde se fige ; on compte les joueurs dans les zones, l'équipe qui a le plus de points gagne."]
    ],
    durum: ["Les deux équipes sont dans leur camp. Les zones des turquoise sont à droite, celles des bordeaux à gauche.", "Un turquoise se faufile entre les bordeaux et atteint la zone à 1 point.", "Un autre turquoise entre dans un cerceau du camp adverse : il y est protégé. Puis, voyant une ouverture, il court vers un coin à 2 points.", "Un turquoise est touché et s'assoit. Un coéquipier le rejoint sans être touché : les deux rentrent librement. Pendant ce temps, un bordeaux atteint une zone à 1 point.", "Le turquoise de la zone à 1 point voit le passage libre et file vers un coin à 2 points.", "Le temps est écoulé, tout le monde se fige. Turquoise : 2+2+1+1 = 6, bordeaux : 2+1+1 = 4. Les turquoise gagnent."],
    bilgi: 'Règles et conseils', kurulumB: 'Mise en place', yorumB: 'Détails', uyarlaB: 'Adapter en classe',
    kurulum: ['Conseillé de 9 à 14 ans', 'Tapis ou cônes pour les zones de points ; chasubles', 'Quelques cerceaux dans chaque camp', 'Gymnase ou terrain coupé en deux (en long ou en large)'],
    yorum: ["En sortant d'une zone de points, on peut de nouveau être touché", 'Le libérateur et le libéré ne peuvent pas être touchés en rentrant', 'Pas de limite de temps dans les cerceaux ni dans les zones', "On compte les joueurs présents dans les zones à la fin du temps"],
    uyarla: ['Manches de 3 à 5 minutes, et on parle stratégie entre les manches (qui attaque, qui défend)', 'Avec un grand groupe, utiliser un terrain de foot ou de basket', 'Régler la difficulté avec le nombre de cerceaux', "Jouer d'abord à Yoshi, puis passer à cette version"],
    not: "D'après la vidéo de « Tit for Tat » sur PhysEdGames (la version de Yoshi proposée par Marshall)."
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
const COL = ['var(--tq)', 'var(--bd)'];
const SAC = ['#2b1d14', '#5a3a1e', '#1b1b1b', '#b0702a', '#3a2418', '#1b1b1b', '#6b3f1f', '#2b1d14', '#c08a3e', '#1b1b1b'];
const tk = i => i < 5 ? 0 : 1;
// Puan bölgeleri (turkuazınkiler sağda, bordonunkiler aynada solda)
const BOLGE = [[860, 30, 100, 120, 2], [860, 430, 100, 120, 2], [880, 200, 80, 180, 1]];
const CEMBER = [[640, 150], [720, 410], [770, 270], [360, 150], [280, 410], [230, 270]];
const puanOf = (q, i) => { const x = tk(i) ? 1000 - q.x : q.x; for (const [bx, by, w, h, p] of BOLGE) if (x >= bx && x <= bx + w && q.y >= by && q.y <= by + h) return p; return 0; };
const SON = 10, E = .01, DON = 11, KAZAN = 12.4, LEN = 16;
// [zaman, x, y, durum] — 0 koşuyor, 1 oturuyor, 2 serbest yürüyüş
const P = [
  [[0,380,280,0],[1.5,380,280,0],[2.3,600,240,0],[3.2,905,290,0],[8.6,905,290,0],[9.4,910,90,0],[SON-E,910,90,0],[SON,905,80,0]],
  [[0,420,430,0],[2,420,430,0],[2.9,720,410,0],[4.5,720,410,0],[5.4,910,490,0],[SON-E,910,490,0],[SON,920,500,0]],
  [[0,400,140,0],[3.4,400,140,0],[4.1,600,145,0],[4.15,600,145,1],[6.6,600,145,1],[6.65,600,145,2],[8.4,430,160,2],[8.45,430,160,0],[SON-E,430,160,0],[SON,915,330,0]],
  [[0,300,330,0],[5.6,300,330,0],[6.6,575,170,0],[6.65,575,170,2],[8.4,450,210,2],[8.45,450,210,0],[SON-E,450,210,0],[SON,915,250,0]],
  [[0,240,200,0],[6.4,240,200,0],[7.6,160,250,0],[SON-E,160,250,0],[SON,320,300,0]],
  [[0,640,300,0],[1.6,640,300,0],[2.3,640,250,0],[SON-E,640,250,0],[SON,700,300,0]],
  [[0,700,140,0],[3.6,700,140,0],[4.1,630,140,0],[4.8,760,330,0],[SON-E,760,330,0],[SON,650,150,0]],
  [[0,600,420,0],[5.8,600,420,0],[6.6,360,150,0],[7,360,150,0],[7.8,95,300,0],[SON-E,95,300,0],[SON,90,290,0]],
  [[0,760,420,0],[SON-E,760,420,0],[SON,85,80,0]],
  [[0,620,200,0],[SON-E,620,200,0],[SON,95,340,0]]
];
const st = (p, tt) => { const k = P[p]; let i = 0; while (i < k.length - 1 && k[i + 1][0] <= tt) i++; const a = k[i], b = k[i + 1];
  if (!b) return { x: a[1], y: a[2], m: a[3] };
  const u = (tt - a[0]) / (b[0] - a[0]); return { x: a[1] + (b[1] - a[1]) * u, y: a[2] + (b[2] - a[2]) * u, m: a[3] }; };
const EV = [[2.9, 1, 'cemberde', 'var(--tq)'], [3.2, 0, 'bir', 'var(--tq)'], [4.1, 2, 'ebelendi', '#d2553a'], [5.4, 1, 'iki', 'var(--tq)'], [6.6, 3, 'kurtardi', 'var(--tq)'], [8, 2, 'serbest', 'var(--ink)'], [7.8, 7, 'bir', 'var(--bd)', 70], [8.6, 0, 'gecis', 'var(--tq)', 70]];
const PH = [[0, 0], [1.5, 1], [2.9, 2], [4.1, 3], [8.6, 4], [SON, 5]];
const kid = (x, y, i, m) => { const c = COL[tk(i)];
  if (m === 1) return `<g transform="translate(${x} ${y}) scale(1.2)"><ellipse cx="2" cy="10" rx="18" ry="9" fill="#000" opacity=".2"/><ellipse cy="12" rx="15" ry="6" fill="#3b3b4f"/><ellipse rx="13" ry="9" fill="${c}" stroke="#fff" stroke-width="2"/><circle cy="-2" r="7.5" fill="#f1c7a0"/><path d="M-7.5 -1A7.5 7.5 0 0 1 7.5 -1Q7 -5 3 -7Q0 -4 -7.5 -1Z" fill="${SAC[i]}"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(1.3)"><ellipse cx="3" cy="6" rx="17" ry="12" fill="#000" opacity=".2"/>${m === 2 ? '<circle r="22" fill="#fff" opacity=".35"/>' : ''}<circle cx="-17" cy="${m === 2 ? -8 : 3}" r="4.5" fill="#f1c7a0" stroke="#c99b75"/><circle cx="17" cy="${m === 2 ? -8 : 3}" r="4.5" fill="#f1c7a0" stroke="#c99b75"/><ellipse rx="16" ry="11" fill="${c}" stroke="#fff" stroke-width="2"/><circle r="8" fill="#f1c7a0"/><path d="M-8 1A8 8 0 0 1 8 1Q8 -3 4 -5Q0 -2 -8 1Z" fill="${SAC[i]}"/><path d="M-8 1A8 8 0 0 1 8 1" fill="none" stroke="${SAC[i]}" stroke-width="3"/></g>`; };
let floor = ''; for (let x = 0; x < 1000; x += 46) floor += `<rect x="${x}" y="0" width="2" height="600" fill="var(--plank)"/>`;
floor += '<rect x="40" y="30" width="460" height="520" fill="var(--tq)" opacity=".07"/><rect x="500" y="30" width="460" height="520" fill="#9b1d42" opacity=".07"/>';
const bolge = (x, y, w, h, p, c, ayna) => { const X = ayna ? 1000 - x - w : x; return `<rect x="${X}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${p === 2 ? .3 : .18}"/><rect x="${X}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="8 6"/><text class="lbl" x="${X + w / 2}" y="${y + h / 2 + 8}" text-anchor="middle" style="fill:${c};font-size:28px;opacity:.85">${p}</text>`; };
BOLGE.forEach(([x, y, w, h, p]) => { floor += bolge(x, y, w, h, p, 'var(--tq)', false) + bolge(x, y, w, h, p, 'var(--bd)', true); });
floor += '<g fill="none" stroke="var(--line)" stroke-width="4"><rect x="40" y="30" width="920" height="520" rx="4"/><line x1="500" y1="30" x2="500" y2="550"/></g>';
CEMBER.forEach(([x, y]) => { floor += `<circle cx="${x}" cy="${y}" r="30" fill="var(--or)" opacity=".12"/><circle cx="${x}" cy="${y}" r="30" fill="none" stroke="var(--or)" stroke-width="5"/>`; });
let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0;
if (!play) tNow = 3.4;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = q0; play = false; }
$('scrub').max = LEN;
function draw() {
  const tt = tNow; let h = '';
  const S0 = P.map((_, i) => st(i, tt)), say = [0, 0];
  S0.forEach((q, i) => { say[tk(i)] += puanOf(q, i); });
  if (tt > 3.85 && tt < 4.4) { const a = S0[6], b = S0[2]; h += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#d2553a" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>`; }
  if (tt > 6.35 && tt < 6.9) { const a = S0[3], b = S0[2]; h += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="var(--tq)" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>`; }
  S0.forEach((q, i) => { h += kid(q.x, q.y, i, q.m); });
  if (tt >= DON) S0.forEach((q, i) => { const p = puanOf(q, i); if (p) h += `<g transform="translate(${q.x} ${q.y - 34})"><circle r="14" fill="${COL[tk(i)]}" stroke="#fff" stroke-width="2"/><text class="lbl" text-anchor="middle" y="7" style="fill:#fff;font-size:18px">+${p}</text></g>`; });
  for (const [a, p, k, col, dy = 0] of EV) if (tt >= a && tt < a + 1.4) h += `<text class="lbl" x="${Math.min(800, Math.max(200, S0[p].x))}" y="${S0[p].y - 36 + dy}" text-anchor="middle" style="fill:${col};paint-order:stroke;stroke:var(--floor);stroke-width:5px">${e(t(k))}</text>`;
  if (tt >= SON && tt < DON) h += `<g transform="translate(500 290)"><rect x="-90" y="-20" width="180" height="38" rx="19" fill="var(--ink)" opacity=".85"/><text class="lbl" text-anchor="middle" y="6" style="fill:var(--bg)">${e(t('sonra'))}</text></g>`;
  if (tt >= DON && tt < KAZAN) h += `<g transform="translate(500 290)"><rect x="-140" y="-20" width="280" height="38" rx="19" fill="var(--or)"/><text class="lbl" text-anchor="middle" y="6" style="fill:#fff">${e(t('donun'))}</text></g>`;
  if (tt >= KAZAN) h += `<g transform="translate(500 290)"><rect x="-130" y="-24" width="260" height="44" rx="22" fill="var(--tq)"/><text class="lbl" text-anchor="middle" y="7" style="fill:#fff;font-size:24px">${e(t('kazandi'))}</text></g>`;
  $('dyn').innerHTML = h;
  let ph = 0; PH.forEach(([a, i]) => { if (tt >= a) ph = i; });
  const msg = t('durum')[ph]; if ($('status').textContent !== msg) $('status').textContent = msg;
  const sc = `${e(t('puan'))}: <span class="t">${e(t('tq'))} ${say[0]}</span> · <span class="b">${e(t('bd'))} ${say[1]}</span>`;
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
const jump = i => { tNow = i === 5 ? DON + .1 : PH.find(x => x[1] === i)[0] + .05; };
function dilDegisti() {
  $('st').innerHTML = floor + `<text class="sm" x="270" y="54" text-anchor="middle" style="fill:var(--tq);opacity:1">${e(t('yariT'))}</text><text class="sm" x="730" y="54" text-anchor="middle" style="fill:var(--bd);opacity:1">${e(t('yariB'))}</text><text class="sm" x="230" y="318" text-anchor="middle" style="fill:var(--or);opacity:1">${e(t('cember'))}</text>`;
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
