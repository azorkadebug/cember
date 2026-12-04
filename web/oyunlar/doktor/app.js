{
const METIN = {
  tr: {
    sekme: 'Doktor · Çember', aciklama: 'Doktor (Medic) nasıl oynanır: iki takımlı yakar top, gizli doktor oturanlara dokunup iyileştirir.',
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Doktor nasıl oynanır?',
    giris: 'İki takımlı bir yakar top. Vurulan olduğu yere oturur; takımın gizli doktoru ona dokunursa kalkar. Ama iyileştiren doktor kendini ele verir: doktor vurulursa o takımda iyileştirme biter. Rakibin hepsini oturtan takım kazanır.',
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: 'Doktor oyununun salondan üstten animasyonu',
    tq: 'Turkuaz', bd: 'Bordo', ayakta: 'Ayakta', gizli: '+ = gizli doktor (rakip bilmez)',
    vuruldu: 'Vuruldu: oturur', iyilesti: 'İyileşti!', belli: 'Doktor belli oldu', dVuruldu: 'Doktor vuruldu: iyileştirme bitti', sonra: 'Bir süre sonra…', kazandi: 'Turkuaz takım kazandı!',
    adim: [
      ['İki takım, gizli doktor', 'Takımlar kendi yarısında oynar. Her takım bir doktoru gizlice seçip öğretmene söyler; rakip kim olduğunu bilmez.'],
      ['Vurulan oturur', 'Omuz altından değen topla vurulan oyuncu olduğu yere oturur.'],
      ['Doktor dokununca iyileşir', 'Doktor oturan takım arkadaşına dokunur, o kalkıp oyuna döner. Ama rakip artık doktoru tanır.'],
      ['Doktoru vur', 'Doktor vurulursa o da oturur ve kimse onu iyileştiremez. O takımda iyileştirme biter.'],
      ['Hepsini oturtan kazanır', 'Rakip takımın bütün oyuncularını oturtan takım turu kazanır.']
    ],
    durum: ['İki takım kendi yarısında. Her takımın bir gizli doktoru var: yalnız biz görüyoruz, rakip bilmiyor.', 'Bordo oyuncu attı, turkuaz oyuncu vuruldu: olduğu yere oturdu.', 'Turkuazın doktoru gelip dokundu, arkadaşı kalktı. Ama bordolar artık doktoru tanıyor. Aynı şey bordo takımda da oluyor.', 'Turkuaz, belli olan bordo doktoru vurdu: doktor oturdu, bordoda artık kimse iyileşemez.', 'Bordolar vuruldukça oturuyor; turkuazın doktoru hâlâ iyileştiriyor. Bütün bordolar oturunca turkuaz kazanır.'],
    bilgi: 'Kurallar ve öneriler', kurulumB: 'Kurulum', yorumB: 'Ayrıntılar', uyarlaB: 'Derse uyarlama',
    kurulum: ['1–8. sınıf için uygun', '3–6 sünger top, takım yelekleri', 'Salon orta çizgiden ikiye bölünür, her takım kendi yarısında', 'Her takım gizlice bir doktor seçer ve öğretmene söyler'],
    yorum: ['Yalnız omuz ve altı sayılır; başa gelen top geçmez', 'Rakip yarıya geçmek yok', 'Doktor da top atıp tutabilir', 'Vurulan doktor oturur ve iyileştirilemez; o takımda kalkış biter'],
    uyarla: ['Kalabalık sınıfta her takıma 2 doktor verin', 'Scooter varsa: doktor oturanı scooter ambulansla kendi yarısındaki “hastane” minderine götürür, oyuncu oradan oyuna döner', 'Tur uzarsa süre koyun: ayakta en çok oyuncusu olan kazanır', 'Doktoru gizli tutmak için iyileştirmeyi dikkat dağıtırken yapmayı konuşun'],
    not: 'PhysEdGames’in “Doctor Dodgeball” oyunundan uyarlandı; gizli doktor ve dokunarak iyileştirme yaygın “Medic” kuralıdır.'
  },
  en: {
    sekme: 'Medic · Çember', aciklama: 'How to play Medic: two-team dodgeball where a secret medic heals teammates with a touch.',
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play Medic',
    giris: 'Two-team dodgeball. Get hit and you sit where you are; your team’s secret medic can touch you back into the game. But healing gives the medic away: once the medic is hit, that team can no longer heal. The team that gets every opponent sitting wins.',
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time', sahne: 'Top-down animation of a Medic dodgeball game in a gym',
    tq: 'Teal', bd: 'Maroon', ayakta: 'Standing', gizli: '+ = secret medic (unknown to opponents)',
    vuruldu: 'Hit: sits down', iyilesti: 'Healed!', belli: 'Medic revealed', dVuruldu: 'Medic hit: no more healing', sonra: 'Some time later…', kazandi: 'Teal team wins!',
    adim: [
      ['Two teams, a secret medic', 'Teams play in their own half. Each team secretly picks a medic and tells the teacher; the other team does not know who.'],
      ['Hit? Sit down', 'A player hit by a ball at shoulder height or below sits down on the spot.'],
      ['A touch heals', 'The medic touches a sitting teammate, who gets up and plays on. But now the opponents know who the medic is.'],
      ['Hit the medic', 'A medic who is hit sits too and cannot be healed. That team can no longer heal.'],
      ['Sit them all to win', 'The team that gets every opponent sitting wins the round.']
    ],
    durum: ['Both teams in their own half. Each team has a secret medic: we can see them, the opponents cannot.', 'A maroon player throws and a teal player is hit: sits down on the spot.', 'The teal medic comes over and touches them back in. But maroon now knows who the medic is. The same happens on the maroon side.', 'Teal hits the revealed maroon medic: the medic sits, and nobody on maroon can be healed now.', 'Maroon players sit as they are hit, while the teal medic keeps healing. When every maroon player is sitting, teal wins.'],
    bilgi: 'Rules and tips', kurulumB: 'Setup', yorumB: 'Details', uyarlaB: 'Adapting it for class',
    kurulum: ['Suitable for grades 1–8', '3–6 foam balls, bibs', 'Gym split at the centre line, each team in its own half', 'Each team secretly picks a medic and tells the teacher'],
    yorum: ['Only shoulders and below count; a ball to the head does not', 'No crossing into the other half', 'The medic can throw and catch too', 'A medic who is hit sits and cannot be healed; that team’s healing is over'],
    uyarla: ['With a big class, give each team 2 medics', 'With scooters: the medic takes the sitting player on a scooter ambulance to a “hospital” mat in their half, and the player returns from there', 'If a round drags on, set a time limit: the team with most players standing wins', 'Talk about healing while the opponents are distracted to keep the medic secret'],
    not: 'Adapted from “Doctor Dodgeball” on PhysEdGames; the secret medic and healing with a touch are the common “Medic” rules.'
  },
  fr: {
    sekme: 'Balle au docteur · Çember', aciklama: "Comment jouer à la balle au docteur : une balle au prisonnier à deux équipes où un docteur secret soigne d'un simple contact.",
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember : une application de gestion de classe',
    baslik: 'Comment jouer à la balle au docteur ?',
    giris: "Une balle au prisonnier à deux équipes. Touché, on s'assoit sur place ; le docteur secret de l'équipe peut nous remettre en jeu d'un contact. Mais en soignant, le docteur se dévoile : s'il est touché, son équipe ne peut plus soigner. L'équipe qui fait asseoir tous les adversaires gagne.",
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps', sahne: "Animation vue de dessus d'une partie de balle au docteur",
    tq: 'Turquoise', bd: 'Bordeaux', ayakta: 'Debout', gizli: '+ = docteur secret (inconnu des adversaires)',
    vuruldu: "Touché : il s'assoit", iyilesti: 'Soigné !', belli: 'Docteur dévoilé', dVuruldu: 'Docteur touché : plus de soins', sonra: 'Un peu plus tard…', kazandi: "L'équipe turquoise gagne !",
    adim: [
      ['Deux équipes, un docteur secret', "Chaque équipe joue dans son camp. Elle choisit en secret un docteur et le dit à l'enseignant ; l'autre équipe ne sait pas qui c'est."],
      ['Touché : assis', "Le joueur touché par un ballon sous les épaules s'assoit sur place."],
      ['Un contact soigne', "Le docteur touche un coéquipier assis, qui se relève et rejoue. Mais l'adversaire connaît maintenant le docteur."],
      ['Viser le docteur', "Un docteur touché s'assoit aussi et ne peut pas être soigné. Son équipe ne peut plus soigner."],
      ['Tous assis : gagné', "L'équipe qui fait asseoir tous les adversaires gagne la manche."]
    ],
    durum: ["Les deux équipes sont dans leur camp. Chacune a un docteur secret : nous le voyons, l'adversaire non.", "Un bordeaux tire, un turquoise est touché : il s'assoit sur place.", "Le docteur turquoise vient le toucher et il se relève. Mais les bordeaux connaissent maintenant le docteur. Même chose côté bordeaux.", "Les turquoise touchent le docteur bordeaux dévoilé : il s'assoit, plus personne chez les bordeaux ne peut être soigné.", "Les bordeaux s'assoient au fil des tirs, le docteur turquoise continue de soigner. Quand tous les bordeaux sont assis, les turquoise gagnent."],
    bilgi: 'Règles et conseils', kurulumB: 'Mise en place', yorumB: 'Détails', uyarlaB: 'Adapter en classe',
    kurulum: ['Convient de 6 à 14 ans', '3 à 6 ballons en mousse, chasubles', 'Gymnase coupé à la ligne médiane, chaque équipe dans son camp', "Chaque équipe choisit un docteur en secret et le dit à l'enseignant"],
    yorum: ['Seuls les épaules et en dessous comptent ; pas la tête', 'Interdit de passer dans le camp adverse', 'Le docteur peut aussi tirer et attraper', "Un docteur touché s'assoit et ne peut pas être soigné ; son équipe ne soigne plus"],
    uyarla: ['Avec une grande classe, 2 docteurs par équipe', "Avec des trottinettes (scooters) : le docteur emmène le joueur assis en ambulance jusqu'au tapis « hôpital » de son camp, d'où il revient en jeu", "Si la manche s'éternise, fixer une durée : l'équipe la plus nombreuse debout gagne", "Pour garder le docteur secret, soigner quand l'adversaire regarde ailleurs"],
    not: "Adapté de « Doctor Dodgeball » sur PhysEdGames ; le docteur secret et les soins par contact sont les règles courantes du jeu « Medic »."
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
const COL = ['var(--tq)', 'var(--bd)'];
const SAC = ['#2b1d14', '#5a3a1e', '#1b1b1b', '#b0702a', '#3a2418', '#1b1b1b', '#6b3f1f', '#2b1d14', '#c08a3e', '#1b1b1b', '#5a3a1e', '#2b1d14'];
const takim = i => i < 6 ? 0 : 1, DOK = [3, 9];
// [zaman, x, y, durum] — 0 ayakta, 1 oturuyor (iyileşebilir), 2 oturuyor (doktor: iyileşmez)
const P = [
  [[0,150,120,0]],
  [[0,300,200,0],[2.6,300,200,0],[2.61,300,200,1],[5.2,300,200,1],[5.21,300,200,0]],
  [[0,200,330,0],[12.9,200,330,0],[12.91,200,330,1],[13.9,200,330,1],[13.91,200,330,0]],
  [[0,110,440,0],[4,110,440,0],[5,258,240,0],[5.4,258,240,0],[6.8,170,400,0],[12.9,170,400,0],[13.8,160,372,0]],
  [[0,390,430,0]],
  [[0,410,110,0]],
  [[0,700,150,0],[12,700,150,0],[12.01,700,150,1]],
  [[0,620,330,0],[7.2,620,330,0],[7.21,620,330,1],[8.6,620,330,1],[8.61,620,330,0],[14.4,620,330,0],[14.41,620,330,1]],
  [[0,850,250,0],[12.6,850,250,0],[12.61,850,250,1]],
  [[0,890,450,0],[7.4,890,450,0],[8.4,648,356,0],[8.8,648,356,0],[9.6,760,410,0],[10.2,760,410,0],[10.21,760,410,2]],
  [[0,830,100,0],[13.2,830,100,0],[13.21,830,100,1]],
  [[0,640,480,0],[13.8,640,480,0],[13.81,640,480,1]]
];
const st = (p, tt) => { const q = P[p]; let i = 0; while (i < q.length - 1 && q[i + 1][0] <= tt) i++; const a = q[i], b = q[i + 1];
  if (!b) return { x: a[1], y: a[2], m: a[3] };
  const u = (tt - a[0]) / (b[0] - a[0]); return { x: a[1] + (b[1] - a[1]) * u, y: a[2] + (b[2] - a[2]) * u, m: a[3] }; };
// Atışlar: [atış, isabet, atan, hedef]
const AT = [[1.8, 2.6, 6, 1], [6.4, 7.2, 4, 7], [9.4, 10.2, 5, 9], [11.5, 12, 0, 6], [12.1, 12.6, 5, 8], [12.4, 12.9, 10, 2], [12.7, 13.2, 4, 10], [13.3, 13.8, 0, 11], [13.9, 14.4, 4, 7]];
const ACIK = [5.2, 8.6]; // doktorların belli olduğu an
const EV = [[2.6, 1, 'vuruldu', '#d2553a'], [5.2, 1, 'iyilesti', 'var(--tq)'], [5.3, 3, 'belli', 'var(--ink)', 64], [7.2, 7, 'vuruldu', '#d2553a'], [8.6, 7, 'iyilesti', 'var(--tq)'], [8.7, 9, 'belli', 'var(--ink)', 64], [10.2, 9, 'dVuruldu', '#d2553a'], [13.9, 2, 'iyilesti', 'var(--tq)']];
const PH = [[0, 0], [1.8, 1], [4, 2], [9.4, 3], [11.2, 4]], SONRA = 11.2, KAZAN = 15, LEN = 19;
const kid = (x, y, i, m, dok, acik) => { const c = COL[takim(i)];
  const art = dok ? `<g transform="translate(0 ${m ? -20 : -24})"><circle r="9" fill="${acik ? '#fff' : 'none'}" stroke="${acik ? '#d2553a' : '#fff'}" stroke-width="2" ${acik ? '' : 'stroke-dasharray="3 3" opacity=".8"'}/><path d="M-5 0H5M0 -5V5" stroke="${acik ? '#d2553a' : '#fff'}" stroke-width="3"/></g>` : '';
  if (m) return `<g transform="translate(${x} ${y}) scale(1.2)" opacity="${m === 2 ? .55 : 1}"><ellipse cx="2" cy="10" rx="18" ry="9" fill="#000" opacity=".2"/><ellipse cy="12" rx="15" ry="6" fill="#3b3b4f"/><ellipse rx="13" ry="9" fill="${c}" stroke="#fff" stroke-width="2"/><circle cy="-2" r="7.5" fill="#f1c7a0"/><path d="M-7.5 -1A7.5 7.5 0 0 1 7.5 -1Q7 -5 3 -7Q0 -4 -7.5 -1Z" fill="${SAC[i]}"/>${art}</g>`;
  return `<g transform="translate(${x} ${y}) scale(1.3)"><ellipse cx="3" cy="6" rx="17" ry="12" fill="#000" opacity=".2"/><circle cx="-17" cy="3" r="4.5" fill="#f1c7a0" stroke="#c99b75"/><circle cx="17" cy="3" r="4.5" fill="#f1c7a0" stroke="#c99b75"/><ellipse rx="16" ry="11" fill="${c}" stroke="#fff" stroke-width="2"/><circle r="8" fill="#f1c7a0"/><path d="M-8 1A8 8 0 0 1 8 1Q8 -3 4 -5Q0 -2 -8 1Z" fill="${SAC[i]}"/><path d="M-8 1A8 8 0 0 1 8 1" fill="none" stroke="${SAC[i]}" stroke-width="3"/>${art}</g>`; };
const ball = (x, y, sc = 1) => `<g transform="translate(${x} ${y}) scale(${sc})"><circle r="8" fill="var(--ball)" stroke="#b8860b" stroke-width="1.5"/><path d="M-8 0Q0 -5 8 0M0 -8Q-4 0 0 8" stroke="#b8860b" stroke-width="1.2" fill="none"/></g>`;
const burst = (x, y, k) => { let d = ''; for (let a = 0; a < 8; a++) { const r = a * Math.PI / 4, r1 = 18 + 14 * k, r2 = 26 + 22 * k; d += `M${(x + Math.cos(r) * r1).toFixed(1)} ${(y + Math.sin(r) * r1).toFixed(1)}L${(x + Math.cos(r) * r2).toFixed(1)} ${(y + Math.sin(r) * r2).toFixed(1)}`; } return `<path d="${d}" stroke="var(--ball)" stroke-width="4" stroke-linecap="round" opacity="${1 - k}"/>`; };
let floor = ''; for (let x = 0; x < 1000; x += 46) floor += `<rect x="${x}" y="0" width="2" height="600" fill="var(--plank)"/>`;
floor += '<rect x="40" y="30" width="460" height="520" fill="var(--tq)" opacity=".07"/><rect x="500" y="30" width="460" height="520" fill="#9b1d42" opacity=".07"/>';
floor += '<g fill="none" stroke="var(--line)" stroke-width="4"><rect x="40" y="30" width="920" height="520" rx="4"/><line x1="500" y1="30" x2="500" y2="550"/><circle cx="500" cy="290" r="60"/></g>';
let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0;
if (!play) tNow = 5.6;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = q0; play = false; }
$('scrub').max = LEN;
function draw() {
  const tt = tNow; let h = '';
  const S0 = P.map((_, i) => st(i, tt)), say = [0, 0];
  S0.forEach((q, i) => { if (!q.m) say[takim(i)]++; });
  if (tt > 4.95 && tt < 5.5) { const a = S0[3], b = S0[1]; h += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="var(--tq)" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>`; }
  if (tt > 8.35 && tt < 8.9) { const a = S0[9], b = S0[7]; h += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="var(--bd)" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>`; }
  if (tt > 13.7 && tt < 14.1) { const a = S0[3], b = S0[2]; h += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="var(--tq)" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>`; }
  S0.forEach((q, i) => { const d = DOK.indexOf(i); h += kid(q.x, q.y, i, q.m, d >= 0, d >= 0 && tt >= ACIK[d]); });
  for (const [a, b, p, hd] of AT) {
    const A = S0[p], hand = [A.x + (takim(p) ? -18 : 18), A.y - 12];
    if (tt >= a - .6 && tt < a) h += ball(hand[0], hand[1]);
    else if (tt >= a && tt < b) { const B = st(hd, b), u = (tt - a) / (b - a), z = 4 * u * (1 - u);
      for (let k = 1; k <= 5; k++) { const v = Math.max(0, u - k * .05); h += `<circle cx="${hand[0] + (B.x - hand[0]) * v}" cy="${hand[1] + (B.y - hand[1]) * v - 30 * 4 * v * (1 - v)}" r="${7 - k}" fill="var(--ball)" opacity="${.45 - k * .07}"/>`; }
      h += ball(hand[0] + (B.x - hand[0]) * u, hand[1] + (B.y - hand[1]) * u - 30 * z, 1 + .4 * z); }
    else if (tt >= b && tt < b + .5) { const B = st(hd, b); h += burst(B.x, B.y, (tt - b) / .5); }
  }
  for (const [a, p, key, col, dy = 0] of EV) if (tt >= a && tt < a + 1.6) h += `<text class="lbl" x="${S0[p].x}" y="${S0[p].y - 40 + dy}" text-anchor="middle" style="fill:${col};paint-order:stroke;stroke:var(--floor);stroke-width:5px">${e(t(key))}</text>`;
  if (tt >= SONRA && tt < SONRA + 1.6) h += `<g transform="translate(500 80)"><rect x="-90" y="-22" width="180" height="40" rx="20" fill="var(--ink)" opacity=".8"/><text class="lbl" text-anchor="middle" y="6" style="fill:var(--bg)">${e(t('sonra'))}</text></g>`;
  if (tt >= KAZAN) h += `<g transform="translate(500 80)"><rect x="-140" y="-24" width="280" height="44" rx="22" fill="var(--tq)"/><text class="lbl" text-anchor="middle" y="7" style="fill:#fff;font-size:24px">${e(t('kazandi'))}</text></g>`;
  $('dyn').innerHTML = h;
  let ph = 0; PH.forEach(([a, i]) => { if (tt >= a) ph = i; });
  const msg = t('durum')[ph]; if ($('status').textContent !== msg) $('status').textContent = msg;
  const sc = `${e(t('ayakta'))}: <span class="t">${e(t('tq'))} ${say[0]}/6</span> · <span class="b">${e(t('bd'))} ${say[1]}/6</span>`;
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
const jump = i => { tNow = i === 4 ? KAZAN + .3 : PH.find(x => x[1] === i)[0] + .05; };
function dilDegisti() {
  $('st').innerHTML = floor + `<text class="sm" x="500" y="578" text-anchor="middle" style="opacity:1">${e(t('gizli'))}</text>`;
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
