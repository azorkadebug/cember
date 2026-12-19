{
const METIN = {
  tr: {
    sekme: 'Yoshi · Çember', aciklama: 'Yoshi nasıl oynanır: iki takım, iki güvenli alan; rakip yarıda ebelenen oturur, “YOSHI!” denince herkes güvenli alanına koşar.',
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Yoshi nasıl oynanır?',
    giris: 'Bayrak kapmaca benzeri bir ebelemece. Her takım, karşı yarının ucundaki güvenli alana bütün oyuncularını ulaştırmaya çalışır. Rakip yarıda ebelenen oturur; ebelenmeden ona ulaşan takım arkadaşı onu kurtarır, ikisi önce kendi yarısına döner. Öğretmen “YOSHI!” diye bağırınca herkes güvenli alanına koşar.',
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: 'Yoshi oyununun spor salonunda eğik açıdan animasyonu',
    tq: 'Turkuaz', bd: 'Bordo', minderde: 'Güvenli alanda',
    hedefT: 'Turkuazın güvenli alanı', hedefB: 'Bordonun güvenli alanı',
    ebelendiB: 'Ebelendi!', kurtardi: 'Kurtardı!', serbestB: 'Serbest yürüyüş', ebelenemezB: 'Ebelenemez!', guvende: 'Güvende!', yoshi: 'YOSHI!', kazandi: 'Turkuaz takım kazandı!',
    adim: [
      ['İki takım, iki güvenli alan', 'Her takım kendi yarısında başlar. Salonun iki ucunda, kenar çizgileri arasında bir güvenli alan vardır; her takımın hedefi karşı uçtaki alandır.'],
      ['Rakip yarıda ebelenen oturur', 'Kendi yarısında herkes ebedir. Rakip yarıda ebelenen oyuncu olduğu yere oturur.'],
      ['Kurtarma', 'Takım arkadaşı ebelenmeden oturan oyuncuya ulaşırsa ikisi serbest yürüyüşle önce kendi yarılarına döner; ancak ondan sonra yeniden karşı yarıya geçebilirler.'],
      ['Güvenli alanda ebelenilmez', 'Güvenli alandaki oyuncu ebelenemez. Alandan çıkıp bir arkadaşını kurtaran oyuncu da onunla birlikte serbest yürüyüşle kendi yarısına döner ve oradan yeniden başlar.'],
      ['“YOSHI!”', 'Öğretmen “YOSHI!” diye bağırınca ebeleme durur; herkes hedef güvenli alana koşar.'],
      ['Herkesi alanda olan kazanır', 'Bütün oyuncularını güvenli alanına ilk ulaştıran takım turu kazanır, yeni tur başlar.']
    ],
    durum: [
      'İki takım kendi yarısında. Turkuazın hedefi sağdaki güvenli alan, bordonun hedefi soldaki.',
      'Turkuaz oyuncu bordo yarıya geçiyor; ebelenince olduğu yere oturur.',
      'Kurtarmaya giden bir oyuncu yolda ebelenip oturuyor. Diğer takım arkadaşları iki oturanı kurtarıyor; serbest yürüyüşle kendi yarılarına dönerken ebelenemiyorlar.',
      'Bir turkuaz ve bir bordo oyuncu güvenli alana ulaştı. Bordo oyuncu alandan çıkıp ebelenen arkadaşını kurtarıyor; ikisi serbest yürüyüşle kendi yarısına dönüyor.',
      'Öğretmen “YOSHI!” diyor: ebeleme durdu, herkes hedef güvenli alana koşuyor.',
      'Bütün oyuncularını güvenli alana ilk ulaştıran turkuaz takım turu kazandı.'
    ],
    bilgi: 'Kurallar ve öneriler', kurulumB: 'Kurulum', yorumB: 'Ayrıntılar', uyarlaB: 'Güvenlik ve uyarlama',
    kurulum: [
      '4–8. sınıf (9–14 yaş) için önerilir',
      'Takım yelekleri; güvenli alan çizgileri için huni ya da bant',
      'Salonun iki ucunda, dip çizgisine (uç duvarına) paralel bir çizgiyle (bir kenar çizgisinden ötekine) güvenli alan ayrılır',
      'Sınıf iki takıma ayrılır, her takım kendi yarısında'
    ],
    yorum: [
      'Kendi yarında herkes ebedir: kendi yarına giren her rakibi ebeleyebilirsin',
      'Kurtarmaya giden yolda ebelenirse kurtarma olmaz, o da oturur',
      'Kurtaran ve kurtarılan, kendi yarılarına dönerken ebelenemez',
      '“YOSHI!” dendikten sonra ebeleme yoktur. O anda oturan oyuncu varsa kendi kalkamaz: bir takım arkadaşı gelip ona dokunur, ikisi önce kendi yarılarına döner, sonra hedef güvenli alana koşar'
    ],
    uyarla: [
      'Güvenlik: güvenli alanın arka sınırını duvardan en az 2 m önde tutun, alana girince yavaşlanır. Ebeleme omuza ya da sırta hafif dokunuştur: itmek, çekmek, yelekten tutmak yok. Koşarken oturan oyuncuların çevresinden dolaşılır.',
      'Kısa turlar için oyunu başlatıp birkaç saniye sonra “YOSHI!” deyin',
      'Takımları rastgele ya da Çember’in takım kurucusuyla dengeli kurun; yelek yoksa kızlar-erkekler de oynanabilir',
      'Salon küçükse güvenli alanı daraltın, büyükse genişletin'
    ],
    not: 'Kurallar PhysEdGames’in (Brian Gadient) “Yoshi” oyunundan ve sitedeki öğretmen yanıtlarından alınmıştır. Minder yerine salonun iki ucunda güvenli alan kullanmak ve “YOSHI!” anında oturan oyuncunun ancak bir takım arkadaşı dokununca kalkması okulumuzun uyarlamasıdır.'
  },
  en: {
    sekme: 'Yoshi · Çember', aciklama: 'How to play Yoshi: two teams, two safe zones; tagged on the other side, you sit, and on “YOSHI!” everyone races to their safe zone.',
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play Yoshi',
    giris: 'A tag game in the spirit of capture the flag. Each team tries to get all its players into the safe zone at the far end of the other half. Tagged on the other side, you sit; a teammate who reaches you untagged frees you, and you both walk back to your own half first. When the teacher shouts “YOSHI!”, everyone races for their safe zone.',
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time', sahne: 'Angled animation of a Yoshi game in a gym',
    tq: 'Teal', bd: 'Maroon', minderde: 'In the safe zone',
    hedefT: 'Teal’s safe zone', hedefB: 'Maroon’s safe zone',
    ebelendiB: 'Tagged!', kurtardi: 'Saved!', serbestB: 'Free walk', ebelenemezB: 'Can’t tag!', guvende: 'Safe!', yoshi: 'YOSHI!', kazandi: 'Teal team wins!',
    adim: [
      ['Two teams, two safe zones', 'Each team starts in its own half. At each end of the gym a line from sideline to sideline marks a safe zone; each team aims for the zone at the far end.'],
      ['Tagged on the other side? Sit', 'In your own half everyone is a tagger. A player tagged in the other half sits down on the spot.'],
      ['Saving', 'If a teammate reaches the sitting player without being tagged, both take a free walk back to their own half first; only then may they cross into the other half again.'],
      ['Safe in the zone', 'Players in the safe zone cannot be tagged. Leave it to save a teammate and you both take the free walk back to your own half, then start again from there.'],
      ['“YOSHI!”', 'When the teacher shouts “YOSHI!”, tagging stops and everyone races to their target zone.'],
      ['All in the zone wins', 'The first team with all its players in its safe zone wins the round; start a new one.']
    ],
    durum: [
      'Both teams in their own half. Teal aims for the safe zone on the right, maroon for the one on the left.',
      'A teal player crosses into the maroon half; tagged there, they sit down on the spot.',
      'A teammate going for a rescue is tagged on the way and sits too. Other teammates free both sitters; on the free walk back to their own half they cannot be tagged.',
      'One teal and one maroon player reach their safe zone. The maroon player leaves the zone to save a tagged teammate, and both take a free walk back to their own half.',
      'The teacher shouts “YOSHI!”: tagging stops and everyone races to their target zone.',
      'Teal is the first to get all its players into the safe zone and wins the round.'
    ],
    bilgi: 'Rules and tips', kurulumB: 'Setup', yorumB: 'Details', uyarlaB: 'Safety and adapting it for class',
    kurulum: [
      'Suggested for grades 4–8 (ages 9–14)',
      'Bibs; cones or tape for the safe-zone lines',
      'At each end of the gym, a line parallel to the end wall marks off a safe zone',
      'Two teams, each starting in its own half'
    ],
    yorum: [
      'In your own half everyone is a tagger: you can tag any opponent who enters your half',
      'Tagged on the way to a rescue? No rescue: you sit too',
      'Rescuer and rescued cannot be tagged on the walk back',
      'After “YOSHI!” there is no tagging. Anyone still sitting cannot get up alone: a teammate touches them, both go back to their own half first, then race to the target zone'
    ],
    uyarla: [
      'Safety: keep the back of each safe zone at least 2 m from the wall and slow down once inside. A tag is a light touch on the shoulder or back: no pushing, pulling or grabbing bibs. Run around sitting players.',
      'For quick rounds, start the game and shout “YOSHI!” a few seconds later',
      'Make teams at random or balanced with Çember’s team builder; no bibs? girls against boys works too',
      'Small gym? Make the zones narrower; big gym, wider'
    ],
    not: 'Rules from “Yoshi” on PhysEdGames (Brian Gadient) and the site’s answers to teachers. Our school adaptations: a safe zone at each end replaces the original mats, and a player still sitting at “YOSHI!” gets up only when a teammate touches them.'
  },
  fr: {
    sekme: 'Yoshi · Çember', aciklama: 'Comment jouer à Yoshi\u202F: deux équipes, deux zones refuges\u202F; touché chez l’adversaire, on s’assoit, et au cri de «\u202FYOSHI\u202F!\u202F» tout le monde court vers sa zone.',
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember\u202F: une application de gestion de classe',
    baslik: 'Comment jouer à Yoshi\u202F?',
    giris: 'Un jeu de poursuite dans l’esprit de la capture du drapeau. Chaque équipe essaie d’amener tous ses joueurs dans la zone refuge au bout du camp adverse. Touché chez l’adversaire, on s’assoit\u202F; un coéquipier qui nous rejoint sans être touché nous libère, et on rentre d’abord tous les deux dans son camp. Quand l’enseignant crie «\u202FYOSHI\u202F!\u202F», tout le monde court vers sa zone.',
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps', sahne: 'Animation en vue oblique d’une partie de Yoshi dans un gymnase',
    tq: 'Turquoise', bd: 'Bordeaux', minderde: 'Dans la zone',
    hedefT: 'Zone refuge turquoise', hedefB: 'Zone refuge bordeaux',
    ebelendiB: 'Touché\u202F!', kurtardi: 'Libéré\u202F!', serbestB: 'Retour libre', ebelenemezB: 'Intouchable\u202F!', guvende: 'Protégé\u202F!', yoshi: 'YOSHI\u202F!', kazandi: 'L’équipe turquoise gagne\u202F!',
    adim: [
      ['Deux équipes, deux zones refuges', 'Chaque équipe commence dans son camp. À chaque bout du gymnase, une ligne d’un côté à l’autre délimite une zone refuge\u202F; chaque équipe vise la zone du bout opposé.'],
      ['Touché chez l’adversaire\u202F: assis', 'Dans son camp, tout le monde peut toucher. Un joueur touché dans le camp adverse s’assoit sur place.'],
      ['Libérer', 'Si un coéquipier rejoint le joueur assis sans être touché, les deux rentrent d’abord librement dans leur camp\u202F; ce n’est qu’après qu’ils peuvent repasser dans le camp adverse.'],
      ['Protégé dans la zone', 'Dans la zone refuge, on ne peut pas être touché. Celui qui en sort pour libérer un coéquipier rentre librement avec lui dans son camp, puis repart de là.'],
      ['«\u202FYOSHI\u202F!\u202F»', 'Quand l’enseignant crie «\u202FYOSHI\u202F!\u202F», on ne touche plus et tout le monde court vers sa zone refuge.'],
      ['Tous dans la zone\u202F: gagné', 'La première équipe avec tous ses joueurs dans sa zone refuge gagne la manche\u202F; on recommence.']
    ],
    durum: [
      'Les deux équipes sont dans leur camp. Les turquoise visent la zone de droite, les bordeaux celle de gauche.',
      'Un joueur turquoise passe dans le camp bordeaux\u202F; touché là, il s’assoit sur place.',
      'Un coéquipier parti libérer est touché en chemin et s’assoit aussi. D’autres coéquipiers libèrent les deux joueurs assis\u202F; en rentrant librement dans leur camp, ils sont intouchables.',
      'Un joueur turquoise et un joueur bordeaux atteignent leur zone refuge. Le joueur bordeaux en sort pour libérer un coéquipier touché\u202F; tous les deux rentrent librement dans leur camp.',
      'L’enseignant crie «\u202FYOSHI\u202F!\u202F»\u202F: on ne touche plus et tout le monde court vers sa zone.',
      'Les turquoise sont les premiers à avoir tous leurs joueurs dans la zone\u202F: ils gagnent la manche.'
    ],
    bilgi: 'Règles et conseils', kurulumB: 'Mise en place', yorumB: 'Détails', uyarlaB: 'Sécurité et adaptations',
    kurulum: [
      'Conseillé de 9 à 14 ans',
      'Chasubles\u202F; cônes ou ruban pour les lignes des zones refuges',
      'À chaque bout du gymnase, une ligne parallèle au mur du fond délimite une zone refuge',
      'Deux équipes, chacune dans son camp'
    ],
    yorum: [
      'Dans son camp, chacun peut toucher n’importe quel adversaire qui y entre',
      'Touché en allant libérer quelqu’un\u202F? Pas de libération\u202F: on s’assoit aussi',
      'Le libérateur et le libéré ne peuvent pas être touchés en rentrant',
      'Après «\u202FYOSHI\u202F!\u202F», on ne touche plus. S’il reste un joueur assis, il ne peut pas se relever seul\u202F: un coéquipier vient le toucher, les deux rentrent d’abord dans leur camp, puis courent vers leur zone refuge'
    ],
    uyarla: [
      'Sécurité\u202F: garder le fond de chaque zone à 2 m au moins du mur et ralentir une fois dedans. Toucher, c’est effleurer l’épaule ou le dos\u202F: on ne pousse pas, on ne tire pas, on n’attrape pas les chasubles. On contourne les joueurs assis.',
      'Pour des manches courtes, lancer le jeu et crier «\u202FYOSHI\u202F!\u202F» quelques secondes après',
      'Former les équipes au hasard ou équilibrées avec l’outil d’équipes de Çember\u202F; sans chasubles, filles contre garçons fonctionne aussi',
      'Petit gymnase\u202F? Zones plus étroites\u202F; grand gymnase, plus larges'
    ],
    not: 'Règles tirées de «\u202FYoshi\u202F» sur PhysEdGames (Brian Gadient) et des réponses du site aux enseignants. Adaptations de notre école\u202F: une zone refuge à chaque bout remplace les tapis d’origine, et un joueur encore assis au cri de «\u202FYOSHI\u202F!\u202F» ne se relève que si un coéquipier le touche.'
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
const S = window.YoshiSahne, LEN = S.DURATION, SON = LEN + 1.5;
let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0, ph = -1;
$('scrub').max = LEN;
if (!play) tNow = 9.5;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = Math.min(q0, LEN); play = false; }
function draw() {
  const cur = Math.min(tNow, LEN);
  const s = S.render(cur); if (!s) return;
  if ($('status').textContent !== s.statusText) $('status').textContent = s.statusText;
  const sep = Dil.dil === 'fr' ? '\u202F: ' : ': ';
  const sc = `${e(t('minderde'))}${sep}<span class="t">${e(t('tq'))} ${s.safeTq}/6</span> · <span class="b">${e(t('bd'))} ${s.safeBd}/6</span>`;
  if ($('score').innerHTML !== sc) $('score').innerHTML = sc;
  if (s.ruleIdx !== ph) {
    ph = s.ruleIdx;
    [...$('steps').children].forEach((li, i) => {
      const on = i === ph;
      li.classList.toggle('on', on);
      if (on) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
    });
  }
  $('scrub').value = cur;
  const adim = t('adim')[s.ruleIdx];
  const stepLbl = adim ? adim[0] : '';
  const unit = Dil.dil === 'tr' ? 'sn' : 's';
  $('scrub').setAttribute('aria-valuetext', `${Math.round(cur)} / ${Math.round(LEN)} ${unit}${stepLbl ? sep + stepLbl : ''}`);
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
if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
let dprMq = null;
function watchDpr() {
  if (dprMq) dprMq.removeEventListener('change', onDprChange);
  dprMq = matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
  dprMq.addEventListener('change', onDprChange, { once: true });
}
function onDprChange() { draw(); watchDpr(); }
watchDpr();
Dil.basla(METIN, dilDegisti);
requestAnimationFrame(loop);
}