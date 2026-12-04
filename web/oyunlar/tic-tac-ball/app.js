{
const METIN = {
  tr: {
    sekme: 'Tic-Tac-Ball · Çember', aciklama: "Tic-Tac-Ball nasıl oynanır: bayrak yarışı ile XOX'un birleşimi, animasyonlu anlatım.",
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Tic-Tac-Ball nasıl oynanır?',
    giris: "Bayrak yarışı ile XOX'un birleşimi. İki takım aynı anda koşar. Parkuru vurulmadan bitiren oyuncu bir pul kazanır ve onu ızgaraya koyar. Yan yana üç pulu ilk dizen takım turu alır.",
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: "Tic-Tac-Ball sahasının üstten animasyonu",
    tur: 'Tur 1/9', tq: 'Turkuaz', bd: 'Bordo', tqTakim: 'Turkuaz takım', bdTakim: 'Bordo takım',
    engel: 'Engel', slalom: 'Slalom (git-dön)', koridor: 'Atış koridoru · 10 m', toplama: 'Toplama alanı', atici: 'rakip atıcı', izgara: 'XOX ızgarası (3×3)', vuruldu: 'Vuruldu!', kazandi: 'Turkuaz turu aldı!',
    adim: [
      ['Sıradan çık', 'Takım arka arkaya dizilir. İki takım aynı anda, bayrak yarışı gibi koşar.'],
      ['Engeli atla', 'Turuncu engelin üstünden atlar.'],
      ['Slalom: git ve dön', 'Pulların arasından zikzakla gider, aynı yoldan zikzakla döner.'],
      ['Atış koridorunu geç', "10 m × 4 m'lik koridorda koşar. Kenardaki rakip, sünger topla onu vurmaya çalışır."],
      ['Pul al', 'Vurulmadan toplama alanına varırsa kendi renginden bir pul alır. Vurulursa pulsuz sıraya döner.'],
      ['Izgaraya koy, sıraya dön', 'Pulu 3×3 ızgarada istediği kareye bırakır, koşarak döner ve sıradaki çıkar.'],
      ['Üç pul yan yana: tur biter', 'Yatay, dikey ya da çapraz üçlü. 9 tur oynanır, en çok turu alan kazanır.']
    ],
    durum: ['Turkuaz oyuncu sıradan çıkıyor. Bordo takım da aynı anda koşuyor.', 'Engelin üstünden atlıyor.', 'Slalom: pulların arasından zikzakla gidip aynı yoldan dönüyor.', 'Atış koridoru: kenardaki bordo atıcı sünger topla vurmaya çalışıyor, ıskaladı.', 'Toplama alanına vurulmadan vardı, turkuaz bir pul alıyor.', 'Pulu ızgaraya koyup sıraya koşuyor. Sıradaki oyuncu çıkar.'],
    isabet: 'Bordo oyuncu vuruldu! Pul alamadan sıraya dönüyor, turkuaz takım öne geçiyor.',
    bitti: 'Turkuaz çapraz üçlü yaptı ve turu aldı. Izgara boşaltılır, 2. tur başlar (toplam 9 tur).',
    bilgi: 'Kurallar ve yorumumuz', kurulumB: 'Kurulum (rehberden)', yorumB: 'Şemada yazmayanlar (yorumumuz)', uyarlaB: 'Derse uyarlama',
    kurulum: ["2 takım, 12'şer kişi, yelekle ayrılır", 'Alan 30 × 30 m, koridor 10 × 4 m', '9 tur, çok tur alan kazanır', '8–10 sünger top, 2 engel, 10–15 huni', "20 pul: 10'u ızgara (takım başına 5), 10'u slalom", 'Izgara tebeşir ya da çıtayla çizilir, her takıma bir hakem'],
    yorum: ['Vurulan oyuncu pul almadan sıraya döner', 'Önce engel ve slalom, sonra koridor gelir', 'Atıcılar, sırası gelmeyen rakip oyunculardan seçilir', "5 pul bitip üçlü çıkmazsa, klasik XOX'taki gibi kendi pulunu başka bir kareye taşımak mümkün olabilir"],
    uyarla: ['30 kişilik sınıfta 3–4 kişilik gruplar, iki saha yan yana', 'Pul yoksa renkli yelek ya da huni kullanılabilir', '1–2. sınıfta atışı kaldırın: koşu ve pul koyma yeterli', 'Atıcıya bir çizgi koyun, koridora giremesin'],
    not: "Oyun, Fransızca “Guide projet – Pratiques en mixité” rehberinin 16. sayfasındaki “Pratique 2: Tic-Tac-Ball” şemasından yorumlanarak canlandırılmıştır. Şemada yazmayan kurallar bizim yorumumuzdur."
  },
  en: {
    sekme: 'Tic-Tac-Ball · Çember', aciklama: 'How to play Tic-Tac-Ball: a relay race meets tic-tac-toe, explained with an animation.',
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play Tic-Tac-Ball',
    giris: 'A relay race meets tic-tac-toe. Both teams run at the same time. A player who finishes the course without being hit wins a cone and places it on the grid. The first team to line up three cones wins the round.',
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time', sahne: 'Top-down animation of the Tic-Tac-Ball field',
    tur: 'Round 1/9', tq: 'Teal', bd: 'Maroon', tqTakim: 'Teal team', bdTakim: 'Maroon team',
    engel: 'Hurdle', slalom: 'Slalom (out and back)', koridor: 'Throwing corridor · 10 m', toplama: 'Pick-up zone', atici: 'opponent thrower', izgara: 'Tic-tac-toe grid (3×3)', vuruldu: 'Hit!', kazandi: 'Teal wins the round!',
    adim: [
      ['Leave the line', 'The team lines up in single file. Both teams run at the same time, like a relay.'],
      ['Jump the hurdle', 'Jump over the orange hurdle.'],
      ['Slalom out and back', 'Zigzag between the cones on the way out, and again on the way back.'],
      ['Cross the throwing corridor', 'Run through the 10 m × 4 m corridor. An opponent on the side tries to hit you with a foam ball.'],
      ['Pick up a cone', 'Reach the pick-up zone without being hit and take a cone in your colour. If you are hit, go back to the line without one.'],
      ['Place it, run back', 'Put the cone on any square of the 3×3 grid, run back, and the next player goes.'],
      ['Three in a row ends the round', 'Across, down or diagonal. Best of 9 rounds.']
    ],
    durum: ['A teal player leaves the line. The maroon team is running at the same time.', 'Jumping over the hurdle.', 'Slalom: zigzagging between the cones, then back the same way.', 'Throwing corridor: the maroon thrower tries to hit with a foam ball and misses.', 'Reached the pick-up zone without being hit: teal takes a cone.', 'Places the cone on the grid and runs back. The next player goes.'],
    isabet: 'The maroon player is hit! Back to the line with no cone, and teal pulls ahead.',
    bitti: 'Teal makes a diagonal three and wins the round. The grid is cleared and round 2 begins (9 rounds in all).',
    bilgi: 'Rules and our reading', kurulumB: 'Setup (from the guide)', yorumB: 'Not in the diagram (our reading)', uyarlaB: 'Adapting it for class',
    kurulum: ['2 teams of 12, told apart by bibs', 'Area 30 × 30 m, corridor 10 × 4 m', 'Best of 9 rounds', '8–10 foam balls, 2 hurdles, 10–15 cones', '20 flat cones: 10 for the grid (5 per team), 10 for the slalom', 'Grid drawn with chalk or slats, one referee per team'],
    yorum: ['A player who is hit returns to the line without a cone', 'Hurdle and slalom come first, then the corridor', 'Throwers are opponents who are not running at the moment', 'If all 5 cones are down with no three in a row, players may move one of their own cones, as in classic tic-tac-toe'],
    uyarla: ['With 30 pupils, groups of 3–4 on two fields side by side', 'No flat cones? Use coloured bibs or tall cones', 'For ages 6–7, drop the throwing: running and placing is enough', 'Give throwers a line so they stay out of the corridor'],
    not: 'Animated from our reading of the “Pratique 2: Tic-Tac-Ball” diagram on page 16 of the French “Guide projet – Pratiques en mixité”. Rules not shown in the diagram are our interpretation.'
  },
  fr: {
    sekme: 'Tic-Tac-Ball · Çember', aciklama: "Comment jouer au Tic-Tac-Ball : un relais qui rencontre le morpion, expliqué en animation.",
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember : une application de gestion de classe',
    baslik: 'Comment jouer au Tic-Tac-Ball ?',
    giris: "Un mélange de relais et de morpion. Les deux équipes courent en même temps. Le joueur qui finit le parcours sans être touché gagne une coupelle et la pose sur la grille. La première équipe qui en aligne trois remporte la manche.",
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps', sahne: 'Animation du terrain de Tic-Tac-Ball vu de dessus',
    tur: 'Manche 1/9', tq: 'Turquoise', bd: 'Bordeaux', tqTakim: 'Équipe turquoise', bdTakim: 'Équipe bordeaux',
    engel: 'Haie', slalom: 'Slalom (aller-retour)', koridor: 'Couloir de tir · 10 m', toplama: 'Zone de récupération', atici: 'tireur adverse', izgara: 'Grille du morpion (3×3)', vuruldu: 'Touché !', kazandi: 'Turquoise gagne la manche !',
    adim: [
      ['Sortir de la file', "L'équipe est en file indienne. Les deux équipes courent en même temps, comme un relais."],
      ['Sauter la haie', 'Il saute par-dessus la haie orange.'],
      ['Slalom aller-retour', "Il zigzague entre les coupelles à l'aller, puis au retour."],
      ['Traverser le couloir de tir', "Il court dans le couloir de 10 m × 4 m. Un adversaire sur le côté essaie de le toucher avec un ballon en mousse."],
      ['Prendre une coupelle', "S'il atteint la zone de récupération sans être touché, il prend une coupelle de sa couleur. S'il est touché, il retourne dans la file sans coupelle."],
      ['La poser, revenir', 'Il pose la coupelle sur la case de son choix, revient en courant, et le suivant part.'],
      ['Trois alignées : fin de la manche', 'En ligne, en colonne ou en diagonale. Au meilleur des 9 manches.']
    ],
    durum: ["Un joueur turquoise sort de la file. L'équipe bordeaux court en même temps.", 'Il saute la haie.', 'Slalom : il zigzague entre les coupelles, puis revient par le même chemin.', 'Couloir de tir : le tireur bordeaux essaie de le toucher avec un ballon en mousse, et le rate.', 'Arrivé dans la zone de récupération sans être touché : turquoise prend une coupelle.', 'Il pose la coupelle sur la grille et revient en courant. Le suivant part.'],
    isabet: 'Le joueur bordeaux est touché ! Il retourne dans la file sans coupelle, turquoise prend l’avantage.',
    bitti: 'Turquoise aligne trois coupelles en diagonale et gagne la manche. On vide la grille, la 2e manche commence (9 manches en tout).',
    bilgi: 'Règles et notre lecture', kurulumB: "Mise en place (d'après le guide)", yorumB: 'Ce que le schéma ne précise pas (notre lecture)', uyarlaB: 'Adapter en classe',
    kurulum: ['2 équipes de 12, avec chasubles', 'Espace 30 × 30 m, couloir 10 × 4 m', 'Au meilleur des 9 manches', '8 à 10 ballons en mousse, 2 haies, 10 à 15 cônes', '20 coupelles : 10 pour la grille (5 par équipe), 10 pour le slalom', 'Grille tracée à la craie ou avec des lattes, un arbitre par équipe'],
    yorum: ['Un joueur touché retourne dans la file sans coupelle', "La haie et le slalom d'abord, puis le couloir", 'Les tireurs sont des adversaires qui ne courent pas à ce moment-là', "Si les 5 coupelles sont posées sans alignement, on peut déplacer une de ses coupelles, comme au morpion classique"],
    uyarla: ['Avec 30 élèves, groupes de 3 ou 4 sur deux terrains côte à côte', 'Sans coupelles, utiliser des chasubles ou des cônes de couleur', 'Pour les 6–7 ans, supprimer les tirs : courir et poser suffit', 'Tracer une ligne pour les tireurs, hors du couloir'],
    not: "Animation réalisée d'après notre lecture du schéma « Pratique 2 : Tic-Tac-Ball », page 16 du « Guide projet – Pratiques en mixité ». Les règles absentes du schéma sont notre interprétation."
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
const C = 90, GX = 680, GY = 185, TH = [[290, 148], [290, 602]];
const cell = i => [GX + C * (i % 3) + C / 2, GY + C * Math.floor(i / 3) + C / 2];
const PILE = [[522, 195], [546, 195], [522, 220], [546, 220], [534, 245]];
const ring = (x, y, col, s = 1, op = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><ellipse cx="2" cy="4" rx="11" ry="9" fill="#000" opacity=".16"/><circle r="10" fill="${col}"/><circle r="10" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/><circle r="3.5" fill="var(--floor)"/></g>`;
const tok = (x, y, col, s = 1, op = 1, ex = '') => `<g transform="translate(${x} ${y})" opacity="${op}"><ellipse cx="${3 * s}" cy="${5 * s}" rx="${14 * s}" ry="${12 * s}" fill="#000" opacity="${.22 / s}"/><g transform="scale(${s})"><circle r="13" fill="${col}" stroke="#fff" stroke-width="3"/><circle cx="-4" cy="-4" r="4" fill="#fff" opacity=".35"/></g>${ex}</g>`;
const ball = (x, y, op = 1) => `<g transform="translate(${x} ${y})" opacity="${op}"><circle r="8" fill="var(--ball)" stroke="#b8860b" stroke-width="1.5"/><path d="M-8 0Q0 -5 8 0M0 -8Q-4 0 0 8" stroke="#b8860b" stroke-width="1.2" fill="none"/></g>`;

function lane(oy, team, name) {
  return `<text class="lbl" x="20" y="${140 + oy}" style="fill:${team}">${e(name)}</text>
  ${tok(28, 76 + oy, team)}${tok(28, 104 + oy, team)}
  <rect x="156" y="${62 + oy}" width="9" height="56" rx="3" fill="var(--or)"/>
  <text class="sm" x="160" y="${50 + oy}" text-anchor="middle">${e(t('engel'))}</text>
  ${[240, 300, 360, 420].map(x => ring(x, 90 + oy, 'var(--or)', .8)).join('')}
  <path d="M215 ${68 + oy}q30 -14 60 0q30 14 60 0q30 -14 60 0" stroke="var(--ink)" stroke-opacity=".35" stroke-dasharray="4 5" fill="none" stroke-width="2"/>
  <text class="sm" x="330" y="${50 + oy}" text-anchor="middle">${e(t('slalom'))}</text>
  <rect x="440" y="${170 + oy}" width="40" height="100" fill="var(--line)" opacity=".35"/>
  <rect x="100" y="${170 + oy}" width="380" height="100" fill="none" stroke="var(--line)" stroke-width="4"/>
  <line x1="440" y1="${170 + oy}" x2="440" y2="${270 + oy}" stroke="var(--line)" stroke-width="3" stroke-dasharray="6 5"/>
  <text class="sm" x="112" y="${260 + oy}">${e(t('koridor'))}</text>
  <text class="sm" x="470" y="${292 + oy}" text-anchor="middle">${e(t('toplama'))}</text>
  <text class="sm" x="312" y="${oy ? 608 : 154}">${e(t('atici'))}</text>
  <line x1="565" y1="${oy ? 530 : 222}" x2="662" y2="${oy ? 440 : 236}" stroke="${team}" stroke-width="3" stroke-dasharray="7 6" opacity=".7"/>`;
}
let planks = ''; for (let x = 0; x < 1000; x += 46) planks += `<rect x="${x}" y="0" width="2" height="640" fill="var(--plank)"/>`;
let grid = ''; for (let k = 1; k < 3; k++) grid += `<line x1="${GX + C * k}" y1="${GY - 10}" x2="${GX + C * k}" y2="${GY + 3 * C + 10}" stroke="var(--line)" stroke-width="5" stroke-linecap="round"/><line x1="${GX - 10}" y1="${GY + C * k}" x2="${GX + 3 * C + 10}" y2="${GY + C * k}" stroke="var(--line)" stroke-width="5" stroke-linecap="round"/>`;

function build(plan, oy, f) {
  const s = [], places = []; let p = [55, 90 + oy], tm = 0;
  const add = (to, d, ph, k) => { s.push({ a: p, b: to, t0: tm, t1: tm + d * f, ph, k }); tm += d * f; p = to; };
  for (const r of plan) {
    add([130, 90 + oy], .6, 0); add([182, 90 + oy], .5, 1, 'jump');
    add([450, 90 + oy], 1.6, 2, 'sl+'); add([200, 90 + oy], 1.6, 2, 'sl-');
    add([88, 220 + oy], .8, 3);
    if (r.hit) { add([270, 220 + oy], 1, 3, 'corrH'); add([270, 220 + oy], .8, 4, 'hit'); add([55, 90 + oy], 1.6, 5, 'ret'); }
    else { add([455, 220 + oy], 2, 3, 'corr'); add([520, 220 + oy], .4, 4, 'grab'); const c = cell(r.cell); add(c, 1.1, 5, 'carry'); add(c, .35, 5, 'place'); places.push({ t: tm, i: r.cell }); add([55, 90 + oy], 1.4, 5, 'ret'); }
  }
  return { s, places };
}
const T = [build([{ cell: 4 }, { cell: 0 }, { cell: 8 }], 0, 1), build([{ cell: 1 }, { hit: 1 }, { cell: 2 }], 310, 1.1)];
const WIN = T[0].places[2].t, LEN = WIN + 4.5;
const places = [...T[0].places.map(p => ({ ...p, c: 'var(--tq)' })), ...T[1].places.map(p => ({ ...p, c: 'var(--bd)' }))].filter(p => p.t <= WIN);
const at = (g, u) => { const x = g.a[0] + (g.b[0] - g.a[0]) * u; let y = g.a[1] + (g.b[1] - g.a[1]) * u;
  if (g.k === 'sl+' || g.k === 'sl-') { const r = Math.max(0, Math.min(1, (x - 182) / 40, (450 - x) / 30)); y += (g.k === 'sl+' ? 1 : -1) * 24 * r * Math.cos(Math.PI * (x - 240) / 60); } return [x, y]; };
const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const seg = (tl, tt) => { for (const g of tl.s) if (tt < g.t1) return g; return tl.s[tl.s.length - 1]; };

let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0;
if (!play) tNow = WIN + 1;
$('scrub').max = LEN;

function draw() {
  const tt = Math.min(tNow, WIN); let h = '', status = '', ph = 0;
  for (const p of places) if (tNow >= p.t) { const k = Math.min(1, (tNow - p.t) / .35); const [x, y] = cell(p.i); h += ring(x, y, p.c, 2.1 * (k < 1 ? .6 + .6 * k : 1)); }
  T.forEach((tl, n) => {
    const g = seg(tl, tt), u = Math.max(0, Math.min(1, (tt - g.t0) / (g.t1 - g.t0))), [x, y] = at(g, u);
    const col = n ? 'var(--bd)' : 'var(--tq)', rcol = n ? 'var(--tq)' : 'var(--bd)', th = TH[n];
    const placed = tl.places.filter(p => p.t <= tt).length, carry = g.k === 'carry' || (g.k === 'grab' && u > .6) || (g.k === 'place' && u < .7);
    for (let i = 0; i < 5 - placed - (carry ? 1 : 0); i++) h += ring(PILE[i][0], PILE[i][1] + n * 310, col, .9);
    let fly = null, bop = 1;
    if (g.k === 'corr') { const k = (u - .2) / .35; if (k > 0 && k < 1.7) { const tg = at(g, .55); fly = lerp(th, [tg[0] - 80, tg[1]], k); bop = k > 1.3 ? (1.7 - k) / .4 : 1; } }
    if (g.k === 'corrH') { const k = (u - .35) / .65; if (k > 0) fly = lerp(th, g.b, k); }
    if (g.k === 'hit') { fly = [g.b[0] - 34 * u, g.b[1] + (n ? 40 : -40) * u]; bop = 1 - u; }
    h += tok(th[0], th[1], rcol, 1, 1, fly ? '' : ball(14, -6));
    const sc = g.k === 'jump' ? 1 + .45 * Math.sin(Math.PI * u) : 1;
    let ex = carry ? `<g transform="translate(0 -20)">${ring(0, 0, col, .9)}</g>` : '';
    if (g.k === 'hit') ex += `<text class="lbl" y="-26" text-anchor="middle" style="fill:#e0263b">${e(t('vuruldu'))}</text>`;
    const op = g.k === 'ret' ? .55 : (g.k === 'hit' && Math.floor(u * 8) % 2 ? .35 : 1);
    h += tok(x, y, col, sc, op, ex);
    if (fly) h += ball(fly[0], fly[1], bop);
    if (n === 0) ph = g.ph;
    if (n === 1 && (g.k === 'hit' || (g.k === 'corrH' && u > .7))) status = t('isabet');
  });
  if (tNow >= WIN) {
    const a = cell(0), b = cell(8), k = Math.min(1, (tNow - WIN) / .6), p0 = lerp(a, b, -.15), p1 = lerp(a, b, -.15 + 1.3 * k);
    h += `<line x1="${p0[0]}" y1="${p0[1]}" x2="${p1[0]}" y2="${p1[1]}" stroke="var(--tq)" stroke-width="10" stroke-linecap="round" opacity=".85"/><text class="lbl" x="${GX + 1.5 * C}" y="${GY + 3 * C + 46}" text-anchor="middle" style="fill:var(--tq);font-size:26px">${e(t('kazandi'))}</text>`;
    ph = 6; status = t('bitti');
  }
  $('dyn').innerHTML = h;
  const st = status || t('durum')[ph];
  if ($('status').textContent !== st) $('status').textContent = st;
  const sc = `${e(t('tur'))} · <span class="t">${e(t('tq'))} ${tNow >= WIN ? 1 : 0}</span> – <span class="b">0 ${e(t('bd'))}</span>`;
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
function dilDegisti() {
  $('st').innerHTML = planks + lane(0, 'var(--tq)', t('tqTakim')) + lane(310, 'var(--bd)', t('bdTakim')) + grid + `<text class="lbl" x="${GX + 1.5 * C}" y="${GY - 24}" text-anchor="middle">${e(t('izgara'))}</text>`;
  $('steps').innerHTML = t('adim').map(([b, s]) => `<li tabindex="0"><div><b>${e(b)}</b><span>${e(s)}</span></div></li>`).join('');
  [...$('steps').children].forEach((li, i) => { li.onclick = () => jump(i); li.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); jump(i); } }; });
  etiketler(); draw();
}
const jump = i => { tNow = i === 6 ? WIN + .7 : T[0].s.find(g => g.ph === i).t0 + .05; };
function loop(ms) { const dt = last ? Math.min(.1, (ms - last) / 1000) : 0; last = ms; if (play) { tNow += dt * sp; if (tNow > LEN) tNow = 0; } draw(); requestAnimationFrame(loop); }
$('play').onclick = () => { play = !play; etiketler(); };
const SP = [1, 2, .5]; $('spd').onclick = () => { sp = SP[(SP.indexOf(sp) + 1) % 3]; etiketler(); };
$('scrub').oninput = ev => { tNow = +ev.target.value; };
Dil.basla(METIN, dilDegisti);
requestAnimationFrame(loop);
}
