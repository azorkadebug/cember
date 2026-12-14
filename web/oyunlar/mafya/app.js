{
const METIN = {
  tr: {
    sekme: 'Mafya Topu · Çember', aciklama: 'Mafya Topu nasıl oynanır: küçük takımlarla yakar top, tutuşla arkadaşını geri getir.',
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Mafya Topu nasıl oynanır?',
    giris: 'Küçük takımlarla oynanan bir yakar top. Vurulan kenara çıkar; takım arkadaşı atılan topu doğrudan tutarsa geri girer. Herkesin tek dönüş hakkı var. Sahada oyuncusu kalan son takım kazanır.',
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: 'Mafya Topu oyununun salondan üstten animasyonu',
    takim: ['Kırmızı', 'Mavi', 'Yeşil', 'Mor'], kenar: 'Kenar: çıkanlar burada bekler',
    pas: 'Pas', vuruldu: 'Vuruldu!', tuttu: 'Tuttu!', cikti: 'Atan çıkar', geriGir: 'Geri giriyor!', ikinci: '2. kez: bu tur dışarıda', sonra: 'Bir süre sonra…', kazandi: 'Kırmızı takım kazandı!',
    basla: 'Başla!', durKos: 'Topla koşmak yok!', iska: 'Iska!', kenarB: 'Dönüş hakkı var', disariB: 'Bu tur dışarıda',
    dn: ['Takımlar 3 kişilik; herkes sahaya dağıldı. Öğretmen düdükle oyunu başlatıyor.', 'Kırmızı 1 topu aldı. Top elindeyken koşamaz, yerinde durur.', 'Kırmızı 1 takım arkadaşı Kırmızı 2’ye pas veriyor.', 'Kırmızı 2 Mavi 1’e atıyor… vuruldu! Mavi 1 kenara çıkıp sağdaki bankın önünde bekliyor.', 'Boştaki topu Yeşil 3 aldı ve Mavi 2’ye atıyor.', 'Mavi 2 topu havada tuttu!', 'Atan Yeşil 3 çıkıyor; kenarda bekleyen Mavi 1 sahaya geri dönüyor.', 'Mavi 2 Mor 2’ye atıyor ama ıskalıyor; topu Mor 2 aldı.', 'Mor 2, bir kez geri dönmüş olan Mavi 1’e atıyor…', 'Vuruldu! Mavi 1 dönüş hakkını kullanmıştı: bu tur dışarıda (soldaki bank).', 'Bir süre sonra… sahada yalnız Kırmızı 1, Kırmızı 2 ve Mor 1 kaldı.', 'Mor 1, Kırmızı 2’ye atıyor…', 'Kırmızı 2 tuttu! Atan Mor 1 çıkıyor, bekleyen Kırmızı 3 geri giriyor.', 'Sahada yalnız kırmızılar kaldı: kırmızı takım turu kazandı!'],
    adim: [
      ['Küçük takımlar', "Sınıf 2–5 kişilik takımlara ayrılır (20 kişiye 3'lü takımlar). Herkes sahada istediği yerden başlar, ortaya 3–5 sünger top atılır."],
      ['Topla koşulmaz', 'Topu tutan koşamaz; ancak pas verebilir ya da atabilir. Takım arkadaşları paslaşarak atış fırsatı yaratır.'],
      ['Vurulan kenara çıkar', 'Top değen oyuncu saha kenarına çıkar ve bekler.'],
      ['Tutuş arkadaşını geri getirir', 'Takım arkadaşın atılan topu yere ya da duvara değmeden tutarsa sahaya geri girersin; topu atan da çıkar.'],
      ['Tek dönüş hakkı', 'Her oyuncunun bir kez geri dönme hakkı var. İkinci kez vurulan, tur bitene kadar dışarıda kalır.'],
      ['Son kalan takım kazanır', 'Sahada oyuncusu kalan son takım turu kazanır, takımlar karışıp yeni tur başlar.']
    ],
    durum: ['Takımlar 3 kişilik ve herkes sahaya dağıldı. Topu tutan kırmızı oyuncu koşamaz, yerinde durur.', 'Topla koşmak yok: kırmızı oyuncu takım arkadaşına pas verdi, o da maviye attı.', 'Mavi oyuncu vuruldu ve kenara çıktı. Boştaki topu yeşil oyuncu aldı.', 'Mavi oyuncu yeşilin attığı topu havada tuttu! Atan yeşil çıkıyor, kenarda bekleyen mavi takım arkadaşı sahaya geri giriyor.', 'Geri dönen mavi oyuncu ikinci kez vuruldu: dönüş hakkını kullandığı için bu tur dışarıda.', 'Oyun böyle sürer. Sahada yalnız kırmızılar kalınca kırmızı takım turu kazanır.'],
    bilgi: 'Kurallar ve öneriler', kurulumB: 'Kurulum', yorumB: 'Ayrıntılar', uyarlaB: 'Derse uyarlama',
    kurulum: ['4–8. sınıf (9–14 yaş) için önerilir', 'Sünger toplar: 20 kişiye 4 top (3–5 arası)', '2–5 kişilik takımlar, takım yelekleri', 'Tüm salon; kenarda bekleme alanı'],
    yorum: ['Yalnız doğrudan tutuş sayılır: yerden ya da duvardan seken top tutulursa geçmez', 'Tutulan topu atan oyuncu çıkar', 'Kenarda birden fazla takım arkadaşı bekliyorsa en uzun bekleyen girer', 'Oyuncu sayısı azalınca topla 3–5 adım atmaya ya da koşmaya izin verilebilir'],
    uyarla: ['Kalabalık sınıfta takım ve top sayısını birlikte artırın', 'Güvenli hedef konuşulur: omuz altı ya da dizden aşağı', 'Tur uzarsa süre koyun: süre bitince sahada en çok oyuncusu olan takım kazanır', 'Her turda takımları değiştirin'],
    not: 'Kurallar PhysEdGames’in “Mafia Ball” oyunundan (Avusturyalı öğretmen Marius’un fikri) alınmıştır. Animasyonda sade olsun diye 4 takım ve tek top gösteriliyor.'
  },
  en: {
    sekme: 'Mafia Ball · Çember', aciklama: 'How to play Mafia Ball: dodgeball in small teams where a catch brings a teammate back.',
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play Mafia Ball',
    giris: 'Dodgeball in small teams. Get hit and you go to the side; if a teammate catches a thrown ball cleanly, you come back in. Everyone gets one comeback. The last team with players on the court wins.',
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time', sahne: 'Top-down animation of a Mafia Ball game in a gym',
    takim: ['Red', 'Blue', 'Green', 'Purple'], kenar: 'Sideline: players who are out wait here',
    pas: 'Pass', vuruldu: 'Hit!', tuttu: 'Caught!', cikti: 'Thrower is out', geriGir: 'Back in!', ikinci: 'Hit twice: out this round', sonra: 'Some time later…', kazandi: 'Red team wins!',
    basla: 'Go!', durKos: 'No running with the ball!', iska: 'Missed!', kenarB: 'Can come back', disariB: 'Out this round',
    dn: ['Teams of 3, spread over the court. The teacher blows the whistle to start.', 'Red 1 picks up the ball. Holding it, they may not run: they stay put.', 'Red 1 passes to teammate Red 2.', 'Red 2 throws at Blue 1… hit! Blue 1 goes to the side and waits by the right bench.', 'Green 3 picks up the loose ball and throws at Blue 2.', 'Blue 2 catches it on the fly!', 'The thrower, Green 3, is out; Blue 1, waiting on the side, comes back in.', 'Blue 2 throws at Purple 2 but misses; Purple 2 picks up the ball.', 'Purple 2 throws at Blue 1, who has already come back once…', 'Hit! Blue 1 has used the comeback: out for this round (left bench).', 'Some time later… only Red 1, Red 2 and Purple 1 are left on the court.', 'Purple 1 throws at Red 2…', 'Red 2 catches it! The thrower, Purple 1, is out and the waiting Red 3 comes back in.', 'Only red players are left on the court: red wins the round!'],
    adim: [
      ['Small teams', 'Split the class into teams of 2–5 (teams of 3 for 20 players). Everyone starts anywhere on the court; toss in 3–5 foam balls.'],
      ['No running with the ball', 'A player holding the ball may not run, only pass or throw. Teammates pass to set up a throw.'],
      ['Hit? Go to the side', 'A player who is hit goes to the sideline and waits.'],
      ['A catch brings a teammate back', 'If your teammate catches a thrown ball before it touches the floor or a wall, you come back in, and the thrower is out.'],
      ['One comeback each', 'Every player can come back once. Hit a second time and you are out until the round ends.'],
      ['Last team standing wins', 'The last team with players on the court wins the round; mix the teams and play again.']
    ],
    durum: ['Teams of 3, spread over the court. The red player holding the ball may not run, so stays put.', 'No running with the ball: the red player passes to a teammate, who throws at blue.', 'The blue player is hit and goes to the side. A green player picks up the loose ball.', 'A blue player catches green’s throw on the fly! The green thrower is out, and the waiting blue teammate comes back in.', 'The blue player who came back is hit again: the comeback is used, so out for this round.', 'Play goes on like this. When only red players are left on the court, red wins the round.'],
    bilgi: 'Rules and tips', kurulumB: 'Setup', yorumB: 'Details', uyarlaB: 'Adapting it for class',
    kurulum: ['Suggested for grades 4–8 (ages 9–14)', 'Foam balls: 4 balls for 20 players (3–5)', 'Teams of 2–5, with bibs', 'Whole gym, waiting area on the sideline'],
    yorum: ['Only a direct catch counts: not off the floor or a wall', 'The player whose throw is caught is out', 'If several teammates are waiting, the one who has waited longest comes back first', 'When few players are left, allow 3–5 steps with the ball, or running'],
    uyarla: ['With a big class, add teams and balls together', 'Agree on safe targets: below the shoulders or below the knee', 'If a round drags on, set a time limit: the team with most players on court wins', 'Change the teams every round'],
    not: 'Rules from “Mafia Ball” on PhysEdGames (an idea from Marius, a teacher in Austria). The animation shows 4 teams and one ball to keep it clear.'
  },
  fr: {
    sekme: 'Balle mafia · Çember', aciklama: "Comment jouer à la balle mafia : une balle au prisonnier en petites équipes où un ballon attrapé fait revenir un coéquipier.",
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember : une application de gestion de classe',
    baslik: 'Comment jouer à la balle mafia ?',
    giris: "Une balle au prisonnier en petites équipes. Touché, on sort sur le côté ; si un coéquipier attrape un ballon de volée, on revient en jeu. Chacun n'a qu'un retour. La dernière équipe encore sur le terrain gagne.",
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps', sahne: 'Animation vue de dessus d’une partie de balle mafia',
    takim: ['Rouge', 'Bleu', 'Vert', 'Violet'], kenar: 'Bord : les joueurs éliminés attendent ici',
    pas: 'Passe', vuruldu: 'Touché !', tuttu: 'Attrapé !', cikti: 'Le tireur sort', geriGir: 'Il revient !', ikinci: '2e fois : éliminé pour la manche', sonra: 'Un peu plus tard…', kazandi: "L'équipe rouge gagne !",
    basla: 'Partez !', durKos: 'Pas de course avec le ballon !', iska: 'Raté !', kenarB: 'Peut revenir', disariB: 'Éliminé pour la manche',
    dn: ['Équipes de 3, dispersées sur le terrain. L’enseignant siffle le départ.', 'Rouge 1 ramasse le ballon. Avec le ballon, on ne court pas : il reste sur place.', 'Rouge 1 fait une passe à son coéquipier Rouge 2.', 'Rouge 2 tire sur Bleu 1… touché ! Bleu 1 sort et attend devant le banc de droite.', 'Vert 3 ramasse le ballon libre et tire sur Bleu 2.', 'Bleu 2 l’attrape de volée !', 'Le tireur, Vert 3, sort ; Bleu 1, qui attendait sur le côté, revient en jeu.', 'Bleu 2 tire sur Violet 2 mais le rate ; Violet 2 ramasse le ballon.', 'Violet 2 tire sur Bleu 1, déjà revenu une fois…', 'Touché ! Bleu 1 a utilisé son retour : éliminé pour la manche (banc de gauche).', 'Un peu plus tard… il ne reste que Rouge 1, Rouge 2 et Violet 1 sur le terrain.', 'Violet 1 tire sur Rouge 2…', 'Rouge 2 l’attrape ! Le tireur, Violet 1, sort et Rouge 3, qui attendait, revient.', 'Il ne reste que des rouges sur le terrain : l’équipe rouge gagne la manche !'],
    adim: [
      ['Petites équipes', "On forme des équipes de 2 à 5 (équipes de 3 pour 20 élèves). Chacun se place où il veut sur le terrain ; on lance 3 à 5 ballons en mousse."],
      ['Pas de course avec le ballon', "Le joueur qui a le ballon ne peut pas courir, seulement passer ou tirer. Les coéquipiers se font des passes pour tirer."],
      ['Touché ? Sur le côté', 'Le joueur touché sort sur le bord du terrain et attend.'],
      ['Un ballon attrapé fait revenir', "Si ton coéquipier attrape un ballon avant qu'il touche le sol ou un mur, tu reviens en jeu, et le tireur sort."],
      ['Un seul retour', "Chaque joueur peut revenir une fois. Touché une deuxième fois, il reste dehors jusqu'à la fin de la manche."],
      ['La dernière équipe gagne', "La dernière équipe qui a encore des joueurs sur le terrain gagne ; on mélange les équipes et on recommence."]
    ],
    durum: ['Équipes de 3, dispersées sur le terrain. Le joueur rouge qui a le ballon ne peut pas courir, il reste sur place.', 'Pas de course avec le ballon : le joueur rouge fait une passe à un coéquipier, qui tire sur un bleu.', 'Le joueur bleu est touché et sort sur le côté. Un joueur vert ramasse le ballon libre.', "Un joueur bleu attrape le tir du vert de volée ! Le tireur vert sort, et le coéquipier bleu qui attendait revient en jeu.", 'Le joueur bleu revenu est touché à nouveau : il a déjà utilisé son retour, il est éliminé pour la manche.', "Le jeu continue ainsi. Quand il ne reste que des rouges sur le terrain, l'équipe rouge gagne la manche."],
    bilgi: 'Règles et conseils', kurulumB: 'Mise en place', yorumB: 'Détails', uyarlaB: 'Adapter en classe',
    kurulum: ['Conseillé de 9 à 14 ans', 'Ballons en mousse : 4 pour 20 élèves (3 à 5)', 'Équipes de 2 à 5, avec chasubles', 'Tout le gymnase, zone d’attente sur le côté'],
    yorum: ['Seul un ballon attrapé de volée compte : pas après le sol ou un mur', 'Le joueur dont le tir est attrapé est éliminé', "Si plusieurs coéquipiers attendent, celui qui attend depuis le plus longtemps revient en premier", "Quand il reste peu de joueurs, autoriser 3 à 5 pas avec le ballon, voire la course"],
    uyarla: ['Avec une grande classe, augmenter les équipes et les ballons', 'Convenir des zones sûres : sous les épaules ou sous le genou', "Si la manche s'éternise, fixer une durée : l'équipe la plus nombreuse sur le terrain gagne", 'Changer les équipes à chaque manche'],
    not: "Règles tirées de « Mafia Ball » sur PhysEdGames (une idée de Marius, enseignant en Autriche). L'animation montre 4 équipes et un seul ballon pour rester lisible."
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
// Sahne: izometrik 2.5D salon (sahne.js; çizim Castleball sahnesinden, koreografi Claude). Sayfa yalnız çerçeveyi yönetir.
const S = window.MafyaSahne, LEN = S.DURATION, SON = LEN + 1.5;
const TR = S.TEAM_COLORS.map(c => c.dark);
let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0, ph = -1;
$('scrub').max = LEN;
if (!play) tNow = 10;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = Math.min(q0, LEN); play = false; }
function draw() {
  const s = S.render(Math.min(tNow, LEN)); if (!s) return;
  if ($('status').textContent !== s.statusText) $('status').textContent = s.statusText;
  const sc = t('takim').map((n, i) => `<span style="color:${TR[i]}">${e(n)} ${s.counts[i]}</span>`).join(' · ');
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
  $('steps').innerHTML = t('adim').map(([b, s]) => `<li tabindex="0"><div><b>${e(b)}</b><span>${e(s)}</span></div></li>`).join('');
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
