{
const METIN = {
  tr: {
    sekme: 'Yuvayı Yağmala · Çember', aciklama: 'Yuvayı Yağmala nasıl oynanır: dört takım, dört yuva, ortada yumurtalar; bir seferde bir tane taşı, merkez boşalınca rakip yuvaları yağmala.',
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Yuvayı Yağmala nasıl oynanır?',
    giris: 'Avustralya, Yeni Zelanda ve İngiltere’de okullarda oynanan “Rob the Nest” oyunu. Dört takımın köşelerde birer yuvası, ortada da yumurtalar vardır. Oyuncular her seferinde yalnızca bir yumurta alıp kendi yuvasına taşır. Merkez boşalınca yağma başlar: artık rakip yuvalardan da yumurta alınabilir. Süre bitince yuvasında en çok yumurta olan takım kazanır.',
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: 'Yuvayı Yağmala oyununun salondan üstten animasyonu',
    takim: ['Turkuaz', 'Bordo', 'Turuncu', 'Mor'], merkezS: 'Merkez',
    basla: 'Düdük: herkes merkeze!', birTane: 'Bir seferde bir tane!', birak: 'Atma, yuvaya bırak', bosaldi: 'Merkez boşaldı!', yagma: 'Yağma başladı!', bekciYok: 'Yuva bekçiliği yok!', bitti: 'Süre bitti: sayım', kazanan: 'En dolu yuva kazandı!',
    adim: [
      ['Kurulum', 'Dört köşeye birer çember konur: bunlar yuvalardır. Bütün yumurtalar (fasulye torbası ya da yumuşak top) ortadaki çemberdedir. Takımlar kendi yuvasının yanında bekler.'],
      ['Bir seferde bir yumurta', 'Düdükle herkes merkeze koşar ve yalnızca bir yumurta alır. İkinciyi almak yasaktır.'],
      ['Yuvaya bırak', 'Yumurta atılmaz; yuvaya kadar taşınıp çemberin içine bırakılır. Sonra yenisi için geri koşulur.'],
      ['Merkez boşaldı: yağma', 'Ortada yumurta kalmayınca rakip yuvalardan yumurta alınabilir. Yine her seferinde yalnızca bir tane.'],
      ['Yuva bekçiliği yok', 'Kimse yuvasının önünde durup onu koruyamaz, rakibe dokunamaz, yolunu kesemez. Yuvayı doldurmanın tek yolu koşmaktır.'],
      ['Yağma kızışır', 'Yumurtalar sürekli yer değiştirir. En dolu yuva herkesin hedefi olur, geride kalan takım öne geçebilir.'],
      ['Süre biter, yumurtalar sayılır', 'Düdükle herkes durur ve yuvalar sayılır. En çok yumurtası olan takım kazanır.']
    ],
    durum: ['Dört takım yuvasının yanında hazır. 24 yumurtanın hepsi ortada, yuvalar boş.', 'Düdükle herkes merkeze koşuyor. Kural: bir seferde yalnızca bir yumurta.', 'Yumurtalar atılmadan yuvaya bırakılıyor. Herkes kalanlar için merkeze dönüyor.', 'Merkezde yumurta kalmadı: artık rakip yuvalardan birer yumurta alınabilir.', 'Mor takımdan bir oyuncu yuvasını korumaya kalktı. Bu yasak: o da koşuya katılıyor.', 'Yağma kızıştı: yumurtalar yuvadan yuvaya taşınıyor, sıralama değişiyor.', 'Süre bitti. Yuvalar sayılıyor: en çok yumurtası olan takım kazandı.'],
    bilgi: 'Kurallar ve öneriler', kurulumB: 'Kurulum', yorumB: 'Ayrıntılar', uyarlaB: 'Derse uyarlama',
    kurulum: ['5–6. sınıf için önerilir', 'Dört takım, 4–6’şar oyuncu', 'Köşelere 4 çember, ortaya 1 büyük çember', '20–30 fasulye torbası ya da yumuşak top', 'Yuvalar merkeze eşit uzaklıkta; duvarla aralarında boşluk bırakın'],
    yorum: ['Bir seferde yalnızca bir yumurta taşınır', 'Merkez boşalmadan rakip yuvadan alınmaz', 'Yumurta atılmaz, yuvaya bırakılır', 'Yuva bekçiliği, dokunmak, itmek ve yol kesmek yasak', 'Yumurta ortadan ya da yuvalardan alınır; rakibin elinden alınmaz'],
    uyarla: ['Çarpışmayı azaltmak için sırayla oynatın: her takımdan bir kişi koşar, dönünce sıradakinin eline vurur', 'Turları 1–2 dakika tutun, aralarda takımlara taktik konuşma süresi verin', 'Koşu yerine sekerek ya da yan yan gidin; yumurta yerine top kullanıp yuvaya sürerek de götürebilirsiniz', 'Renklere farklı puan verin: örneğin pembe 3 puan', 'Merkeze yaklaşırken yavaşlamayı ve baş yukarıda koşmayı hatırlatın'],
    not: 'Kurallar Special Olympics Australia, Sport New Zealand (Kiwidex) ve Birleşik Krallık okul kartlarından derlendi. O kartlarda çoğunlukla her takımdan bir kişi koşar; herkesin aynı anda koşması, takım büyüklüğü ve süreler bizim uyarlamamız.'
  },
  en: {
    sekme: 'Rob the Nest · Çember', aciklama: 'How to play Rob the Nest: four teams, four nests, eggs in the middle; carry one at a time, and once the middle is empty, rob the other nests.',
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play Rob the Nest',
    giris: 'A school game played in Australia, New Zealand and the UK. Four teams each have a nest in a corner, and the eggs are in the middle. Players take just one egg at a time and carry it to their own nest. Once the middle is empty, the robbing begins: eggs may now be taken from other teams’ nests. When time is up, the team with the most eggs in its nest wins.',
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time', sahne: 'Animation of a Rob the Nest game in a gym',
    takim: ['Teal', 'Maroon', 'Orange', 'Purple'], merkezS: 'Middle',
    basla: 'Whistle: everyone to the middle!', birTane: 'One at a time!', birak: 'Place it, don’t throw', bosaldi: 'The middle is empty!', yagma: 'Rob the nests!', bekciYok: 'No guarding the nest!', bitti: 'Time: count the eggs', kazanan: 'The fullest nest wins!',
    adim: [
      ['Setup', 'Put a hoop in each of the four corners: these are the nests. All the eggs (beanbags or soft balls) start in the middle hoop. Teams wait beside their own nest.'],
      ['One egg at a time', 'On the whistle, everyone runs to the middle and takes just one egg. Taking a second is not allowed.'],
      ['Place it in the nest', 'Eggs are not thrown: carry yours all the way and place it inside the hoop. Then run back for another.'],
      ['Middle empty: start robbing', 'When there are no eggs left in the middle, players may take eggs from other teams’ nests. Still only one at a time.'],
      ['No guarding', 'Nobody may stand guard at their nest, touch an opponent or block their way. The only way to fill your nest is to keep running.'],
      ['The robbing heats up', 'Eggs keep changing nests. The fullest nest becomes everyone’s target, and a team that is behind can take the lead.'],
      ['Time up, count the eggs', 'On the whistle, everyone stops and the nests are counted. The team with the most eggs wins.']
    ],
    durum: ['Four teams are ready beside their nests. All 24 eggs are in the middle; the nests are empty.', 'On the whistle, everyone runs to the middle. The rule: only one egg at a time.', 'Eggs are placed in the nest, not thrown. Everyone heads back to the middle for the rest.', 'No eggs left in the middle: players may now take one egg at a time from other nests.', 'A purple player tries to guard the nest. That is not allowed, so they join the running.', 'The robbing heats up: eggs move from nest to nest and the lead changes.', 'Time is up. The nests are counted: the team with the most eggs wins.'],
    bilgi: 'Rules and tips', kurulumB: 'Setup', yorumB: 'Details', uyarlaB: 'Adapting it for class',
    kurulum: ['Suggested for ages 10–12', 'Four teams of 4–6', '4 hoops in the corners, 1 large hoop in the middle', '20–30 beanbags or soft balls', 'Nests at equal distances from the middle, with clear space before the walls'],
    yorum: ['Carry only one egg at a time', 'No taking from other nests until the middle is empty', 'Eggs are placed in the nest, not thrown', 'No guarding, touching, pushing or blocking', 'Take eggs from the middle or from a nest, never from a player’s hands'],
    uyarla: ['For fewer collisions, play it as a relay: one runner per team, who tags the next teammate on return', 'Keep rounds to 1–2 minutes and give teams time to talk tactics in between', 'Instead of running, hop or side-step; or use balls as eggs and dribble them back to the nest', 'Give colours different values: for example, pink is worth 3 points', 'Remind players to slow down near the middle and keep their heads up'],
    not: 'Rules compiled from Special Olympics Australia, Sport New Zealand (Kiwidex) and UK school activity cards. On those cards usually one player per team runs at a time; having everyone run at once, the team sizes and the round times are our adaptation.'
  },
  fr: {
    sekme: 'Pille le nid · Çember', aciklama: 'Comment jouer à Pille le nid (Rob the Nest) : quatre équipes, quatre nids, des œufs au centre ; un seul œuf à la fois, puis on pille les nids adverses.',
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember : une application de gestion de classe',
    baslik: 'Comment jouer à Pille le nid ?',
    giris: "« Rob the Nest », un jeu pratiqué à l'école en Australie, en Nouvelle-Zélande et au Royaume-Uni. Quatre équipes ont chacune un nid dans un coin, et les œufs sont au centre. On ne prend qu'un seul œuf à la fois et on le rapporte dans son nid. Quand le centre est vide, le pillage commence : on peut prendre des œufs dans les nids adverses. À la fin du temps, l'équipe qui a le plus d'œufs dans son nid gagne.",
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps', sahne: "Animation vue de dessus d'une partie de Pille le nid",
    takim: ['Turquoise', 'Bordeaux', 'Orange', 'Violet'], merkezS: 'Centre',
    basla: 'Coup de sifflet : tous au centre !', birTane: 'Un seul à la fois !', birak: 'On pose, on ne lance pas', bosaldi: 'Le centre est vide !', yagma: 'Le pillage commence !', bekciYok: 'Interdit de garder le nid !', bitti: 'Temps écoulé : on compte', kazanan: 'Le nid le plus rempli gagne !',
    adim: [
      ['Mise en place', "On pose un cerceau dans chacun des quatre coins : ce sont les nids. Tous les œufs (sacs lestés ou balles souples) sont dans le cerceau central. Les équipes attendent près de leur nid."],
      ['Un seul œuf à la fois', "Au coup de sifflet, tout le monde court au centre et prend un seul œuf. Il est interdit d'en prendre un deuxième."],
      ['Poser dans le nid', "On ne lance pas l'œuf : on le porte jusqu'au nid et on le pose dans le cerceau. Puis on repart en chercher un autre."],
      ['Centre vide : on pille', "Quand il n'y a plus d'œufs au centre, on peut en prendre dans les nids adverses. Toujours un seul à la fois."],
      ['Interdit de garder le nid', "Personne ne peut rester devant son nid pour le protéger, toucher un adversaire ou lui barrer la route. Pour remplir son nid, il faut courir."],
      ["Le pillage s'intensifie", "Les œufs changent sans cesse de nid. Le nid le plus rempli devient la cible de tous, et une équipe en retard peut passer en tête."],
      ['Fin du temps, on compte', "Au coup de sifflet, tout le monde s'arrête et on compte les œufs. L'équipe qui en a le plus gagne."]
    ],
    durum: ["Quatre équipes sont prêtes près de leur nid. Les 24 œufs sont au centre, les nids sont vides.", "Au coup de sifflet, tout le monde court au centre. La règle : un seul œuf à la fois.", "On pose les œufs dans le nid, sans les lancer. Tout le monde retourne au centre chercher les autres.", "Plus d'œufs au centre : on peut maintenant en prendre un à la fois dans les nids adverses.", "Un joueur violet veut garder son nid. C'est interdit : il repart courir avec les autres.", "Le pillage s'intensifie : les œufs passent de nid en nid et le classement change.", "Temps écoulé. On compte les nids : l'équipe qui a le plus d'œufs gagne."],
    bilgi: 'Règles et conseils', kurulumB: 'Mise en place', yorumB: 'Détails', uyarlaB: 'Adapter en classe',
    kurulum: ['Conseillé de 10 à 12 ans', 'Quatre équipes de 4 à 6', '4 cerceaux dans les coins, 1 grand cerceau au centre', '20 à 30 sacs lestés ou balles souples', "Les nids à égale distance du centre, avec de l'espace avant les murs"],
    yorum: ['On ne porte qu’un seul œuf à la fois', "On ne prend rien dans les nids adverses tant que le centre n'est pas vide", "L'œuf se pose dans le nid, il ne se lance pas", 'Interdit de garder le nid, de toucher, de pousser ou de barrer la route', "On prend les œufs au centre ou dans les nids, jamais dans les mains d'un joueur"],
    uyarla: ["Pour limiter les collisions, jouer en relais : un coureur par équipe, qui tape dans la main du suivant à son retour", 'Faire des manches de 1 à 2 minutes, avec un temps de tactique entre deux', 'Au lieu de courir : à cloche-pied ou en pas chassés ; ou prendre des ballons comme œufs et les ramener au nid en dribblant', 'Donner des valeurs aux couleurs : par exemple, le rose vaut 3 points', 'Rappeler de ralentir près du centre et de courir la tête haute'],
    not: "Règles établies à partir de fiches de Special Olympics Australia, de Sport New Zealand (Kiwidex) et d'écoles du Royaume-Uni. Sur ces fiches, un seul joueur par équipe court le plus souvent ; la course de tous en même temps, la taille des équipes et les durées sont notre adaptation."
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
// Sahne: izometrik 2.5D salon (sahne.js, Gemini 4 Neon çizimi; hareket ve sayım koreo.js, Codex). Sayfa yalnız çerçeveyi yönetir.
const S = window.YuvaSahne, LEN = S.DURATION, SON = LEN + 1.5;
const RENK = ['light-dark(#076F6F,#33C0C0)', 'light-dark(#9B1D42,#E06A8B)', 'light-dark(#A94F0C,#F79A4B)', 'light-dark(#4A3BA0,#A59BE8)'];
let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0, ph = -1;
$('scrub').max = LEN;
$('score').style.whiteSpace = 'normal'; // dört takım + merkez telefonda iki satıra insin
if (!play) tNow = 8;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = Math.min(q0, LEN); play = false; }
function draw() {
  const s = S.render(Math.min(tNow, LEN)); if (!s) return;
  if ($('status').textContent !== s.statusText) $('status').textContent = s.statusText;
  const sc = s.skor.map((n, i) => `<span style="color:${RENK[i]}">${e(t('takim')[i])} ${n}</span>`).join(' · ') + (s.merkezde ? ` · ${e(t('merkezS'))} ${s.merkezde}` : '');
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
