{
const METIN = {
  tr: {
    sekme: 'Castleball · Çember', aciklama: "Castleball nasıl oynanır: iki takım, altı top, hula hoop çemberlerinden kurulu kaleler; üç kalesi aynı anda yıkık kalan takım kaybeder.",
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Castleball nasıl oynanır?',
    giris: "Her takımın kendi yarısında, hula hoop çemberlerinden kurulu üç kalesi var. Oyun 6 sünger topla oynanır. Kaleci yok: herkes hem atar hem korur. Oyuncular vurulmaz, kimse oyundan çıkmaz; tek hedef kaleler. Yıkılan kale yeniden kurulabilir; ama bir takımın üç kalesi aynı anda yıkık olursa oyun biter, rakip kazanır.",
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: "Castleball oyununun spor salonunda eğik açıdan animasyonu",
    tq: 'Turkuaz', bd: 'Bordo', ayakta: 'Ayakta kale', kosu: 'Topla koşulabilir', cizgi: 'Orta çizgi geçilmez', kurtardi: 'Kurtardı!', pas: 'Pas', yikildi: 'Kale yıkıldı!', sonra: 'Bir süre sonra…', kazandi: 'Turkuaz takım kazandı!',
    basla: "Başla!", cizgiB: "Orta çizgi!", pasB: "Pas!", yenidenB: "Yeniden kuruldu!",
    dn: ["İki takım kendi yarısında hazır; 6 çemberden kurulu 6 kale ayakta, her takımın 3 topu sağında sıralı.", "Oyun 6 topla birden başlıyor! Turkuaz oyuncu orta çizgiye kadar koşup duruyor ve atışa hazırlanıyor.", "Kaleci yok: bordo oyuncu koruma alanına basmadan kalenin önüne geçip topu vücuduyla durduruyor.", "Bordo topu alıp paslaşıyor; diğer toplarla da oyun sürerken orta çizgiye koşan oyuncu çizgiyi geçmiyor.", "Bordo orta çizgiden isabetli atıyor; turkuazın üst kalesindeki çemberler dağılıp yere yatıyor!", "Yıkılan kale yeniden kurulabilir! İki turkuaz oyuncu çemberleri sırayla kaldırıp kaleyi diziyor.", "Turkuaz kalesini yeniden kurdu! Şimdi paslaşarak bordonun boş kalan kalesine hücum ediyor.", "Bordo savunmacı koruma alanının dışında kalarak uzansa da turkuaz alt kaleyi yıkıyor!", "Bir süre sonra: bordonun iki kalesi aynı anda yıkık; yalnızca ortadaki tek kalesi ayakta kaldı.", "Turkuaz orta çizgiye yaklaşıp bordonun son ayaktaki kalesine atış yapıyor.", "Bordonun üç kalesi aynı anda yıkıldı, artık kuramaz: öğretmen düdüğü çalıyor, turkuaz kazandı!"],
    adim: [["İki takım, altı kale, altı top", "Turkuaz ve bordo kendi yarısında 6 sünger topla oynar; her takımın dip çizgiye yakın, 6 çemberden kurulu 3 kalesi vardır."], ["Herkes hem atar hem korur", "Kaleci yok. Kimse kalenin koruma alanına basmaz; kaleler eller, vücut ya da topu tutarak korunur."], ["Topla koşulur, orta çizgi geçilmez", "Topu tutan koşabilir ya da pas verebilir ama kimse rakip yarıya geçmez. Oyuncular vurulmaz, kimse oyundan çıkmaz."], ["Yıkılan kale yeniden kurulabilir", "Kalesi yıkılan takım kaleyi yeniden kurabilir; ama üç kalesi aynı anda yıkık olursa artık kuramaz."], ["Üç kale birden yıkılırsa biter", "Bir takımın üç kalesi aynı anda yıkık olursa oyun biter, rakip kazanır."]],
    durum: ['Her takımın kendi yarısının gerisinde çember içinde üç kalesi var. Kaleci yok: herkes hem atar hem korur.', 'Bordo oyuncu kalesinin önüne geçip topu durdurdu. Çembere girmeden korumak serbest.', 'Turkuaz oyuncu topla orta çizgiye kadar koştu: topla koşmak serbest, rakip yarıya geçmek yasak.', 'Kaleler düştükçe yıkık kalıyor. İki taraf da paslaşıp boş kalan kaleyi arıyor; oyuncular vurulmuyor.', 'Turkuaz bordonun üçüncü kalesini de yıktı: üç kaleyi ilk yıkan turkuaz kazandı.'],
    bilgi: 'Kurallar ve öneriler', kurulumB: 'Kurulum', yorumB: 'Ayrıntılar', uyarlaB: 'Derse uyarlama',
    kurulum: ["36 çember (hula hoop): her kale 6 çember, takım başına 3 kale", "Kale: tabanda 1 çember, iki yanda ters V şeklinde ikişer çember, tepede 1 çember", "6 sünger top, takım yelekleri", "Salon orta çizgiden ikiye bölünür", "Başlangıç: her takımın 3 topu kendi yarısında, orta çizginin gerisinde, takımın sağ tarafında"],
    yorum: ["Oyuncular vurulmaz, oyundan çıkan olmaz", "Kalenin koruma alanına basmak yasak, korurken de", "Kendi kalesini deviren takım o kaleyi kaybeder", "Yıkılan kale yeniden kurulabilir; üç kale aynı anda yıkıksa kurulamaz, oyun biter"],
    uyarla: ["Kalabalık sınıfta top sayısını artırın", "Küçük yaşlarda kaleyi tepe çemberi olmadan 5 çemberle kurun", "Tur uzarsa süre koyun: süre bitince ayakta daha çok kalesi olan kazanır", "Kale kurmayı derse başlamadan takımlarla birlikte deneyin"],
    not: 'Çember’in logosu bu oyunun kalesinden doğdu: çember, içinde kale. Kurallar okulumuzda oynadığımız haline göre.'
  },
  en: {
    sekme: 'Castleball · Çember', aciklama: "How to play Castleball: two teams, six balls, castles built from hula hoops; a team with all three castles down at once loses.",
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play Castleball',
    giris: "Each team has three castles built from hula hoops in its own half. The game is played with 6 foam balls. There are no goalkeepers: everyone attacks and defends. Nobody gets hit out; the only targets are the castles. A fallen castle can be rebuilt, but if all three of a team’s castles are down at the same time, the game is over and the other team wins.",
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time', sahne: "Angled animation of a Castleball game in a gym",
    tq: 'Teal', bd: 'Maroon', ayakta: 'Castles standing', kosu: 'Running with the ball is fine', cizgi: 'No crossing the centre line', kurtardi: 'Saved!', pas: 'Pass', yikildi: 'Castle down!', sonra: 'Some time later…', kazandi: 'Teal team wins!',
    basla: "Go!", cizgiB: "Centre line!", pasB: "Pass!", yenidenB: "Rebuilt!",
    dn: ["Both teams are ready in their halves; six castles of 6 hoops are standing, and each team’s 3 balls are lined up on its right.", "The game starts with all 6 balls! A teal player runs up to the centre line, stops and gets ready to throw.", "No goalkeepers: a maroon player steps in front of the castle without entering the guard zone and blocks the ball with their body.", "Maroon picks up the ball and passes; with the other balls still in play, the player running to the centre line doesn’t cross it.", "Maroon throws accurately from the centre line; the hoops of teal’s top castle fall apart and lie on the floor!", "A fallen castle can be rebuilt! Two teal players lift the hoops one by one and put the castle back together.", "Teal has rebuilt its castle! Now they pass the ball to attack maroon’s unguarded castle.", "A maroon defender reaches out without stepping into the guard zone, but teal knocks down the bottom castle!", "Some time later: two of maroon’s castles are down at the same time; only the middle one is still standing.", "Teal moves up to the centre line and throws at maroon’s last standing castle.", "All three maroon castles are down at the same time and can’t be rebuilt: the teacher blows the whistle, teal wins!"],
    adim: [["Two teams, six castles, six balls", "Teal and maroon play in their own halves with 6 foam balls; each team has 3 castles of 6 hoops near its baseline."], ["Everyone attacks and defends", "No goalkeepers. Nobody steps into a castle’s guard zone; castles are defended with hands, body or by catching the ball."], ["Run with the ball, stay in your half", "The player with the ball may run or pass, but nobody crosses into the other half. Players are not hit out; nobody leaves the game."], ["A fallen castle can be rebuilt", "A team that loses a castle may rebuild it, but once all three are down at the same time it can no longer rebuild."], ["All three down at once ends it", "If all three of a team’s castles are down at the same time, the game ends and the other team wins."]],
    durum: ['Each team has three castles in hoops at the back of its half. No goalkeepers: everyone attacks and defends.', 'A maroon player steps in front of the castle and stops the ball. Defending without entering the hoop is fine.', 'A teal player runs with the ball up to the centre line: running with the ball is allowed, crossing it is not.', 'Fallen castles stay down. Both sides pass to find an open castle; nobody is hit out.', 'Teal knocks down maroon’s third castle: first to three, teal wins.'],
    bilgi: 'Rules and tips', kurulumB: 'Setup', yorumB: 'Details', uyarlaB: 'Adapting it for class',
    kurulum: ["36 hula hoops: 6 per castle, 3 castles per team", "Castle: 1 hoop flat on the floor, two hoops leaning into an upside-down V on each side, 1 hoop flat on top", "6 foam balls, bibs", "Gym split at the centre line", "Start: each team’s 3 balls lie in its own half, just behind the centre line, on the team’s right"],
    yorum: ["Players are never hit out", "No stepping into a guard zone, not even to defend", "Knock down your own castle and you lose it", "A fallen castle can be rebuilt; with all three down at once it can’t, and the game ends"],
    uyarla: ["Add balls for a big class", "With younger children, build castles from 5 hoops without the top one", "If a round drags on, set a time limit: the team with more castles standing wins", "Let the teams practise building castles before the game"],
    not: 'The Çember logo grew out of this game’s castle: a hoop with a castle inside. Rules as we play it at our school.'
  },
  fr: {
    sekme: 'Castleball · Çember', aciklama: "Comment jouer au Castleball : deux équipes, six ballons, des châteaux en cerceaux ; l'équipe dont les trois châteaux sont à terre en même temps perd.",
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember : une application de gestion de classe',
    baslik: 'Comment jouer au Castleball ?',
    giris: "Chaque équipe a trois châteaux construits avec des cerceaux dans son camp. On joue avec 6 ballons en mousse. Pas de gardien : tout le monde attaque et défend. Personne n'est éliminé ; les seules cibles sont les châteaux. Un château renversé peut être reconstruit, mais si les trois châteaux d'une équipe sont à terre en même temps, la partie est finie et l'autre équipe gagne.",
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps', sahne: "Animation en vue oblique d'une partie de Castleball dans un gymnase",
    tq: 'Turquoise', bd: 'Bordeaux', ayakta: 'Châteaux debout', kosu: 'On peut courir avec le ballon', cizgi: 'On ne franchit pas la ligne médiane', kurtardi: 'Arrêté !', pas: 'Passe', yikildi: 'Château renversé !', sonra: 'Un peu plus tard…', kazandi: "L'équipe turquoise gagne !",
    basla: "Partez !", cizgiB: "Ligne médiane !", pasB: "Passe !", yenidenB: "Reconstruit !",
    dn: ["Les deux équipes sont prêtes dans leur camp ; six châteaux de 6 cerceaux sont debout, et les 3 ballons de chaque équipe sont alignés à sa droite.", "La partie commence avec les 6 ballons ! Un turquoise court jusqu'à la ligne médiane, s'arrête et se prépare à tirer.", "Pas de gardien : un bordeaux se place devant son château sans entrer dans la zone et arrête le ballon avec son corps.", "Les bordeaux récupèrent le ballon et se font des passes ; les autres ballons sont toujours en jeu, et le joueur qui court vers la ligne médiane ne la franchit pas.", "Tir précis des bordeaux depuis la ligne médiane : les cerceaux du château turquoise du haut tombent au sol !", "Un château renversé peut être reconstruit ! Deux turquoise relèvent les cerceaux un par un et remontent le château.", "Les turquoise ont reconstruit leur château ! Ils se font des passes pour attaquer le château bordeaux mal défendu.", "Un défenseur bordeaux tend le bras sans entrer dans la zone, mais les turquoise renversent le château du bas !", "Un peu plus tard : deux châteaux bordeaux sont à terre en même temps ; seul celui du milieu est encore debout.", "Les turquoise s'approchent de la ligne médiane et tirent sur le dernier château bordeaux debout.", "Les trois châteaux bordeaux sont à terre en même temps et ne peuvent plus être reconstruits : coup de sifflet, les turquoise gagnent !"],
    adim: [["Deux équipes, six châteaux, six ballons", "Turquoise et bordeaux jouent dans leur camp avec 6 ballons en mousse ; chaque équipe a 3 châteaux de 6 cerceaux près de sa ligne de fond."], ["Tout le monde attaque et défend", "Pas de gardien. Personne n'entre dans la zone d'un château ; on défend avec les mains, le corps ou en attrapant le ballon."], ["Courir avec le ballon, rester dans son camp", "Le porteur peut courir ou passer, mais personne ne passe dans le camp adverse. Personne n'est touché ni éliminé."], ["Un château renversé peut être reconstruit", "L'équipe qui perd un château peut le reconstruire, mais si les trois sont à terre en même temps, elle ne peut plus."], ["Trois châteaux à terre : fin", "Si les trois châteaux d'une équipe sont à terre en même temps, la partie s'arrête et l'autre équipe gagne."]],
    durum: ["Chaque équipe a trois châteaux dans des cerceaux au fond de son camp. Pas de gardien : tout le monde attaque et défend.", "Un bordeaux se place devant son château et arrête le ballon. Défendre sans entrer dans le cerceau est permis.", "Un turquoise court avec le ballon jusqu'à la ligne médiane : courir est permis, la franchir non.", "Les châteaux renversés restent à terre. Les deux équipes se font des passes pour trouver un château libre ; personne n'est éliminé.", "Les turquoise renversent le troisième château bordeaux : premiers à trois, ils gagnent."],
    bilgi: 'Règles et conseils', kurulumB: 'Mise en place', yorumB: 'Détails', uyarlaB: 'Adapter en classe',
    kurulum: ["36 cerceaux : 6 par château, 3 châteaux par équipe", "Château : 1 cerceau à plat au sol, deux cerceaux en V renversé de chaque côté, 1 cerceau à plat au sommet", "6 ballons en mousse, chasubles", "Gymnase coupé à la ligne médiane", "Départ : les 3 ballons de chaque équipe sont dans son camp, juste derrière la ligne médiane, à la droite de l'équipe"],
    yorum: ["Personne n'est jamais éliminé", "Interdit d'entrer dans la zone d'un château, même pour défendre", "Renverser son propre château, c’est le perdre", "Un château renversé peut être reconstruit ; si les trois sont à terre en même temps, c'est impossible et la partie se termine"],
    uyarla: ["Ajouter des ballons pour une grande classe", "Avec les plus jeunes, construire les châteaux avec 5 cerceaux, sans celui du sommet", "Si la manche s'éternise, fixer une durée : l'équipe qui a le plus de châteaux debout gagne", "Faire construire les châteaux aux équipes avant de jouer"],
    not: "Le logo de Çember est né du château de ce jeu : un cerceau avec un château dedans. Règles telles que nous les jouons à l'école."
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
// Sahne: izometrik 2.5D salon (sahne.js, Gemini 4 Neon çizimi). Sayfa yalnız çerçeveyi yönetir.
const S = window.CastleSahne, LEN = S.DURATION, SON = LEN + 1.5;
let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0, ph = -1;
$('scrub').max = LEN;
if (!play) tNow = 12;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = Math.min(q0, LEN); play = false; }
function draw() {
  const s = S.render(Math.min(tNow, LEN)); if (!s) return;
  if ($('status').textContent !== s.statusText) $('status').textContent = s.statusText;
  const sc = `${e(t('ayakta'))}: <span class="t">${e(t('tq'))} ${s.kaleTq}/3</span> · <span class="b">${e(t('bd'))} ${s.kaleBd}/3</span>`;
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
