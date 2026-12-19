{
const METIN = {
  tr: {
    sekme: 'Kho kho · Çember', aciklama: 'Kho kho nasıl oynanır: Hindistan’ın kovalamaca oyunu; oturan takipçiler, kho ile görev devri, yön kuralı ve direk.',
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Kho kho nasıl oynanır?',
    giris: 'Hindistan’ın geleneksel kovalamaca oyunu. Takipçi takımın sekiz oyuncusu orta çizgide, sırayla ters yönlere bakarak çömelir; yalnızca biri ayakta kovalar. Kovalayan çizgiyi geçemez ve geri dönemez. Kaçan uzaklaşınca oturan bir arkadaşının sırtına dokunup “Kho!” der, kovalamayı o sürdürür. Kaçanlar üçer üçer girer, her ebeleme takipçilere bir puan kazandırır.',
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: 'Kho kho oyununun salondan üstten animasyonu',
    ebelenenS: 'Ebelenen', sahadaS: 'Sahadaki kaçan',
    basla: 'Düdük: ilk üç kaçan sahaya!', kho: 'Kho!', geriYok: 'Geri dönemez!', direk: 'Direği dolandı: yön serbest', ebelendi: 'Ebelendi: dışarı', yeniGrup: 'Sıradaki üç kaçan girer', bitti: 'Süre bitti: roller değişir', sonra: 'Bir süre sonra…',
    adim: [
      ['Kurulum', 'Takipçilerden sekizi orta çizgideki karelere çömelir, komşular ters yönlere bakar. Dokuzuncu takipçi bir direğin yanında ayakta bekler. Kaçanlar üçer kişilik gruplar hâlinde girer.'],
      ['Kho ile görev devri', 'Kovalayan orta çizgiyi geçemez. Kaçan karşı tarafa geçince, o tarafa bakan oturan arkadaşının arkasına gelip sırtına dokunur ve “Kho!” der. Oturan kalkıp kovalar, eski kovalayan onun yerine çömelir.'],
      ['Geri dönülmez', 'Kovalayan bir yöne koşmaya başladıysa geri dönemez. Yön ya da taraf değiştirmek için uçtaki direği dolanması gerekir.'],
      ['Ebeleme', 'Kovalayan kaçana elle hafifçe dokunursa kaçan sahadan çıkar. Takipçi takım 1 puan alır.'],
      ['Yeni grup', 'Sahadaki üç kaçanın üçü de ebelenince sıradaki üç kaçan girer.'],
      ['Kho zinciri', 'Kaçanlar oturanların arasından sık sık taraf değiştirir. Takipçiler art arda hızlı kho vererek kaçanı direğe ya da kenar çizgisine sıkıştırır.'],
      ['Son grup', 'Üçüncü grup girer. Süre bitene kadar dayanan kaçan ebelenmemiş sayılır.'],
      ['Süre biter, roller değişir', 'Süre bitince takımlar yer değiştirir. İki turun sonunda en çok kaçanı ebeleyen takım kazanır.']
    ],
    durum: ['Turkuaz takım takipçi: sekizi orta çizgide ters yönlere bakarak oturuyor, biri ayakta. Düdükle ilk üç bordo kaçan sahaya giriyor.', 'Kaçan oturanların arasından karşı tarafa geçti. Kovalayan geçemez: o tarafa bakan arkadaşının sırtına dokunup “Kho!” diyor, kovalamayı o sürdürüyor.', 'Kaçan aniden geri döndü. Kovalayan geri dönemez: uçtaki direği dolanıp öbür taraftan peşine düşüyor.', 'Kovalayan kaçanın omzuna dokundu: kaçan dışarı, turkuaza 1 puan.', 'Birinci grubun kalan iki kaçanı da ebelendi. Sahada kaçan kalmadı: ikinci grup giriyor.', 'İkinci grup zikzakla taraf değiştiriyor. Turkuazlar art arda kho vererek kaçanları direğe ve kenara sıkıştırıp üçünü de ebeliyor. Üçüncü grup giriyor.', 'Son grup daha uzun dayanıyor. Bir kho, bir direk dolanması daha; yalnızca bir kaçan ebelendi.', 'Düdük: süre bitti. Turkuaz bu turda 7 kaçan ebeledi. Takımlar rolleri değiştiriyor: şimdi bordo oturacak, turkuaz kaçacak.'],
    bilgi: 'Kurallar ve öneriler', kurulumB: 'Kurulum', yorumB: 'Ayrıntılar', uyarlaB: 'Derse uyarlama',
    kurulum: ['5–8. sınıf (10–14 yaş) için önerilir', 'İki takım, 9’ar oyuncu', 'Salonun ortasına uzun bir çizgi ve üzerinde 8 kare işaret (bant ya da tebeşir)', 'Çizginin iki ucuna birer direk: köpük direk ya da büyük koni', 'Kaçanlar için saha kenarında bekleme alanı'],
    yorum: ['“Kho” arkadan, sırta dokunup yüksek sesle verilir', 'Kovalayan orta çizgiyi oturanların arasından geçemez; kaçan geçebilir', 'Kovalayan yön değiştirmek için direği dolanır', 'Oturan, kho almadan kalkamaz', 'Ebeleme yalnızca elle, hafif dokunuştur; itme ve tutma yasak'],
    uyarla: ['Süreyi 2–3 dakikayla başlatın', 'Kalabalık sınıfta iki saha kurun ya da bekleyen takımı hakem yapın', 'İlk derste yalnızca kho devrini yürüyerek çalışın', 'Direk olarak büyük koni yeterli; dolanırken çarpışmaması için çevresini boş bırakın'],
    not: 'Kurallar Kho kho’nun yaygın yarışma kurallarından sadeleştirildi (9 oyuncu, 8 kare, iki direk, üçer kaçan, yön ve kho kuralları). Kısa süre, köpük direk ve salon ölçüleri bizim okul uyarlamamız.'
  },
  en: {
    sekme: 'Kho kho · Çember', aciklama: 'How to play Kho kho: India’s chasing game; seated chasers, passing the chase with “kho”, the no-turning-back rule and the posts.',
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play Kho kho',
    giris: 'India’s traditional chasing game. Eight players of the chasing team crouch along the centre line, facing alternate ways; only one stands and chases. The chaser may not cross the line or turn back. When a runner gets away, the chaser touches a seated teammate on the back and calls “Kho!”, and that player takes over the chase. Runners come on three at a time, and each tag scores a point for the chasers.',
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time', sahne: 'Animation of a Kho kho game in a gym',
    ebelenenS: 'Tagged', sahadaS: 'Runners on court',
    basla: 'Whistle: first three runners on!', kho: 'Kho!', geriYok: 'No turning back!', direk: 'Round the post: free to turn', ebelendi: 'Tagged: out', yeniGrup: 'Next three runners come on', bitti: 'Time: teams switch roles', sonra: 'Some time later…',
    adim: [
      ['Setup', 'Eight chasers crouch on the squares along the centre line, neighbours facing opposite ways. The ninth chaser stands by one of the posts. Runners come on in groups of three.'],
      ['Passing the chase: “Kho!”', 'The chaser may not cross the centre line. When the runner crosses, the chaser goes behind a seated teammate facing that side, touches their back and calls “Kho!”. That player gets up and chases; the old chaser crouches in their place.'],
      ['No turning back', 'Once the chaser has set off in one direction, they may not turn back. To change direction or side, they must run round the post at the end.'],
      ['Tagging', 'If the chaser gently touches a runner with their hand, the runner leaves the court. The chasing team scores 1 point.'],
      ['Next group', 'When all three runners on court have been tagged, the next three come on.'],
      ['Kho chain', 'Runners keep switching sides between the seated players. The chasers pass quick “kho”s one after another to trap a runner against a post or a sideline.'],
      ['Last group', 'The third group comes on. A runner still untagged when time runs out is safe.'],
      ['Time up, switch roles', 'When time is up, the teams switch roles. After two turns each, the team that tagged more runners wins.']
    ],
    durum: ['Teal are chasing: eight crouch on the centre line facing alternate ways, one stands. On the whistle, the first three maroon runners come on.', 'The runner slips between the seated players to the other side. The chaser cannot cross, so they touch the back of a teammate facing that side and call “Kho!”; that player takes over.', 'The runner suddenly turns back. The chaser cannot: they run round the post at the end and come after the runner on the other side.', 'The chaser touches the runner’s shoulder: out, 1 point to teal.', 'The other two runners of the first group are tagged too. No runners left on court: the second group comes on.', 'The second group zigzags from side to side. Teal pass “kho” after “kho”, trap the runners against a post and a sideline and tag all three. The third group comes on.', 'The last group holds out longer. Another “kho”, another run round the post; only one runner is tagged.', 'Whistle: time is up. Teal tagged 7 runners this turn. The teams switch: now maroon will crouch and teal will run.'],
    bilgi: 'Rules and tips', kurulumB: 'Setup', yorumB: 'Details', uyarlaB: 'Adapting it for class',
    kurulum: ['Suggested for grades 5–8 (ages 10–14)', 'Two teams of 9', 'A long line down the middle of the gym with 8 square marks on it (tape or chalk)', 'A post at each end of the line: a foam pole or a tall cone', 'A waiting area beside the court for runners'],
    yorum: ['“Kho” is given from behind, with a touch on the back and a loud call', 'The chaser may not cross between the seated players; runners may', 'The chaser runs round a post to change direction', 'A seated player may not get up without a “kho”', 'Tags are a light touch of the hand only; no pushing or holding'],
    uyarla: ['Start with turns of 2–3 minutes', 'In a big class, set up two courts or let the waiting team referee', 'In the first lesson, practise passing the “kho” at a walk', 'A tall cone is enough as a post; keep space around it so players don’t collide as they turn'],
    not: 'The rules are simplified from the common competition rules of Kho kho (9 players, 8 squares, two posts, runners in threes, the direction and “kho” rules). The short turns, foam posts and gym-size court are our school adaptation.'
  },
  fr: {
    sekme: 'Kho kho · Çember', aciklama: 'Comment jouer au Kho kho : le jeu de poursuite indien ; poursuivants assis, relais au cri de « kho », interdiction de faire demi-tour et poteaux.',
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember : une application de gestion de classe',
    baslik: 'Comment jouer au Kho kho ?',
    giris: "Le jeu de poursuite traditionnel de l'Inde. Huit joueurs de l'équipe qui poursuit sont accroupis sur la ligne centrale, tournés alternativement dans un sens et dans l'autre ; un seul est debout et poursuit. Le poursuivant ne peut ni traverser la ligne ni faire demi-tour. Quand un coureur s'échappe, il touche le dos d'un coéquipier assis en criant « Kho ! », et celui-ci reprend la poursuite. Les coureurs entrent par trois, et chaque joueur touché rapporte un point aux poursuivants.",
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps', sahne: "Animation vue de dessus d'une partie de Kho kho",
    ebelenenS: 'Touchés', sahadaS: 'Coureurs en jeu',
    basla: 'Coup de sifflet : les trois premiers coureurs entrent !', kho: 'Kho !', geriYok: 'Pas de demi-tour !', direk: 'Autour du poteau : demi-tour permis', ebelendi: 'Touché : dehors', yeniGrup: 'Les trois coureurs suivants entrent', bitti: 'Temps écoulé : on inverse les rôles', sonra: 'Un peu plus tard…',
    adim: [
      ['Mise en place', "Huit poursuivants s'accroupissent sur les carrés de la ligne centrale, deux voisins tournés en sens opposés. Le neuvième attend debout près d'un poteau. Les coureurs entrent par groupes de trois."],
      ['Le relais : « Kho ! »', "Le poursuivant ne peut pas traverser la ligne centrale. Quand le coureur la traverse, il passe derrière un coéquipier assis tourné de ce côté, lui touche le dos et crie « Kho ! ». Celui-ci se lève et poursuit ; l'ancien poursuivant s'accroupit à sa place."],
      ['Pas de demi-tour', "Une fois parti dans une direction, le poursuivant ne peut pas revenir en arrière. Pour changer de sens ou de côté, il doit contourner le poteau au bout de la ligne."],
      ['Toucher', "Si le poursuivant touche légèrement un coureur de la main, le coureur sort. L'équipe qui poursuit marque 1 point."],
      ['Groupe suivant', 'Quand les trois coureurs en jeu ont été touchés, les trois suivants entrent.'],
      ['La chaîne de « kho »', "Les coureurs changent souvent de côté entre les joueurs assis. Les poursuivants enchaînent les « kho » rapides pour coincer un coureur contre un poteau ou une ligne de côté."],
      ['Dernier groupe', "Le troisième groupe entre. Un coureur qui n'a pas été touché à la fin du temps est sauf."],
      ['Fin du temps, on inverse', "À la fin du temps, les équipes inversent les rôles. Après deux tours chacune, l'équipe qui a touché le plus de coureurs gagne."]
    ],
    durum: ["Les turquoise poursuivent : huit sont accroupis sur la ligne centrale, tournés alternativement, un est debout. Au coup de sifflet, les trois premiers coureurs bordeaux entrent.", "Le coureur passe entre les joueurs assis de l'autre côté. Le poursuivant ne peut pas traverser : il touche le dos d'un coéquipier tourné de ce côté en criant « Kho ! », qui reprend la poursuite.", "Le coureur fait soudain demi-tour. Le poursuivant ne peut pas : il contourne le poteau au bout et repart après lui de l'autre côté.", "Le poursuivant touche l'épaule du coureur : dehors, 1 point pour les turquoise.", "Les deux autres coureurs du premier groupe sont touchés à leur tour. Plus personne en jeu : le deuxième groupe entre.", "Le deuxième groupe zigzague d'un côté à l'autre. Les turquoise enchaînent les « kho », coincent les coureurs contre un poteau et une ligne de côté et les touchent tous les trois. Le troisième groupe entre.", "Le dernier groupe tient plus longtemps. Encore un « kho », encore un tour de poteau ; un seul coureur est touché.", "Coup de sifflet : temps écoulé. Les turquoise ont touché 7 coureurs pendant ce tour. Les équipes inversent : les bordeaux s'accroupissent, les turquoise courent."],
    bilgi: 'Règles et conseils', kurulumB: 'Mise en place', yorumB: 'Détails', uyarlaB: 'Adapter en classe',
    kurulum: ['Conseillé de 10 à 14 ans', 'Deux équipes de 9', 'Une longue ligne au milieu du gymnase avec 8 carrés marqués (ruban adhésif ou craie)', "Un poteau à chaque bout de la ligne : poteau en mousse ou grand cône", 'Une zone d’attente au bord du terrain pour les coureurs'],
    yorum: ['Le « kho » se donne par derrière, en touchant le dos et en criant fort', 'Le poursuivant ne passe pas entre les joueurs assis ; les coureurs le peuvent', 'Le poursuivant contourne un poteau pour changer de sens', 'Un joueur assis ne se lève pas sans avoir reçu le « kho »', 'On touche seulement légèrement de la main ; ni pousser ni retenir'],
    uyarla: ['Commencer par des tours de 2 à 3 minutes', "Dans une grande classe, installer deux terrains ou faire arbitrer l'équipe qui attend", 'Au premier cours, travailler le relais « kho » en marchant', "Un grand cône suffit comme poteau ; laisser de l'espace autour pour éviter les collisions"],
    not: "Règles simplifiées à partir des règles de compétition courantes du Kho kho (9 joueurs, 8 carrés, deux poteaux, coureurs par trois, règles du sens et du « kho »). Les tours courts, les poteaux en mousse et le terrain à la taille du gymnase sont notre adaptation."
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
// Sahne: izometrik 2.5D salon (sahne.js, Gemini 4 Neon çizimi). Sayfa yalnız çerçeveyi yönetir.
const S = window.KhoKhoSahne, LEN = S.DURATION, SON = LEN + 1.5;
let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0, ph = -1;
$('scrub').max = LEN;
if (!play) tNow = 8;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = Math.min(q0, LEN); play = false; }
function draw() {
  const s = S.render(Math.min(tNow, LEN)); if (!s) return;
  if ($('status').textContent !== s.statusText) $('status').textContent = s.statusText;
  const sc = `<span class="t">${e(t('ebelenenS'))} ${s.ebelenen}</span> · <span style="color:#9B1D42">${e(t('sahadaS'))} ${s.sahada}</span>`;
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
