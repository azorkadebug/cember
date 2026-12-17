{
const METIN = {
  tr: {
    sekme: 'Tic-Tac-Ball · Çember', aciklama: "Tic-Tac-Ball nasıl oynanır: bayrak yarışı ile XOX'un birleşimi, animasyonlu anlatım.",
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Tic-Tac-Ball nasıl oynanır?',
    giris: "Bayrak yarışı ile XOX'un birleşimi. İki takım aynı anda koşar. Parkuru vurulmadan bitiren oyuncu bir pul kazanır ve onu ızgaraya koyar. Yan yana üç pulu ilk dizen takım turu alır.",
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: "Tic-Tac-Ball oyununun spor salonunda eğik açıdan animasyonu",
    tur: 'Tur 1/9', tq: 'Turkuaz', bd: 'Bordo', 
    izgarada: "Izgarada", basla: "Başla!", hop: "Hop!", slalomB: "Slalom!", iskaladi: "Iskaladı!", pulB: "Pul!", uclu: "Üçlü!",
    dn: ["Takımlar iki paralel parkurun başında sıralandı; öğretmen başlangıç düdüğüne hazırlanıyor.", "Öğretmen düdüğü çaldı: turkuaz ve bordonun 1. koşucuları aynı anda bayrak yarışına çıkıyor!", "Koşucular parkurun başındaki alçak turuncu engelin üstünden atlıyor.", "Slalom: 4 turuncu pulun arasından zikzakla gidip aynı yoldan zikzakla dönüyorlar.", "Atış koridoru: bordo atıcı dış kenardan attı ama turkuazın 1. koşucusunu ıskaladı!", "Vurulmadan toplama alanına varan koşucular yığından kendi renginde birer pul alıyor.", "Turkuaz pulunu ortadaki kareye, bordo üst ortadaki kareye koyup sıraya dönüyor.", "İkinci koşucular çıktı ve engelin üstünden atlıyor.", "İkinci koşucular slalom pullarının arasından zikzakla gidip dönüyor.", "İkinci koşucular atış koridorunda; dış kenardaki atıcılar dizden aşağı nişan alıyor.", "Bordonun 2. koşucusu vuruldu! Pul almadan sıraya dönüyor; turkuaz öne geçiyor.", "Turkuazın 2. koşucusu pulunu sol üst kareye koydu: ızgarada turkuaz 2, bordo 1.", "Üçüncü koşucular parkurda: engelden atlayıp slaloma yöneliyorlar.", "Her iki takımın 3. oyuncuları slalomu hızla geçiyor.", "Atış koridorunda son kaçışlar: atıcılar koridora girmeden sünger topla deniyor.", "Bordo pulunu sağ üst kareye koydu; turkuazın 3. koşucusu son puluyla ızgaraya yaklaşıyor!", "Turkuaz pulunu sağ alt kareye bıraktı: sol üst, orta, sağ alt, çapraz üçlü!", "Öğretmen düdüğü çaldı: turkuaz 1. turu aldı! 9 tur sonunda en çok turu alan kazanır."],
    vuruldu: 'Vuruldu!', kazandi: 'Turkuaz turu aldı!',
    adim: [
      ['Sıradan çık', 'Takım arka arkaya dizilir. İki takım aynı anda, bayrak yarışı gibi koşar.'],
      ['Engeli atla', 'Turuncu engelin üstünden atlar.'],
      ['Slalom: git ve dön', 'Pulların arasından zikzakla gider, aynı yoldan zikzakla döner.'],
      ['Atış koridorunu geç', "10 m × 4 m'lik koridorda koşar. Kenardaki rakip, sünger topla onu vurmaya çalışır."],
      ['Pul al', 'Vurulmadan toplama alanına varırsa kendi renginden bir pul alır. Vurulursa pulsuz sıraya döner.'],
      ['Izgaraya koy, sıraya dön', 'Pulu 3×3 ızgarada istediği kareye bırakır, koşarak döner ve sıradaki çıkar.'],
      ['Üç pul yan yana: tur biter', 'Yatay, dikey ya da çapraz üçlü. 9 tur oynanır, en çok turu alan kazanır.']
    ],
    bilgi: 'Kurallar ve yorumumuz', kurulumB: 'Kurulum (rehberden)', yorumB: 'Şemada yazmayanlar (yorumumuz)', uyarlaB: 'Derse uyarlama',
    kurulum: ["2 takım, 12'şer kişi, yelekle ayrılır", 'Alan 30 × 30 m, koridor 10 × 4 m', '9 tur, çok tur alan kazanır', '8–10 sünger top, 2 engel, 10–15 huni', "20 pul: 10'u ızgara (takım başına 5), 8'i slalom (parkur başına 4), 2'si yedek", 'Izgara tebeşir ya da çıtayla çizilir, her takıma bir hakem'],
    yorum: ['Vurulan oyuncu pul almadan sıraya döner', 'Önce engel ve slalom, sonra koridor gelir', 'Atıcılar, sırası gelmeyen rakip oyunculardan seçilir', "9 kare dolar da üçlü çıkmazsa tur berabere biter: ızgara temizlenir, tur yeniden oynanır"],
    uyarla: ['30 kişilik sınıfta 3–4 kişilik gruplar, iki saha yan yana', 'Pul yoksa renkli yelek ya da huni kullanılabilir', '1–2. sınıfta atışı kaldırın: koşu ve pul koyma yeterli', 'Atıcıya bir çizgi koyun, koridora giremesin'],
    not: "Oyun, Fransızca “Guide projet – Pratiques en mixité” rehberinin 16. sayfasındaki “Pratique 2: Tic-Tac-Ball” şemasından yorumlanarak canlandırılmıştır. Şemada yazmayan kurallar bizim yorumumuzdur."
  },
  en: {
    sekme: 'Tic-Tac-Ball · Çember', aciklama: 'How to play Tic-Tac-Ball: a relay race meets tic-tac-toe, explained with an animation.',
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play Tic-Tac-Ball',
    giris: 'A relay race meets tic-tac-toe. Both teams run at the same time. A player who finishes the course without being hit wins a cone and places it on the grid. The first team to line up three cones wins the round.',
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time', sahne: "Angled animation of a Tic-Tac-Ball game in a gym",
    tur: 'Round 1/9', tq: 'Teal', bd: 'Maroon', 
    izgarada: "On the grid", basla: "Go!", hop: "Hop!", slalomB: "Slalom!", iskaladi: "Missed!", pulB: "Got one!", uclu: "Three in a row!",
    dn: ["Both teams line up at the start of two parallel courses; the teacher is about to blow the whistle.", "Whistle! The first teal and maroon runners set off at the same time, relay style.", "The runners jump over the low orange hurdle at the start of the course.", "Slalom: they zigzag between 4 orange cones and zigzag back the same way.", "Throwing corridor: the maroon thrower throws from the outside edge but misses the first teal runner!", "Runners who reach the pick-up area without being hit take a cone in their own colour.", "Teal puts its cone in the centre square, maroon in the top middle, and both run back.", "The second runners set off and jump over the hurdle.", "The second runners zigzag through the slalom cones and back.", "The second runners are in the throwing corridor; the throwers on the outside aim below the knee.", "Maroon’s second runner is hit! Back to the line without a cone; teal moves ahead.", "Teal’s second runner puts a cone in the top left square: on the grid, teal 2, maroon 1.", "The third runners are on the course: over the hurdle and into the slalom.", "Both teams’ third runners race through the slalom.", "Last escapes in the throwing corridor: the throwers try with foam balls without stepping in.", "Maroon puts its cone in the top right square; teal’s third runner nears the grid with its last cone!", "Teal drops its cone in the bottom right square: top left, centre, bottom right, a diagonal three in a row!", "Whistle: teal wins round 1! After 9 rounds, the team with the most rounds wins."],
    vuruldu: 'Hit!', kazandi: 'Teal wins the round!',
    adim: [
      ['Leave the line', 'The team lines up in single file. Both teams run at the same time, like a relay.'],
      ['Jump the hurdle', 'Jump over the orange hurdle.'],
      ['Slalom out and back', 'Zigzag between the cones on the way out, and again on the way back.'],
      ['Cross the throwing corridor', 'Run through the 10 m × 4 m corridor. An opponent on the side tries to hit you with a foam ball.'],
      ['Pick up a cone', 'Reach the pick-up zone without being hit and take a cone in your colour. If you are hit, go back to the line without one.'],
      ['Place it, run back', 'Put the cone on any square of the 3×3 grid, run back, and the next player goes.'],
      ['Three in a row ends the round', 'Across, down or diagonal. Best of 9 rounds.']
    ],
    bilgi: 'Rules and our reading', kurulumB: 'Setup (from the guide)', yorumB: 'Not in the diagram (our reading)', uyarlaB: 'Adapting it for class',
    kurulum: ['2 teams of 12, told apart by bibs', 'Area 30 × 30 m, corridor 10 × 4 m', 'Best of 9 rounds', '8–10 foam balls, 2 hurdles, 10–15 cones', '20 flat cones: 10 for the grid (5 per team), 8 for the slalom (4 per course), 2 spare', 'Grid drawn with chalk or slats, one referee per team'],
    yorum: ['A player who is hit returns to the line without a cone', 'Hurdle and slalom come first, then the corridor', 'Throwers are opponents who are not running at the moment', 'If all 9 squares fill up with no three in a row, the round is a draw: clear the grid and replay the round'],
    uyarla: ['With 30 pupils, groups of 3–4 on two fields side by side', 'No flat cones? Use coloured bibs or tall cones', 'For ages 6–7, drop the throwing: running and placing is enough', 'Give throwers a line so they stay out of the corridor'],
    not: 'Animated from our reading of the “Pratique 2: Tic-Tac-Ball” diagram on page 16 of the French “Guide projet – Pratiques en mixité”. Rules not shown in the diagram are our interpretation.'
  },
  fr: {
    sekme: 'Tic-Tac-Ball · Çember', aciklama: "Comment jouer au Tic-Tac-Ball : un relais qui rencontre le morpion, expliqué en animation.",
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember : une application de gestion de classe',
    baslik: 'Comment jouer au Tic-Tac-Ball ?',
    giris: "Un mélange de relais et de morpion. Les deux équipes courent en même temps. Le joueur qui finit le parcours sans être touché gagne une coupelle et la pose sur la grille. La première équipe qui en aligne trois remporte la manche.",
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps', sahne: "Animation en vue oblique d'une partie de Tic-Tac-Ball dans un gymnase",
    tur: 'Manche 1/9', tq: 'Turquoise', bd: 'Bordeaux', 
    izgarada: "Sur la grille", basla: "Partez !", hop: "Hop !", slalomB: "Slalom !", iskaladi: "Raté !", pulB: "Une coupelle !", uclu: "Alignées !",
    dn: ["Les deux équipes s'alignent au départ de deux parcours parallèles ; l'enseignant va siffler.", "Coup de sifflet : les premiers coureurs turquoise et bordeaux partent en même temps, comme un relais.", "Les coureurs sautent par-dessus la petite haie orange au début du parcours.", "Slalom : ils zigzaguent entre 4 coupelles orange et reviennent par le même chemin.", "Couloir de tir : le lanceur bordeaux tire depuis le bord extérieur mais rate le premier turquoise !", "Les coureurs qui arrivent sans être touchés prennent une coupelle de leur couleur.", "Les turquoise posent leur coupelle au centre, les bordeaux en haut au milieu, puis reviennent.", "Les deuxièmes coureurs partent et sautent la haie.", "Les deuxièmes coureurs zigzaguent entre les coupelles du slalom et reviennent.", "Les deuxièmes coureurs sont dans le couloir ; les lanceurs visent sous le genou depuis l'extérieur.", "Le deuxième coureur bordeaux est touché ! Il revient sans coupelle ; les turquoise prennent l'avantage.", "Le deuxième turquoise pose sa coupelle en haut à gauche : sur la grille, turquoise 2, bordeaux 1.", "Les troisièmes coureurs sont lancés : la haie, puis le slalom.", "Les troisièmes coureurs des deux équipes filent dans le slalom.", "Dernières esquives dans le couloir : les lanceurs tirent avec les ballons en mousse sans y entrer.", "Les bordeaux posent leur coupelle en haut à droite ; le troisième turquoise arrive avec sa dernière coupelle !", "Les turquoise posent leur coupelle en bas à droite : haut gauche, centre, bas droite, trois en diagonale !", "Coup de sifflet : les turquoise gagnent la manche 1 ! Après 9 manches, l'équipe qui en a gagné le plus l'emporte."],
    vuruldu: 'Touché !', kazandi: 'Turquoise gagne la manche !',
    adim: [
      ['Sortir de la file', "L'équipe est en file indienne. Les deux équipes courent en même temps, comme un relais."],
      ['Sauter la haie', 'Il saute par-dessus la haie orange.'],
      ['Slalom aller-retour', "Il zigzague entre les coupelles à l'aller, puis au retour."],
      ['Traverser le couloir de tir', "Il court dans le couloir de 10 m × 4 m. Un adversaire sur le côté essaie de le toucher avec un ballon en mousse."],
      ['Prendre une coupelle', "S'il atteint la zone de récupération sans être touché, il prend une coupelle de sa couleur. S'il est touché, il retourne dans la file sans coupelle."],
      ['La poser, revenir', 'Il pose la coupelle sur la case de son choix, revient en courant, et le suivant part.'],
      ['Trois alignées : fin de la manche', 'En ligne, en colonne ou en diagonale. Au meilleur des 9 manches.']
    ],
    bilgi: 'Règles et notre lecture', kurulumB: "Mise en place (d'après le guide)", yorumB: 'Ce que le schéma ne précise pas (notre lecture)', uyarlaB: 'Adapter en classe',
    kurulum: ['2 équipes de 12, avec chasubles', 'Espace 30 × 30 m, couloir 10 × 4 m', 'Au meilleur des 9 manches', '8 à 10 ballons en mousse, 2 haies, 10 à 15 cônes', '20 coupelles : 10 pour la grille (5 par équipe), 8 pour le slalom (4 par parcours), 2 de réserve', 'Grille tracée à la craie ou avec des lattes, un arbitre par équipe'],
    yorum: ['Un joueur touché retourne dans la file sans coupelle', "La haie et le slalom d'abord, puis le couloir", 'Les tireurs sont des adversaires qui ne courent pas à ce moment-là', "Si les 9 cases sont remplies sans alignement, la manche est nulle : on vide la grille et on la rejoue"],
    uyarla: ['Avec 30 élèves, groupes de 3 ou 4 sur deux terrains côte à côte', 'Sans coupelles, utiliser des chasubles ou des cônes de couleur', 'Pour les 6–7 ans, supprimer les tirs : courir et poser suffit', 'Tracer une ligne pour les tireurs, hors du couloir'],
    not: "Animation réalisée d'après notre lecture du schéma « Pratique 2 : Tic-Tac-Ball », page 16 du « Guide projet – Pratiques en mixité ». Les règles absentes du schéma sont notre interprétation."
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
// Sahne: izometrik 2.5D salon (sahne.js, Gemini 4 Neon çizimi). Sayfa yalnız çerçeveyi yönetir.
const S = window.TicTacSahne, LEN = S.DURATION, SON = LEN + 1.5;
let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0, ph = -1;
$('scrub').max = LEN;
if (!play) tNow = 27;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = Math.min(q0, LEN); play = false; }
function draw() {
  const s = S.render(Math.min(tNow, LEN)); if (!s) return;
  if ($('status').textContent !== s.statusText) $('status').textContent = s.statusText;
  const sc = `${e(t('tur'))} · ${e(t('izgarada'))}: <span class="t">${e(t('tq'))} ${s.turkuazOnGrid}</span> · <span class="b">${e(t('bd'))} ${s.bordoOnGrid}</span>`;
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
