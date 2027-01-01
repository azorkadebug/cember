{
const METIN = {
  tr: {
    sekme: 'Patintero · Çember', aciklama: 'Patintero nasıl oynanır: sahayı tebeşirle çizin; savunmacılar yalnız çizgide kayar, koşucular ebelenmeden karşıya geçip geri döner.',
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Patintero nasıl oynanır?',
    giris: 'Filipinler’in en sevilen sokak oyunlarından biri. Top yok, pahalı malzeme yok: bir tebeşirle sahayı öğrenciler çizer. Savunmacılar yalnızca çizgilerin üzerinde kayar; koşucular ebelenmeden bütün çizgileri geçip geri dönmeye çalışır. Adının, yere çizilen çizgilerden, İspanyolca “tinta” (boya, mürekkep) sözcüğünden geldiği söylenir.',
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: 'Patintero oyununun okul bahçesindeki animasyonu',
    takim: ['Turkuaz', 'Bordo'], skorS: 'Sayı',
    rozet: { hazir: 'Saha hazır!', kosuyoruz: 'Biz koşuyoruz!', basla: 'Başla!', cizgide: 'Çizgiden ayrılma!', patotot: 'Patotot: kaptan', tubig: '“Tubig!” 1 sayı', sayilmaz: 'Sayılmaz!', ebelendi: 'Ebelendi!', degis: 'Roller değişir!', ayniAnda: 'Aynı anda koşun!', bitti: 'Süre bitti!', kazanan: 'Kazandık!' },
    adim: [
      ['Sahayı birlikte çizin', 'Tebeşirle bir dikdörtgen çizin. Ortasına boydan boya bir çizgi, enine de iki çizgi ekleyin: altı kare olur.'],
      ['Koşan ve savunan takım', 'İki eşit takım kurun. Taş-kâğıt-makası kazanan takım koşar. Öbür takımdan, iki uçtakiler dahil dört enine çizginin her birine bir savunmacı geçer.'],
      ['Savunmacı çizgiden ayrılmaz', 'Her savunmacı yalnızca kendi çizgisi üzerinde sağa sola kayar. Uzanıp ebeleyebilir ama karelere giremez.'],
      ['Patotot orta çizgiye de geçer', 'İlk çizgideki savunmacı takımın kaptanıdır: patotot. Hem kendi çizgisinde hem de boydan boya orta çizgide koşabilir.'],
      ['Git, geri dön, “Tubig!” de', 'Koşucu bütün çizgileri geçip sahanın sonundan çıkar, sonra geri döner. Ebelenmeden başlangıca varınca “Tubig!” diye bağırır: 1 sayı.'],
      ['Ayak çizgide değilse sayılmaz', 'Savunmacı ebelerken iki ayağı da çizgide olmalı. Çizgiden çıkıp dokunursa ebeleme geçersizdir, koşucu devam eder.'],
      ['Ebelenince roller değişir', 'Bir koşucu kurallı biçimde ebelenince iki takım hemen yer değiştirir. Kimse elenmez, kenarda beklemez.'],
      ['Aynı anda koşun', 'Savunmacı aynı anda iki yerde olamaz. Biriniz bir yandan şaşırtırken öbürünüz diğer yandan geçsin.'],
      ['Süre bitince sayılar sayılır', 'Düdükle oyun durur. En çok sayıyı toplayan takım kazanır.']
    ],
    durum: ['Öğrenciler bahçeye geliyor ve sahayı tebeşirle çiziyor.', 'Kaptanlar taş-kâğıt-makas oynuyor. Turkuaz kazandı: önce onlar koşacak.', 'Bordo savunmacılar çizgilerinde kayıyor. Karelere giremiyorlar.', 'Patotot ilk çizgiden ayrılıp orta çizgide koşuyor. İlk çizgi boş kalınca iki koşucu içeri giriyor.', 'Bir koşucu karşıya geçip geri dönüyor. Başlangıca ebelenmeden varınca sayı olacak.', 'Savunmacı çizgiden çıkıp dokundu: sayılmaz. Oyun sürüyor.', 'Bu kez ayaklar çizgide: ebelendi. Takımlar yer değiştiriyor.', 'Bordo koşuyor: iki oyuncu başlangıç çizgisinin iki ucundan aynı anda giriyor, savunmacı birini seçmek zorunda.', 'Süre bitti. Turkuaz 2, bordo 1.'],
    bilgi: 'Kurallar ve öneriler', kurulumB: 'Kurulum', yorumB: 'Ayrıntılar', uyarlaB: 'Derse uyarlama',
    kurulum: ['5–6. sınıf için önerilir', 'Bir sahada 4’e 4 oynanır; 24 kişiye yan yana 3 saha çizin', 'Saha yaklaşık 12 × 6 m: 6 kare, her biri 4 × 3 m', 'Bahçede tebeşir, salonda yer bandı', 'Sahaların arasında ve çevresinde en az 2 m boşluk bırakın'],
    yorum: ['Koşucular sahadan yalnızca iki uçtan girip çıkar, yanlardan çıkamaz', 'Koşucu komşu karelerin hepsine geçebilir, geri de dönebilir', 'Savunmacı önünden geçmiş koşucuyu da ebeleyebilir', 'Ebeleme hafif bir dokunuştur: itmek, tutmak yok', 'Sayı için hem gidiş hem dönüş gerekir', 'Sayı alan koşucu başlangıçtan yeniden oyuna girebilir'],
    uyarla: ['İlk turu patotot orta çizgiye geçmeden oynayın, sonra ekleyin', 'Çok zor geliyorsa kareleri büyütün, çok kolaysa küçültün', 'Koşucular uzun süre beklerse “10 saniyede bir çizgi geç” kuralı koyun', 'Tek ebelemede değişim çok sık oluyorsa 2 dakikalık süreli turlar oynayın', 'Zemin ıslakken oynatmayın; tebeşirli yerde ani duruşlara dikkat edin'],
    not: 'Kurallar Northern Illinois Üniversitesi’nin Filipince dersleri sayfasından (SEAsite), Playworks’ten ve Vikipedi’den derlendi. Kaynaklar arasında fark var: kimisinde ebelenen oyuncu tur bitene kadar kenara çıkar, kimisinde tek ebelemede takımlar değişir. Kimse beklemesin diye ikincisini seçtik. Saha ölçüsü, oyuncu sayısı ve süreli bitiş bizim önerimizdir.'
  },
  en: {
    sekme: 'Patintero · Çember', aciklama: 'How to play Patintero: chalk the court together; taggers slide along their lines while runners try to cross and come back without being tagged.',
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play Patintero',
    giris: 'One of the best-loved street games of the Philippines. No ball and no special equipment: the students draw the court themselves with chalk. Taggers may only slide along the lines, while runners try to cross every line and come back without being tagged. The name is said to come from the Spanish “tinta” (ink), after the lines drawn on the ground.',
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time', sahne: 'Animation of a Patintero game in a schoolyard',
    takim: ['Turquoise', 'Maroon'], skorS: 'Points',
    rozet: { hazir: 'Court ready!', kosuyoruz: 'We run first!', basla: 'Go!', cizgide: 'Stay on the line!', patotot: 'Patotot: captain', tubig: '“Tubig!” 1 point', sayilmaz: 'Doesn’t count!', ebelendi: 'Tagged!', degis: 'Swap roles!', ayniAnda: 'Go together!', bitti: 'Time!', kazanan: 'We won!' },
    adim: [
      ['Draw the court together', 'Chalk a rectangle. Add one line down the middle from end to end and two lines across: that makes six squares.'],
      ['Runners and taggers', 'Make two equal teams. The team that wins rock-paper-scissors runs first. The other team puts one tagger on each of the four crosswise lines, including both ends.'],
      ['Taggers stay on the line', 'Each tagger may only slide from side to side along their own line. They can reach out to tag, but may not step into the squares.'],
      ['The patotot also runs the middle', 'The tagger on the first line is the captain, the patotot. They may use their own line and the long middle line.'],
      ['There, back, and “Tubig!”', 'A runner crosses every line, leaves at the far end and then comes back. Get home without being tagged and shout “Tubig!”: 1 point.'],
      ['Foot off the line? No tag', 'Both of the tagger’s feet must be on the line. If they step off and touch a runner, it doesn’t count and the runner plays on.'],
      ['A tag swaps the teams', 'When a runner is fairly tagged, the teams swap roles straight away. Nobody is out and nobody waits on the side.'],
      ['Go at the same time', 'A tagger can’t be in two places at once. One of you fakes on one side while the other slips through on the other.'],
      ['Time up, count the points', 'The whistle ends the game. The team with the most points wins.']
    ],
    durum: ['The students arrive in the yard and chalk the court.', 'The captains play rock-paper-scissors. Turquoise win, so they run first.', 'The maroon taggers slide along their lines. They may not enter the squares.', 'The patotot leaves the first line to run along the middle line. With the first line open, two runners slip in.', 'A runner crosses the court and heads back. Reaching the start without being tagged scores a point.', 'The tagger stepped off the line to touch: it doesn’t count. Play on.', 'This time both feet are on the line: tagged. The teams swap roles.', 'Maroon run: two players enter at opposite ends of the starting line at the same time, and the tagger has to choose one.', 'Time is up. Turquoise 2, maroon 1.'],
    bilgi: 'Rules and tips', kurulumB: 'Setup', yorumB: 'Details', uyarlaB: 'Adapting it for class',
    kurulum: ['Suggested for ages 10–12', '4 against 4 on one court; for 24 students, draw 3 courts side by side', 'Court about 12 × 6 m: six squares of 4 × 3 m', 'Chalk outdoors, floor tape in the gym', 'Leave at least 2 m of space between and around the courts'],
    yorum: ['Runners enter and leave only at the two ends, never at the sides', 'Runners may move to any neighbouring square, including backwards', 'Taggers can also tag runners who are already past them', 'A tag is a light touch: no pushing, no holding', 'A point needs the whole trip, there and back', 'After scoring, a runner can start again'],
    uyarla: ['Play the first round without the patotot using the middle line, then add it', 'Too hard? Make the squares bigger. Too easy? Make them smaller', 'If runners wait too long, ask them to cross a line every 10 seconds', 'If one tag makes you swap too often, play 2-minute turns instead', 'Don’t play on a wet surface, and watch for sudden stops on chalk dust'],
    not: 'Rules compiled from Northern Illinois University’s Filipino-language site (SEAsite), Playworks and Wikipedia. Sources differ: in some, a tagged runner sits out until the round ends; in others, a single tag swaps the teams. We chose the second so that nobody waits. Court size, number of players and the timed ending are our suggestion.'
  },
  fr: {
    sekme: 'Patintero · Çember', aciklama: 'Comment jouer au patintero : on trace le terrain à la craie ; les défenseurs glissent sur leurs lignes, les coureurs traversent et reviennent sans se faire toucher.',
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember : une application de gestion de classe',
    baslik: 'Comment jouer au patintero ?',
    giris: "L’un des jeux de rue les plus aimés des Philippines. Pas de ballon, pas de matériel coûteux : les élèves tracent eux-mêmes le terrain à la craie. Les défenseurs ne se déplacent que sur les lignes ; les coureurs essaient de toutes les franchir et de revenir sans se faire toucher. Le nom viendrait de l’espagnol « tinta » (encre), à cause des lignes tracées au sol.",
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps', sahne: "Animation d’une partie de patintero dans une cour d’école",
    takim: ['Turquoise', 'Bordeaux'], skorS: 'Points',
    rozet: { hazir: 'Terrain prêt !', kosuyoruz: 'On court !', basla: "C’est parti !", cizgide: 'Reste sur ta ligne !', patotot: 'Patotot : capitaine', tubig: '« Tubig ! » 1 point', sayilmaz: 'Ça ne compte pas !', ebelendi: 'Touché !', degis: 'On change de rôle !', ayniAnda: 'Partez ensemble !', bitti: 'Temps écoulé !', kazanan: 'On a gagné !' },
    adim: [
      ['Tracer le terrain ensemble', "Tracez un rectangle à la craie. Ajoutez une ligne au milieu sur toute la longueur et deux lignes en travers : cela fait six cases."],
      ['Coureurs et défenseurs', "Formez deux équipes égales. L’équipe qui gagne à pierre-feuille-ciseaux court. L’autre place un défenseur sur chacune des quatre lignes transversales, bouts compris."],
      ['Le défenseur reste sur sa ligne', "Chaque défenseur glisse à gauche et à droite sur sa propre ligne. Il peut tendre le bras pour toucher, mais n’entre pas dans les cases."],
      ['Le patotot prend aussi la ligne du milieu', "Le défenseur de la première ligne est le capitaine : le patotot. Il peut courir sur sa ligne et sur la longue ligne du milieu."],
      ['Aller, retour et « Tubig ! »', "Le coureur franchit toutes les lignes, sort au bout du terrain, puis revient. S’il rentre sans être touché, il crie « Tubig ! » : 1 point."],
      ["Un pied hors de la ligne ? Ça ne compte pas", "Le défenseur doit avoir les deux pieds sur la ligne. S’il en sort pour toucher, la touche n’est pas valable et le coureur continue."],
      ['Une touche, on change de rôle', "Dès qu’un coureur est touché dans les règles, les deux équipes échangent leurs rôles. Personne n’est éliminé, personne n’attend."],
      ['Courir en même temps', "Un défenseur ne peut pas être à deux endroits à la fois. L’un fait une feinte d’un côté, l’autre passe de l’autre."],
      ['Fin du temps, on compte', "Au coup de sifflet, le jeu s’arrête. L’équipe qui a le plus de points gagne."]
    ],
    durum: ['Les élèves arrivent dans la cour et tracent le terrain à la craie.', 'Les capitaines jouent à pierre-feuille-ciseaux. Les turquoise gagnent : ils courent en premier.', "Les défenseurs bordeaux glissent sur leurs lignes. Ils n’ont pas le droit d’entrer dans les cases.", 'Le patotot quitte la première ligne et court sur celle du milieu. La première ligne est libre : deux coureurs entrent.', "Un coureur traverse le terrain et revient. S’il rentre sans être touché, c’est un point.", "Le défenseur est sorti de sa ligne pour toucher : ça ne compte pas. On continue.", 'Cette fois, les pieds sont sur la ligne : touché. Les équipes changent de rôle.', 'Les bordeaux courent : deux joueurs entrent en même temps aux deux bouts de la ligne de départ, le défenseur doit choisir.', 'Temps écoulé. Turquoise 2, bordeaux 1.'],
    bilgi: 'Règles et conseils', kurulumB: 'Mise en place', yorumB: 'Détails', uyarlaB: 'Adapter en classe',
    kurulum: ['Conseillé de 10 à 12 ans', 'À 4 contre 4 sur un terrain ; pour 24 élèves, tracer 3 terrains côte à côte', 'Terrain d’environ 12 × 6 m : six cases de 4 × 3 m', 'Craie dans la cour, ruban adhésif au gymnase', 'Laisser au moins 2 m entre les terrains et autour'],
    yorum: ["Les coureurs entrent et sortent seulement aux deux bouts, jamais par les côtés", 'Un coureur peut passer dans toute case voisine, même en arrière', 'Un défenseur peut aussi toucher un coureur qui l’a déjà dépassé', 'On touche légèrement : sans pousser ni retenir', "Pour marquer, il faut l’aller et le retour", 'Après un point, le coureur peut repartir'],
    uyarla: ["Jouer la première manche sans la ligne du milieu pour le patotot, puis l’ajouter", 'Trop difficile ? Agrandir les cases. Trop facile ? Les réduire', 'Si les coureurs attendent trop, demander de franchir une ligne toutes les 10 secondes', 'Si l’on change trop souvent, jouer plutôt des tours de 2 minutes', 'Ne pas jouer sur un sol mouillé ; attention aux arrêts brusques sur la craie'],
    not: "Règles établies à partir du site de cours de filipino de la Northern Illinois University (SEAsite), de Playworks et de Wikipédia. Les sources diffèrent : parfois le coureur touché sort jusqu’à la fin de la manche, parfois une seule touche fait échanger les rôles. Nous avons choisi cette seconde règle pour que personne n’attende. Les dimensions, le nombre de joueurs et la fin au temps sont notre proposition."
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
// Sahne: okul bahçesi (sahne.js, Gemini Neon çizimi; hareket ve sayım koreo.js, Claude). Sayfa yalnız çerçeveyi yönetir.
const S = window.PatinteroSahne, LEN = S.DURATION, SON = LEN + 1.5;
const RENK = ['light-dark(#076F6F,#33C0C0)', 'light-dark(#9B1D42,#E06A8B)'];
let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0, ph = -1;
$('scrub').max = LEN;
$('score').style.whiteSpace = 'normal'; // takımlar telefonda gerekirse iki satıra insin
if (!play) tNow = 44;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = Math.min(q0, LEN); play = false; }
function draw() {
  const s = S.render(Math.min(tNow, LEN)); if (!s) return;
  if ($('status').textContent !== s.statusText) $('status').textContent = s.statusText;
  const sc = `${e(t('skorS'))}${Dil.dil === 'fr' ? '\u00a0' : ''}: ` + s.skor.map((n, i) => `<span style="color:${RENK[i]}">${e(t('takim')[i])} ${n}</span>`).join(' · ');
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
