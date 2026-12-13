{
const METIN = {
  tr: {
    sekme: 'Kaleli Yakan Top · Çember',
    aciklama: "Kaleli Yakan Top nasıl oynanır: Völkerball’a benzer okul kuralları, serbest pas; kaleci kalede, vurulan rakip yarının yan çizgilerinin dışına çıkıp oradan oynar, sahada kimse kalmayınca kaleci girer.",
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Kaleli Yakan Top nasıl oynanır?',
    giris: "Okulumuzda Kaleli Yakan Top’u, Almanya’da Völkerball olarak bilinen oyuna benzer okul kurallarıyla oynuyoruz; oyun orta çizgide hava atışıyla başlar. Takımlar kendi yarısında yer alır; rakip dip çizgisinin gerisindeki kale yalnızca kalecinin yeridir. Serbest paslaşılır; vurulan oyuncu rakip yarının yan çizgilerinin dışına çıkarak oradan paslaşmaya ve atış yapmaya devam eder (sahaya geri dönülmez) — sahada kimse kalmayınca kaleci girer, vurulunca oyun biter.",
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman',
    sahne: "Kaleli Yakan Top oyununun spor salonunda eğik açıdan animasyonu",
    tq: 'Turkuaz', bd: 'Bordo', kalan: 'Sahada', kaleciEtiket: 'kaleci',
    havaB: 'Hava atışı!', basla: 'Başla!',
    serbestPas: 'Serbest pas!',
    vuruldu: 'Vuruldu!', tuttuB: 'Tuttu!',
    sekenB: 'Seken top vurmaz!', cizgiB: 'Çizgi! Top rakibe',
    yandanVurdu: 'Yandan vurdu!',
    ilkVurulanB: 'Yalnız ilk vurulan!',
    sonra: 'Bir süre sonra…', kaleciB: 'Kaleci sahada!',
    kazandi: 'Turkuaz takım kazandı!',
    dn: [
      "Kaptanlar orta çizgide karşı karşıya; öğretmen düdüğü çalıp topu aralarından yukarı atıyor. İkisi birden sıçrıyor, turkuaz kaptan topu arkadaşına dokunup kazandırıyor!",
      "Oyuncular kendi yarısında, her takımın bir kalecisi ise rakip dip çizgisinin gerisindeki kalede hazır. Öğretmen kenardaki yerine çekiliyor, oyun başladı!",
      "Turkuaz, kendi yarısı ile kaledeki kalecisi arasında serbestçe paslaşıp atışa hazırlanıyor.",
      "Turkuaz kaleci doğrudan (sektirmeden) bordo oyuncuyu vuruyor; top yere düşünce oyuncu yanıyor, rakip yarının yan çizgisinin dışına çıkıp oradan oynamaya devam ediyor.",
      "Yan çizginin dışındaki bordo oyuncu atıyor; top turkuaz oyuncuya çarpıp havalanıyor ama vurulan oyuncunun kendisi yere değmeden yakalıyor: kimse yanmıyor, top turkuaza geçiyor!",
      "Turkuazın atışı oyuncuya değmeden önce yerden sekiyor: seken top vurmaz, bordo oyuncu oyunda kalıyor.",
      "Turkuaz oyuncu atışa hazırlanırken orta çizgiyi geçiyor: yanma yok, yalnız top karşı takıma geçiyor.",
      "Yan çizginin dışındaki bordo oyuncu bir turkuaz oyuncuyu doğrudan vuruyor: vurulan rakip yarının yan çizgisinin dışına çıkarken, atan bordo oyuncu yan çizginin dışında kalıp oradan oynamaya devam ediyor.",
      "Turkuazın atışı önce bir bordo oyuncuya çarpıyor, ondan sekip ikinci bir bordo oyuncuya daha değiyor: yalnız ilk vurulan yanıp yan çizginin dışına çıkıyor, ikinci oyuncu sahada kalıyor!",
      "Bir süre sonra: bordonun sahada yalnız bir oyuncusu kalmış durumda.",
      "Bordonun sahadaki son oyuncusu da vurulup yan çizginin dışına çıkınca kaledeki kaleci son oyuncu olarak sahaya giriyor ve turkuazın ilk atışından sıyrılıyor!",
      "Turkuaz kaleci kaleden atışla bordo kaleciyi doğrudan vuruyor — tek isabetle oyun bitti! Öğretmen uzun düdüğü çalıyor, turkuaz takım kazandı!"
    ],
    adim: [
      ["Hava atışı ve kurulum", "Kaptanlar orta çizgide karşı karşıya durur; öğretmen düdükle topu aralarından yukarı atar, sıçrayan kaptanlardan topu dokunup takımına kazandıran oyunu başlatır. Oyuncular kendi yarısında, her takımın bir kalecisi ise rakip dip çizgisinin gerisindeki kalededir (kale yalnızca kalecinin yeridir)."],
      ["Kale ve yan kenarla serbest pas", "Takım, kendi yarısı ile kaledeki kalecisi ve rakip yarının yan çizgilerinin dışına çıkmış arkadaşları arasında dilediği kadar paslaşıp atış yapabilir."],
      ["Doğrudan vuruşta yan çizgi dışına", "Top yerden sekmeden doğrudan bir oyuncuya değip yere düşerse oyuncu yanar, rakip yarının yan çizgilerinin dışına çıkar ve oradan paslaşıp atış yaparak oynamaya devam eder. Dip çizgi gerisindeki kale yalnızca kalecinindir."],
      ["Topu havada yalnız vurulan oyuncu tutabilir", "Top doğrudan bir oyuncuya çarpıp havalanırsa yalnız vurulan oyuncunun kendisi yere değmeden tutabilir; tutarsa yanmaz ve top takımına geçer. Takım arkadaşı kurtaramaz."],
      ["Seken top vurmaz, orta çizgi ihlali", "Oyuncuya değmeden önce yerden seken top sayılmaz. Orta çizgiyi aşan oyuncu yanmaz; yalnız top rakip takıma geçer."],
      ["Dışarıdakiler yandan oynamaya devam eder", "Vurulup rakip yarının yan çizgilerinin dışına çıkmış oyuncular paslaşmaya ve rakibi vurmaya devam eder; vurdukları rakip de dışarı çıkar ama dışarıdaki oyuncu bir daha sahaya geri dönmez."],
      ["Sekip ikinciye değerse yalnız ilk vurulan yanar", "Top bir oyuncuya çarpıp havada sekerek ikinci bir oyuncuya daha değerse yalnız ilk vurulan yanıp yan çizginin dışına çıkar; ikinci oyuncu sahada kalır."],
      ["Sahada kimse kalmayınca kaleci girer", "Takımın sahadaki tüm oyuncuları vurulup yan çizgilerin dışına çıkınca dip çizgi gerisindeki kalede bekleyen kaleci son oyuncu olarak sahaya girer."],
      ["Kaleci vurulunca oyun biter", "Kalecinin tek canı vardır; doğrudan vurulduğu anda oyun biter ve karşı takım kazanır."]
    ],
    bilgi: 'Kurallar ve öneriler', kurulumB: 'Kurulum', yorumB: 'Ayrıntılar', uyarlaB: 'Güvenlik ve uyarlama',
    kurulum: [
      "1 yumuşak top (voleybol boyutunda)",
      "Voleybol sahası (9×18 m) ya da ortadan ikiye bölünmüş herhangi bir saha; her iki dip çizginin gerisinde kaleci için kale şeridi ve yan çizgilerin dışında vurulanlar için güvenli alan",
      "İstediğiniz büyüklükte iki eşit takım (ör. 6–12’şer kişi): oyuncular kendi yarısında, 1 kaleci rakip dip çizgisinin gerisindeki kalede",
      "İki farklı renkte takım yeleği",
      "Başlangıç: öğretmen orta çizgide iki kaptan arasında hava atışıyla oyunu başlatır"
    ],
    yorum: [
      "Vurulan oyuncu oyundan çıkmaz; rakip yarının yan çizgilerinin dışına çıkarak oradan atış yapmaya ve pas almaya devam eder (dip çizgi gerisindeki kale yalnızca kalecinindir)",
      "Paslaşma serbesttir; yalnız yerden sekmeden doğrudan vuruşlar sayılır. Topu havada yalnız vurulan oyuncunun kendisi yere değmeden tutabilir (takım arkadaşı kurtaramaz); top birinden sekip ikinci bir oyuncuya değerse yalnız ilk vurulan yanar",
      "Orta çizgiyi aşmak yanma değildir; top karşı takıma geçer",
      "Dışarı çıkan oyuncular yan çizgilerin dışından paslaşıp rakip vurabilir ama sahaya geri dönmez. Sahada kimse kalmayınca kaleci kaleden çıkıp son oyuncu olarak girer; kaleci vurulunca oyun biter",
      "Küçük spor salonunda kenardaki oyunculara atılan top duvardan sekip tekrar sahaya düşerse, topu kenardaki oyunculara geri verin"
    ],
    uyarla: [
      "Güvenlik: mutlaka yumuşak top kullanın; başa isabet sayılmaz (başa nişan almak yasaktır) ve smaç vurulmaz",
      "Hem dip çizgilerin gerisinde kaleciler için hem de yan çizgilerin dışında vurulan oyuncular için güvenli, engelsiz bir şerit bırakın",
      "Sınıf mevcuduna göre takım büyüklüğünü (ör. 6–12 kişi) ve saha boyutunu rahatça uyarlayabilirsiniz",
      "Her oyunda kaleciyi değiştirerek tüm öğrencilerin bu rolü denemesini sağlayın"
    ],
    not: "Kurallar okulumuzda oynadığımız haline göredir."
  },
  en: {
    sekme: 'Kaleli Yakan Top (Turkish dodgeball) · Çember',
    aciklama: "How to play Kaleli Yakan Top, Turkish dodgeball similar to Völkerball: free passing, the king in the baseline kale, hit players along the opponent’s sidelines, and the king enters last with one life.",
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play Kaleli Yakan Top (Turkish dodgeball)',
    giris: "We play Kaleli Yakan Top at our school with our school rules, similar to Völkerball, the dodgeball game known in Germany, starting with a jump ball at the centre line. Field players stand in their own half, while the kale (castle) behind the other team’s baseline is the king’s (goalkeeper’s) place. Passing is free; direct hits send you just outside the sidelines of the opponent’s half, where you keep passing and throwing without coming back in — and once a court empties, the king enters as the last player.",
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time',
    sahne: "Angled animation of a Kaleli Yakan Top game in a gym",
    tq: 'Teal', bd: 'Maroon', kalan: 'On court', kaleciEtiket: 'king',
    havaB: 'Jump ball!', basla: 'Go!',
    serbestPas: 'Free passing!',
    vuruldu: 'Hit!', tuttuB: 'Caught it!',
    sekenB: 'Bounced — no hit!', cizgiB: 'Line! Ball over',
    yandanVurdu: 'Hit from the side!',
    ilkVurulanB: 'Only the first one is out!',
    sonra: 'Some time later…', kaleciB: 'King enters!',
    kazandi: 'Teal team wins!',
    dn: [
      "The two captains face each other at the centre line; the teacher blows the whistle and tosses the ball straight up between them. Both jump, and the teal captain taps it to a teammate!",
      "Each team is in its own half, with one king in the kale behind the other team’s baseline. The teacher steps back to the sideline — play is on!",
      "Passing is free: teal exchanges quick passes between its field players and its king in the kale before throwing.",
      "Teal’s king throws a direct hit (no bounce) that strikes a maroon player and drops to the floor: that player walks outside the sideline of teal’s half and keeps playing from there.",
      "From the sideline of teal’s half, the out maroon player throws back; the ball hits a teal player and pops up, and that same player catches it before the floor — Caught it! Nobody is out and teal gets the ball.",
      "Teal’s next throw bounces on the floor before touching a maroon player: Bounced — no hit! Play continues.",
      "Winding up to throw, a teal player steps over the centre line: nobody is out for that — the ball simply goes over to maroon.",
      "Maroon passes to its out player on the sideline, who scores a direct hit on a teal player: the hit player heads outside the sideline of maroon’s half, while the maroon thrower stays outside and keeps playing from the side.",
      "Teal’s throw hits one maroon player, then ricochets off them and touches a second maroon player: only the first one is out and heads to the sideline; the second player stays on court!",
      "Some time later: maroon is down to its very last field player.",
      "Maroon’s last field player is hit and heads to the sideline, so the king enters from the kale as the last player on court and dodges teal’s first throw!",
      "Teal’s king fires from the kale and lands a direct hit on the maroon king — one hit ends the game! The teacher blows a long whistle: teal team wins!"
    ],
    adim: [
      ["Jump ball & setup", "The two captains face each other at the centre line; the teacher whistles and tosses the ball straight up between them so they jump and tap it to a teammate to start. Field players stand in their own half, and each team’s king (goalkeeper) stands in the kale behind the other team’s baseline."],
      ["Free passing with king & sidelines", "Pass freely back and forth between your field players, your king in the kale, and out teammates along the opponent’s sidelines before throwing."],
      ["Direct hit → opponent’s sidelines", "If the ball touches a player directly (no bounce) and drops to the floor, they move just outside the two sidelines of the opponent’s half and keep playing from there. Only the king stands in the kale behind the baseline."],
      ["Only the player who was hit can catch it", "If the ball hits a player and pops up, only that same player can catch it before it touches the floor to stay in and win the ball — no teammate saves."],
      ["Bounced balls & centre line", "A ball that bounced before touching a player does not count. Stepping over the centre line never puts you out — the ball simply goes to the other team."],
      ["Out players keep playing from the side", "Players who are out along the opponent’s sidelines can keep passing and hitting opponents (sending them out too), but they never come back into the court."],
      ["Ricochet: only the first player is out", "If a throw hits one player, ricochets in the air, and touches a second player, only the first one is out and moves to the sideline; the second player stays in."],
      ["The king enters when the court empties", "Once all field players of a team are hit and out along the sidelines, the king leaves the kale behind the opposing baseline and enters the court as the last player."],
      ["King hit once → game over", "The king has only one life: the moment the king is hit directly, the game is over and the other team wins."]
    ],
    bilgi: 'Rules and tips', kurulumB: 'Setup', yorumB: 'Details', uyarlaB: 'Safety & adapting',
    kurulum: [
      "1 soft ball (volleyball-sized)",
      "Volleyball court (9×18 m) or any court split in half, with a kale strip behind each baseline for the king and safe space outside both sidelines for hit players",
      "Two even teams of any size (e.g. 6–12 per side): field players in own half + 1 king in the kale behind the opposing baseline",
      "Bibs or jerseys in two colours",
      "Start with a jump ball tossed by the teacher between the two captains at the centre line"
    ],
    yorum: [
      "Nobody sits out: hit players move outside the sidelines of the opponent’s half and keep throwing and receiving passes from there (the baseline kale is only for the king)",
      "Passing is free; only direct throws (no bounce) count. Only the player who was hit can catch the ball in the air before it touches the floor (no teammate saves), and on a ricochet off one player onto a second, only the first one is out",
      "Stepping over the centre line is a turnover (“Line! Ball over”), never an elimination",
      "Out players along the opponent’s sidelines keep passing and throwing, but never come back into the court. Once a team’s court empties, the king enters from the baseline kale as the last player; one direct hit on the king ends the game",
      "Small-gym tip: if a ball thrown toward the side players bounces off the wall and drops back into the court, give it back to the side players"
    ],
    uyarla: [
      "Safety: always use a soft ball; head hits don’t count (never aim for the head) and no volleyball-style spikes",
      "Keep a clear, safe strip behind both baselines for the kings and outside both sidelines for hit players",
      "Adjust team size (e.g. 6–12 per side) and court size to your class",
      "Rotate who starts as the king each game so every student gets a turn"
    ],
    not: "Rules as we play it at our school."
  },
  fr: {
    sekme: 'Kaleli Yakan Top (balle au prisonnier turque) · Çember',
    aciklama: "Comment jouer au Kaleli Yakan Top, balle au prisonnier turque proche du Völkerball\u202F: passes libres, roi au kale derrière la ligne, touchés le long des lignes de touche adverses, et le roi entre en dernier.",
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember\u202F: une application de gestion de classe',
    baslik: 'Comment jouer au Kaleli Yakan Top (balle au prisonnier turque)\u202F?',
    giris: "Dans notre école, nous jouons au Kaleli Yakan Top avec nos règles d’école, proches du Völkerball, la balle au prisonnier connue en Allemagne, avec un entre-deux au centre pour commencer. Les joueurs sont dans leur camp et le kale (la zone « château » derrière la ligne de fond adverse) est réservé au roi (gardien). Les passes sont libres ; un touché direct envoie à l’extérieur des lignes de touche du camp adverse, où l’on continue de passer et de tirer sans revenir en jeu, et camp vide, le roi entre en dernier.",
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps',
    sahne: "Animation en vue oblique d’une partie de Kaleli Yakan Top dans un gymnase",
    tq: 'Turquoise', bd: 'Bordeaux', kalan: 'En jeu', kaleciEtiket: 'roi',
    havaB: 'Entre-deux\u202F!', basla: 'Partez\u202F!',
    serbestPas: 'Passes libres\u202F!',
    vuruldu: 'Touché\u202F!', tuttuB: 'Attrapé\u202F!',
    sekenB: 'Rebond — pas touché\u202F!', cizgiB: 'Ligne\u202F! Ballon rendu',
    yandanVurdu: 'Touché depuis le côté\u202F!',
    ilkVurulanB: 'Seul le premier est touché\u202F!',
    sonra: 'Un peu plus tard…', kaleciB: 'Le roi entre\u202F!',
    kazandi: "L’équipe turquoise gagne\u202F!",
    dn: [
      "Les deux capitaines se font face sur la ligne médiane ; l’enseignante siffle et lance le ballon droit en l’air entre eux. Les deux sautent et le capitaine turquoise le dévie vers un coéquipier\u202F!",
      "Chaque équipe est dans son camp, avec un roi dans le kale derrière la ligne de fond adverse. L’enseignante recule vers le côté\u202F: la partie est lancée\u202F!",
      "Passes libres\u202F: les turquoise se font librement des passes entre leur camp et leur roi dans le kale avant de tirer.",
      "Le roi turquoise touche directement (sans rebond) un joueur bordeaux\u202F: le ballon tombe au sol, le joueur sort le long d’une ligne de touche du camp turquoise et continue d’y jouer.",
      "Depuis le côté du camp turquoise, le joueur bordeaux éliminé tire ; le ballon rebondit sur un joueur turquoise, qui l’attrape lui-même avant le sol — Attrapé\u202F! Personne ne sort, le ballon passe aux turquoise.",
      "Le tir suivant rebondit au sol avant de toucher un joueur bordeaux\u202F: Rebond — pas touché\u202F! Le jeu continue.",
      "En préparant son tir, un joueur turquoise franchit la ligne médiane\u202F: pas d’élimination pour autant, le ballon passe simplement aux bordeaux.",
      "Les bordeaux passent à leur coéquipier sur le côté, qui touche directement un turquoise\u202F: ce dernier sort le long de la ligne de touche du camp bordeaux, tandis que le lanceur bordeaux reste dehors et continue de jouer depuis le côté.",
      "Le tir turquoise touche un premier joueur bordeaux, puis ricoche sur un deuxième\u202F: seul le premier est touché et sort sur le côté, le deuxième reste en jeu\u202F!",
      "Un peu plus tard\u202F: il ne reste plus qu’un seul joueur bordeaux sur le terrain.",
      "Le dernier joueur bordeaux est touché et sort sur le côté\u202F: le roi quitte le kale, entre sur le terrain comme dernier joueur et esquive le premier tir turquoise\u202F!",
      "Le roi turquoise tire depuis son kale et touche directement le roi bordeaux — une seule touche met fin à la partie\u202F! Long coup de sifflet de l’enseignante\u202F: l’équipe turquoise gagne\u202F!"
    ],
    adim: [
      ["Entre-deux et mise en place", "Les deux capitaines se font face sur la ligne médiane ; l’enseignante siffle et lance le ballon droit en l’air pour qu’ils sautent et le dévient vers leur équipe. Les joueurs sont dans leur camp et le roi (gardien) de chaque équipe se tient dans le kale derrière la ligne de fond adverse."],
      ["Passes libres avec le roi et les côtés", "On échange librement des passes entre son camp, son roi dans le kale et ses coéquipiers sortis le long des lignes de touche adverses avant de tirer."],
      ["Touché direct → sur les côtés adverses", "Si le ballon touche un joueur directement (sans rebond) puis tombe au sol, il se place juste à l’extérieur des lignes de touche du camp adverse et continue d’y jouer. Seul le roi se tient dans le kale derrière la ligne de fond."],
      ["Seul le joueur touché peut l’attraper", "Si le ballon touche un joueur et rebondit en l’air, seul ce même joueur peut l’attraper avant qu’il ne touche le sol pour rester en jeu et gagner le ballon — un coéquipier ne peut pas le sauver."],
      ["Rebond et ligne médiane", "Un ballon qui a rebondi avant de toucher un joueur ne compte pas. Franchir la ligne médiane n’élimine jamais\u202F: le ballon passe simplement à l’autre équipe."],
      ["Les éliminés continuent depuis le côté", "Les joueurs sortis le long des lignes de touche adverses continuent de faire des passes et de toucher des adversaires (qui sortent à leur tour), mais ne reviennent jamais dans leur camp."],
      ["Ricochet\u202F: seul le premier est touché", "Si le ballon touche un joueur, ricoche en l’air et touche un deuxième joueur, seul le premier sort sur le côté ; le deuxième reste sur le terrain."],
      ["Camp vide, le roi entre sur le terrain", "Quand tous les joueurs de champ d’une équipe sont sortis sur les côtés, le roi quitte le kale derrière la ligne de fond adverse et entre comme dernier joueur."],
      ["Le roi touché une fois\u202F: fin de partie", "Le roi n’a qu’une seule vie\u202F: dès qu’il est touché directement, la partie s’arrête et l’autre équipe gagne."]
    ],
    bilgi: 'Règles et conseils', kurulumB: 'Mise en place', yorumB: 'Détails', uyarlaB: 'Sécurité et adaptation',
    kurulum: [
      "1 ballon souple (taille volley-ball)",
      "Terrain de volley (9×18 m) ou n’importe quel terrain coupé en deux, avec une zone kale derrière chaque ligne de fond pour le roi et une bande sûre hors des lignes de touche pour les touchés",
      "Deux équipes équilibrées de taille libre (ex. 6 à 12 par côté)\u202F: joueurs dans leur camp + 1 roi dans le kale derrière la ligne de fond adverse",
      "Chasubles de deux couleurs",
      "Départ par un entre-deux lancé par l’enseignant entre les deux capitaines sur la ligne médiane"
    ],
    yorum: [
      "Personne ne sort du jeu\u202F: les touchés se placent à l’extérieur des lignes de touche du camp adverse et continuent d’y tirer et de recevoir des passes (le kale derrière la ligne de fond est réservé au roi)",
      "Passes libres ; seuls les tirs directs (sans rebond) comptent. Seul le joueur touché peut attraper le ballon en l’air avant qu’il ne touche le sol (aucun sauvetage par un coéquipier), et en cas de ricochet sur un second joueur, seul le premier sort",
      "Franchir la ligne médiane rend le ballon à l’adversaire sans jamais éliminer",
      "Les éliminés placés sur les côtés adverses continuent de passer et de tirer, mais ne reviennent jamais dans leur camp. Camp vide, le roi quitte le kale et entre comme dernier joueur ; une seule touche sur lui met fin à la partie",
      "Astuce en petit gymnase\u202F: si un ballon lancé vers les joueurs de côté rebondit contre le mur et retombe sur le terrain, rendez-le aux joueurs de côté"
    ],
    uyarla: [
      "Sécurité\u202F: toujours utiliser un ballon souple ; les touches à la tête ne comptent pas (interdit de viser la tête) et pas de smash",
      "Garder une bande dégagée et sûre derrière chaque ligne de fond pour les rois et à l’extérieur des lignes de touche pour les joueurs touchés",
      "Adapter librement l’effectif (ex. 6 à 12 par équipe) et le terrain, tant qu’il est coupé en deux",
      "Changer de roi à chaque partie pour que chaque élève essaie ce rôle"
    ],
    not: "Règles telles que nous les jouons à l’école."
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
const S = window.KaleliSahne, LEN = S.DURATION, SON = LEN + 1.5;
let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0, ph = -1;
$('scrub').max = LEN;
if (!play) tNow = 8.5;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = Math.min(q0, LEN); play = false; }
function draw() {
  const s = S.render(Math.min(tNow, LEN)); if (!s) return;
  if ($('status').textContent !== s.statusText) $('status').textContent = s.statusText;
  const sep = Dil.dil === 'fr' ? '\u202F: ' : ': ';
  const bdPart = s.kingInBd && s.kalanBd > 0
    ? `${e(t('bd'))} ${s.kalanBd} (${e(t('kaleciEtiket'))})`
    : `${e(t('bd'))} ${s.kalanBd}`;
  const sc = `${e(t('kalan'))}${sep}<span class="t">${e(t('tq'))} ${s.kalanTq}</span> · <span class="b">${bdPart}</span>`;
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
const jump = i => { tNow = S.RULES[i].jumpT; draw(); };
function dilDegisti() {
  $('steps').innerHTML = t('adim').map(([bb, ss]) => `<li tabindex="0" role="button"><div><b>${e(bb)}</b><span>${e(ss)}</span></div></li>`).join('');
  [...$('steps').children].forEach((li, i) => { li.onclick = () => jump(i); li.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); jump(i); } }; });
  ph = -1; etiketler(); draw();
}
function loop(ms) {
  const dt = last ? Math.min(.1, (ms - last) / 1000) : 0;
  last = ms;
  if (play) {
    tNow += dt * sp * (tNow < LEN ? S.rate(tNow) : 1);
    if (tNow > SON) tNow = 0;
    draw();
  }
  requestAnimationFrame(loop);
}
$('play').onclick = () => { play = !play; etiketler(); if (play) draw(); };
$('stage').onclick = () => { play = !play; etiketler(); if (play) draw(); };
const SP = [1, 2, .5]; $('spd').onclick = () => { sp = SP[(SP.indexOf(sp) + 1) % 3]; etiketler(); };
$('scrub').oninput = ev => { tNow = +ev.target.value; draw(); };
window.addEventListener('resize', draw);
Dil.basla(METIN, dilDegisti);
requestAnimationFrame(loop);
}
