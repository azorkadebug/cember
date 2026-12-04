{
const METIN = {
  tr: {
    sekme: 'İki Top · Çember', aciklama: 'İki Top nasıl oynanır: dört hapis, bir atma topu ve bir tekme topu; tekme topu hapse gelirse basketle kurtuluş.',
    oyunlar: 'Oyunlar', geri: '← Tüm oyunlar', alt: 'Çember: sınıf yönetimi uygulaması',
    baslik: 'İki Top nasıl oynanır?',
    giris: 'Dört takımlı bir yakar top: bir top elle atılır, öteki ayakla vurulur. Vurulan köşelerdeki hapislerden birine gider. Hapisten çıkmanın üç yolu var: yaklaşanı ebelemek, hapse gelen atma topuyla birini vurmak, hapse gelen tekme topuyla basket atmak. Sahada oyuncusu kalan son takım kazanır.',
    durdur: 'Durdur', oynat: 'Oynat', hiz: 'Hız', zaman: 'Zaman', sahne: 'İki Top oyununun salondan üstten animasyonu',
    takim: ['Kırmızı', 'Mavi', 'Sarı', 'Mor'], hapis: 'Hapis', atma: 'Atma topu', tekme: 'Tekme topu',
    basla: 'Düdük: herkes hapisten çıkar!', vuruldu: 'Vuruldu: istediği hapse', tekmeV: 'Tekmeyle vuruldu: hapse', yakin: 'Hapse çok yaklaştı: yer değiştiler', serbest: 'Hapse gelen topla vurdu: serbest!', gecis: 'Hapisten hapse geçebilir', jb: 'Tekme topu hapiste: basket hakkı', basket: 'Basket! Bu hapistekiler serbest', sonra: 'Bir süre sonra…', kazandi: 'Kırmızı takım kazandı!',
    adim: [
      ['Dört hapis, dört takım', 'Köşelere huniyle dört hapis kurulur, her takım bir hapiste başlar. Ortada bir atma topu ve daha büyük bir tekme topu var. Düdükle herkes çıkar.'],
      ['İki top, iki kural', 'Atma topu elle atılır, tekme topu ayakla vurulur. Hangisi değerse vurulan istediği hapse gider. Atma topuyla yürüyen ya da tekme topunu eline alan da hapse gider. Takım arkadaşını vurmak sayılmaz.'],
      ['Hapisten ebeleme', 'Hapse çok yaklaşan ya da içine basan oyuncuyu hapisteki ebeler: yer değiştirirler.'],
      ['Hapse gelen atma topu', 'Atma topu bir hapse yuvarlanırsa oradaki oyuncu onu atar. Sahadan birini vurursa serbest kalır.'],
      ['Tekme topu = kurtuluş topu', 'Tekme topu bir hapse gelirse oradaki oyuncu onu eline alıp potaya atar. Basket olursa o hapistekilerin hepsi serbest. Hapistekiler istedikleri an başka hapse geçebilir.'],
      ['Son kalan takım kazanır', 'Sahada oyuncusu kalan son takım turu kazanır.']
    ],
    durum: ['Dört takım dört köşedeki hapiste. Düdükle hepsi sahaya dağılıyor; kırmızı atma topunu, mor tekme topunu kaptı.', 'Kırmızı atma topuyla maviyi vurdu, mor tekme topuyla sarıyı. Vurulanlar istedikleri hapse gidiyor.', 'Mor oyuncu geri geri giderken hapse çok yaklaştı: hapisteki mavi onu ebeledi, yer değiştiler.', 'Kaçan atma topu sağ üst hapse yuvarlandı. Hapisteki mor oyuncu onunla kırmızıyı vurdu ve serbest kaldı.', 'Tekme topu sağ alt hapse girdi. Kırmızı oyuncu o hapse geçti; sarı potaya attı, basket! İkisi de serbest.', 'Oyun böyle sürer. Sahada yalnız kırmızılar kalınca kırmızı takım kazanır.'],
    bilgi: 'Kurallar ve öneriler', kurulumB: 'Kurulum', yorumB: 'Ayrıntılar', uyarlaB: 'Derse uyarlama',
    kurulum: ['4–8. sınıf (9–14 yaş) için önerilir', 'Basketbol sahası, potalar', 'Köşelerde huniyle 4 hapis; takım yelekleri', '1 atma topu ve daha büyük 1 tekme topu (iki farklı renk sünger top)'],
    yorum: ['Vurulan istediği hapse gider', 'Hapse basan kendiliğinden hapse girer', 'Hapistekiler oyundaki toplara dokunmadan hapis değiştirebilir', 'Hapse giren tekme topu ele alınabilir; yalnız tekme topuyla basket atılır, atma topuyla değil'],
    uyarla: ['Takımlar eşit olmasa da olur; sayıyı yakın tutmaya çalışın', 'Güvenli hedef: omuz altı', 'Tur uzarsa süre koyun: sahada en çok oyuncusu olan takım kazanır', 'Basketi zor bulan sınıflarda potayı panyaya değme ya da huniyi devirme sayılabilir'],
    not: 'PhysEdGames’in “2 Ball” oyunundan (Steve Mercado’nun fikri), video anlatımına göre hazırlandı.'
  },
  en: {
    sekme: '2 Ball · Çember', aciklama: 'How to play 2 Ball: four jails, a throwing ball and a kicking ball; get the kicking ball in a jail and a basket sets everyone free.',
    oyunlar: 'Games', geri: '← All games', alt: 'Çember: a classroom management app',
    baslik: 'How to play 2 Ball',
    giris: 'Four-team dodgeball with one ball you throw and one you kick. Get hit and you go to one of the corner jails. Three ways out: tag a player who comes too close, hit someone with a throwing ball that rolls into your jail, or sink a basket with the kicking ball when it lands in your jail. The last team with players on the court wins.',
    durdur: 'Pause', oynat: 'Play', hiz: 'Speed', zaman: 'Time', sahne: 'Top-down animation of a 2 Ball game in a gym',
    takim: ['Red', 'Blue', 'Yellow', 'Purple'], hapis: 'Jail', atma: 'Throwing ball', tekme: 'Kicking ball',
    basla: 'Whistle: everyone leaves the jails!', vuruldu: 'Hit: any jail', tekmeV: 'Hit by a kick: to jail', yakin: 'Too close to a jail: they swap', serbest: 'Hit someone from jail: free!', gecis: 'Jail to jail is allowed', jb: 'Kicking ball in jail: shoot!', basket: 'Basket! That jail is free', sonra: 'Some time later…', kazandi: 'Red team wins!',
    adim: [
      ['Four jails, four teams', 'Mark a jail in each corner with cones; each team starts in one. In the middle: a throwing ball and a bigger kicking ball. On the whistle everyone comes out.'],
      ['Two balls, two rules', 'The throwing ball is thrown, the kicking ball is kicked. Hit by either, you go to any jail. Walking with the throwing ball, or picking up the kicking ball, also sends you to jail. Hitting a teammate does not count.'],
      ['Tagging from jail', 'A player who comes too close to a jail, or steps in, can be tagged by a jailed player: they swap places.'],
      ['Throwing ball in jail', 'If the throwing ball rolls into a jail, a player there can throw it. Hit someone on the court and you are free.'],
      ['Kicking ball = jailbreak ball', 'If the kicking ball lands in a jail, a player there may pick it up and shoot at the hoop. Score and everyone in that jail is free. Jailed players may move to another jail at any time.'],
      ['Last team standing wins', 'The last team with players on the court wins the round.']
    ],
    durum: ['Four teams in the four corner jails. On the whistle they spread out; red grabs the throwing ball, purple the kicking ball.', 'Red hits blue with the throwing ball, purple hits yellow with a kick. Each goes to a jail of their choice.', 'A purple player backs up too close to a jail: the blue player inside tags them and they swap.', 'A loose throwing ball rolls into the top-right jail. The purple player there hits red with it and is free.', 'The kicking ball rolls into the bottom-right jail. A red player moves to that jail; yellow shoots, basket! Both are free.', 'Play goes on like this. When only red players are left on the court, red wins.'],
    bilgi: 'Rules and tips', kurulumB: 'Setup', yorumB: 'Details', uyarlaB: 'Adapting it for class',
    kurulum: ['Suggested for grades 4–8 (ages 9–14)', 'Basketball court with hoops', '4 cone jails in the corners; bibs', '1 throwing ball and 1 bigger kicking ball (two colours of foam ball)'],
    yorum: ['A hit player picks any jail', 'Step into a jail and you are in it', 'Jailed players may switch jails without touching live balls', 'The kicking ball may be picked up once it is in a jail; only the kicking ball counts for a basket'],
    uyarla: ['Teams need not be exactly even; keep them close', 'Safe target: below the shoulders', 'If a round drags on, set a time limit: most players on court wins', 'If baskets are too hard, count hitting the backboard or knocking down a cone'],
    not: 'Based on the video of “2 Ball” on PhysEdGames (an idea from Steve Mercado).'
  },
  fr: {
    sekme: 'Deux ballons · Çember', aciklama: 'Comment jouer à Deux ballons : quatre prisons, un ballon à lancer et un ballon à frapper du pied ; un panier avec le ballon au pied libère la prison.',
    oyunlar: 'Jeux', geri: '← Tous les jeux', alt: 'Çember : une application de gestion de classe',
    baslik: 'Comment jouer à Deux ballons ?',
    giris: "Une balle au prisonnier à quatre équipes : un ballon se lance, l'autre se frappe du pied. Touché, on va dans l'une des prisons des coins. Trois façons d'en sortir : toucher un joueur qui s'approche trop, toucher quelqu'un avec le ballon à lancer qui roule dans ta prison, ou marquer un panier avec le ballon au pied quand il y arrive. La dernière équipe encore sur le terrain gagne.",
    durdur: 'Pause', oynat: 'Lecture', hiz: 'Vitesse', zaman: 'Temps', sahne: "Animation vue de dessus d'une partie de Deux ballons",
    takim: ['Rouge', 'Bleu', 'Jaune', 'Violet'], hapis: 'Prison', atma: 'Ballon à lancer', tekme: 'Ballon au pied',
    basla: 'Coup de sifflet : tout le monde sort !', vuruldu: 'Touché : une prison au choix', tekmeV: 'Touché au pied : en prison', yakin: 'Trop près de la prison : échange', serbest: 'Touché depuis la prison : libre !', gecis: "On peut changer de prison", jb: 'Ballon au pied en prison : au panier !', basket: 'Panier ! Cette prison est libérée', sonra: 'Un peu plus tard…', kazandi: "L'équipe rouge gagne !",
    adim: [
      ['Quatre prisons, quatre équipes', "Une prison de cônes dans chaque coin ; chaque équipe part d'une prison. Au centre : un ballon à lancer et un ballon au pied plus gros. Au coup de sifflet, tout le monde sort."],
      ['Deux ballons, deux règles', "Le ballon à lancer se lance, le ballon au pied se frappe du pied. Touché par l'un ou l'autre, on va dans la prison de son choix. Marcher avec le ballon à lancer ou prendre le ballon au pied en main envoie aussi en prison. Toucher un coéquipier ne compte pas."],
      ['Toucher depuis la prison', "Un joueur qui s'approche trop d'une prison, ou y met le pied, peut être touché par un prisonnier : ils échangent leurs places."],
      ['Ballon à lancer en prison', "Si le ballon à lancer roule dans une prison, un prisonnier peut le lancer. S'il touche un joueur du terrain, il est libre."],
      ['Ballon au pied = ballon d’évasion', "Si le ballon au pied arrive dans une prison, un prisonnier peut le prendre et tirer au panier. Panier : toute la prison est libérée. Les prisonniers peuvent changer de prison à tout moment."],
      ['La dernière équipe gagne', 'La dernière équipe avec des joueurs sur le terrain gagne la manche.']
    ],
    durum: ["Quatre équipes dans les quatre prisons. Au coup de sifflet, elles se dispersent ; le rouge prend le ballon à lancer, le violet le ballon au pied.", "Le rouge touche un bleu avec le ballon à lancer, le violet touche un jaune d'un coup de pied. Chacun va dans la prison de son choix.", "Un violet recule trop près d'une prison : le bleu prisonnier le touche, ils échangent.", "Le ballon à lancer roule dans la prison en haut à droite. Le violet qui y est touche un rouge et se libère.", "Le ballon au pied entre dans la prison en bas à droite. Un rouge rejoint cette prison ; le jaune tire, panier ! Les deux sont libres.", "Le jeu continue ainsi. Quand il ne reste que des rouges sur le terrain, l'équipe rouge gagne."],
    bilgi: 'Règles et conseils', kurulumB: 'Mise en place', yorumB: 'Détails', uyarlaB: 'Adapter en classe',
    kurulum: ['Conseillé de 9 à 14 ans', 'Terrain de basket avec paniers', '4 prisons de cônes dans les coins ; chasubles', '1 ballon à lancer et 1 ballon au pied plus gros (deux couleurs de ballons en mousse)'],
    yorum: ['Le joueur touché choisit sa prison', 'Mettre le pied dans une prison, c’est y entrer', 'Les prisonniers changent de prison sans toucher les ballons en jeu', 'En prison, le ballon au pied peut être pris en main ; seul lui compte pour le panier'],
    uyarla: ['Les équipes peuvent être légèrement inégales', 'Zone sûre : sous les épaules', "Si la manche s'éternise, fixer une durée : l'équipe la plus nombreuse sur le terrain gagne", 'Si le panier est trop difficile, compter la planche ou un cône renversé'],
    not: "D'après la vidéo de « 2 Ball » sur PhysEdGames (une idée de Steve Mercado)."
  }
};
const $ = id => document.getElementById(id), t = k => Dil.t(k), e = s => Dil.esc(s);
const TR = ['#e8475f', '#3d6fd8', '#f2a516', '#7b4bc4'];
const SAC = ['#2b1d14', '#5a3a1e', '#1b1b1b', '#b0702a', '#3a2418', '#1b1b1b', '#6b3f1f', '#2b1d14', '#c08a3e', '#1b1b1b', '#5a3a1e', '#2b1d14'];
const tk = i => Math.floor(i / 3);
// Hapisler: sol üst, sağ üst, sol alt, sağ alt
const HAP = [[90, 70], [790, 70], [90, 400], [790, 400]], HW = 120, HH = 110;
const hapiste = q => HAP.some(([x, y]) => q.x > x - 4 && q.x < x + HW + 4 && q.y > y - 4 && q.y < y + HH + 4);
const SON = 12.2, E = .01;
const P = [
  [[0,120,100],[1,120,100],[2.4,440,300],[SON-E,440,300],[SON,430,300]],
  [[0,180,100],[1,180,100],[2.4,300,330],[SON-E,300,330],[SON,300,200]],
  [[0,150,150],[1,150,150],[2.4,380,180],[5.2,380,180],[5.9,628,170],[6.5,628,170],[7.3,680,250],[7.8,680,250],[8.6,860,120],[9,860,120],[9.8,860,440],[11,860,440],[11.8,650,330],[SON-E,650,330],[SON,880,110]],
  [[0,820,100],[1,820,100],[2.4,700,120],[SON-E,700,120],[SON,820,95]],
  [[0,880,100],[1,880,100],[2.4,600,200],[3.5,600,200],[4.2,840,150],[5.8,840,150],[6.4,720,220],[SON-E,720,220],[SON,850,140]],
  [[0,850,150],[1,850,150],[2.4,540,380],[7.6,540,380],[8.3,545,455],[SON-E,545,455],[SON,120,455]],
  [[0,120,430],[1,120,430],[2.4,250,420],[SON-E,250,420],[SON,180,475]],
  [[0,180,430],[1,180,430],[2.4,640,420],[4.4,640,420],[5.2,850,455],[10.8,850,455],[11.8,700,400],[SON-E,700,400],[SON,160,110]],
  [[0,150,480],[1,150,480],[2.4,330,240],[SON-E,330,240],[SON,120,140]],
  [[0,820,430],[1,820,430],[2.4,556,296],[SON-E,556,296],[SON,880,470]],
  [[0,880,430],[1,880,430],[2.4,760,330],[SON-E,760,330],[SON,620,300],[13.7,620,300],[14.5,820,470]],
  [[0,850,480],[1,850,480],[2.4,480,140],[4.6,480,140],[5.4,782,195],[5.8,782,195],[6.4,870,135],[8,870,135],[8.6,740,240],[SON-E,740,240],[SON,140,480]]
];
const st = (p, tt) => { const k = P[p]; let i = 0; while (i < k.length - 1 && k[i + 1][0] <= tt) i++; const a = k[i], b = k[i + 1];
  if (!b) return { x: a[1], y: a[2] };
  const u = (tt - a[0]) / (b[0] - a[0]); return { x: a[1] + (b[1] - a[1]) * u, y: a[2] + (b[2] - a[2]) * u }; };
const hand = (p, tt) => { const q = st(p, tt); return [q.x + 13, q.y - 11]; };
// Toplar: h tutuyor, f uçuyor (önceki h'den), r yerde (a→b)
const S = (a, b, p) => ({ a, b, r: [p, p] });
const ATMA = [S(0, 2.4, [430, 290]), { a: 2.4, b: 2.8, h: 0 }, { a: 2.8, b: 3.3, f: [600, 200], arc: 30 }, { a: 3.3, b: 3.9, r: [[600, 200], [640, 160]] }, S(3.9, 5.9, [640, 160]),
  { a: 5.9, b: 6, h: 2 }, { a: 6, b: 6.8, f: [845, 140], arc: 30 }, S(6.8, 7.2, [845, 140]), { a: 7.2, b: 7.4, h: 11 }, { a: 7.4, b: 7.8, f: [680, 250], arc: 25 }, { a: 7.8, b: 8.4, r: [[680, 250], [640, 300]] }, S(8.4, SON, [640, 300]),
  { a: SON, b: 13, h: 0 }, { a: 13, b: 13.5, f: [620, 300], arc: 25 }, { a: 13.5, b: 14.2, r: [[620, 300], [660, 340]] }, S(14.2, 99, [660, 340])];
const TEKME = [S(0, 2.4, [570, 290]), S(2.4, 3.6, [572, 302]), { a: 3.6, b: 4.2, r: [[572, 302], [640, 420]] }, { a: 4.2, b: 4.8, r: [[640, 420], [560, 470]] }, S(4.8, 8.4, [560, 470]),
  { a: 8.4, b: 9.2, r: [[560, 470], [835, 470]] }, S(9.2, 10, [835, 470]), { a: 10, b: 10.2, h: 7 }, { a: 10.2, b: 10.8, f: [880, 290], arc: 70 }, { a: 10.8, b: 11.4, r: [[880, 290], [860, 330]] }, S(11.4, SON, [860, 330]), S(SON, 99, [500, 420])];
const topAt = (L, tt) => { const g = L.find(g => tt < g.b) || L[L.length - 1], u = Math.max(0, Math.min(1, (tt - g.a) / (g.b - g.a)));
  if (g.h != null) return { p: hand(g.h, tt), z: 0, h: g.h };
  if (g.r) return { p: [g.r[0][0] + (g.r[1][0] - g.r[0][0]) * u, g.r[0][1] + (g.r[1][1] - g.r[0][1]) * u], z: 0 };
  const a = hand(L[L.indexOf(g) - 1].h, g.a), b = g.f;
  return { p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - g.arc * 4 * u * (1 - u)], z: 4 * u * (1 - u) }; };
const EV = [[3.3, 4, 'vuruldu', '#d2553a'], [4.2, 7, 'tekmeV', '#d2553a'], [5.6, 11, 'yakin', '#d2553a', 76], [7.8, 11, 'serbest', 'var(--tq)'], [9.1, 2, 'gecis', 'var(--ink)'], [10, 7, 'jb', 'var(--or)', 64, .8], [10.8, 7, 'basket', 'var(--tq)', -10], [13.5, 10, 'vuruldu', '#d2553a']];
const PH = [[0, 0], [2.6, 1], [5.2, 2], [6, 3], [8.4, 4], [SON, 5]], KAZAN = 14.8, LEN = 18.5;
const kid = (x, y, i, thr) => `<g transform="translate(${x} ${y}) scale(1.25)"><ellipse cx="3" cy="6" rx="17" ry="12" fill="#000" opacity=".2"/>${thr ? '<circle r="23" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="6 5"/>' : ''}<circle cx="-17" cy="3" r="4.5" fill="#f1c7a0" stroke="#c99b75"/><circle cx="17" cy="3" r="4.5" fill="#f1c7a0" stroke="#c99b75"/><ellipse rx="16" ry="11" fill="${TR[tk(i)]}" stroke="#fff" stroke-width="2"/><circle r="8" fill="#f1c7a0"/><path d="M-8 1A8 8 0 0 1 8 1Q8 -3 4 -5Q0 -2 -8 1Z" fill="${SAC[i]}"/><path d="M-8 1A8 8 0 0 1 8 1" fill="none" stroke="${SAC[i]}" stroke-width="3"/></g>`;
const atma = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="8" fill="var(--ball)" stroke="#b8860b" stroke-width="1.5"/><path d="M-8 0Q0 -5 8 0M0 -8Q-4 0 0 8" stroke="#b8860b" stroke-width="1.2" fill="none"/></g>`;
const tekme = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="12" fill="#fff" stroke="#333" stroke-width="1.6"/><path d="M0 -4.5L4.3 -1.4L2.6 3.6H-2.6L-4.3 -1.4Z" fill="#333"/><path d="M0 -4.5V-12M4.3 -1.4L11.4 -3.7M2.6 3.6L7 9.7M-2.6 3.6L-7 9.7M-4.3 -1.4L-11.4 -3.7" stroke="#333" stroke-width="1.2"/></g>`;
const burst = (x, y, k, col = 'var(--ball)') => { let d = ''; for (let a = 0; a < 8; a++) { const r = a * Math.PI / 4, r1 = 18 + 14 * k, r2 = 26 + 22 * k; d += `M${(x + Math.cos(r) * r1).toFixed(1)} ${(y + Math.sin(r) * r1).toFixed(1)}L${(x + Math.cos(r) * r2).toFixed(1)} ${(y + Math.sin(r) * r2).toFixed(1)}`; } return `<path d="${d}" stroke="${col}" stroke-width="4" stroke-linecap="round" opacity="${1 - k}"/>`; };
const pota = (x, s) => `<line x1="${x}" y1="268" x2="${x}" y2="312" stroke="var(--line)" stroke-width="6"/><circle cx="${x + 20 * s}" cy="290" r="12" fill="none" stroke="var(--or)" stroke-width="3.5"/>`;
const yari = '<path d="M90 100H160A240 190 0 0 1 160 480H90"/><rect x="90" y="225" width="160" height="130"/><circle cx="250" cy="290" r="60" stroke-dasharray="10 8"/>';
let floor = ''; for (let x = 0; x < 1000; x += 46) floor += `<rect x="${x}" y="0" width="2" height="600" fill="var(--plank)"/>`;
floor += `<g fill="none" stroke="var(--line)" stroke-width="4"><rect x="90" y="70" width="820" height="440" rx="4"/><line x1="500" y1="70" x2="500" y2="510"/><circle cx="500" cy="290" r="60"/>${yari}<g transform="translate(1000 0) scale(-1 1)">${yari}</g></g>` + pota(112, 1) + pota(888, -1);
const koni = (x, y) => `<path d="M${x - 7} ${y + 6}L${x} ${y - 9}L${x + 7} ${y + 6}Z" fill="var(--or)" stroke="#fff" stroke-width="1.5"/>`;
HAP.forEach(([x, y]) => { floor += `<rect x="${x}" y="${y}" width="${HW}" height="${HH}" fill="var(--or)" opacity=".13"/><rect x="${x}" y="${y}" width="${HW}" height="${HH}" fill="none" stroke="var(--or)" stroke-width="3" stroke-dasharray="8 7"/>`;
  [[x, y], [x + HW, y], [x, y + HH], [x + HW, y + HH]].forEach(([cx, cy]) => floor += koni(cx, cy)); });
let tNow = 0, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, sp = 1, last = 0;
if (!play) tNow = 3.4;
const q0 = parseFloat(new URLSearchParams(location.search).get('t')); if (q0 >= 0) { tNow = q0; play = false; }
$('scrub').max = LEN;
function draw() {
  const tt = tNow; let h = '';
  const S0 = P.map((_, i) => st(i, tt)), say = [0, 0, 0, 0];
  const A = topAt(ATMA, tt), K = topAt(TEKME, tt);
  if (tt > 5.35 && tt < 5.9) { const a = S0[4], b = S0[11]; h += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#d2553a" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>`; }
  S0.forEach((q, i) => { if (!hapiste(q)) say[tk(i)]++; h += kid(q.x, q.y, i, A.h === i || K.h === i); });
  for (const [a, p, k] of EV) if ((k === 'vuruldu' || k === 'tekmeV' || k === 'serbest') && tt >= a && tt < a + .5) { const q = k === 'serbest' ? S0[2] : S0[p]; h += burst(q.x, q.y, (tt - a) / .5); }
  if (tt >= 10.8 && tt < 11.4) h += burst(868, 290, (tt - 10.8) / .6, 'var(--tq)');
  for (const [B, f] of [[A, atma], [K, tekme]]) h += f(B.p[0], B.p[1], 1 + .45 * B.z);
  if (tt >= 1 && tt < 2.4) h += `<g transform="translate(500 40)"><rect x="-150" y="-20" width="300" height="38" rx="19" fill="var(--ink)" opacity=".85"/><text class="lbl" text-anchor="middle" y="6" style="fill:var(--bg)">${e(t('basla'))}</text></g>`;
  for (const [a, p, k, col, dy = 0, sure = 1.5] of EV) if (tt >= a && tt < a + sure) h += `<text class="lbl" x="${Math.min(770, Math.max(200, S0[p].x))}" y="${S0[p].y - 36 + dy}" text-anchor="middle" style="fill:${col};paint-order:stroke;stroke:var(--floor);stroke-width:5px">${e(t(k))}</text>`;
  if (tt >= SON && tt < SON + 1.6) h += `<g transform="translate(500 40)"><rect x="-90" y="-20" width="180" height="38" rx="19" fill="var(--ink)" opacity=".85"/><text class="lbl" text-anchor="middle" y="6" style="fill:var(--bg)">${e(t('sonra'))}</text></g>`;
  if (tt >= KAZAN) h += `<g transform="translate(500 40)"><rect x="-130" y="-22" width="260" height="42" rx="21" fill="${TR[0]}"/><text class="lbl" text-anchor="middle" y="7" style="fill:#fff;font-size:24px">${e(t('kazandi'))}</text></g>`;
  $('dyn').innerHTML = h;
  let ph = 0; PH.forEach(([a, i]) => { if (tt >= a) ph = i; });
  const msg = t('durum')[ph]; if ($('status').textContent !== msg) $('status').textContent = msg;
  const sc = t('takim').map((n, i) => `<span style="color:${TR[i]}">${e(n)} ${say[i]}</span>`).join(' · ');
  if ($('score').innerHTML !== sc) $('score').innerHTML = sc;
  [...$('steps').children].forEach((li, i) => li.classList.toggle('on', i === ph));
  $('scrub').value = tt;
}
function etiketler() {
  $('play').textContent = play ? t('durdur') : t('oynat');
  $('spd').textContent = `${t('hiz')} ${String(sp).replace('.', Dil.dil === 'en' ? '.' : ',')}×`;
  $('scrub').setAttribute('aria-label', t('zaman'));
  $('svg').setAttribute('aria-label', t('sahne'));
}
const jump = i => { tNow = i === 5 ? KAZAN + .3 : PH.find(x => x[1] === i)[0] + .05; };
function dilDegisti() {
  $('st').innerHTML = floor + HAP.map(([x, y]) => `<text class="sm" x="${x + HW / 2}" y="${y < 200 ? y + HH - 8 : y + 20}" text-anchor="middle" style="fill:var(--or);opacity:1">${e(t('hapis'))}</text>`).join('')
    + `<g transform="translate(330 556)">${atma(0, 0)}<text class="sm" x="16" y="6">${e(t('atma'))}</text></g><g transform="translate(560 556)">${tekme(0, 0)}<text class="sm" x="20" y="6">${e(t('tekme'))}</text></g>`;
  $('steps').innerHTML = t('adim').map(([bb, ss]) => `<li tabindex="0"><div><b>${e(bb)}</b><span>${e(ss)}</span></div></li>`).join('');
  [...$('steps').children].forEach((li, i) => { li.onclick = () => jump(i); li.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); jump(i); } }; });
  etiketler(); draw();
}
function loop(ms) { const dt = last ? Math.min(.1, (ms - last) / 1000) : 0; last = ms; if (play) { tNow += dt * sp; if (tNow > LEN) tNow = 0; } draw(); requestAnimationFrame(loop); }
$('play').onclick = () => { play = !play; etiketler(); };
const SP = [1, 2, .5]; $('spd').onclick = () => { sp = SP[(SP.indexOf(sp) + 1) % 3]; etiketler(); };
$('scrub').oninput = ev => { tNow = +ev.target.value; };
Dil.basla(METIN, dilDegisti);
requestAnimationFrame(loop);
}
