// OYUN KATALOĞU — yeni oyun eklemek için:
// 1) web/oyunlar/<yol>/ klasörünü oluştur (tic-tac-ball/ klasörünü kopyalayıp başlangıç al)
// 2) Aşağıdaki listeye bir kayıt ekle. Kapak: 320×180 viewBox'lı SVG içeriği (isteğe bağlı). resim: true ise /oyunlar/kapak/<yol>.webp (960×540) gösterilir, SVG yedek kalır.
// 3) python3 scripts/paylasim-karti.py <yol>: WhatsApp önizleme kartını (/oyunlar/paylasim/<yol>.jpg) ve og etiketlerini üretir.
window.OYUNLAR = [
  {
    yol: 'tic-tac-ball',
    kat: ['takim','parkur'], // filtre: takim | bireysel | yakar | topsuz | parkur
    ara: 'sünger top foam ball ballon en mousse slalom engel huni pul ızgara XOX bayrak yarışı koridor atış hurdle cone grid relay tic-tac-toe haie coupelle grille relais morpion', // arama anahtar kelimeleri (kurallar, malzeme)
    resim: true,
    ad: { tr: 'Tic-Tac-Ball', en: 'Tic-Tac-Ball', fr: 'Tic-Tac-Ball' },
    ozet: {
      tr: 'Bayrak yarışı ile XOX bir arada. Parkuru vurulmadan bitiren pul kazanır, üçlü yapan takım turu alır.',
      en: 'A relay race meets tic-tac-toe. Finish the course without being hit to win a cone; three in a row takes the round.',
      fr: 'Un relais qui rencontre le morpion. Finir le parcours sans être touché fait gagner une coupelle ; trois alignées gagnent la manche.'
    },
    cipler: {
      tr: ['2 × 12 kişi', '30 × 30 m', '9 tur', 'Karma'],
      en: ['2 × 12 players', '30 × 30 m', '9 rounds', 'Mixed'],
      fr: ['2 × 12 joueurs', '30 × 30 m', '9 manches', 'Mixte']
    },
    kapak: '<g stroke="var(--line)" stroke-width="5" stroke-linecap="round"><line x1="190" y1="30" x2="190" y2="150"/><line x1="230" y1="30" x2="230" y2="150"/><line x1="150" y1="70" x2="270" y2="70"/><line x1="150" y1="110" x2="270" y2="110"/></g>'
      + '<g><circle cx="170" cy="50" r="13" fill="var(--tq)"/><circle cx="210" cy="90" r="13" fill="var(--tq)"/><circle cx="250" cy="130" r="13" fill="var(--tq)"/><circle cx="210" cy="50" r="13" fill="var(--bd)"/><circle cx="250" cy="50" r="13" fill="var(--bd)"/></g>'
      + '<g fill="var(--floor)"><circle cx="170" cy="50" r="4"/><circle cx="210" cy="90" r="4"/><circle cx="250" cy="130" r="4"/><circle cx="210" cy="50" r="4"/><circle cx="250" cy="50" r="4"/></g>'
      + '<line x1="160" y1="40" x2="260" y2="140" stroke="var(--tq)" stroke-width="8" stroke-linecap="round" opacity=".8"/>'
      + '<rect x="30" y="100" width="90" height="44" fill="none" stroke="var(--line)" stroke-width="4"/><circle cx="58" cy="122" r="10" fill="var(--tq)" stroke="#fff" stroke-width="3"/><circle cx="80" cy="88" r="7" fill="var(--ball)"/><circle cx="40" cy="45" r="6" fill="var(--or)"/><circle cx="64" cy="45" r="6" fill="var(--or)"/><circle cx="88" cy="45" r="6" fill="var(--or)"/><path d="M30 55q12 12 22 0q12 -12 24 0q12 12 22 0" stroke="var(--ink)" stroke-opacity=".4" stroke-dasharray="4 4" fill="none" stroke-width="2"/>'
  },
  {
    yol: 'mantar',
    kat: ['bireysel','yakar'],
    ara: 'mantar oturma pas tutuş atıcı mushroom catch pass champignon passe', // arama anahtar kelimeleri (kurallar, malzeme)
    resim: true,
    ad: { tr: 'Mantar', en: 'Mushroom Ball', fr: 'Balle champignon' },
    ozet: {
      tr: 'Herkes kendi için oynar. Vurulan oturup mantar olur; mantar dokunduğuyla yer değiştirir, mantarlar paslaşırsa kalkar. Son ayakta kalan kazanır.',
      en: 'Everyone for themselves. Get hit and you sit as a mushroom; a mushroom’s tag swaps places, and mushrooms stand up by passing. Last one standing wins.',
      fr: "Chacun pour soi. Touché, on s'assoit en champignon ; le champignon qui touche échange sa place, et les champignons se relèvent par des passes. Le dernier debout gagne."
    },
    cipler: {
      tr: ['Bütün sınıf', '1 sünger top', 'Yarı saha', '4–8. sınıf'],
      en: ['Whole class', '1 foam ball', 'Half court', 'Ages 9–14'],
      fr: ['Toute la classe', '1 ballon en mousse', 'Demi-terrain', '9–14 ans']
    },
    kapak: '<g fill="none" stroke="var(--line)" stroke-width="4"><line x1="160" y1="0" x2="160" y2="180"/><circle cx="160" cy="90" r="38"/></g>'
      + [[70,60],[230,120],[260,50],[110,135]].map(([x,y])=>`<g transform="translate(${x} ${y})"><ellipse cx="2" cy="12" rx="18" ry="6" fill="#000" opacity=".2"/><rect x="-7" y="-2" width="14" height="14" rx="5" fill="#f6ead3"/><path d="M-20 2 A20 17 0 0 1 20 2 Z" fill="#d2553a"/><circle cx="-8" cy="-6" r="3.2" fill="#fff"/><circle cx="5" cy="-10" r="2.6" fill="#fff"/></g>`).join('')
      + '<circle cx="160" cy="90" r="19" fill="none" stroke="var(--or)" stroke-width="4"/><circle cx="160" cy="90" r="13" fill="var(--tq)" stroke="#fff" stroke-width="3"/><circle cx="200" cy="70" r="13" fill="var(--tq)" stroke="#fff" stroke-width="3"/><circle cx="185" cy="105" r="8" fill="var(--ball)" stroke="#b8860b" stroke-width="1.5"/>'
  },
  {
    yol: 'mafya',
    kat: ['takim','yakar'],
    ara: 'mafya tutuş geri dönüş kenar catch sideline rattraper', // arama anahtar kelimeleri (kurallar, malzeme)
    resim: true,
    ad: { tr: 'Mafya Topu', en: 'Mafia Ball', fr: 'Balle mafia' },
    ozet: {
      tr: 'Küçük takımlarla yakar top. Vurulan kenara çıkar; takım arkadaşı topu havada tutarsa geri girer. Son kalan takım kazanır.',
      en: 'Dodgeball in small teams. Get hit and wait on the side; a teammate’s clean catch brings you back. Last team standing wins.',
      fr: "Balle au prisonnier en petites équipes. Touché, on attend sur le côté ; un ballon attrapé par un coéquipier fait revenir. La dernière équipe gagne."
    },
    cipler: {
      tr: ['2–5 kişilik takımlar', '3–5 sünger top', 'Tüm salon', '4–8. sınıf'],
      en: ['Teams of 2–5', '3–5 foam balls', 'Whole gym', 'Ages 9–14'],
      fr: ['Équipes de 2 à 5', '3 à 5 ballons en mousse', 'Tout le gymnase', '9–14 ans']
    },
    kapak: '<g fill="none" stroke="var(--line)" stroke-width="4"><rect x="12" y="10" width="296" height="130" rx="3"/><line x1="160" y1="10" x2="160" y2="140"/></g><rect x="12" y="148" width="296" height="26" rx="8" fill="var(--line)" opacity=".3"/>'
      + [[60,50,'#e8475f'],[95,95,'#e8475f'],[200,60,'#3d6fd8'],[250,105,'#3d6fd8'],[150,110,'#f2a516'],[265,40,'#7b4bc4']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="13" fill="${c}" stroke="#fff" stroke-width="3"/>`).join('')
      + '<circle cx="40" cy="161" r="10" fill="#3d6fd8" opacity=".6"/><circle cx="68" cy="161" r="10" fill="#f2a516" opacity=".6"/><path d="M108 88Q150 50 188 62" stroke="var(--ball)" stroke-width="3" stroke-dasharray="5 5" fill="none"/><circle cx="188" cy="62" r="8" fill="var(--ball)" stroke="#b8860b" stroke-width="1.5"/>'
  },
  {
    yol: 'yoshi',
    kat: ['takim','topsuz'],
    ara: 'ebelemece kovalamaca kurtarma güvenli alan tag chase rescue safe zone chat délivrer zone refuge', // arama anahtar kelimeleri (kurallar, malzeme)
    resim: true,
    kv: 3, // kapak sürümü: kapak/<yol>.webp değişince artır (webp 7 gün önbellekte)
    ad: { tr: 'Yoshi', en: 'Yoshi', fr: 'Yoshi' },
    ozet: {
      tr: 'İki takım, iki güvenli alan. Rakip yarıda ebelenen oturur, arkadaşı kurtarır. “YOSHI!” denince herkes güvenli alanına koşar.',
      en: 'Two teams, two safe zones. Tagged on the other side, you sit until a teammate saves you. On “YOSHI!” everyone races to their zone.',
      fr: "Deux équipes, deux zones refuges. Touché chez l'adversaire, on s'assoit jusqu'à être libéré. Au cri de « YOSHI ! », tout le monde court vers sa zone."
    },
    cipler: {
      tr: ['2 takım', 'Güvenli alan', 'Tüm salon', '4–8. sınıf'],
      en: ['2 teams', 'Safe zones', 'Whole gym', 'Ages 9–14'],
      fr: ['2 équipes', 'Zones refuges', 'Tout le gymnase', '9–14 ans']
    },
    kapak: '<rect x="12" y="10" width="148" height="160" fill="var(--tq)" opacity=".1"/><rect x="160" y="10" width="148" height="160" fill="#9b1d42" opacity=".1"/><g fill="none" stroke="var(--line)" stroke-width="4"><rect x="12" y="10" width="296" height="160" rx="3"/><line x1="160" y1="10" x2="160" y2="170"/></g>'
      + '<rect x="14" y="12" width="40" height="156" fill="var(--bd)" opacity=".2"/><rect x="266" y="12" width="40" height="156" fill="var(--tq)" opacity=".2"/><g stroke="var(--or)" stroke-width="3"><line x1="54" y1="10" x2="54" y2="170"/><line x1="266" y1="10" x2="266" y2="170"/></g>'
      + [[90,40,'var(--tq)'],[120,130,'var(--tq)'],[285,78,'var(--tq)'],[220,60,'var(--bd)'],[240,140,'var(--bd)'],[200,100,'var(--bd)']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="12" fill="${c}" stroke="#fff" stroke-width="3"/>`).join('')
      + '<rect x="110" y="72" width="100" height="34" rx="17" fill="var(--or)"/><text x="160" y="96" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="22" fill="#fff">YOSHI!</text>'
  },
  {
    yol: 'doktor',
    kat: ['takim','yakar'],
    ara: 'doktor iyileştirme gizli medic doctor heal secret soigner secret', // arama anahtar kelimeleri (kurallar, malzeme)
    resim: true,
    ad: { tr: 'Doktor', en: 'Medic', fr: 'Balle au docteur' },
    ozet: {
      tr: 'İki takımlı yakar top. Vurulan oturur, gizli doktor dokununca kalkar. Doktor vurulursa iyileştirme biter.',
      en: 'Two-team dodgeball. Get hit and sit; your secret medic’s touch gets you up. Hit the medic and the healing stops.',
      fr: "Balle au prisonnier à deux équipes. Touché, on s'assoit ; le docteur secret nous relève d'un contact. Docteur touché : plus de soins."
    },
    cipler: {
      tr: ['2 takım', '3–6 sünger top', 'Tüm salon', '1–8. sınıf'],
      en: ['2 teams', '3–6 foam balls', 'Whole gym', 'Ages 6–14'],
      fr: ['2 équipes', '3 à 6 ballons en mousse', 'Tout le gymnase', '6–14 ans']
    },
    kapak: '<rect x="12" y="10" width="148" height="160" fill="var(--tq)" opacity=".1"/><rect x="160" y="10" width="148" height="160" fill="#9b1d42" opacity=".1"/><g fill="none" stroke="var(--line)" stroke-width="4"><rect x="12" y="10" width="296" height="160" rx="3"/><line x1="160" y1="10" x2="160" y2="170"/></g>'
      + [[60,50,'var(--tq)'],[110,120,'var(--tq)'],[210,60,'var(--bd)'],[260,120,'var(--bd)'],[230,150,'var(--bd)']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="12" fill="${c}" stroke="#fff" stroke-width="3"/>`).join('')
      + '<circle cx="70" cy="140" r="12" fill="var(--tq)" stroke="#fff" stroke-width="3" opacity=".6"/><circle cx="100" cy="85" r="15" fill="#fff" stroke="#d2553a" stroke-width="3"/><path d="M92 85H108M100 77V93" stroke="#d2553a" stroke-width="4"/><path d="M200 70Q150 40 120 110" stroke="var(--ball)" stroke-width="3" stroke-dasharray="5 5" fill="none"/><circle cx="120" cy="110" r="8" fill="var(--ball)" stroke="#b8860b" stroke-width="1.5"/>'
  },
  {
    yol: 'iki-top',
    kat: ['takim','yakar'],
    ara: 'hapis ebeleme tekme atma topu kurtuluş jail kick tag prison délivrance', // arama anahtar kelimeleri (kurallar, malzeme)
    resim: true,
    ad: { tr: 'İki Top', en: '2 Ball', fr: 'Deux ballons' },
    ozet: {
      tr: 'Dört takım, dört köşe hapis. Biri elle atılan, biri ayakla vurulan iki top. Tekme topu hapse gelirse basketle kurtuluş.',
      en: 'Four teams, four corner jails. One ball to throw, one to kick. Get the kicking ball in your jail and a basket sets you free.',
      fr: "Quatre équipes, quatre prisons. Un ballon à lancer, un ballon au pied. Le ballon au pied en prison : un panier libère."
    },
    cipler: {
      tr: ['4 takım', '2 farklı top', 'Basketbol sahası', '4–8. sınıf'],
      en: ['4 teams', '2 different balls', 'Basketball court', 'Ages 9–14'],
      fr: ['4 équipes', '2 ballons différents', 'Terrain de basket', '9–14 ans']
    },
    kapak: '<g fill="none" stroke="var(--line)" stroke-width="4"><rect x="12" y="10" width="296" height="160" rx="3"/><line x1="160" y1="10" x2="160" y2="170"/></g>'
      + [[12,10],[258,10],[12,130],[258,130]].map(([x,y])=>`<rect x="${x}" y="${y}" width="50" height="40" fill="var(--or)" opacity=".2" stroke="var(--or)" stroke-width="2" stroke-dasharray="5 4"/>`).join('')
      + [[110,60,'#e8475f'],[200,110,'#3d6fd8'],[130,125,'#f2a516'],[220,55,'#7b4bc4'],[285,150,'#3d6fd8']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="12" fill="${c}" stroke="#fff" stroke-width="3"/>`).join('')
      + '<circle cx="150" cy="80" r="8" fill="var(--ball)" stroke="#b8860b" stroke-width="1.5"/><circle cx="175" cy="95" r="11" fill="#fff" stroke="#333" stroke-width="1.5"/><path d="M175 91l3.6 2.6-1.4 4.2h-4.4l-1.4-4.2z" fill="#333"/>'
  },
  {
    yol: 'uc-top',
    kat: ['bireysel','yakar'],
    ara: 'sepet basket tutuş geri dönüş catch panier', // arama anahtar kelimeleri (kurallar, malzeme)
    resim: true,
    ad: { tr: 'Üç Top', en: '3 Ball', fr: 'Trois ballons' },
    ozet: {
      tr: 'Üç topla herkes tek başına. Vurulan dışarı çıkar ama dışarıdan vurarak ya da ebeleyerek geri girer. Son kalan kazanır.',
      en: 'Three balls, every player for themselves. Hit players leave the court but win their way back in. Last one standing wins.',
      fr: "Trois ballons, chacun pour soi. Les touchés sortent mais reviennent en touchant depuis dehors. Le dernier gagne."
    },
    cipler: {
      tr: ['Herkes tek', '3 sünger top', 'Basketbol sahası', '4–8. sınıf'],
      en: ['Every player alone', '3 foam balls', 'Basketball court', 'Ages 9–14'],
      fr: ['Chacun pour soi', '3 ballons en mousse', 'Terrain de basket', '9–14 ans']
    },
    kapak: '<rect x="0" y="0" width="320" height="180" fill="#000" opacity=".12"/><rect x="34" y="28" width="252" height="124" fill="var(--floor)"/><g fill="none" stroke="var(--line)" stroke-width="4"><rect x="34" y="28" width="252" height="124" rx="3"/><line x1="160" y1="28" x2="160" y2="152"/></g>'
      + [[90,70,'#e8475f'],[150,110,'#0b9e9e'],[220,60,'#2fa84f'],[240,120,'#7b4bc4'],[60,14,'#3d6fd8'],[300,90,'#ff7a2b'],[180,168,'#d63e9a']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="11" fill="${c}" stroke="#fff" stroke-width="3"/>`).join('')
      + [[110,90],[160,90],[205,90]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="var(--ball)" stroke="#b8860b" stroke-width="1.5"/>`).join('')
  },
  {
    yol: 'castleball',
    kat: ['takim'],
    ara: 'kale çember logo koruma castle hoop guard château cerceau', // arama anahtar kelimeleri (kurallar, malzeme)
    resim: true,
    ad: { tr: 'Castleball', en: 'Castleball', fr: 'Castleball' },
    ozet: {
      tr: "İki takım, altı top; her takımın çemberlerden kurulu üç kalesi. Kaleci yok, kimse vurulmaz; yıkılan kale yeniden kurulur ama üç kalesi aynı anda yıkılan kaybeder. Çember’in logosu bu oyunun kalesi.",
      en: "Two teams, six balls, three hoop-built castles each. No goalkeepers, nobody is hit out; fallen castles can be rebuilt, but a team with all three down at once loses. The Çember logo is this game’s castle.",
      fr: "Deux équipes, six ballons, trois châteaux en cerceaux chacune. Pas de gardien, personne n'est éliminé ; on peut reconstruire, mais l'équipe dont les trois châteaux sont à terre en même temps perd. Le logo de Çember est ce château."
    },
    cipler: {
      tr: ["2 takım", "36 çember", "6 sünger top", "Tüm salon"],
      en: ["2 teams", "36 hoops", "6 foam balls", "Whole gym"],
      fr: ["2 équipes", "36 cerceaux", "6 ballons en mousse", "Tout le gymnase"]
    },
    kapak: '<rect x="12" y="10" width="148" height="160" fill="var(--tq)" opacity=".1"/><rect x="160" y="10" width="148" height="160" fill="#9b1d42" opacity=".1"/><g fill="none" stroke="var(--line)" stroke-width="4"><rect x="12" y="10" width="296" height="160" rx="3"/><line x1="160" y1="10" x2="160" y2="170"/></g>'
      + [[40,45,'var(--tq)'],[58,90,'var(--tq)'],[40,135,'var(--tq)'],[280,45,'var(--bd)'],[262,90,'var(--bd)'],[280,135,'var(--bd)']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="19" fill="none" stroke="${c}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="15" fill="#fff6ea"/>`).join('')
      + '<svg x="28" y="33" width="24" height="24" viewBox="40 40 920 920"><circle cx="500" cy="500" r="410" fill="none" stroke="#1F2430" stroke-width="72"/><path d="M273.7 841.9 A410 410 0 0 1 90.1 489.3" fill="none" stroke="#FFA63D" stroke-width="44"/><path d="M909.9 489.3 A410 410 0 0 1 256.1 829.6" fill="none" stroke="#63C77A" stroke-width="44"/><path d="M489.3 90.1 A410 410 0 0 1 909.9 510.7" fill="none" stroke="#FFD84D" stroke-width="44"/><path d="M90.1 510.7 A410 410 0 0 1 510.7 90.1" fill="none" stroke="#FF6B57" stroke-width="44"/><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#1F2430" stroke-width="66"/><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#B794F6" stroke-width="38"/><ellipse cx="500" cy="800" rx="135" ry="44" fill="none" stroke="#1F2430" stroke-width="64"/><ellipse cx="500" cy="800" rx="135" ry="44" fill="none" stroke="#63C77A" stroke-width="36"/><path d="M332 855 L468 195 Q500 85 532 195 L668 855" fill="none" stroke="#1F2430" stroke-width="68" stroke-linecap="round" stroke-linejoin="round"/><path d="M332 855 L468 195 Q500 85 532 195 L668 855" fill="none" stroke="#4FA3F7" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><defs><mask id="kk1" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000"><rect x="0" y="512" width="1000" height="500" fill="#fff"/></mask></defs><g mask="url(#kk1)"><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#1F2430" stroke-width="66"/><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#B794F6" stroke-width="38"/></g></svg><svg x="46" y="78" width="24" height="24" viewBox="40 40 920 920"><circle cx="500" cy="500" r="410" fill="none" stroke="#1F2430" stroke-width="72"/><path d="M273.7 841.9 A410 410 0 0 1 90.1 489.3" fill="none" stroke="#FFA63D" stroke-width="44"/><path d="M909.9 489.3 A410 410 0 0 1 256.1 829.6" fill="none" stroke="#63C77A" stroke-width="44"/><path d="M489.3 90.1 A410 410 0 0 1 909.9 510.7" fill="none" stroke="#FFD84D" stroke-width="44"/><path d="M90.1 510.7 A410 410 0 0 1 510.7 90.1" fill="none" stroke="#FF6B57" stroke-width="44"/><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#1F2430" stroke-width="66"/><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#B794F6" stroke-width="38"/><ellipse cx="500" cy="800" rx="135" ry="44" fill="none" stroke="#1F2430" stroke-width="64"/><ellipse cx="500" cy="800" rx="135" ry="44" fill="none" stroke="#63C77A" stroke-width="36"/><path d="M332 855 L468 195 Q500 85 532 195 L668 855" fill="none" stroke="#1F2430" stroke-width="68" stroke-linecap="round" stroke-linejoin="round"/><path d="M332 855 L468 195 Q500 85 532 195 L668 855" fill="none" stroke="#4FA3F7" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><defs><mask id="kk2" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000"><rect x="0" y="512" width="1000" height="500" fill="#fff"/></mask></defs><g mask="url(#kk2)"><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#1F2430" stroke-width="66"/><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#B794F6" stroke-width="38"/></g></svg><svg x="28" y="123" width="24" height="24" viewBox="40 40 920 920"><circle cx="500" cy="500" r="410" fill="none" stroke="#1F2430" stroke-width="72"/><path d="M273.7 841.9 A410 410 0 0 1 90.1 489.3" fill="none" stroke="#FFA63D" stroke-width="44"/><path d="M909.9 489.3 A410 410 0 0 1 256.1 829.6" fill="none" stroke="#63C77A" stroke-width="44"/><path d="M489.3 90.1 A410 410 0 0 1 909.9 510.7" fill="none" stroke="#FFD84D" stroke-width="44"/><path d="M90.1 510.7 A410 410 0 0 1 510.7 90.1" fill="none" stroke="#FF6B57" stroke-width="44"/><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#1F2430" stroke-width="66"/><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#B794F6" stroke-width="38"/><ellipse cx="500" cy="800" rx="135" ry="44" fill="none" stroke="#1F2430" stroke-width="64"/><ellipse cx="500" cy="800" rx="135" ry="44" fill="none" stroke="#63C77A" stroke-width="36"/><path d="M332 855 L468 195 Q500 85 532 195 L668 855" fill="none" stroke="#1F2430" stroke-width="68" stroke-linecap="round" stroke-linejoin="round"/><path d="M332 855 L468 195 Q500 85 532 195 L668 855" fill="none" stroke="#4FA3F7" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><defs><mask id="kk3" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000"><rect x="0" y="512" width="1000" height="500" fill="#fff"/></mask></defs><g mask="url(#kk3)"><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#1F2430" stroke-width="66"/><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#B794F6" stroke-width="38"/></g></svg><svg x="268" y="33" width="24" height="24" viewBox="40 40 920 920"><circle cx="500" cy="500" r="410" fill="none" stroke="#1F2430" stroke-width="72"/><path d="M273.7 841.9 A410 410 0 0 1 90.1 489.3" fill="none" stroke="#FFA63D" stroke-width="44"/><path d="M909.9 489.3 A410 410 0 0 1 256.1 829.6" fill="none" stroke="#63C77A" stroke-width="44"/><path d="M489.3 90.1 A410 410 0 0 1 909.9 510.7" fill="none" stroke="#FFD84D" stroke-width="44"/><path d="M90.1 510.7 A410 410 0 0 1 510.7 90.1" fill="none" stroke="#FF6B57" stroke-width="44"/><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#1F2430" stroke-width="66"/><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#B794F6" stroke-width="38"/><ellipse cx="500" cy="800" rx="135" ry="44" fill="none" stroke="#1F2430" stroke-width="64"/><ellipse cx="500" cy="800" rx="135" ry="44" fill="none" stroke="#63C77A" stroke-width="36"/><path d="M332 855 L468 195 Q500 85 532 195 L668 855" fill="none" stroke="#1F2430" stroke-width="68" stroke-linecap="round" stroke-linejoin="round"/><path d="M332 855 L468 195 Q500 85 532 195 L668 855" fill="none" stroke="#4FA3F7" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><defs><mask id="kk4" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000"><rect x="0" y="512" width="1000" height="500" fill="#fff"/></mask></defs><g mask="url(#kk4)"><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#1F2430" stroke-width="66"/><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#B794F6" stroke-width="38"/></g></svg><svg x="250" y="78" width="24" height="24" viewBox="40 40 920 920"><circle cx="500" cy="500" r="410" fill="none" stroke="#1F2430" stroke-width="72"/><path d="M273.7 841.9 A410 410 0 0 1 90.1 489.3" fill="none" stroke="#FFA63D" stroke-width="44"/><path d="M909.9 489.3 A410 410 0 0 1 256.1 829.6" fill="none" stroke="#63C77A" stroke-width="44"/><path d="M489.3 90.1 A410 410 0 0 1 909.9 510.7" fill="none" stroke="#FFD84D" stroke-width="44"/><path d="M90.1 510.7 A410 410 0 0 1 510.7 90.1" fill="none" stroke="#FF6B57" stroke-width="44"/><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#1F2430" stroke-width="66"/><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#B794F6" stroke-width="38"/><ellipse cx="500" cy="800" rx="135" ry="44" fill="none" stroke="#1F2430" stroke-width="64"/><ellipse cx="500" cy="800" rx="135" ry="44" fill="none" stroke="#63C77A" stroke-width="36"/><path d="M332 855 L468 195 Q500 85 532 195 L668 855" fill="none" stroke="#1F2430" stroke-width="68" stroke-linecap="round" stroke-linejoin="round"/><path d="M332 855 L468 195 Q500 85 532 195 L668 855" fill="none" stroke="#4FA3F7" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><defs><mask id="kk5" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000"><rect x="0" y="512" width="1000" height="500" fill="#fff"/></mask></defs><g mask="url(#kk5)"><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#1F2430" stroke-width="66"/><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#B794F6" stroke-width="38"/></g></svg><svg x="268" y="123" width="24" height="24" viewBox="40 40 920 920"><circle cx="500" cy="500" r="410" fill="none" stroke="#1F2430" stroke-width="72"/><path d="M273.7 841.9 A410 410 0 0 1 90.1 489.3" fill="none" stroke="#FFA63D" stroke-width="44"/><path d="M909.9 489.3 A410 410 0 0 1 256.1 829.6" fill="none" stroke="#63C77A" stroke-width="44"/><path d="M489.3 90.1 A410 410 0 0 1 909.9 510.7" fill="none" stroke="#FFD84D" stroke-width="44"/><path d="M90.1 510.7 A410 410 0 0 1 510.7 90.1" fill="none" stroke="#FF6B57" stroke-width="44"/><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#1F2430" stroke-width="66"/><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#B794F6" stroke-width="38"/><ellipse cx="500" cy="800" rx="135" ry="44" fill="none" stroke="#1F2430" stroke-width="64"/><ellipse cx="500" cy="800" rx="135" ry="44" fill="none" stroke="#63C77A" stroke-width="36"/><path d="M332 855 L468 195 Q500 85 532 195 L668 855" fill="none" stroke="#1F2430" stroke-width="68" stroke-linecap="round" stroke-linejoin="round"/><path d="M332 855 L468 195 Q500 85 532 195 L668 855" fill="none" stroke="#4FA3F7" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><defs><mask id="kk6" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000"><rect x="0" y="512" width="1000" height="500" fill="#fff"/></mask></defs><g mask="url(#kk6)"><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#1F2430" stroke-width="66"/><ellipse cx="500" cy="500" rx="392" ry="100" fill="none" stroke="#B794F6" stroke-width="38"/></g></svg>'
      + [[110,60,'var(--tq)'],[130,130,'var(--tq)'],[205,95,'var(--bd)']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="12" fill="${c}" stroke="#fff" stroke-width="3"/>`).join('')
      + '<path d="M118 55Q190 20 250 78" stroke="var(--ball)" stroke-width="3" stroke-dasharray="5 5" fill="none"/><circle cx="246" cy="76" r="7" fill="var(--ball)" stroke="#b8860b" stroke-width="1.5"/>'
  },
  {
    yol: 'tit-for-tat',
    kat: ['takim','topsuz'],
    ara: 'ebelemece kovalamaca çember güvenli alan puan kurtarma tag chase hoop safe zone points chat cerceau refuge', // arama anahtar kelimeleri (kurallar, malzeme)
    resim: true,
    ad: { tr: 'Tit for Tat', en: 'Tit for Tat', fr: 'Tit for Tat' },
    ozet: {
      tr: 'Yoshi’nin puanlı çeşidi. Rakip yarının ucundaki 1 ve 2 puanlık bölgelere ulaş, çemberlerde soluklan; süre bitince donun ve sayın.',
      en: 'A points version of Yoshi. Reach the 1- and 2-point zones at the far end, rest in the hoops; freeze and count when time is up.',
      fr: "La version à points de Yoshi. Atteins les zones à 1 et 2 points, souffle dans les cerceaux ; à la fin, on se fige et on compte."
    },
    cipler: {
      tr: ['2 takım', 'Minder/huni + çember', 'Tüm salon', '4–8. sınıf'],
      en: ['2 teams', 'Mats/cones + hoops', 'Whole gym', 'Ages 9–14'],
      fr: ['2 équipes', 'Tapis/cônes + cerceaux', 'Tout le gymnase', '9–14 ans']
    },
    kapak: '<rect x="12" y="10" width="148" height="160" fill="var(--tq)" opacity=".1"/><rect x="160" y="10" width="148" height="160" fill="#9b1d42" opacity=".1"/>'
      + [[270,12,36,42,2,'var(--tq)'],[270,126,36,42,2,'var(--tq)'],[278,66,28,48,1,'var(--tq)'],[14,12,36,42,2,'var(--bd)'],[14,126,36,42,2,'var(--bd)'],[14,66,28,48,1,'var(--bd)']].map(([x,y,w,h,p,c])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${p===2?.35:.2}"/><text x="${x+w/2}" y="${y+h/2+7}" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="20" fill="${c}">${p}</text>`).join('')
      + '<g fill="none" stroke="var(--line)" stroke-width="4"><rect x="12" y="10" width="296" height="160" rx="3"/><line x1="160" y1="10" x2="160" y2="170"/></g>'
      + [[215,55],[230,130],[105,90]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="15" fill="none" stroke="var(--or)" stroke-width="3.5"/>`).join('')
      + [[215,55,'var(--tq)'],[288,33,'var(--tq)'],[120,140,'var(--tq)'],[190,100,'var(--bd)'],[32,90,'var(--bd)']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="11" fill="${c}" stroke="#fff" stroke-width="3"/>`).join('')
  },
  {
    yol: 'kaleli-yakan-top',
    kat: ['takim','yakar'],
    ara: 'kale kaleci yakan top yan çizgi hava atışı goalkeeper keeper dodgeball gardien', // arama anahtar kelimeleri (kurallar, malzeme)
    resim: true,
    ad: {
      tr: 'Kaleli Yakan Top',
      en: 'Kaleli Yakan Top (Turkish dodgeball)',
      fr: 'Kaleli Yakan Top (balle au prisonnier turque)'
    },
    ozet: {
      tr: "İki takım, bir yumuşak top. Kaleci rakip dip çizgisinin gerisindeki kalede; kimse pasif kalmaz — vurulanlar rakip yarının iki yan çizgisinin dışından oynamaya devam eder; sahada kimse kalmayınca kaleci girer, vurulunca oyun biter.",
      en: "Two-team dodgeball, similar to Völkerball. Each keeper starts in the keeper zone behind the opposing baseline; nobody is ever passive — hit players keep playing from both opponent sidelines, and when a court empties, the keeper enters last.",
      fr: "Balle au prisonnier à deux équipes, proche du Völkerball. Le gardien occupe la zone du gardien derrière la ligne de fond adverse ; personne ne reste passif — les touchés continuent de jouer depuis les deux côtés adverses et, camp vide, le gardien entre en dernier."
    },
    cipler: {
      tr: ['2 takım (6–12 kişi)', '1 yumuşak top', 'Voleybol sahası', '3–8. sınıf'],
      en: ['2 teams (6–12 each)', '1 soft ball', 'Volleyball court', 'Grades 3–8'],
      fr: ['2 équipes de 6 à 12', '1 ballon souple', 'Terrain de volley', '8–14 ans']
    },
    kapak: '<rect x="12" y="18" width="38" height="144" fill="var(--bd)" opacity=".18"/><rect x="270" y="18" width="38" height="144" fill="var(--tq)" opacity=".18"/>'
      + '<rect x="50" y="18" width="110" height="144" fill="var(--tq)" opacity=".08"/><rect x="160" y="18" width="110" height="144" fill="var(--bd)" opacity=".08"/>'
      + '<g fill="none" stroke="var(--line)" stroke-width="4"><rect x="50" y="18" width="220" height="144" rx="2"/><line x1="160" y1="18" x2="160" y2="162"/></g>'
      + '<g fill="none" stroke-width="2.5" stroke-dasharray="5 4"><polyline points="50,18 12,18 12,162 50,162" stroke="var(--bd)" opacity=".7"/><polyline points="270,18 308,18 308,162 270,162" stroke="var(--tq)" opacity=".7"/></g>'
      + [[82,52,'var(--tq)'],[118,90,'var(--tq)'],[92,130,'var(--tq)'],[289,78,'var(--tq)'],[196,60,'var(--bd)'],[232,102,'var(--bd)'],[205,134,'var(--bd)'],[31,102,'var(--bd)']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="11" fill="${c}" stroke="#fff" stroke-width="3"/>`).join('')
      + '<path d="M278 78Q240 44 202 60" stroke="#fff" stroke-width="3" stroke-dasharray="5 4" fill="none"/><circle cx="242" cy="54" r="8" fill="var(--ball)" stroke="#24222a" stroke-width="2"/>'
  },
  {
    yol: 'kho-kho',
    kat: ['takim','topsuz'],
    ara: 'kho kho hindistan india inde kovalamaca ebe yakalamaca direk çömelme oturma görev devri chase tag post relais poursuite poteau', // arama anahtar kelimeleri (kurallar, malzeme)
    resim: true,
    ad: { tr: 'Kho kho', en: 'Kho kho', fr: 'Kho kho' },
    ozet: {
      tr: 'Hindistan’ın kovalamaca oyunu. Takipçiler orta çizgide ters yönlere bakarak oturur, biri kovalar; geri dönemez, çizgiyi geçemez, “Kho!” diyerek görevi oturana devreder. Kaçanlar üçer üçer girer.',
      en: 'India’s chasing game. Chasers crouch on the centre line facing alternate ways while one chases; no turning back, no crossing, and a call of “Kho!” hands the chase to a seated teammate. Runners come on three at a time.',
      fr: "Le jeu de poursuite indien. Les poursuivants sont accroupis sur la ligne centrale, tournés alternativement, et un seul poursuit ; pas de demi-tour, pas de traversée, et un « Kho ! » passe le relais à un coéquipier assis. Les coureurs entrent par trois."
    },
    cipler: {
      tr: ['2 × 9 kişi', 'Malzemesiz', 'Tüm salon', '5–8. sınıf'],
      en: ['2 × 9 players', 'No equipment', 'Whole gym', 'Ages 10–14'],
      fr: ['2 × 9 joueurs', 'Sans matériel', 'Tout le gymnase', '10–14 ans']
    },
    kapak: '<g fill="none" stroke="var(--line)" stroke-width="4"><rect x="14" y="20" width="292" height="140" rx="2"/><line x1="40" y1="90" x2="280" y2="90"/></g>'
      + '<g fill="var(--or)"><rect x="24" y="80" width="10" height="20" rx="3"/><rect x="286" y="80" width="10" height="20" rx="3"/></g>'
      + [60,90,120,150,180,210,240,265].map((x,i)=>`<circle cx="${x}" cy="90" r="10" fill="var(--tq)" stroke="#fff" stroke-width="3"/><path d="M${x} ${i%2?98:82}l-5 ${i%2?6:-6}h10z" fill="var(--tq)"/>`).join('')
      + '<circle cx="168" cy="128" r="11" fill="var(--tq)" stroke="#fff" stroke-width="3"/>'
      + [[200,140],[110,45],[245,55]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="11" fill="var(--bd)" stroke="#fff" stroke-width="3"/>`).join('')
      + '<path d="M176 132q14 6 22 6" stroke="#fff" stroke-width="3" stroke-dasharray="5 4" fill="none"/>'
  },
  {
    yol: 'yuvayi-yagmala',
    kat: ['takim','topsuz'],
    ara: 'yuvayı yağmala rob the nest avustralya australia australie yumurta çember fasulye torbası taşıma koşu egg hoop beanbag nid œuf cerceau', // arama anahtar kelimeleri (kurallar, malzeme)
    resim: true,
    ad: { tr: 'Yuvayı Yağmala', en: 'Rob the Nest', fr: 'Pille le nid (Rob the Nest)' },
    ozet: {
      tr: 'Dört takım, dört yuva, ortada yumurtalar. Bir seferde bir yumurta alıp yuvana taşı; merkez boşalınca rakip yuvaları yağmala. Yuva bekçiliği yok, süre bitince en dolu yuva kazanır.',
      en: 'Four teams, four nests, eggs in the middle. Carry one egg at a time to your nest; once the middle is empty, rob the other nests. No guarding: when time is up, the fullest nest wins.',
      fr: "Quatre équipes, quatre nids, des œufs au centre. On rapporte un œuf à la fois ; quand le centre est vide, on pille les nids adverses. Interdit de garder le nid : à la fin, le plus rempli gagne."
    },
    cipler: {
      tr: ['4 takım (4–6 kişi)', '5 çember, 20–30 fasulye torbası', 'Tüm salon', '5–6. sınıf'],
      en: ['4 teams (4–6 each)', '5 hoops, 20–30 beanbags', 'Whole gym', 'Ages 10–12'],
      fr: ['4 équipes de 4 à 6', '5 cerceaux, 20 à 30 sacs lestés', 'Tout le gymnase', '10–12 ans']
    },
    kapak: '<rect x="14" y="14" width="292" height="152" rx="2" fill="none" stroke="var(--line)" stroke-width="4"/>'
      + [[52,46,'var(--tq)'],[268,46,'var(--bd)'],[52,134,'var(--or)'],[268,134,'#5B4BB0']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="22" fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width="5"/>`).join('')
      + '<circle cx="160" cy="90" r="28" fill="none" stroke="var(--ball)" stroke-width="5"/>'
      + [[150,82],[168,80],[160,98],[46,42],[60,52],[268,46],[50,136],[262,130],[276,140]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="var(--ball)" stroke="#24222a" stroke-width="2"/>`).join('')
  },
  {
    yol: 'tavuk-tilki-engerek',
    kat: ['takim','topsuz'],
    ara: 'tavuk tilki engerek yılan fransa france kovalamaca ebe kuyruk bez fular esir kamp zincir kurtarma tag chase tail prisoner camp poule renard vipère queue foulard prisonnier fox hen viper snake', // arama anahtar kelimeleri (kurallar, malzeme)
    resim: true,
    ad: { tr: 'Tavuk, Tilki, Engerek', en: 'Hens, Foxes, Vipers', fr: 'Poules, renards, vipères' },
    ozet: {
      tr: 'Tilki tavuğu, tavuk engereği, engerek tilkiyi yakalar: herkes aynı anda hem avcı hem av. Kuyruğu çek, esir al; zincirin ucuna dokunup arkadaşlarını kurtar. En çok esiri olan kazanır.',
      en: 'Foxes catch hens, hens catch vipers, vipers catch foxes: everyone is hunter and prey at once. Pull the tail, take prisoners, touch the end of the chain to free your friends. Most prisoners wins.',
      fr: "Le renard attrape la poule, la poule la vipère, la vipère le renard : chacun est chasseur et proie. On prend la queue, on fait des prisonniers, on touche le bout de la chaîne pour délivrer. L'équipe qui a le plus de prisonniers gagne."
    },
    cipler: {
      tr: ['3 takım (5–8 kişi)', 'Kişi başı 1 bez kuyruk', 'Tüm salon', '5–6. sınıf'],
      en: ['3 teams (5–8 each)', '1 cloth tail per player', 'Whole gym', 'Ages 10–12'],
      fr: ['3 équipes de 5 à 8', '1 foulard par joueur', 'Tout le gymnase', '10–12 ans']
    },
    kapak: '<rect x="14" y="14" width="292" height="152" rx="2" fill="none" stroke="var(--line)" stroke-width="4"/>'
      + [[58,52,'var(--or)'],[262,52,'var(--bd)'],[160,134,'var(--tq)']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="24" fill="${c}" fill-opacity=".2" stroke="${c}" stroke-width="5"/><circle cx="${x}" cy="${y}" r="10" fill="${c}" stroke="#fff" stroke-width="3"/>`).join('')
      + '<g fill="none" stroke-width="6" stroke-linecap="round"><path d="M94 46h124" stroke="var(--or)"/><path d="M244 84l-48 34" stroke="var(--bd)"/><path d="M124 118l-46 -34" stroke="var(--tq)"/></g>'
      + '<path d="M230 46l-16 -9v18z" fill="var(--or)"/><path d="M186 125l19 -2l-10 -15z" fill="var(--bd)"/><path d="M68 77l9 17l11 -15z" fill="var(--tq)"/>'
  },
  {
    yol: 'patintero',
    kat: ['takim','topsuz'],
    ara: 'patintero filipinler philippines tebeşir çizgi saha okul bahçesi kovalamaca ebe patotot tubig harangang taga tubigan chalk line tag grid schoolyard craie ligne cour philippin', // arama anahtar kelimeleri (kurallar, malzeme)
    resim: true,
    ad: { tr: 'Patintero', en: 'Patintero', fr: 'Patintero' },
    ozet: {
      tr: 'Filipinler’den çizgi oyunu. Sahayı tebeşirle çizin; savunmacılar yalnız çizgide kayar, koşucular ebelenmeden karşıya geçip geri döner. Bir ebelemede roller değişir, kimse elenmez.',
      en: 'A line game from the Philippines. Chalk the court; taggers slide along their lines while runners cross and come back untagged. One tag swaps the teams, so nobody is out.',
      fr: "Un jeu de lignes des Philippines. On trace le terrain à la craie ; les défenseurs glissent sur leurs lignes, les coureurs traversent et reviennent sans être touchés. Une touche et on change de rôle : personne n'est éliminé."
    },
    cipler: {
      tr: ['4’e 4, yan yana 2–3 saha', 'Tebeşir ya da yer bandı', 'Bahçe veya salon', '5–6. sınıf'],
      en: ['4 v 4, 2–3 courts', 'Chalk or floor tape', 'Yard or gym', 'Ages 10–12'],
      fr: ['4 contre 4, 2–3 terrains', 'Craie ou ruban adhésif', 'Cour ou gymnase', '10–12 ans']
    },
    kapak: '<g fill="none" stroke="var(--line)" stroke-width="5" stroke-linecap="round"><rect x="40" y="34" width="240" height="112"/><path d="M40 90h240M120 34v112M200 34v112"/></g>'
      + [[40,70],[120,112],[200,64],[280,104]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="12" fill="var(--bd)" stroke="#fff" stroke-width="3"/>`).join('')
      + [[82,60],[160,64],[240,122]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="12" fill="var(--tq)" stroke="#fff" stroke-width="3"/>`).join('')
  }
];
