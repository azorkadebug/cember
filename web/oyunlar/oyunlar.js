// OYUN KATALOĞU — yeni oyun eklemek için:
// 1) web/oyunlar/<yol>/ klasörünü oluştur (tic-tac-ball/ klasörünü kopyalayıp başlangıç al)
// 2) Aşağıdaki listeye bir kayıt ekle. Kapak: 320×180 viewBox'lı SVG içeriği (isteğe bağlı).
window.OYUNLAR = [
  {
    yol: 'tic-tac-ball',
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
    ad: { tr: 'Castleball', en: 'Castleball', fr: 'Castleball' },
    ozet: {
      tr: 'İki takım, çember içinde iki kale. Kaleci dışarıdan korur; rakibi vur, pasla açı bul, kaleyi yık. Çember’in logosuna ilham veren oyun.',
      en: 'Two teams, two castles inside hoops. The guard protects from outside; hit, pass, find the angle and knock it down. The game behind the Çember logo.',
      fr: "Deux équipes, deux châteaux dans des cerceaux. Le gardien protège ; touche, passe, trouve l'angle et renverse. Le jeu derrière le logo de Çember."
    },
    cipler: {
      tr: ['2 takım', '2 çember + lobut', '2–4 sünger top', 'Tüm salon'],
      en: ['2 teams', '2 hoops + pins', '2–4 foam balls', 'Whole gym'],
      fr: ['2 équipes', '2 cerceaux + quilles', '2 à 4 ballons', 'Tout le gymnase']
    },
    kapak: '<rect x="12" y="10" width="148" height="160" fill="var(--tq)" opacity=".1"/><rect x="160" y="10" width="148" height="160" fill="#9b1d42" opacity=".1"/><g fill="none" stroke="var(--line)" stroke-width="4"><rect x="12" y="10" width="296" height="160" rx="3"/><line x1="160" y1="10" x2="160" y2="170"/></g>'
      + '<circle cx="52" cy="90" r="27" fill="none" stroke="var(--tq)" stroke-width="6"/><circle cx="268" cy="90" r="27" fill="none" stroke="var(--bd)" stroke-width="6"/>'
      + [[46,84],[58,88],[50,99],[262,84],[274,88],[266,99]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#fff" stroke="#d2553a" stroke-width="2"/>`).join('')
      + [[95,90,'var(--tq)'],[125,45,'var(--tq)'],[130,140,'var(--tq)'],[228,90,'var(--bd)'],[200,50,'var(--bd)']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="12" fill="${c}" stroke="#fff" stroke-width="3"/>`).join('')
      + '<path d="M135 50Q190 20 238 82" stroke="var(--ball)" stroke-width="3" stroke-dasharray="5 5" fill="none"/><circle cx="238" cy="82" r="8" fill="var(--ball)" stroke="#b8860b" stroke-width="1.5"/>'
  }
];
