{
const METIN = {
  tr: {
    sekme: 'Tavuk, Tilki, Engerek · Çember', aciklama: 'Tavuk, Tilki, Engerek nasıl oynanır: üç takım, üç kamp; herkes aynı anda hem kovalar hem kaçar. Kuyruğu çek, esir al, zincirin ucuna dokunup arkadaşlarını kurtar.',
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'Tavuk, Tilki, Engerek nasıl oynanır?',
    giris: 'Fransa’da okullarda ve kamplarda çok oynanan “Poules, renards, vipères” oyunu. Üç takım birbirini döngüyle kovalar: tilkiler tavukları, tavuklar engerekleri, engerekler tilkileri yakalar. Yani herkes aynı anda hem avcı hem avdır. Yakalanan oyuncu avcısının kampında esir olur; arkadaşları onu kurtarabilir. Süre bitince en çok esiri olan takım kazanır.',
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: 'Tavuk, Tilki, Engerek oyununun salondan üstten animasyonu',
    takim: ['Tilkiler', 'Tavuklar', 'Engerekler'], esirS: 'Esirler',
    basla: 'Düdük: oyun başladı!', kuyruk: 'Kuyruğu çek, yakala!', zincir: 'Esirler zincir olur', kurtar: 'Dokundu: hepsi kurtuldu!', dinlen: 'Kampta en çok 5 saniye', denge: 'Avını bitirme!', bitti: 'Süre bitti: sayım', kazanan: 'En çok esir onlarda!',
    adim: [
      ['Kurulum', 'Üç takım, üç kamp. Her oyuncu takımının rengindeki bezi beline kuyruk gibi takar; ucu arkadan sarkar.'],
      ['Kim kimi yakalar?', 'Tilki tavuğu, tavuk engereği, engerek tilkiyi yakalar. Avını kovalarken arkana da bak: senin de bir avcın var.'],
      ['Kuyruğu çek', 'Avının kuyruğunu çeken onu yakalamış olur. İtmek ve tutmak yok. Yakalanan kuyruğunu geri alıp takar ve avcısının kampına gider.'],
      ['Esir zinciri', 'Esirler kampta el ele tutuşur. İlk esir kampın içinde kalır, zincir sahaya doğru uzar.'],
      ['Zincirin ucuna dokun', 'Serbest bir takım arkadaşı zincirin ucundaki ele dokunursa bütün zincir kurtulur. Kurtulanlar bir kolu havada kampına döner; yolda yakalanmazlar.'],
      ['Kampta en çok 5 saniye', 'Kendi kampında kimse seni yakalayamaz. Ama orada en çok 5 saniye dinlenebilirsin, sonra oyuna dönersin.'],
      ['Denge tuzağı', 'Avının çoğunu esir alırsan senin avcını kovalayan az kalır! Tavuklar azalınca engerekler tilkilere daha rahat saldırır.'],
      ['Süre biter, esirler sayılır', 'Düdükle herkes durur ve kamplardaki esirler sayılır. En çok esiri olan takım kazanır.']
    ],
    durum: ['Üç takım kampında hazır. Kuyruklar belde.', 'Tilkiler tavukları, tavuklar engerekleri, engerekler tilkileri kovalıyor.', 'Bir tilki tavuğun kuyruğunu çekti. Tavuk kuyruğunu alıp tilki kampına gidiyor.', 'Yakalanan tavuklar tilki kampında el ele tutuşuyor: zincir sahaya doğru uzuyor.', 'Serbest bir tavuk zincirin ucuna koşuyor: dokununca hepsi kurtulur, kolları havada kamplarına dönerler.', 'Bir engerek kendi kampında dinleniyor. 5 saniye dolunca yeniden oyuna girecek.', 'Tavuklar birer birer esir düşüyor. Engerekleri kovalayan azalınca onlar da tilkilere yükleniyor.', 'Süre bitti. Esirler sayılıyor: en çok esiri olan takım kazandı.'],
    bilgi: 'Kurallar ve öneriler', kurulumB: 'Kurulum', yorumB: 'Ayrıntılar', uyarlaB: 'Derse uyarlama',
    kurulum: ['5–6. sınıf için önerilir', 'Üç eşit takım, 5–8’er oyuncu', '3 kamp: tebeşir, bant ya da hunilerle', 'Her oyuncuya takım renginde bir bez ya da kurdele', 'Kamplarla duvar arasında boşluk bırakın'],
    yorum: ['Yakalamak için yalnızca kuyruk çekilir; itmek, tutmak yok', 'Kuyruk elle tutulmaz, saklanmaz; ucu görünür', 'Esir olan kimseyi yakalayamaz', 'Kurtarıcı, esire ulaşmak için rakip kampa girebilir ama orada yakalanabilir', 'Kendi kampında yakalanmazsın ama en çok 5 saniye kalırsın', 'Süre dolmadan bir takımın hepsi yakalanırsa tur orada biter'],
    uyarla: ['Kuyruk yoksa dokunarak da oynanır: yalnızca sırta, hafifçe', 'Turları 3–5 dakika tutun; aralarda takımlara taktik konuşturun', 'Üç tur oynayın, her turda roller değişsin', 'İlk turu kurtarmasız oynayın; döngü oturunca zinciri ekleyin', 'Baş yukarıda koşmayı ve kampa girerken yavaşlamayı hatırlatın'],
    not: 'Kurallar Pedibus Fribourg ve WWF Fribourg’un oyun kartından ve Fransızca oyun kaynaklarından derlendi. Zincir, 5 saniye ve bitiş kuralı kaynaktan kaynağa değişir. Takım büyüklüğü ve süreler bizim önerimiz.'
  },
  en: {
    sekme: 'Hens, Foxes, Vipers · Çember', aciklama: 'How to play Hens, Foxes, Vipers: three teams, three camps; everyone chases and runs away at the same time. Pull the tail, take prisoners, and touch the end of the chain to free your friends.',
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play Hens, Foxes, Vipers',
    giris: '“Poules, renards, vipères” is a favourite in French schools and camps. Three teams each hunt one of the others: foxes catch hens, hens catch vipers, vipers catch foxes. So everyone is hunter and prey at the same time. A caught player becomes a prisoner in the hunter’s camp, but teammates can free them. When time is up, the team with the most prisoners wins.',
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time', sahne: 'Animation of a Hens, Foxes, Vipers game in a gym',
    takim: ['Foxes', 'Hens', 'Vipers'], esirS: 'Prisoners',
    basla: 'Whistle: go!', kuyruk: 'Pull the tail!', zincir: 'Prisoners make a chain', kurtar: 'Touched: everyone is free!', dinlen: 'Camp: 5 seconds at most', denge: 'Don’t catch all your prey!', bitti: 'Time: count the prisoners', kazanan: 'They have the most prisoners!',
    adim: [
      ['Setup', 'Three teams, three camps. Every player tucks a cloth in their team colour into the back of their waistband, like a tail.'],
      ['Who catches whom?', 'Foxes catch hens, hens catch vipers, vipers catch foxes. Watch your back while you chase: someone is hunting you too.'],
      ['Pull the tail', 'Pull your prey’s tail and they are caught. No pushing, no holding. The caught player tucks the tail back in and goes to the hunter’s camp.'],
      ['The prisoner chain', 'Prisoners hold hands in the camp. The first one stays inside, and the chain stretches out towards the court.'],
      ['Touch the end of the chain', 'If a free teammate touches the last hand, the whole chain is free. They go back to their camp with one arm up, and nobody may catch them on the way.'],
      ['Camp: 5 seconds at most', 'Nobody can catch you in your own camp. But you may rest there for 5 seconds at most, then it’s back to the game.'],
      ['The balance trap', 'Catch most of your prey, and few are left to chase your hunter! With fewer hens around, the vipers can go after the foxes more freely.'],
      ['Time up, count the prisoners', 'On the whistle, everyone stops and the prisoners are counted. The team with the most prisoners wins.']
    ],
    durum: ['Three teams are ready in their camps, tails tucked in.', 'Foxes chase hens, hens chase vipers, vipers chase foxes.', 'A fox pulled a hen’s tail. The hen takes it back and walks to the fox camp.', 'Caught hens join hands in the fox camp: the chain stretches out towards the court.', 'A free hen runs to the end of the chain: one touch frees everyone, and they head home with one arm up.', 'A viper is resting in its own camp. After 5 seconds it has to come out again.', 'Hens are being caught one by one. With fewer hunters behind them, the vipers go after the foxes.', 'Time is up. The prisoners are counted: the team with the most wins.'],
    bilgi: 'Rules and tips', kurulumB: 'Setup', yorumB: 'Details', uyarlaB: 'Adapting it for class',
    kurulum: ['Suggested for ages 10–12', 'Three equal teams of 5–8', '3 camps marked with chalk, tape or cones', 'One cloth or ribbon per player, in the team colour', 'Leave clear space between the camps and the walls'],
    yorum: ['Catch only by pulling the tail: no pushing, no holding', 'Don’t hold or hide your tail; it must be visible', 'Prisoners cannot catch anyone', 'A rescuer may step into the other camp to reach a prisoner, but can be caught there', 'You are safe in your own camp, but for 5 seconds at most', 'If a whole team is caught before time is up, the round ends there'],
    uyarla: ['No tails? Play it with a light touch on the back only', 'Keep rounds to 3–5 minutes and give teams time to talk tactics in between', 'Play three rounds and swap roles each time', 'Play the first round without rescues, then add the chain once everyone knows who chases whom', 'Remind players to keep their heads up and slow down when entering a camp'],
    not: 'Rules compiled from a game card by Pedibus Fribourg and WWF Fribourg (Switzerland) and from French-language game guides. The chain, the 5-second rule and the way a round ends vary from source to source. Team sizes and round times are our suggestion.'
  },
  fr: {
    sekme: 'Poules, renards, vipères · Çember', aciklama: 'Comment jouer à Poules, renards, vipères : trois équipes, trois camps ; chacun poursuit et fuit en même temps. On attrape la queue, on fait des prisonniers et on les délivre en touchant le bout de la chaîne.',
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember : une application de gestion de classe',
    baslik: 'Comment jouer à Poules, renards, vipères ?',
    giris: "Un grand classique des écoles et des colonies. Trois équipes se poursuivent, chacune ayant sa proie : les renards attrapent les poules, les poules attrapent les vipères, les vipères attrapent les renards. Chacun est donc à la fois chasseur et proie. Un joueur attrapé devient prisonnier dans le camp de son chasseur, mais ses coéquipiers peuvent le délivrer. À la fin du temps, l'équipe qui a le plus de prisonniers gagne.",
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps', sahne: "Animation vue de dessus d'une partie de Poules, renards, vipères",
    takim: ['Renards', 'Poules', 'Vipères'], esirS: 'Prisonniers',
    basla: "Coup de sifflet : c'est parti !", kuyruk: 'On attrape la queue !', zincir: 'Les prisonniers font une chaîne', kurtar: 'Touché : tous délivrés !', dinlen: 'Au camp : 5 secondes maximum', denge: "N'attrape pas toutes tes proies !", bitti: 'Temps écoulé : on compte', kazanan: 'Ils ont le plus de prisonniers !',
    adim: [
      ['Mise en place', "Trois équipes, trois camps. Chaque joueur accroche un foulard de la couleur de son équipe à l'arrière de sa ceinture, comme une queue."],
      ['Qui attrape qui ?', "Le renard attrape la poule, la poule attrape la vipère, la vipère attrape le renard. Regarde aussi derrière toi : quelqu'un te poursuit."],
      ['Attraper la queue', "Celui qui prend la queue de sa proie l'a capturée. On ne pousse pas, on ne retient pas. Le joueur attrapé raccroche son foulard et va dans le camp de son chasseur."],
      ['La chaîne des prisonniers', "Les prisonniers se donnent la main. Le premier reste dans le camp et la chaîne s'étire vers le terrain."],
      ['Toucher le bout de la chaîne', "Si un coéquipier libre touche la dernière main, toute la chaîne est délivrée. Les joueurs rentrent dans leur camp un bras levé ; on ne peut pas les attraper en chemin."],
      ['Au camp : 5 secondes maximum', "Personne ne peut t'attraper dans ton propre camp. Mais tu n'y restes que 5 secondes au plus, puis tu reviens en jeu."],
      ["Le piège de l'équilibre", "Si tu captures presque toutes tes proies, il ne reste presque personne pour poursuivre ton chasseur ! Avec moins de poules en jeu, les vipères attaquent les renards plus librement."],
      ['Fin du temps, on compte', "Au coup de sifflet, tout le monde s'arrête et on compte les prisonniers. L'équipe qui en a le plus gagne."]
    ],
    durum: ['Trois équipes sont prêtes dans leur camp, le foulard à la ceinture.', 'Les renards poursuivent les poules, les poules les vipères, les vipères les renards.', "Un renard a pris la queue d'une poule. Elle la récupère et va dans le camp des renards.", "Les poules capturées se donnent la main dans le camp des renards : la chaîne s'étire vers le terrain.", 'Une poule libre court vers le bout de la chaîne : si elle le touche, toutes sont délivrées et rentrent un bras levé.', 'Une vipère se repose dans son camp. Après 5 secondes, elle doit ressortir.', 'Les poules sont capturées une à une. Moins poursuivies, les vipères attaquent les renards.', "Temps écoulé. On compte les prisonniers : l'équipe qui en a le plus gagne."],
    bilgi: 'Règles et conseils', kurulumB: 'Mise en place', yorumB: 'Détails', uyarlaB: 'Adapter en classe',
    kurulum: ['Conseillé de 10 à 12 ans', 'Trois équipes égales de 5 à 8 joueurs', '3 camps tracés à la craie, au ruban ou avec des plots', "Un foulard ou un ruban par joueur, à la couleur de l'équipe", "Laisser de l'espace entre les camps et les murs"],
    yorum: ['On attrape seulement en prenant la queue : sans pousser ni retenir', 'On ne tient pas et on ne cache pas sa queue ; elle doit être visible', "Un prisonnier ne peut attraper personne", "Pour délivrer un prisonnier, on peut entrer dans le camp adverse, mais on peut s'y faire attraper", 'Dans son camp on est protégé, mais 5 secondes au plus', "Si toute une équipe est capturée avant la fin du temps, la manche s'arrête"],
    uyarla: ['Sans foulards : on touche légèrement, dans le dos seulement', 'Faire des manches de 3 à 5 minutes, avec un temps de tactique entre deux', 'Jouer trois manches en changeant de rôle à chaque fois', 'Commencer sans délivrance, puis ajouter la chaîne quand tout le monde sait qui attrape qui', "Rappeler de courir la tête haute et de ralentir en entrant dans un camp"],
    not: "Règles établies à partir d'une fiche du Pedibus Fribourg et du WWF Fribourg (Suisse) et de guides de jeux francophones. La chaîne, les 5 secondes et la fin de partie varient selon les sources. La taille des équipes et les durées sont notre proposition."
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
// Sahne: izometrik 2.5D salon (sahne.js, Gemini 4 Neon çizimi; hareket ve sayım koreo.js, Codex). Sayfa yalnız çerçeveyi yönetir.
const S = window.TavukSahne, LEN = S.DURATION, SON = LEN + 1.5;
const RENK = ['light-dark(#A94F0C,#F79A4B)', 'light-dark(#9B1D42,#E06A8B)', 'light-dark(#076F6F,#33C0C0)'];
let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0, ph = -1;
$('scrub').max = LEN;
$('score').style.whiteSpace = 'normal'; // üç takım telefonda gerekirse iki satıra insin
if (!play) tNow = 8;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = Math.min(q0, LEN); play = false; }
function draw() {
  const s = S.render(Math.min(tNow, LEN)); if (!s) return;
  if ($('status').textContent !== s.statusText) $('status').textContent = s.statusText;
  const sc = `${e(t('esirS'))}: ` + s.skor.map((n, i) => `<span style="color:${RENK[i]}">${e(t('takim')[i])} ${n}</span>`).join(' · ');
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
