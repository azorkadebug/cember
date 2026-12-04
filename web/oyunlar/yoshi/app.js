{
const METIN = {
  tr: {
    sekme: 'Yoshi · Çember', aciklama: 'Yoshi nasıl oynanır: iki takım, iki minder; rakip yarıda ebelenen oturur, YOSHI denince herkes minderine koşar.',
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Yoshi nasıl oynanır?',
    giris: 'Bayrak kapmaca benzeri bir ebelemece. Her takım, karşı yarının ucundaki mindere bütün oyuncularını ulaştırmaya çalışır. Rakip yarıda ebelenen oturur; takım arkadaşı ona ulaşırsa kurtulur. Öğretmen “YOSHI!” diye bağırınca herkes minderine koşar.',
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: 'Yoshi oyununun salondan üstten animasyonu',
    tq: 'Turkuaz', bd: 'Bordo', minderde: 'Minderde', ogretmen: 'öğretmen',
    yariT: 'Turkuaz takımın yarısı', yariB: 'Bordo takımın yarısı', hedefT: 'Turkuazın minderi', hedefB: 'Bordonun minderi', yasak: 'Koruma yasak (3 m)',
    ebelendi: 'Ebelendi: oturur', kurtardi: 'Kurtardı!', serbest: 'Serbest yürüyüş', guvende: 'Minderde: güvende', yoshi: 'YOSHI!', kazandi: 'Turkuaz takım kazandı!',
    adim: [
      ['İki takım, iki minder', 'Her takım kendi yarısında başlar. Salonun iki ucunda birer minder (ada) vardır; her takımın hedefi karşı uçtaki minderdir.'],
      ['Rakip yarıda ebelenen oturur', 'Kendi yarında herkes ebedir. Rakip yarıda ebelenen oyuncu olduğu yere oturur.'],
      ['Kurtarma', 'Takım arkadaşı ebelenmeden oturan oyuncuya ulaşırsa ikisi de serbest yürüyüşle kendi yarılarına döner.'],
      ['Minderde güvendesin', 'Mindere ulaşan oyuncu orada kalır, ebelenemez. Minderden arkadaşını kurtarmaya çıkan, serbest yürüyüşle kendi yarısına döner.'],
      ['“YOSHI!”', 'Öğretmen “YOSHI!” diye bağırınca ebeleme durur. Oturanlar dahil herkes hedef mindere koşar.'],
      ['Herkesi minderde olan kazanır', 'Bütün oyuncularını minderine ilk çıkaran takım turu kazanır, yeni tur başlar.']
    ],
    durum: ['İki takım kendi yarısında. Turkuazın hedefi sağdaki minder, bordonun hedefi soldaki.', 'Turkuaz oyuncu bordo yarıya geçti ve ebelendi: olduğu yere oturdu.', 'Takım arkadaşı ebelenmeden ona ulaştı: ikisi serbest yürüyüşle kendi yarısına dönüyor.', 'Bir turkuaz ve bir bordo oyuncu kaçarak karşı mindere ulaştı: minderde güvendeler.', 'Öğretmen “YOSHI!” dedi: ebeleme durdu, herkes hedef mindere koşuyor.', 'Bütün oyuncuları önce minderde olan turkuaz takım turu kazandı.'],
    bilgi: 'Kurallar ve öneriler', kurulumB: 'Kurulum', yorumB: 'Ayrıntılar', uyarlaB: 'Derse uyarlama',
    kurulum: ['4–8. sınıf (9–14 yaş) için önerilir', '2 minder (salonun iki ucuna), takım yelekleri', 'Sınıf iki takıma ayrılır, her takım kendi yarısında', 'Minderlerin çevresine huni ile koruma yasak çizgisi'],
    yorum: ['Kendi yarısında herkes ebedir, rakip yarıdaki herkesi ebeleyebilir', 'Kurtarmaya giden yolda ebelenirse kurtarma olmaz, o da oturur', 'Kurtaran ve kurtarılan, kendi yarılarına dönerken ebelenemez', '“YOSHI!”den sonra ebeleme yoktur, oturanlar da kalkıp koşar'],
    uyarla: ['Minderi kapıda bekleyip kapatmak yasak: oyuncular minderden en az 3 m uzak durur, huni ile işaretleyin', 'Kısa turlar için oyunu başlatıp birkaç saniye sonra “YOSHI!” deyin', 'Takımları kız-erkek ya da sınıf listesine göre rastgele kurun', 'Minder yoksa huni ya da yere çizilmiş daire kullanılabilir'],
    not: 'Kurallar PhysEdGames’in “Yoshi” oyunundan ve sitedeki öğretmen yanıtlarından alınmıştır.'
  },
  en: {
    sekme: 'Yoshi · Çember', aciklama: 'How to play Yoshi: two teams, two mats; tagged on the other side you sit, and on “YOSHI!” everyone races to their mat.',
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play Yoshi',
    giris: 'A tag game in the spirit of capture the flag. Each team tries to get all its players onto the mat at the far end of the other half. Tagged on the other side, you sit; a teammate who reaches you sets you free. When the teacher shouts “YOSHI!”, everyone races for their mat.',
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time', sahne: 'Top-down animation of a Yoshi game in a gym',
    tq: 'Teal', bd: 'Maroon', minderde: 'On the mat', ogretmen: 'teacher',
    yariT: 'Teal team’s half', yariB: 'Maroon team’s half', hedefT: 'Teal’s mat', hedefB: 'Maroon’s mat', yasak: 'No guarding (3 m)',
    ebelendi: 'Tagged: sits down', kurtardi: 'Saved!', serbest: 'Free walk back', guvende: 'On the mat: safe', yoshi: 'YOSHI!', kazandi: 'Teal team wins!',
    adim: [
      ['Two teams, two mats', 'Each team starts in its own half. There is a mat (an island) at each end of the gym; each team aims for the mat at the far end.'],
      ['Tagged on their side? Sit', 'In your own half everyone is a tagger. A player tagged in the other half sits down on the spot.'],
      ['Saving', 'If a teammate reaches the sitting player without being tagged, both get a free walk back to their own half.'],
      ['Safe on the mat', 'A player who reaches the mat stays there and cannot be tagged. Leave the mat to save someone and you take the free walk back home.'],
      ['“YOSHI!”', 'When the teacher shouts “YOSHI!”, tagging stops. Everyone, sitting players included, races to their target mat.'],
      ['All on the mat wins', 'The first team with all its players on its mat wins the round; start a new one.']
    ],
    durum: ['Both teams in their own half. Teal aims for the mat on the right, maroon for the one on the left.', 'A teal player crossed into the maroon half and was tagged: sits down on the spot.', 'A teammate reached them without being tagged: both take a free walk back to their own half.', 'One teal and one maroon player dodged through to the far mat: safe on the mat.', 'The teacher shouts “YOSHI!”: tagging stops and everyone races to their target mat.', 'Teal got all its players onto the mat first and wins the round.'],
    bilgi: 'Rules and tips', kurulumB: 'Setup', yorumB: 'Details', uyarlaB: 'Adapting it for class',
    kurulum: ['Suggested for grades 4–8 (ages 9–14)', '2 mats (one at each end of the gym), bibs', 'Two teams, each starting in its own half', 'Cones around each mat for the no-guarding line'],
    yorum: ['In your own half everyone can tag any opponent there', 'Tagged on the way to a rescue? No rescue: you sit too', 'Rescuer and rescued cannot be tagged on the walk back', 'After “YOSHI!” there is no tagging, and sitting players get up and run'],
    uyarla: ['No guarding the mat: players stay at least 3 m away, marked with cones', 'For quick rounds, start the game and shout “YOSHI!” a few seconds later', 'Make teams at random, or girls against boys', 'No mats? Use cones or a chalk circle'],
    not: 'Rules from “Yoshi” on PhysEdGames and the site’s answers to teachers’ questions.'
  },
  fr: {
    sekme: 'Yoshi · Çember', aciklama: "Comment jouer à Yoshi : deux équipes, deux tapis ; touché chez l'adversaire, on s'assoit, et au cri de « YOSHI ! » tout le monde court vers son tapis.",
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember : une application de gestion de classe',
    baslik: 'Comment jouer à Yoshi ?',
    giris: "Un jeu de poursuite dans l'esprit de la capture du drapeau. Chaque équipe essaie d'amener tous ses joueurs sur le tapis au bout du camp adverse. Touché chez l'adversaire, on s'assoit ; un coéquipier qui nous rejoint nous libère. Quand l'enseignant crie « YOSHI ! », tout le monde court vers son tapis.",
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps', sahne: 'Animation vue de dessus d’une partie de Yoshi',
    tq: 'Turquoise', bd: 'Bordeaux', minderde: 'Sur le tapis', ogretmen: 'enseignant',
    yariT: 'Camp turquoise', yariB: 'Camp bordeaux', hedefT: 'Tapis des turquoise', hedefB: 'Tapis des bordeaux', yasak: 'Interdit de garder (3 m)',
    ebelendi: "Touché : il s'assoit", kurtardi: 'Libéré !', serbest: 'Retour libre', guvende: 'Sur le tapis : protégé', yoshi: 'YOSHI !', kazandi: "L'équipe turquoise gagne !",
    adim: [
      ['Deux équipes, deux tapis', "Chaque équipe commence dans son camp. Il y a un tapis (une île) à chaque bout du gymnase ; chaque équipe vise le tapis du bout opposé."],
      ['Touché chez l’adversaire : assis', "Dans son camp, tout le monde peut toucher. Un joueur touché dans le camp adverse s'assoit sur place."],
      ['Libérer', "Si un coéquipier rejoint le joueur assis sans être touché, les deux rentrent librement dans leur camp."],
      ['Protégé sur le tapis', "Le joueur qui atteint le tapis y reste et ne peut plus être touché. S'il le quitte pour libérer quelqu'un, il rentre librement dans son camp."],
      ['« YOSHI ! »', "Quand l'enseignant crie « YOSHI ! », on ne touche plus. Tout le monde, même les joueurs assis, court vers son tapis."],
      ['Tous sur le tapis : gagné', 'La première équipe avec tous ses joueurs sur le tapis gagne la manche ; on recommence.']
    ],
    durum: ['Les deux équipes sont dans leur camp. Les turquoise visent le tapis de droite, les bordeaux celui de gauche.', "Un turquoise est passé dans le camp bordeaux et s'est fait toucher : il s'assoit sur place.", "Un coéquipier l'a rejoint sans être touché : les deux rentrent librement dans leur camp.", 'Un turquoise et un bordeaux ont réussi à atteindre le tapis adverse : ils y sont protégés.', "L'enseignant crie « YOSHI ! » : on ne touche plus, tout le monde court vers son tapis.", "Les turquoise ont tous leurs joueurs sur le tapis en premier : ils gagnent la manche."],
    bilgi: 'Règles et conseils', kurulumB: 'Mise en place', yorumB: 'Détails', uyarlaB: 'Adapter en classe',
    kurulum: ['Conseillé de 9 à 14 ans', '2 tapis (un à chaque bout du gymnase), chasubles', 'Deux équipes, chacune dans son camp', 'Des cônes autour de chaque tapis pour la ligne « interdit de garder »'],
    yorum: ['Dans son camp, chacun peut toucher n’importe quel adversaire', "Touché en allant libérer quelqu'un ? Pas de libération : on s'assoit aussi", 'Le libérateur et le libéré ne peuvent pas être touchés en rentrant', 'Après « YOSHI ! », on ne touche plus, et les joueurs assis se lèvent et courent'],
    uyarla: ['Interdit de garder le tapis : rester à 3 m au moins, marqué par des cônes', 'Pour des manches courtes, lancer le jeu et crier « YOSHI ! » quelques secondes après', 'Former les équipes au hasard, ou filles contre garçons', 'Pas de tapis ? Des cônes ou un cercle à la craie'],
    not: "Règles tirées de « Yoshi » sur PhysEdGames et des réponses du site aux questions des enseignants."
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
const COL = ['var(--tq)', 'var(--bd)'];
const SAC = ['#2b1d14', '#5a3a1e', '#1b1b1b', '#b0702a', '#3a2418', '#1b1b1b', '#6b3f1f', '#2b1d14', '#c08a3e', '#1b1b1b', '#5a3a1e', '#2b1d14'];
const takim = i => i < 6 ? 0 : 1;
// Minderler: sol (bordonun hedefi) x 50–150, sağ (turkuazın hedefi) x 850–950, y 200–340
const SAG = [[875, 225], [925, 225], [875, 270], [925, 270], [875, 315], [925, 315]];
const SOL = SAG.map(([x, y]) => [x - 800, y]);
// Anahtar kareler: [zaman, x, y, durum] — 0 koşuyor, 1 oturuyor, 2 serbest yürüyüş
const k = (tm, [x, y], m = 0) => [tm, x, y, m];
const Y = 12.4;
const P = [
  [[0,150,90,0],[Y,170,110,0],k(14.4,SAG[0])],
  [[0,330,140,0],[2,330,140,0],[4.2,640,190,0],[4.25,640,190,1],[6.6,640,190,1],[6.65,640,190,2],[8.8,420,200,2],[8.85,420,200,0],[Y,420,200,0],k(14.8,SAG[1])],
  [[0,260,260,0],[5,260,260,0],[6.6,612,214,0],[6.65,612,214,2],[8.8,440,245,2],[8.85,440,245,0],[Y,440,245,0],k(14.6,SAG[2])],
  [[0,380,380,0],[8.2,380,380,0],[9.3,700,470,0],k(10.4,SAG[4])],
  [[0,180,470,0],[8.6,180,470,0],[10.4,140,400,0],[Y,190,420,0],k(15,SAG[3])],
  [[0,420,250,0],[Y,400,300,0],k(14.2,SAG[5])],
  [[0,850,90,0],[Y,830,110,0],k(14.9,SOL[0])],
  [[0,670,140,0],[2,670,140,0],[4.2,684,172,0],[Y,680,170,0],k(15.4,SOL[1])],
  [[0,740,260,0],[Y,730,270,0],k(15.2,SOL[2])],
  [[0,620,380,0],[8.4,620,380,0],[10.4,800,420,0],[Y,790,410,0],k(15.7,SOL[3])],
  [[0,820,470,0],[8.6,820,470,0],[9.8,300,480,0],k(10.8,SOL[5])],
  [[0,580,250,0],[5,580,250,0],[6.8,605,232,0],[Y,600,240,0],k(16,SOL[4])]
];
const st = (p, tt) => { const q = P[p]; let i = 0; while (i < q.length - 1 && q[i + 1][0] <= tt) i++; const a = q[i], b = q[i + 1];
  if (!b) return { x: a[1], y: a[2], m: a[3] };
  const u = (tt - a[0]) / (b[0] - a[0]); return { x: a[1] + (b[1] - a[1]) * u, y: a[2] + (b[2] - a[2]) * u, m: a[3] }; };
const onMat = q => q.y >= 200 && q.y <= 340 && (q.x >= 850 || q.x <= 150);
const EV = [[4.2, 1, 'ebelendi', '#d2553a'], [6.6, 2, 'kurtardi', 'var(--tq)'], [7.2, 1, 'serbest', 'var(--ink)', 64], [10.4, 3, 'guvende', 'var(--tq)'], [10.8, 10, 'guvende', 'var(--bd)']];
const PH = [[0, 0], [2, 1], [5, 2], [8.2, 3], [Y, 4], [15, 5]], KAZAN = 15, LEN = 19;
const kid = (x, y, i, m) => { const c = COL[takim(i)];
  if (m === 1) return `<g transform="translate(${x} ${y}) scale(1.2)"><ellipse cx="2" cy="10" rx="18" ry="9" fill="#000" opacity=".2"/><ellipse cy="12" rx="15" ry="6" fill="#3b3b4f"/><ellipse rx="13" ry="9" fill="${c}" stroke="#fff" stroke-width="2"/><circle cy="-2" r="7.5" fill="#f1c7a0"/><path d="M-7.5 -1A7.5 7.5 0 0 1 7.5 -1Q7 -5 3 -7Q0 -4 -7.5 -1Z" fill="${SAC[i]}"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(1.3)"><ellipse cx="3" cy="6" rx="17" ry="12" fill="#000" opacity=".2"/>${m === 2 ? '<circle r="22" fill="#fff" opacity=".35"/>' : ''}<circle cx="-17" cy="${m === 2 ? -8 : 3}" r="4.5" fill="#f1c7a0" stroke="#c99b75"/><circle cx="17" cy="${m === 2 ? -8 : 3}" r="4.5" fill="#f1c7a0" stroke="#c99b75"/><ellipse rx="16" ry="11" fill="${c}" stroke="#fff" stroke-width="2"/><circle r="8" fill="#f1c7a0"/><path d="M-8 1A8 8 0 0 1 8 1Q8 -3 4 -5Q0 -2 -8 1Z" fill="${SAC[i]}"/><path d="M-8 1A8 8 0 0 1 8 1" fill="none" stroke="${SAC[i]}" stroke-width="3"/></g>`; };
const mat = (x, c) => `<rect x="${x}" y="200" width="100" height="140" rx="8" fill="#2f6db5" stroke="${c}" stroke-width="5"/><path d="M${x + 25} 204V336M${x + 50} 204V336M${x + 75} 204V336" stroke="#fff" stroke-opacity=".18" stroke-width="3"/>`;
let floor = ''; for (let x = 0; x < 1000; x += 46) floor += `<rect x="${x}" y="0" width="2" height="600" fill="var(--plank)"/>`;
floor += '<rect x="40" y="30" width="460" height="520" fill="var(--tq)" opacity=".07"/><rect x="500" y="30" width="460" height="520" fill="#9b1d42" opacity=".07"/>';
floor += '<g fill="none" stroke="var(--line)" stroke-width="4"><rect x="40" y="30" width="920" height="520" rx="4"/><line x1="500" y1="30" x2="500" y2="550"/></g>';
floor += '<g fill="none" stroke="var(--or)" stroke-width="2.5" stroke-dasharray="3 9" stroke-linecap="round"><path d="M40 130Q250 130 250 270Q250 410 40 410"/><path d="M960 130Q750 130 750 270Q750 410 960 410"/></g>';
floor += mat(50, 'var(--bd)') + mat(850, 'var(--tq)');
let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0;
if (!play) tNow = 6.9;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = q0; play = false; }
$('scrub').max = LEN;
function draw() {
  const tt = tNow; let h = '';
  const S0 = P.map((_, i) => st(i, tt)), say = [0, 0];
  S0.forEach((q, i) => { if (onMat(q)) say[takim(i)]++; });
  if (tt > 3.9 && tt < 4.6) { const a = S0[7], b = S0[1]; h += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#d2553a" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>`; }
  if (tt > 6.3 && tt < 7) { const a = S0[2], b = S0[1]; h += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="var(--tq)" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>`; }
  S0.forEach((q, i) => { h += kid(q.x, q.y, i, q.m); });
  h += `<g transform="translate(500 574)"><rect x="-50" y="-14" width="100" height="28" rx="14" fill="var(--bg)" opacity=".9"/><text class="sm" text-anchor="middle" y="6">${e(t('ogretmen'))}</text></g>`;
  for (const [a, p, key, col, dy = 0] of EV) if (tt >= a && tt < a + 1.6) h += `<text class="lbl" x="${S0[p].x}" y="${S0[p].y - 34 + dy}" text-anchor="middle" style="fill:${col};paint-order:stroke;stroke:var(--floor);stroke-width:5px">${e(t(key))}</text>`;
  if (tt >= Y && tt < Y + 1.8) { const z = Math.min(1, (tt - Y) / .25); h += `<g transform="translate(500 300) scale(${(.6 + .4 * z).toFixed(2)})"><rect x="-110" y="-38" width="220" height="70" rx="35" fill="var(--or)"/><text class="lbl" text-anchor="middle" y="14" style="fill:#fff;font-size:44px">${e(t('yoshi'))}</text></g>`; }
  if (tt >= KAZAN) h += `<g transform="translate(500 80)"><rect x="-140" y="-24" width="280" height="44" rx="22" fill="var(--tq)"/><text class="lbl" text-anchor="middle" y="7" style="fill:#fff;font-size:24px">${e(t('kazandi'))}</text></g>`;
  $('dyn').innerHTML = h;
  let ph = 0; PH.forEach(([a, i]) => { if (tt >= a) ph = i; });
  const msg = t('durum')[ph]; if ($('status').textContent !== msg) $('status').textContent = msg;
  const sc = `${e(t('minderde'))}: <span class="t">${e(t('tq'))} ${say[0]}/6</span> · <span class="b">${e(t('bd'))} ${say[1]}/6</span>`;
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
  $('st').innerHTML = floor
    + `<text class="sm" x="270" y="54" text-anchor="middle" style="fill:var(--tq);opacity:1">${e(t('yariT'))}</text><text class="sm" x="730" y="54" text-anchor="middle" style="fill:var(--bd);opacity:1">${e(t('yariB'))}</text>`
    + `<text class="sm" x="900" y="190" text-anchor="middle" style="fill:var(--tq);opacity:1">${e(t('hedefT'))}</text><text class="sm" x="100" y="190" text-anchor="middle" style="fill:var(--bd);opacity:1">${e(t('hedefB'))}</text>`
    + `<text class="sm" x="770" y="430" text-anchor="end" style="fill:var(--or);opacity:1">${e(t('yasak'))}</text>`;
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
