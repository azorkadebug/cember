// Mafya Topu sahnesi: izometrik 2.5D salon, 4 takım × 3 oyuncu, tek sünger top, kenarda bekleme bankı.
// Salon, oyuncu, öğretmen ve top çizimleri Castleball sahnesinden (Gemini 4 Neon) alındı; koreografi Claude (2026-12-14).
// Zamanın saf fonksiyonu: MafyaSahne.render(t) kareyi çizer ve durumu döndürür.
window.MafyaSahne = (() => {
  'use strict';
  const T = k => Dil.t(k);

  // 1. CONSTANTS & RULES
  const DURATION = 30.0;
  const CUT_T = 19.5;

  // Adım listesi: startT kural vurgusunun başladığı an, jumpT adıma tıklayınca gidilen an
  const RULES = [
    { startT: 0.0,  jumpT: 0.0 },   // Küçük takımlar
    { startT: 2.3,  jumpT: 2.4 },   // Topla koşulmaz
    { startT: 5.25, jumpT: 5.3 },   // Vurulan kenara çıkar
    { startT: 8.9,  jumpT: 8.95 },  // Tutuş arkadaşını geri getirir
    { startT: 14.4, jumpT: 14.45 }, // Tek dönüş hakkı
    { startT: 18.6, jumpT: 20.4 }   // Son kalan takım kazanır
  ];

  const COLORS = {
    tq: '#0B9E9E',
    tqLight: '#33C0C0',
    tqDark: '#076F6F',
    bd: '#9B1D42',
    bdLight: '#C63861',
    bdDark: '#6E112D',
    ink: '#24222A',
    hoopInk: '#1F2430',
    ball: '#F59E0B',
    ballHi: '#FEF3C7',
    ballDark: '#C2410C'
  };

  // 4 takım: 0 Kırmızı, 1 Mavi, 2 Yeşil, 3 Mor (sarı yerine yeşil: turuncu topla karışmasın)
  const TEAM_COLORS = [
    { base: '#E0475B', light: '#F27A8A', dark: '#A62C3E' },
    { base: '#3D6FD8', light: '#6E96E8', dark: '#2A4E9E' },
    { base: '#2FA36B', light: '#5FC690', dark: '#1F7449' },
    { base: '#7B4BC4', light: '#A07ADC', dark: '#563290' }
  ];

  // Virtual stage & isometric projection parameters (Castleball ile aynı)
  const STAGE_W = 1200;
  const STAGE_H = 690;
  const ISO_ANGLE = 15 * Math.PI / 180;
  const COS_A = Math.cos(ISO_ANGLE);
  const SIN_A = Math.sin(ISO_ANGLE);
  const SCALE_X = 33.8;
  const SCALE_Y = 20.6;
  const SCALE_Z = 37.5;
  const ORIGIN_X = 600;
  const ORIGIN_Y = 408;

  const COURT_HX = 14.0;
  const COURT_HY = 7.5;

  // Kenar bankları (uzak kenar, y = -7.95 önünde durulur)
  // Sağ bank: dönüş hakkı olanlar bekler. Sol bank: bu tur dışarıda olanlar.
  const BENCH_Y = -7.95;

  // 12 oyuncu
  const PLAYER_META = [
    { id: 'R1', team: 0, num: 1, skin: '#F2C6A0', hair: '#3B281E', style: 'crop'  },
    { id: 'R2', team: 0, num: 2, skin: '#E6B28A', hair: '#1E1B20', style: 'buns',  acc: 'ties', accColor: '#FFD84D' },
    { id: 'R3', team: 0, num: 3, skin: '#D49A6E', hair: '#231C18', style: 'curly' },
    { id: 'B1', team: 1, num: 1, skin: '#F6D1B0', hair: '#6A4024', style: 'spiky' },
    { id: 'B2', team: 1, num: 2, skin: '#E9B78E', hair: '#221C19', style: 'bob',   acc: 'headband', accColor: '#FF6BA9' },
    { id: 'B3', team: 1, num: 3, skin: '#CF9368', hair: '#1C191E', style: 'crop'  },
    { id: 'G1', team: 2, num: 1, skin: '#F5CEAC', hair: '#7A4B26', style: 'puffs', acc: 'ties', accColor: '#C084FC' },
    { id: 'G2', team: 2, num: 2, skin: '#E2AC82', hair: '#2B211C', style: 'spiky' },
    { id: 'G3', team: 2, num: 3, skin: '#F1C59E', hair: '#8B5A2B', style: 'wavy'  },
    { id: 'M1', team: 3, num: 1, skin: '#F3C7A3', hair: '#4A2E1E', style: 'curly' },
    { id: 'M2', team: 3, num: 2, skin: '#E6B28A', hair: '#1E1B20', style: 'crop'  },
    { id: 'M3', team: 3, num: 3, skin: '#F6D1B0', hair: '#3B281E', style: 'bob',   acc: 'headband', accColor: '#FFD84D' }
  ];
  PLAYER_META.forEach((m, i) => { m.idx = i; });

  // Anahtar kareler: [t, x, y, poz, bakış]; bakış +1 sağa, -1 sola
  const TRACKS_PRE = {
    R1: [
      [0.0, -4.0, 1.5, 'idle', 1], [1.0, -4.0, 1.5, 'idle', 1],
      [1.9, -1.35, 0.35, 'pickup', 1], [2.25, -1.35, 0.35, 'catch', -1],
      [3.45, -1.35, 0.35, 'catch', -1], [3.6, -1.35, 0.35, 'throw', -1],
      [4.0, -1.35, 0.35, 'follow', -1], [4.8, -1.5, 0.6, 'idle', -1],
      [7.0, -2.2, 1.8, 'idle', 1], [12.0, -3.4, 2.6, 'idle', 1],
      [16.0, -4.2, 2.0, 'idle', 1], [19.5, -5.0, 1.8, 'idle', 1]
    ],
    R2: [
      [0.0, -7.5, -3.0, 'idle', 1], [2.4, -7.3, -3.0, 'idle', 1],
      [3.4, -5.0, -2.2, 'idle', 1], [4.2, -5.0, -2.2, 'catch', 1],
      [5.15, -5.0, -2.2, 'catch', 1], [5.3, -5.0, -2.2, 'throw', 1],
      [5.75, -5.0, -2.2, 'follow', 1], [6.6, -5.0, -2.2, 'idle', 1],
      [10.0, -4.0, -1.0, 'idle', 1], [14.0, -2.8, -2.0, 'idle', 1],
      [19.5, -1.5, -3.2, 'idle', 1]
    ],
    R3: [
      [0.0, -9.5, 4.5, 'idle', 1], [6.0, -8.5, 3.5, 'idle', 1],
      [11.0, -9.0, 5.0, 'idle', 1], [16.0, -10.0, 3.0, 'idle', 1], [19.5, -10.0, 3.0, 'idle', 1]
    ],
    B1: [
      [0.0, 3.5, -2.5, 'idle', -1], [6.05, 3.5, -2.5, 'idle', -1],
      [6.15, 3.5, -2.5, 'deflated', -1], [6.6, 3.5, -2.5, 'deflated', 1],
      [8.6, 3.9, BENCH_Y, 'idle', -1], [11.0, 3.9, BENCH_Y, 'idle', -1],
      [12.8, 3.0, -3.5, 'idle', 1], [16.05, 3.0, -3.5, 'idle', 1],
      [16.15, 3.0, -3.5, 'deflated', 1], [16.6, 3.0, -3.5, 'deflated', -1],
      [18.9, -3.8, BENCH_Y, 'deflated', -1], [19.5, -3.8, BENCH_Y, 'deflated', -1]
    ],
    B2: [
      [0.0, 7.5, 3.5, 'idle', -1], [8.0, 7.0, 3.2, 'idle', -1],
      [9.2, 6.0, 2.6, 'catch', -1], [9.75, 6.0, 2.6, 'catch', -1],
      [13.3, 6.0, 2.6, 'catch', 1], [13.4, 6.0, 2.6, 'throw', 1],
      [13.85, 6.0, 2.6, 'follow', 1], [14.6, 6.5, 2.0, 'idle', 1], [19.5, 7.0, 2.0, 'idle', 1]
    ],
    B3: [
      [0.0, 10.5, -4.5, 'idle', -1], [7.0, 9.5, -3.5, 'idle', -1],
      [12.0, 10.5, -5.0, 'idle', -1], [19.5, 9.8, -4.0, 'idle', -1]
    ],
    G1: [
      [0.0, -1.5, 5.5, 'idle', 1], [8.0, -2.5, 5.0, 'idle', 1],
      [14.0, -0.5, 5.8, 'idle', 1], [19.5, -1.0, 5.2, 'idle', 1]
    ],
    G2: [
      [0.0, -11.0, -0.5, 'idle', 1], [9.0, -10.0, -1.5, 'idle', 1], [19.5, -11.0, 0.5, 'idle', 1]
    ],
    G3: [
      [0.0, 2.0, 3.0, 'idle', -1], [7.0, 2.0, 3.0, 'idle', -1],
      [7.9, 1.75, 1.7, 'pickup', -1], [8.25, 1.75, 1.7, 'catch', 1],
      [8.95, 1.75, 1.7, 'catch', 1], [9.1, 1.75, 1.7, 'throw', 1],
      [9.55, 1.75, 1.7, 'follow', 1], [10.9, 1.75, 1.7, 'deflated', 1],
      [11.0, 1.75, 1.7, 'deflated', 1], [12.9, 4.9, BENCH_Y, 'idle', -1],
      [19.5, 4.9, BENCH_Y, 'idle', -1]
    ],
    M1: [
      [0.0, 5.5, 5.8, 'idle', -1], [10.0, 4.5, 5.5, 'idle', -1],
      [16.0, 6.0, 5.0, 'idle', -1], [19.5, 5.5, 4.5, 'idle', -1]
    ],
    M2: [
      [0.0, 10.0, 1.0, 'idle', -1], [13.3, 10.0, 1.0, 'idle', -1],
      [13.8, 9.8, 2.4, 'defend', -1], [14.5, 11.25, 0.65, 'pickup', -1],
      [14.85, 11.25, 0.65, 'catch', -1], [15.3, 11.25, 0.65, 'catch', -1],
      [15.4, 11.25, 0.65, 'throw', -1], [15.85, 11.25, 0.65, 'follow', -1],
      [16.8, 10.5, 0.5, 'idle', -1], [19.5, 9.5, 0.0, 'idle', -1]
    ],
    M3: [
      [0.0, -3.0, -5.5, 'idle', 1], [8.0, -1.5, -5.0, 'idle', 1],
      [15.0, -2.5, -5.8, 'idle', 1], [19.5, -2.0, -5.0, 'idle', 1]
    ]
  };

  // "Bir süre sonra…": sahada Kırmızı 1–2 ve Mor 1 kaldı. Sağ bankta R3, M2, M3 bekliyor; solda 6 kişi tur dışı.
  const TRACKS_POST = {
    R1: [[CUT_T, -5.0, 1.8, 'idle', 1], [21.0, -4.2, 2.4, 'idle', 1], [25.6, -3.0, 1.8, 'idle', 1], [25.9, -3.0, 1.8, 'celebrate', 1], [30, -3.0, 1.8, 'celebrate', 1]],
    R2: [[CUT_T, -1.5, -3.2, 'idle', 1], [21.3, -0.8, -2.6, 'idle', 1], [22.15, -0.8, -2.6, 'catch', 1], [25.55, -0.8, -2.6, 'catch', 1], [25.9, -0.8, -2.6, 'celebrate', 1], [30, -0.8, -2.6, 'celebrate', 1]],
    R3: [[CUT_T, 3.9, BENCH_Y, 'idle', -1], [24.3, 3.9, BENCH_Y, 'idle', -1], [26.0, 1.5, -3.6, 'idle', -1], [26.25, 1.5, -3.6, 'celebrate', -1], [30, 1.5, -3.6, 'celebrate', -1]],
    B1: [[CUT_T, -3.8, BENCH_Y, 'deflated', -1], [30, -3.8, BENCH_Y, 'deflated', -1]],
    B2: [[CUT_T, -4.8, BENCH_Y, 'deflated', -1], [30, -4.8, BENCH_Y, 'deflated', -1]],
    B3: [[CUT_T, -5.8, BENCH_Y, 'deflated', 1], [30, -5.8, BENCH_Y, 'deflated', 1]],
    G1: [[CUT_T, -6.8, BENCH_Y, 'deflated', 1], [30, -6.8, BENCH_Y, 'deflated', 1]],
    G2: [[CUT_T, -7.8, BENCH_Y, 'deflated', 1], [30, -7.8, BENCH_Y, 'deflated', 1]],
    G3: [[CUT_T, -8.8, BENCH_Y, 'deflated', 1], [30, -8.8, BENCH_Y, 'deflated', 1]],
    M1: [[CUT_T, 5.5, 3.0, 'catch', -1], [21.45, 5.5, 3.0, 'catch', -1], [21.6, 5.5, 3.0, 'throw', -1], [22.05, 5.5, 3.0, 'follow', -1], [23.0, 5.5, 3.0, 'deflated', -1], [23.3, 5.5, 3.0, 'deflated', -1], [25.3, 6.9, BENCH_Y, 'deflated', -1], [30, 6.9, BENCH_Y, 'deflated', -1]],
    M2: [[CUT_T, 4.9, BENCH_Y, 'idle', -1], [25.7, 4.9, BENCH_Y, 'idle', -1], [26.2, 4.9, BENCH_Y, 'deflated', -1], [30, 4.9, BENCH_Y, 'deflated', -1]],
    M3: [[CUT_T, 5.9, BENCH_Y, 'idle', -1], [25.7, 5.9, BENCH_Y, 'idle', -1], [26.2, 5.9, BENCH_Y, 'deflated', -1], [30, 5.9, BENCH_Y, 'deflated', -1]]
  };

  // Oyuncu durumu zaman çizelgesi: 0 sahada, 1 kenarda bekliyor (dönüş hakkı var), 2 bu tur dışarıda
  const STATUS = {
    R1: [[0, 0]],
    R2: [[0, 0]],
    R3: [[0, 0], [CUT_T, 1], [24.3, 0]],
    B1: [[0, 0], [6.1, 1], [11.0, 0], [16.1, 2]],
    B2: [[0, 0], [CUT_T, 2]],
    B3: [[0, 0], [CUT_T, 2]],
    G1: [[0, 0], [CUT_T, 2]],
    G2: [[0, 0], [CUT_T, 2]],
    G3: [[0, 0], [10.9, 1], [CUT_T, 2]],
    M1: [[0, 0], [22.3, 1], [25.7, 2]],
    M2: [[0, 0], [CUT_T, 1], [25.7, 2]],
    M3: [[0, 0], [CUT_T, 1], [25.7, 2]]
  };

  // Top yolu (tek top). Uçlar: { holder } el, { body } gövde (vuruş), { x, y, z } nokta
  const BALL_PRE = [
    { type: 'ground',  t0: 0.0,  t1: 1.9,  x0: -1.01, y0: 0.43, x1: -1.01, y1: 0.43 },
    { type: 'pickup',  t0: 1.9,  t1: 2.25, x0: -1.01, y0: 0.43, holder: 'R1' },
    { type: 'held',    t0: 2.25, t1: 3.6,  holder: 'R1' },
    { type: 'air',     t0: 3.6,  t1: 4.3,  from: { holder: 'R1' }, to: { holder: 'R2' }, peakZ: 2.3, isThrow: false },
    { type: 'held',    t0: 4.3,  t1: 5.3,  holder: 'R2' },
    { type: 'air',     t0: 5.3,  t1: 6.1,  from: { holder: 'R2' }, to: { body: 'B1' }, peakZ: 2.0, isThrow: true },
    { type: 'rebound', t0: 6.1,  t1: 7.0,  from: { body: 'B1' }, to: { x: 1.9, y: 1.1, z: 0.22 }, b1: 0.7, b2: 0.22 },
    { type: 'ground',  t0: 7.0,  t1: 7.9,  x0: 1.9, y0: 1.1, x1: 1.41, y1: 1.78 },
    { type: 'pickup',  t0: 7.9,  t1: 8.25, x0: 1.41, y0: 1.78, holder: 'G3' },
    { type: 'held',    t0: 8.25, t1: 9.1,  holder: 'G3' },
    { type: 'air',     t0: 9.1,  t1: 9.75, from: { holder: 'G3' }, to: { holder: 'B2' }, peakZ: 1.9, isThrow: true },
    { type: 'held',    t0: 9.75, t1: 13.4, holder: 'B2' },
    { type: 'air',     t0: 13.4, t1: 13.95, from: { holder: 'B2' }, to: { x: 10.4, y: 1.2, z: 0.75 }, peakZ: 1.8, isThrow: true },
    { type: 'rebound', t0: 13.95, t1: 14.5, from: { x: 10.4, y: 1.2, z: 0.75 }, to: { x: 10.91, y: 0.73, z: 0.22 }, b1: 0.45, b2: 0.14 },
    { type: 'pickup',  t0: 14.5, t1: 14.85, x0: 10.91, y0: 0.73, holder: 'M2' },
    { type: 'held',    t0: 14.85, t1: 15.4, holder: 'M2' },
    { type: 'air',     t0: 15.4, t1: 16.1, from: { holder: 'M2' }, to: { body: 'B1' }, peakZ: 2.0, isThrow: true },
    { type: 'rebound', t0: 16.1, t1: 16.9, from: { body: 'B1' }, to: { x: 1.6, y: -2.2, z: 0.22 }, b1: 0.65, b2: 0.2 },
    { type: 'ground',  t0: 16.9, t1: CUT_T, x0: 1.6, y0: -2.2, x1: 1.6, y1: -2.2 }
  ];
  const BALL_POST = [
    { type: 'held',    t0: CUT_T, t1: 21.6, holder: 'M1' },
    { type: 'air',     t0: 21.6, t1: 22.3, from: { holder: 'M1' }, to: { holder: 'R2' }, peakZ: 2.0, isThrow: true },
    { type: 'held',    t0: 22.3, t1: 25.75, holder: 'R2' },
    { type: 'air',     t0: 25.75, t1: 26.75, from: { holder: 'R2' }, to: { x: -0.2, y: -1.6, z: 0.22 }, peakZ: 3.6, isThrow: false },
    { type: 'rebound', t0: 26.75, t1: 27.6, from: { x: -0.2, y: -1.6, z: 0.22 }, to: { x: 0.4, y: -0.9, z: 0.22 }, b1: 0.8, b2: 0.25 },
    { type: 'ground',  t0: 27.6, t1: 30.0, x0: 0.4, y0: -0.9, x1: 0.4, y1: -0.9 }
  ];

  // Olaylar (efekt + rozet için)
  const HITS = [{ t: 6.1, id: 'B1' }, { t: 16.1, id: 'B1' }];
  const CATCHES = [{ t: 9.75, id: 'B2' }, { t: 22.3, id: 'R2' }];
  const RETURNS = [{ t: 12.8, id: 'B1' }, { t: 26.0, id: 'R3' }];
  const WIN_T = 25.6;

  // Rozetler: aynı anda tek rozet
  const BADGES = [
    { t0: 0.5,   t1: 1.9,  key: 'basla',   mode: 'center', accent: '#0B9E9E' },
    { t0: 2.35,  t1: 3.45, key: 'durKos',  who: 'R1', team: 0 },
    { t0: 4.3,   t1: 5.1,  key: 'pas',     who: 'R2', team: 0 },
    { t0: 6.1,   t1: 7.4,  key: 'vuruldu', who: 'B1', team: 1, fixT: 6.1 },
    { t0: 9.75,  t1: 10.85, key: 'tuttu',  who: 'B2', team: 1 },
    { t0: 10.9,  t1: 11.85, key: 'cikti',  who: 'G3', team: 2 },
    { t0: 11.9,  t1: 13.0, key: 'geriGir', who: 'B1', team: 1 },
    { t0: 13.95, t1: 14.7, key: 'iska',    who: 'M2', team: 3 },
    { t0: 16.1,  t1: 17.6, key: 'ikinci',  who: 'B1', team: 1, fixT: 16.1 },
    { t0: 18.7,  t1: 20.6, key: 'sonra',   mode: 'center', accent: '#4B5563' },
    { t0: 22.3,  t1: 23.3, key: 'tuttu',   who: 'R2', team: 0 },
    { t0: 23.35, t1: 24.25, key: 'cikti',  who: 'M1', team: 3 },
    { t0: 24.3,  t1: 25.5, key: 'geriGir', who: 'R3', team: 0 },
    { t0: WIN_T, t1: 30.3, key: 'kazandi', mode: 'center', victory: true }
  ];

  // Durum satırı: [başlangıç, dn indeksi]
  const STATUS_LINES = [[0, 0], [1.9, 1], [3.5, 2], [5.25, 3], [7.9, 4], [9.75, 5], [11.9, 6], [13.2, 7], [14.4, 8], [16.1, 9], [18.6, 10], [20.4, 11], [22.3, 12], [WIN_T, 13]];

  // Deterministik konfeti (takım renkleri ağırlıklı kırmızı)
  const CONFETTI_SEEDS = [];
  for (let i = 0; i < 68; i++) {
    const s1 = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
    const r1 = s1 - Math.floor(s1);
    const s2 = Math.sin(i * 78.233 + 1.913) * 24634.6345;
    const r2 = s2 - Math.floor(s2);
    const s3 = Math.sin(i * 39.425 + 9.217) * 19384.2193;
    const r3 = s3 - Math.floor(s3);
    const palette = ['#E0475B', '#F27A8A', '#F59E0B', '#FFFFFF', '#E0475B', '#FFD84D'];
    CONFETTI_SEEDS.push({
      x0: 140 + r1 * 920,
      y0: -30 - r2 * 210,
      vy: 120 + r3 * 135,
      swayAmp: 16 + r2 * 28,
      swayFreq: 2.2 + r1 * 3.0,
      phase: r3 * Math.PI * 2,
      rotSpeed: (r1 - 0.5) * 9,
      w: 7 + (i % 4) * 2.2,
      h: 4.5 + ((i + 1) % 3) * 1.8,
      color: palette[i % palette.length]
    });
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, u) {
    return a + (b - a) * u;
  }

  function smoothstep(u) {
    const c = clamp(u, 0, 1);
    return c * c * (3 - 2 * c);
  }

  function easeOutBack(u) {
    const c = clamp(u, 0, 1);
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
  }

  function easeOutBounce(u) {
    const x = clamp(u, 0, 1);
    if (x < 0.72) {
      const k = x / 0.72;
      return k * k;
    }
    const k = (x - 0.72) / 0.28;
    return 1 - Math.sin(k * Math.PI) * 0.08 * (1 - k * 0.4);
  }


  // 2. DRAMATIC TIME RATE (pure function of t)
  function getDramaticRate(t) {
    const peaks = [
      { c: 6.1,  w: 0.4,  dip: 0.3 },  // ilk vuruş
      { c: 9.75, w: 0.42, dip: 0.34 }, // tutuş
      { c: 16.1, w: 0.4,  dip: 0.3 },  // ikinci vuruş
      { c: 22.3, w: 0.45, dip: 0.34 }, // final tutuşu
      { c: 25.7, w: 0.5,  dip: 0.25 }  // galibiyet
    ];
    let rate = 1.0;
    for (let i = 0; i < peaks.length; i++) {
      const d = (t - peaks[i].c) / peaks[i].w;
      rate -= peaks[i].dip * Math.exp(-d * d);
    }
    return clamp(rate, 0.62, 1.0);
  }

  function statusOf(id, t) {
    const s = STATUS[id];
    let v = s[0][1];
    for (let i = 0; i < s.length; i++) if (t >= s[i][0]) v = s[i][1];
    return v;
  }

  function evalPlayerAt(meta, t) {
    const keys = t < CUT_T ? TRACKS_PRE[meta.id] : TRACKS_POST[meta.id];
    let k0 = keys[0];
    let k1 = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) {
      if (t >= keys[i][0] && t <= keys[i + 1][0]) {
        k0 = keys[i];
        k1 = keys[i + 1];
        break;
      }
    }
    if (t <= keys[0][0]) { k0 = keys[0]; k1 = keys[0]; }
    if (t >= keys[keys.length - 1][0]) { k0 = keys[keys.length - 1]; k1 = k0; }

    const dt = k1[0] - k0[0];
    let x = k0[1], y = k0[2], vx = 0, vy = 0;
    let pose = k0[3];
    let facing = k0[4];
    let smoothFacing = k0[4];
    const poseWeights = {
      idle: 0, pickup: 0, catch: 0, throw: 0, follow: 0, brake: 0,
      defend: 0, block: 0, build: 0, reach: 0, celebrate: 0, deflated: 0
    };

    if (dt > 0.0001) {
      const u = clamp((t - k0[0]) / dt, 0, 1);
      const s = smoothstep(u);
      const dsdt = (6 * u * (1 - u)) / dt;
      x = lerp(k0[1], k1[1], s);
      y = lerp(k0[2], k1[2], s);
      vx = (k1[1] - k0[1]) * dsdt;
      vy = (k1[2] - k0[2]) * dsdt;
      // Preserve discrete pose & facing for getHandWorld so ball flights stay untouched
      pose = u > 0.72 ? k1[3] : k0[3];
      facing = u > 0.5 ? k1[4] : k0[4];

      // C1-smooth facing turn and pose crossfade for drawPlayer (zero discrete pops at 1/120s)
      const faceBlend = smoothstep((u - 0.30) / 0.40);
      smoothFacing = lerp(k0[4], k1[4], faceBlend);
      // Throw -> follow whips smoothly around ball release; other transitions ease in smoothly before keyframe
      const pBlend = (k0[3] === 'throw' && k1[3] === 'follow')
        ? smoothstep((u - 0.06) / 0.48)
        : smoothstep((u - 0.48) / 0.44);
      poseWeights[k0[3]] = (poseWeights[k0[3]] || 0) + (1 - pBlend);
      poseWeights[k1[3]] = (poseWeights[k1[3]] || 0) + pBlend;
    } else {
      poseWeights[k0[3]] = 1;
    }

    const safe = { x, y };
    const speed = Math.hypot(vx, vy);

    // Exact Mushroom Ball stepping cadence (pure smooth f(t), zero jitter at 1/120s)
    const pIdx = meta.idx;
    const walkPhase = t * 11.2 + pIdx * 1.37;

    // Celebration hop (preserved on jumpZ for getHandWorld)
    let jumpZ = 0;
    if (pose === 'celebrate') {
      const hop = Math.abs(Math.sin((t - WIN_T) * 5.6 + meta.num * 0.85));
      jumpZ = hop * 0.42;
    } else if (pose === 'block') {
      jumpZ = 0.06;
    }

    // Smooth visual jump height (Mushroom Ball parabolic celebration hops + smooth block/reach lift)
    const rawHop = (t - WIN_T) * 1.9 + meta.num * 0.27;
    const hp = ((rawHop % 1) + 1) % 1;
    const celebHopZ = 4 * hp * (1 - hp) * 0.46;
    const smoothJumpZ = poseWeights.celebrate * celebHopZ
      + poseWeights.block * 0.22
      + poseWeights.reach * 0.12;

    // Linear Mushroom Ball run amplitude calibrated to projected screen speed in character-scale units
    const vxScreen = vx * COS_A - vy * SIN_A;
    const vxScreenPx = vxScreen * SCALE_X;
    const vyScreenPx = (vx * SIN_A + vy * COS_A) * SCALE_Y;
    const screenSpeedS = Math.hypot(vxScreenPx, vyScreenPx) / 48.5;
    const runAmp = clamp(screenSpeedS / 2.8, 0, 0.80);

    return {
      id: meta.id,
      team: meta.team,
      num: meta.num,
      skin: meta.skin,
      hair: meta.hair,
      style: meta.style,
      acc: meta.acc || null,
      accColor: meta.accColor || null,
      x: safe.x,
      y: safe.y,
      vx,
      vy,
      speed,
      facing,
      pose,
      walkPhase,
      jumpZ,
      anim: {
        poseWeights,
        smoothFacing,
        jumpZ: smoothJumpZ,
        runAmp,
        vxScreen
      },
      t,
      status: statusOf(meta.id, t)
    };
  }

  function getHandWorld(p) {
    const dir = p.facing >= 0 ? 1 : -1;
    let zOff = 1.16 + p.jumpZ;
    let xOff = dir * 0.34;
    if (p.pose === 'throw') {
      xOff = dir * 0.16;
      zOff = 1.42;
    } else if (p.pose === 'catch') {
      xOff = dir * 0.38;
      zOff = 1.14;
    } else if (p.pose === 'pickup') {
      xOff = dir * 0.34;
      zOff = 0.72;
    }
    return { x: p.x + xOff, y: p.y + 0.08, z: zOff };
  }

  function evalArc(p0, p1, peakZ, u) {
    const c = clamp(u, 0, 1);
    const x = lerp(p0.x, p1.x, c);
    const y = lerp(p0.y, p1.y, c);
    const baseZ = lerp(p0.z, p1.z, c);
    const lift = 4 * c * (1 - c) * Math.max(0, peakZ - Math.max(p0.z, p1.z) * 0.5);
    return { x, y, z: Math.max(0.22, baseZ + lift) };
  }


  function playerAt(id, atT) {
    return evalPlayerAt(PLAYER_META.find(m => m.id === id), atT);
  }

  function evalBall(t) {
    const segments = t < CUT_T ? BALL_PRE : BALL_POST;

    function resolveEndpoint(ep, atT) {
      if (ep.holder) return getHandWorld(playerAt(ep.holder, atT));
      if (ep.body) { const p = playerAt(ep.body, atT); return { x: p.x, y: p.y + 0.05, z: 0.95 }; }
      return { x: ep.x, y: ep.y, z: ep.z };
    }

    let seg = segments[segments.length - 1];
    for (let i = 0; i < segments.length; i++) {
      if (t >= segments[i].t0 && t <= segments[i].t1) { seg = segments[i]; break; }
    }
    if (t < segments[0].t0) seg = segments[0];

    const dt = Math.max(0.0001, seg.t1 - seg.t0);
    const u = clamp((t - seg.t0) / dt, 0, 1);

    let x = 0, y = 0, z = 0.22, state = 'ground', isThrow = false, holder = null;
    const trail = [];

    if (seg.type === 'ground') {
      const s = smoothstep(u);
      x = lerp(seg.x0, seg.x1, s);
      y = lerp(seg.y0, seg.y1, s);
    } else if (seg.type === 'pickup') {
      const h1 = getHandWorld(playerAt(seg.holder, seg.t1));
      const s = smoothstep(u);
      x = lerp(seg.x0, h1.x, s);
      y = lerp(seg.y0, h1.y, s);
      z = lerp(0.22, h1.z, s);
      state = 'held';
    } else if (seg.type === 'held') {
      const h = getHandWorld(playerAt(seg.holder, t));
      x = h.x; y = h.y; z = h.z;
      state = 'held';
      holder = seg.holder;
    } else if (seg.type === 'air') {
      const p0 = resolveEndpoint(seg.from, seg.t0);
      const p1 = resolveEndpoint(seg.to, seg.t1);
      const pos = evalArc(p0, p1, seg.peakZ, u);
      x = pos.x; y = pos.y; z = pos.z;
      state = 'air';
      isThrow = !!seg.isThrow;
      const steps = isThrow ? 5 : 4;
      const stepU = isThrow ? 0.055 : 0.06;
      for (let k = 1; k <= steps; k++) {
        const uk = u - k * stepU;
        if (uk > 0) trail.push(evalArc(p0, p1, seg.peakZ, uk));
      }
    } else if (seg.type === 'rebound') {
      const p0 = resolveEndpoint(seg.from, seg.t0);
      const p1 = resolveEndpoint(seg.to, seg.t1);
      const s = 1 - Math.pow(1 - u, 1.85);
      x = lerp(p0.x, p1.x, s);
      y = lerp(p0.y, p1.y, s);
      if (u < 0.48) {
        const b = u / 0.48;
        z = 0.22 + 4 * b * (1 - b) * (seg.b1 || 0.7) + (1 - b) * Math.max(0, p0.z - 0.22);
      } else if (u < 0.80) {
        const b = (u - 0.48) / 0.32;
        z = 0.22 + 4 * b * (1 - b) * (seg.b2 || 0.22);
      } else {
        z = 0.22;
      }
      state = u < 0.80 ? 'bounce' : 'ground';
    }

    return {
      id: 0, x, y, z, state, isThrow, trail, holder,
      spin: t * (state === 'air' ? 11.5 : state === 'bounce' ? 7.0 : 1.2)
    };
  }

  function evalTeacher(t, focusX) {
    const whistling = (t >= 0.45 && t <= 1.65) || t >= WIN_T;
    const lookDir = clamp(focusX / 9.0, -1, 1);
    const wave = Math.sin(t * 2.2) * 0.5 + Math.sin(t * 1.1 + 0.8) * 0.5;
    return { x: 0.0, y: -8.15, lookDir, whistling, isFinale: t >= WIN_T, wave, t };
  }

  // 3. BADGES & STATUS
  function evalBadge(t, playerMap) {
    for (let i = 0; i < BADGES.length; i++) {
      const b = BADGES[i];
      if (t < b.t0 || t > b.t1) continue;
      const fadeIn = clamp((t - b.t0) / 0.2, 0, 1);
      const fadeOut = clamp((b.t1 - t) / 0.22, 0, 1);
      const out = {
        text: T(b.key),
        mode: b.mode || 'world',
        accent: b.accent || (b.team != null ? TEAM_COLORS[b.team].base : COLORS.tq),
        victory: !!b.victory,
        alpha: Math.min(fadeIn, fadeOut),
        scale: 0.72 + 0.28 * easeOutBack(clamp((t - b.t0) / 0.26, 0, 1))
      };
      if (out.mode === 'world') {
        const p = b.fixT != null ? playerAt(b.who, b.fixT) : playerMap[b.who];
        out.wx = p.x + 0.2;
        out.wy = p.y;
        out.wz = 2.4;
      }
      return out;
    }
    return null;
  }

  function evalStatusAndRule(t) {
    let ruleIdx = 0;
    for (let i = 0; i < RULES.length; i++) if (t >= RULES[i].startT) ruleIdx = i;
    let line = 0;
    for (let i = 0; i < STATUS_LINES.length; i++) if (t >= STATUS_LINES[i][0]) line = STATUS_LINES[i][1];
    return { ruleIdx, statusText: T('dn')[line] };
  }

  // 4. PURE STATE COMPUTATION
  function computeState(tRaw) {
    const t = clamp(tRaw, 0, DURATION);

    const playersList = [];
    const playerMap = {};
    for (let i = 0; i < PLAYER_META.length; i++) {
      const p = evalPlayerAt(PLAYER_META[i], t);
      playersList.push(p);
      playerMap[p.id] = p;
    }

    const counts = [0, 0, 0, 0];
    for (let i = 0; i < playersList.length; i++) if (playersList[i].status === 0) counts[playersList[i].team]++;

    const ball = evalBall(t);
    const teacher = evalTeacher(t, ball.x);
    const { ruleIdx, statusText } = evalStatusAndRule(t);
    const badge = evalBadge(t, playerMap);

    const effects = [];
    for (let i = 0; i < HITS.length; i++) {
      const h = HITS[i];
      if (t >= h.t && t <= h.t + 0.8) {
        const p = playerAt(h.id, h.t);
        effects.push({ type: 'hit', x: p.x, y: p.y, z: 0.95, prog: (t - h.t) / 0.8 });
      }
    }
    for (let i = 0; i < CATCHES.length; i++) {
      const c = CATCHES[i];
      if (t >= c.t && t <= c.t + 0.9) {
        const p = playerAt(c.id, c.t);
        const hand = getHandWorld(p);
        effects.push({ type: 'catch', x: hand.x, y: hand.y, z: hand.z, prog: (t - c.t) / 0.9, color: TEAM_COLORS[p.team].base });
      }
    }
    for (let i = 0; i < RETURNS.length; i++) {
      const r = RETURNS[i];
      if (t >= r.t && t <= r.t + 0.9) {
        const p = playerAt(r.id, r.t);
        effects.push({ type: 'return', x: p.x, y: p.y, z: 0.1, prog: (t - r.t) / 0.9, color: TEAM_COLORS[p.team].base });
      }
    }

    // Bekleme alanından sahaya dönüş yolu: kesik çizgili ok (dönüş hakkı vurgusu)
    let returnPath = null;
    for (let i = 0; i < RETURNS.length; i++) {
      const r = RETURNS[i];
      const startT = r.id === 'B1' ? 11.0 : 24.3;
      if (t >= startT - 0.3 && t <= r.t + 0.4) {
        const a = playerAt(r.id, startT), b = playerAt(r.id, r.t);
        returnPath = { x0: a.x, y0: a.y, x1: b.x, y1: b.y, color: TEAM_COLORS[playerMap[r.id].team].base,
          alpha: Math.min(clamp((t - startT + 0.3) / 0.3, 0, 1), clamp((r.t + 0.4 - t) / 0.4, 0, 1)) };
      }
    }

    // Bekleme bankı vurgusu
    let benchGlow = 0;
    if (t >= 6.6 && t <= 9.0) benchGlow = Math.sin(clamp((t - 6.6) / 2.4, 0, 1) * Math.PI);
    else if (t >= 11.0 && t <= 12.8) benchGlow = Math.sin(clamp((t - 11.0) / 1.8, 0, 1) * Math.PI);
    else if (t >= 24.3 && t <= 26.0) benchGlow = Math.sin(clamp((t - 24.3) / 1.7, 0, 1) * Math.PI);
    let elimGlow = 0;
    if (t >= 16.4 && t <= 19.0) elimGlow = Math.sin(clamp((t - 16.4) / 2.6, 0, 1) * Math.PI);

    // Zaman atlama perdesi
    let transitionAlpha = 0;
    const v0 = CUT_T - 1.0;
    if (t >= v0 && t <= CUT_T + 1.05) {
      if (t < v0 + 0.7) transitionAlpha = smoothstep((t - v0) / 0.7) * 0.84;
      else if (t <= CUT_T + 0.35) transitionAlpha = 0.84;
      else transitionAlpha = (1 - smoothstep((t - CUT_T - 0.35) / 0.7)) * 0.84;
    }

    const confetti = [];
    if (t >= WIN_T + 0.1) {
      const dt = t - WIN_T - 0.1;
      for (let i = 0; i < CONFETTI_SEEDS.length; i++) {
        const s = CONFETTI_SEEDS[i];
        const py = s.y0 + dt * s.vy + 0.5 * 22 * dt * dt;
        const px = s.x0 + Math.sin(dt * s.swayFreq + s.phase) * s.swayAmp;
        if (py > -20 && py < STAGE_H + 30) {
          confetti.push({
            x: px, y: py, rot: s.phase + dt * s.rotSpeed, w: s.w, h: s.h, color: s.color,
            alpha: clamp((STAGE_H + 20 - py) / 90, 0, 1) * clamp(dt / 0.35, 0, 1)
          });
        }
      }
    }

    return {
      t, ruleIdx, statusText, counts,
      players: playersList, playerMap, teacher, ball, badge, effects, confetti,
      returnPath, benchGlow, elimGlow, transitionAlpha,
      centerLineGlow: 0,
      camera: { zoom: 1.0, panX: 0, panY: 0 }
    };
  }

  // 5. CANVAS & DRAWING FUNCTIONS
  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d');

  function proj(x, y, z = 0) {
    const sx = ORIGIN_X + (x * COS_A - y * SIN_A) * SCALE_X;
    const sy = ORIGIN_Y + (x * SIN_A + y * COS_A) * SCALE_Y - z * SCALE_Z;
    return { x: sx, y: sy };
  }

  function depthOf(x, y) {
    return x * SIN_A + y * COS_A;
  }

  function polyPath(pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.closePath();
  }

  function drawGymEnvironment(state) {
    // Soft warm gym backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, STAGE_H);
    bgGrad.addColorStop(0, '#EFE9DC');
    bgGrad.addColorStop(1, '#E5DCCB');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-100, -100, STAGE_W + 200, STAGE_H + 200);

    const wallX = -16.2;
    const wallY = -9.6;
    const floorMaxX = 16.2;
    const floorMaxY = 9.5;
    const wallH = 5.4;

    // Back-left wall (along x = wallX, y from wallY to floorMaxY)
    const lw0 = proj(wallX, wallY, 0);
    const lw1 = proj(wallX, floorMaxY, 0);
    const lw2 = proj(wallX, floorMaxY, wallH);
    const lw3 = proj(wallX, wallY, wallH);
    const lwGrad = ctx.createLinearGradient(lw0.x, lw3.y, lw1.x, lw1.y);
    lwGrad.addColorStop(0, '#EAE2D3');
    lwGrad.addColorStop(1, '#DDD3C0');
    polyPath([lw0, lw1, lw2, lw3]);
    ctx.fillStyle = lwGrad;
    ctx.fill();

    // Back-right wall (along y = wallY, x from wallX to floorMaxX)
    const rw0 = proj(wallX, wallY, 0);
    const rw1 = proj(floorMaxX, wallY, 0);
    const rw2 = proj(floorMaxX, wallY, wallH);
    const rw3 = proj(wallX, wallY, wallH);
    const rwGrad = ctx.createLinearGradient(rw0.x, rw3.y, rw1.x, rw1.y);
    rwGrad.addColorStop(0, '#F7F2E7');
    rwGrad.addColorStop(1, '#EDE5D5');
    polyPath([rw0, rw1, rw2, rw3]);
    ctx.fillStyle = rwGrad;
    ctx.fill();

    // Wooden lower wainscoting along both walls
    const wainH = 1.45;
    polyPath([
      proj(wallX, wallY, 0),
      proj(wallX, floorMaxY, 0),
      proj(wallX, floorMaxY, wainH),
      proj(wallX, wallY, wainH)
    ]);
    ctx.fillStyle = '#C9A477';
    ctx.fill();

    polyPath([
      proj(wallX, wallY, 0),
      proj(floorMaxX, wallY, 0),
      proj(floorMaxX, wallY, wainH),
      proj(wallX, wallY, wainH)
    ]);
    ctx.fillStyle = '#D7B589';
    ctx.fill();

    // Sporty wall accent stripes (Turkuaz & warm amber)
    function drawWallStripe(z0, z1, colorL, colorR) {
      polyPath([
        proj(wallX, wallY, z0),
        proj(wallX, floorMaxY, z0),
        proj(wallX, floorMaxY, z1),
        proj(wallX, wallY, z1)
      ]);
      ctx.fillStyle = colorL;
      ctx.fill();
      polyPath([
        proj(wallX, wallY, z0),
        proj(floorMaxX, wallY, z0),
        proj(floorMaxX, wallY, z1),
        proj(wallX, wallY, z1)
      ]);
      ctx.fillStyle = colorR;
      ctx.fill();
    }
    drawWallStripe(1.45, 1.56, '#9B754B', '#AE885C');
    drawWallStripe(1.75, 2.02, 'rgba(11, 158, 158, 0.72)', 'rgba(11, 158, 158, 0.85)');
    drawWallStripe(2.08, 2.22, 'rgba(217, 119, 6, 0.65)', 'rgba(217, 119, 6, 0.78)');

    // High clerestory windows on back-right wall
    const winXs = [-12.5, -5.5, 1.5, 8.5];
    for (let i = 0; i < winXs.length; i++) {
      const wx0 = winXs[i];
      const wx1 = wx0 + 4.4;
      const wz0 = 2.95;
      const wz1 = 4.65;
      const p0 = proj(wx0, wallY, wz0);
      const p1 = proj(wx1, wallY, wz0);
      const p2 = proj(wx1, wallY, wz1);
      const p3 = proj(wx0, wallY, wz1);
      const wg = ctx.createLinearGradient(p3.x, p3.y, p1.x, p1.y);
      wg.addColorStop(0, '#D6EEFA');
      wg.addColorStop(1, '#F7FCFF');
      polyPath([p0, p1, p2, p3]);
      ctx.fillStyle = wg;
      ctx.fill();
      ctx.strokeStyle = '#B8AD9B';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Window mullions
      const xm = (wx0 + wx1) * 0.5;
      const zm = (wz0 + wz1) * 0.5;
      ctx.beginPath();
      let a = proj(xm, wallY, wz0), b = proj(xm, wallY, wz1);
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      a = proj(wx0, wallY, zm); b = proj(wx1, wallY, zm);
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = '#C9BFAE';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Two clerestory windows on back-left wall
    const winYs = [-6.2, 1.2];
    for (let i = 0; i < winYs.length; i++) {
      const wy0 = winYs[i];
      const wy1 = wy0 + 4.4;
      polyPath([
        proj(wallX, wy0, 2.95),
        proj(wallX, wy1, 2.95),
        proj(wallX, wy1, 4.65),
        proj(wallX, wy0, 4.65)
      ]);
      ctx.fillStyle = '#CFE7F5';
      ctx.fill();
      ctx.strokeStyle = '#AEA290';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // Corner wall seam
    ctx.beginPath();
    ctx.moveTo(rw0.x, rw0.y);
    ctx.lineTo(rw3.x, rw3.y);
    ctx.strokeStyle = 'rgba(80, 66, 48, 0.25)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Outer gym apron floor
    polyPath([
      proj(wallX, wallY, 0),
      proj(floorMaxX, wallY, 0),
      proj(floorMaxX, floorMaxY, 0),
      proj(wallX, floorMaxY, 0)
    ]);
    const apronGrad = ctx.createLinearGradient(120, 200, 1080, 620);
    apronGrad.addColorStop(0, '#D4AA74');
    apronGrad.addColorStop(1, '#C5965E');
    ctx.fillStyle = apronGrad;
    ctx.fill();

    // Main hardwood basketball court parquet
    const cCorners = [
      proj(-COURT_HX, -COURT_HY, 0),
      proj( COURT_HX, -COURT_HY, 0),
      proj( COURT_HX,  COURT_HY, 0),
      proj(-COURT_HX,  COURT_HY, 0)
    ];
    ctx.save();
    polyPath(cCorners);
    ctx.clip();

    const floorGrad = ctx.createLinearGradient(160, 180, 1040, 620);
    floorGrad.addColorStop(0, '#ECCB95');
    floorGrad.addColorStop(0.5, '#E4BE82');
    floorGrad.addColorStop(1, '#D9AF70');
    ctx.fillStyle = floorGrad;
    ctx.fill();

    // Alternating subtle parquet wood strips along court length
    const stripCount = 15;
    const stripH = (COURT_HY * 2) / stripCount;
    for (let i = 0; i < stripCount; i++) {
      const y0 = -COURT_HY + i * stripH;
      const y1 = y0 + stripH;
      if (i % 2 === 0) {
        polyPath([
          proj(-COURT_HX, y0, 0),
          proj( COURT_HX, y0, 0),
          proj( COURT_HX, y1, 0),
          proj(-COURT_HX, y1, 0)
        ]);
        ctx.fillStyle = 'rgba(255, 245, 224, 0.14)';
        ctx.fill();
      }
      // Subtle plank seam line
      const sA = proj(-COURT_HX, y0, 0);
      const sB = proj( COURT_HX, y0, 0);
      ctx.beginPath();
      ctx.moveTo(sA.x, sA.y);
      ctx.lineTo(sB.x, sB.y);
      ctx.strokeStyle = 'rgba(138, 92, 42, 0.11)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Soft daylight patches from the clerestory windows onto the parquet
    for (let i = 0; i < winXs.length; i++) {
      const wx0 = winXs[i];
      const wx1 = wx0 + 4.4;
      polyPath([
        proj(wx0, -7.5, 0),
        proj(wx1, -7.5, 0),
        proj(wx1 - 1.6, -2.0, 0),
        proj(wx0 - 1.6, -2.0, 0)
      ]);
      ctx.fillStyle = 'rgba(255, 252, 236, 0.14)';
      ctx.fill();
    }

    // Subtle team-tinted keys/free-throw lanes so both halves read at a glance
    // Left (Turkuaz) key
    polyPath([
      proj(-14.0, -2.45, 0),
      proj( -8.2, -2.45, 0),
      proj( -8.2,  2.45, 0),
      proj(-14.0,  2.45, 0)
    ]);
    ctx.fillStyle = 'rgba(150, 100, 50, 0.07)';
    ctx.fill();

    // Right (Bordo) key
    polyPath([
      proj(  8.2, -2.45, 0),
      proj( 14.0, -2.45, 0),
      proj( 14.0,  2.45, 0),
      proj(  8.2,  2.45, 0)
    ]);
    ctx.fillStyle = 'rgba(150, 100, 50, 0.07)';
    ctx.fill();

    ctx.restore();

    // Court markings (crisp painted white lines)
    drawCourtMarkings(state);

    // Wooden gym bench along far sideline (y = -8.55)
    drawGymBench();
  }

  function strokeWorldPolyline(pts, color, width, closed = false, dash = null) {
    ctx.save();
    ctx.beginPath();
    const p0 = proj(pts[0][0], pts[0][1], 0);
    ctx.moveTo(p0.x, p0.y);
    for (let i = 1; i < pts.length; i++) {
      const p = proj(pts[i][0], pts[i][1], 0);
      ctx.lineTo(p.x, p.y);
    }
    if (closed) ctx.closePath();
    if (dash) ctx.setLineDash(dash);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  function strokeWorldArc(cx, cy, r, a0, a1, color, width, segs = 32) {
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const a = lerp(a0, a1, i / segs);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    strokeWorldPolyline(pts, color, width, false);
  }

  function drawCourtMarkings(state) {
    const lineCol = 'rgba(255, 253, 247, 0.88)';

    // Outer boundary
    strokeWorldPolyline([
      [-COURT_HX, -COURT_HY],
      [ COURT_HX, -COURT_HY],
      [ COURT_HX,  COURT_HY],
      [-COURT_HX,  COURT_HY]
    ], lineCol, 2.6, true);

    // Keys
    strokeWorldPolyline([
      [-14.0, -2.45], [-8.2, -2.45], [-8.2, 2.45], [-14.0, 2.45]
    ], lineCol, 2.0, false);
    strokeWorldPolyline([
      [14.0, -2.45], [8.2, -2.45], [8.2, 2.45], [14.0, 2.45]
    ], lineCol, 2.0, false);

    // Free throw circles
    strokeWorldArc(-8.2, 0, 1.8, -Math.PI * 0.5, Math.PI * 0.5, lineCol, 1.9, 24);
    strokeWorldArc( 8.2, 0, 1.8,  Math.PI * 0.5, Math.PI * 1.5, lineCol, 1.9, 24);

    // 3-point arcs
    strokeWorldPolyline([[-14.0, -6.3], [-12.2, -6.3]], lineCol, 2.0);
    strokeWorldPolyline([[-14.0,  6.3], [-12.2,  6.3]], lineCol, 2.0);
    strokeWorldArc(-12.2, 0, 6.3, -Math.PI * 0.49, Math.PI * 0.49, lineCol, 2.0, 36);

    strokeWorldPolyline([[14.0, -6.3], [12.2, -6.3]], lineCol, 2.0);
    strokeWorldPolyline([[14.0,  6.3], [12.2,  6.3]], lineCol, 2.0);
    strokeWorldArc(12.2, 0, 6.3, Math.PI * 0.51, Math.PI * 1.49, lineCol, 2.0, 36);

    // Center circle
    strokeWorldArc(0, 0, 1.85, 0, Math.PI * 2, lineCol, 2.2, 36);

    // Center line (bold)
    strokeWorldPolyline([[0, -COURT_HY], [0, COURT_HY]], '#FFFFFF', 3.4);

    // Animated center-line highlight when a player stops at the line
    if (state.centerLineGlow > 0.01) {
      const g = state.centerLineGlow;
      strokeWorldPolyline([[0, -COURT_HY], [0, COURT_HY]], `rgba(245, 158, 11, ${0.38 * g})`, 11);
      strokeWorldPolyline([[0, -COURT_HY], [0, COURT_HY]], `rgba(217, 119, 6, ${0.95 * g})`, 4.2, false, [10, 7]);
    }
  }

  function drawGymBench() {
    // Two benches flanking the center line so the PE teacher has an unobstructed coaching zone at x = 0
    const benches = [
      { bx0: -9.2, bx1: -3.2 },
      { bx0:  3.2, bx1:  9.2 }
    ];
    const by0 = -9.1, by1 = -8.35;
    const bh = 0.55;

    for (let b = 0; b < benches.length; b++) {
      const bx0 = benches[b].bx0;
      const bx1 = benches[b].bx1;

      // Bench shadow
      polyPath([
        proj(bx0 + 0.15, by0 + 0.25, 0),
        proj(bx1 + 0.15, by0 + 0.25, 0),
        proj(bx1 + 0.15, by1 + 0.35, 0),
        proj(bx0 + 0.15, by1 + 0.35, 0)
      ]);
      ctx.fillStyle = 'rgba(65, 42, 18, 0.22)';
      ctx.fill();

      // Bench legs
      const legXs = [bx0 + 0.55, (bx0 + bx1) * 0.5, bx1 - 0.55];
      ctx.strokeStyle = '#5D4532';
      ctx.lineWidth = 4;
      for (let i = 0; i < legXs.length; i++) {
        const lx = legXs[i];
        const f0 = proj(lx, by1, 0), f1 = proj(lx, by1, bh);
        const b0 = proj(lx, by0, 0), b1 = proj(lx, by0, bh);
        ctx.beginPath();
        ctx.moveTo(b0.x, b0.y); ctx.lineTo(b1.x, b1.y);
        ctx.moveTo(f0.x, f0.y); ctx.lineTo(f1.x, f1.y);
        ctx.stroke();
      }

      // Front apron of bench seat
      polyPath([
        proj(bx0, by1, bh - 0.12),
        proj(bx1, by1, bh - 0.12),
        proj(bx1, by1, bh),
        proj(bx0, by1, bh)
      ]);
      ctx.fillStyle = '#9F6D3F';
      ctx.fill();

      // Top wooden seat
      polyPath([
        proj(bx0, by0, bh),
        proj(bx1, by0, bh),
        proj(bx1, by1, bh),
        proj(bx0, by1, bh)
      ]);
      ctx.fillStyle = '#C9955B';
      ctx.fill();
      ctx.strokeStyle = '#7C5430';
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
  }

  function drawBasketballHoop(side) {
    // side = -1 (left/Turkuaz end), +1 (right/Bordo end)
    const poleX = side * 15.15;
    const boardX = side * 14.25;
    const rimX = side * 13.78;
    const isRight = side > 0;

    ctx.save();
    if (isRight) {
      // Keep right foreground hoop clean & semi-translucent so Bordo castles stay 100% legible
      ctx.globalAlpha = 0.78;
    }

    // Floor base shadow & stanchion base
    const baseP = proj(poleX, 0, 0);
    ctx.fillStyle = 'rgba(55, 38, 22, 0.25)';
    ctx.beginPath();
    ctx.ellipse(baseP.x, baseP.y + 3, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Vertical stanchion pole + arm
    const pBot = proj(poleX, 0, 0);
    const pTop = proj(poleX, 0, 3.25);
    const pArm = proj(boardX, 0, 3.25);
    ctx.strokeStyle = '#4B5563';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pBot.x, pBot.y);
    ctx.lineTo(pTop.x, pTop.y);
    ctx.lineTo(pArm.x, pArm.y);
    ctx.stroke();

    // Backboard rectangle (vertical plane at x = boardX, y in [-0.92, +0.92], z in [2.85, 3.95])
    const bbPts = [
      proj(boardX, -0.92, 2.85),
      proj(boardX,  0.92, 2.85),
      proj(boardX,  0.92, 3.95),
      proj(boardX, -0.92, 3.95)
    ];
    polyPath(bbPts);
    ctx.fillStyle = isRight ? 'rgba(255, 255, 255, 0.52)' : 'rgba(255, 255, 255, 0.92)';
    ctx.fill();
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Inner shooter's square
    const sqPts = [
      proj(boardX, -0.34, 3.0),
      proj(boardX,  0.34, 3.0),
      proj(boardX,  0.34, 3.45),
      proj(boardX, -0.34, 3.45)
    ];
    polyPath(sqPts);
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Rim ellipse
    const rimC = proj(rimX, 0, 3.02);
    // White net lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.3;
    const netOffsets = [-9, -4.5, 0, 4.5, 9];
    for (let i = 0; i < netOffsets.length; i++) {
      ctx.beginPath();
      ctx.moveTo(rimC.x + netOffsets[i], rimC.y + 1);
      ctx.lineTo(rimC.x + netOffsets[i] * 0.62, rimC.y + 16);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(rimC.x - 6, rimC.y + 15);
    ctx.lineTo(rimC.x + 6, rimC.y + 15);
    ctx.stroke();

    // Orange rim
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(rimC.x, rimC.y, 10.5, 5.2, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  function drawKidBackHair(hx, hy, hr, color, style, sway, outline) {
    if (style !== 'bob') return;
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = '#261E1A';
    ctx.lineWidth = outline;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    // Rounded chin-length bob framing both cheeks cleanly above the collar
    ctx.moveTo(hx - hr * 0.96, hy - hr * 0.35);
    ctx.bezierCurveTo(
      hx - hr * 1.24 + sway * 0.6, hy + hr * 0.12,
      hx - hr * 1.26 + sway, hy + hr * 0.72,
      hx - hr * 0.96 + sway, hy + hr * 0.96
    );
    ctx.quadraticCurveTo(hx - hr * 0.62 + sway * 0.5, hy + hr * 1.06, hx - hr * 0.45, hy + hr * 0.82);
    ctx.quadraticCurveTo(hx, hy + hr * 0.58, hx + hr * 0.45, hy + hr * 0.82);
    ctx.quadraticCurveTo(hx + hr * 0.62 + sway * 0.5, hy + hr * 1.06, hx + hr * 0.96 + sway, hy + hr * 0.96);
    ctx.bezierCurveTo(
      hx + hr * 1.26 + sway, hy + hr * 0.72,
      hx + hr * 1.24 + sway * 0.6, hy + hr * 0.12,
      hx + hr * 0.96, hy - hr * 0.35
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawKidHair(hx, hy, hr, color, style, sf, outline, acc, accColor) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = '#261E1A';
    ctx.lineWidth = Math.max(1.2, outline * 0.88);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (style === 'spiky') {
      // Mushroom Ball soft 3-tuft spiky hair
      ctx.beginPath();
      ctx.moveTo(hx - hr * 0.99, hy - hr * 0.22);
      ctx.quadraticCurveTo(hx - hr * 0.96, hy - hr * 0.72, hx - hr * 0.75, hy - hr * 1.12);
      ctx.lineTo(hx - hr * 0.28, hy - hr * 0.92);
      ctx.lineTo(hx + hr * 0.05, hy - hr * 1.28);
      ctx.lineTo(hx + hr * 0.35, hy - hr * 0.92);
      ctx.lineTo(hx + hr * 0.72, hy - hr * 1.15);
      ctx.quadraticCurveTo(hx + hr * 0.96, hy - hr * 0.72, hx + hr * 0.99, hy - hr * 0.22);
      ctx.quadraticCurveTo(hx, hy - hr * 0.46, hx - hr * 0.99, hy - hr * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (style === 'puffs') {
      // Mushroom Ball twin puffs (girl style)
      ctx.beginPath();
      ctx.arc(hx - hr * 0.78, hy - hr * 0.68, hr * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx + hr * 0.78, hy - hr * 0.68, hr * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.18, hr * 1.04, Math.PI * 0.96, Math.PI * 2.04);
      ctx.quadraticCurveTo(hx, hy - hr * 0.45, hx - hr * 1.03, hy - hr * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (acc === 'ties' && accColor) {
        // Bright colorful scrunchies / hair ties at base of twin puffs
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(hx + side * hr * 0.62, hy - hr * 0.58);
          ctx.rotate(side * 0.92);
          ctx.beginPath();
          ctx.ellipse(0, 0, hr * 0.40, hr * 0.22, 0, 0, Math.PI * 2);
          ctx.fillStyle = accColor;
          ctx.fill();
          ctx.lineWidth = Math.max(1.0, outline * 0.65);
          ctx.strokeStyle = '#261E1A';
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(-hr * 0.08, -hr * 0.05, hr * 0.14, hr * 0.065, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
          ctx.fill();
          ctx.restore();
        }
      }
    } else if (style === 'buns') {
      // Mushroom Ball twin buns (girl style)
      ctx.beginPath();
      ctx.arc(hx - hr * 0.72, hy - hr * 0.84, hr * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx + hr * 0.72, hy - hr * 0.84, hr * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.14, hr * 1.02, Math.PI * 0.98, Math.PI * 2.02);
      ctx.quadraticCurveTo(hx, hy - hr * 0.42, hx - hr * 1.02, hy - hr * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (acc === 'ties' && accColor) {
        // Bright colorful scrunchies / hair ties wrapping base of twin buns
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(hx + side * hr * 0.60, hy - hr * 0.72);
          ctx.rotate(side * 0.78);
          ctx.beginPath();
          ctx.ellipse(0, 0, hr * 0.37, hr * 0.21, 0, 0, Math.PI * 2);
          ctx.fillStyle = accColor;
          ctx.fill();
          ctx.lineWidth = Math.max(1.0, outline * 0.65);
          ctx.strokeStyle = '#261E1A';
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(-hr * 0.07, -hr * 0.05, hr * 0.13, hr * 0.06, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
          ctx.fill();
          ctx.restore();
        }
      }
    } else if (style === 'curly') {
      // Unified outlined curly cloud crown (Mushroom Ball ink consistency)
      const curls = [
        [-0.78, -0.44, 0.40],
        [-0.44, -0.84, 0.44],
        [ 0.04, -0.96, 0.46],
        [ 0.50, -0.82, 0.43],
        [ 0.80, -0.42, 0.39]
      ];
      // Outer ink silhouette
      ctx.fillStyle = '#261E1A';
      for (let i = 0; i < curls.length; i++) {
        ctx.beginPath();
        ctx.arc(hx + curls[i][0] * hr, hy + curls[i][1] * hr, curls[i][2] * hr + ctx.lineWidth, 0, Math.PI * 2);
        ctx.fill();
      }
      // Inner fill
      ctx.fillStyle = color;
      for (let i = 0; i < curls.length; i++) {
        ctx.beginPath();
        ctx.arc(hx + curls[i][0] * hr, hy + curls[i][1] * hr, curls[i][2] * hr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === 'bob') {
      // Soft rounded crown & curved bangs (eyes stay cleanly visible)
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.14, hr * 1.05, Math.PI * 0.92, Math.PI * 2.08);
      ctx.quadraticCurveTo(hx + sf * hr * 0.18, hy - hr * 0.42, hx - hr * 1.02, hy - hr * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (acc === 'headband' && accColor) {
        // Colorful headband 'tiara' arching cleanly across the crown
        const hbY = hy - hr * 0.16;
        const hbR = hr * 0.94;
        const a0 = Math.PI * 1.14;
        const a1 = Math.PI * 1.86;
        ctx.beginPath();
        ctx.arc(hx, hbY, hbR, a0, a1);
        ctx.strokeStyle = '#261E1A';
        ctx.lineWidth = hr * 0.34 + outline * 1.15;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(hx, hbY, hbR, a0, a1);
        ctx.strokeStyle = accColor;
        ctx.lineWidth = hr * 0.30;
        ctx.stroke();

        // Crisp glossy sheen along the upper-left curve
        ctx.beginPath();
        ctx.arc(hx, hbY, hbR + hr * 0.03, Math.PI * 1.28, Math.PI * 1.54);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
        ctx.lineWidth = Math.max(1.0, hr * 0.085);
        ctx.stroke();
      }
    } else {
      // Mushroom Ball smooth curved cap (crop / wavy)
      const sweep = style === 'wavy' ? sf * hr * 0.24 : 0;
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.16, hr * 1.03, Math.PI * 0.98, Math.PI * 2.02);
      ctx.quadraticCurveTo(hx + sweep, hy - hr * 0.44, hx - hr * 1.02, hy - hr * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPlayer(p) {
    const foot = proj(p.x, p.y, 0);
    const anim = p.anim;
    const w = anim.poseWeights;
    const sf = anim.smoothFacing; // smooth [-1, +1]
    const tRight = (sf + 1) * 0.5;
    const t = p.t || 0;

    // Mushroom Ball scale factor tuned to match Castleball's isometric child scale (~63px tall)
    const S = 48.5;
    const outline = S * 0.048; // ~2.33px crisp ink outline
    const INK = '#261E1A';

    const jumpZ = anim.jumpZ;
    const jumpPx = jumpZ * SCALE_Z;

    // 1. Grounded soft shadow (exact Mushroom Ball shadow on floor z=0)
    ctx.save();
    const shScale = clamp(1 - jumpZ * 0.35, 0.52, 1);
    ctx.fillStyle = `rgba(38, 28, 20, ${0.24 * shScale})`;
    ctx.beginPath();
    ctx.ellipse(foot.x, foot.y, S * 0.36 * shScale, S * 0.18 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(foot.x, foot.y - jumpPx);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const runAmp = anim.runAmp;
    const swing = Math.sin(p.walkPhase) * runAmp;
    // Exact Mushroom Ball run bob
    const bob = Math.abs(Math.sin(p.walkPhase)) * runAmp * S * 0.065;

    // Gentle lively idle / defend breathing for arms only (hips/legs stay rock-solid like Mushroom Ball)
    const teamOff = (p.team % 2) * 2.1;
    const idleBreath = Math.sin(t * 3.4 + p.num * 1.3 + teamOff);
    const defendBounce = Math.sin(t * 5.2 + p.num * 1.15 + teamOff);

    // Subtle body lean ONLY on reach lunge (like Mushroom Ball), keeping legs & body aligned over shadow
    const leanX = w.reach * 0.14 * sf * S;
    const hipY = -S * 0.46 - bob + w.pickup * S * 0.045;
    const shoulderY = hipY - S * 0.40;
    const headDrop = (w.deflated * 0.040 + w.pickup * 0.025 - w.celebrate * 0.015) * S;
    const headY = shoulderY - S * 0.24 + headDrop;
    const bodyX = leanX;

    const jerseyCol = TEAM_COLORS[p.team].base;
    const jerseyDk  = TEAM_COLORS[p.team].dark;

    // 2. LEGS & SNEAKERS (EXACT Mushroom Ball geometry, stride, foot-lift, and idle stance)
    const stride = swing * S * 0.22;
    const liftL = Math.max(0,  Math.cos(p.walkPhase)) * runAmp * S * 0.08;
    const liftR = Math.max(0, -Math.cos(p.walkPhase)) * runAmp * S * 0.08;

    const legs = [
      { hx: bodyX - S * 0.08, fx: bodyX - S * 0.09 - stride, fy: -liftL },
      { hx: bodyX + S * 0.08, fx: bodyX + S * 0.09 + stride, fy: -liftR }
    ];
    for (let i = 0; i < 2; i++) {
      const lg = legs[i];
      // Leg outline
      ctx.strokeStyle = INK;
      ctx.lineWidth = S * 0.13 + outline * 1.4;
      ctx.beginPath();
      ctx.moveTo(lg.hx, hipY);
      ctx.lineTo(lg.fx, lg.fy - S * 0.05);
      ctx.stroke();

      // Leg skin fill
      ctx.strokeStyle = p.skin;
      ctx.lineWidth = S * 0.115;
      ctx.beginPath();
      ctx.moveTo(lg.hx, hipY);
      ctx.lineTo(lg.fx, lg.fy - S * 0.05);
      ctx.stroke();

      // Mushroom Ball sneaker + jersey accent dot
      ctx.beginPath();
      ctx.ellipse(lg.fx + sf * S * 0.04, lg.fy - S * 0.03, S * 0.105, S * 0.055, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = outline;
      ctx.strokeStyle = INK;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(lg.fx + sf * S * 0.06, lg.fy - S * 0.04, S * 0.032, 0, Math.PI * 2);
      ctx.fillStyle = jerseyCol;
      ctx.fill();
    }

    // 3. ARMS (smoothly blended across all 12 poses; left/right shoulders never cross in an X)
    // Helper: directional pose where front arm does (fx, fy) and back arm does (bx, by) when facing right,
    // smoothly mirrored when facing left via tRight = (sf + 1) / 2
    const dirArms = (fx, fy, bx, by) => ({
      lx: lerp(-fx, bx, tRight),
      ly: lerp(fy, by, tRight),
      rx: lerp(-bx, fx, tRight),
      ry: lerp(by, fy, tRight)
    });

    const armRunSwing = swing * S * 0.105;
    const armRunPump  = swing * S * 0.085;
    const armRunLift  = (1 - Math.cos(p.walkPhase * 2)) * 0.5 * runAmp * S * 0.045;
    const idleArmWave = (1 - runAmp) * idleBreath * S * 0.022;
    const guardWave   = defendBounce * S * 0.036;
    const celebWave   = Math.sin(t * 11.5 + p.num * 1.3) * S * 0.075;
    const buildLift   = Math.sin(t * 4.4 + p.num * 1.4) * S * 0.13;

    // Opposite-phase athletic running arm pump (stays cleanly outside torso/number)
    const pIdle = {
      lx: -0.22 * S + armRunSwing,
      ly:  0.25 * S - armRunPump - armRunLift + idleArmWave,
      rx:  0.22 * S + armRunSwing,
      ry:  0.25 * S + armRunPump - armRunLift - idleArmWave
    };
    const pPickup = dirArms(0.28 * S, 0.37 * S, 0.04 * S, 0.34 * S);
    const pCatch  = dirArms(0.26 * S, 0.11 * S - armRunLift * 0.4, 0.06 * S, 0.16 * S - armRunLift * 0.4);
    const pThrow  = dirArms(0.27 * S, 0.04 * S, -0.32 * S, -0.18 * S);
    const pFollow = dirArms(0.37 * S, -0.04 * S, -0.24 * S, 0.19 * S);
    const pBrake  = dirArms(0.32 * S, 0.06 * S, -0.31 * S, -0.05 * S);
    const pDefend = {
      lx: -0.28 * S, ly: 0.15 * S + guardWave,
      rx:  0.28 * S, ry: 0.15 * S - guardWave
    };
    const pBlock = dirArms(0.31 * S, -0.26 * S, -0.29 * S, -0.19 * S);
    const pBuild = dirArms(0.32 * S, 0.05 * S + buildLift, 0.12 * S, 0.12 * S - buildLift * 0.5);
    const pReach = dirArms(0.41 * S, -0.14 * S, -0.25 * S, 0.13 * S);
    const pCeleb = {
      lx: -0.29 * S, ly: -0.28 * S + celebWave,
      rx:  0.29 * S, ry: -0.28 * S - celebWave
    };
    const pDefl = {
      lx: -0.18 * S, ly: 0.29 * S + Math.sin(t * 2.1 + p.num) * S * 0.012,
      rx:  0.18 * S, ry: 0.29 * S + Math.sin(t * 2.1 + p.num) * S * 0.012
    };

    const poseArms = [
      [w.idle, pIdle], [w.pickup, pPickup], [w.catch, pCatch], [w.throw, pThrow],
      [w.follow, pFollow], [w.brake, pBrake], [w.defend, pDefend], [w.block, pBlock],
      [w.build, pBuild], [w.reach, pReach], [w.celebrate, pCeleb], [w.deflated, pDefl]
    ];
    let lArmX = 0, lArmY = 0, rArmX = 0, rArmY = 0;
    for (let i = 0; i < poseArms.length; i++) {
      const wt = poseArms[i][0];
      if (wt > 0) {
        const pa = poseArms[i][1];
        lArmX += wt * pa.lx;
        lArmY += wt * pa.ly;
        rArmX += wt * pa.rx;
        rArmY += wt * pa.ry;
      }
    }
    lArmX += bodyX;
    lArmY += shoulderY;
    rArmX += bodyX;
    rArmY += shoulderY;

    function drawArm(sx, sy, ex, ey) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = S * 0.105 + outline * 1.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.strokeStyle = p.skin;
      ctx.lineWidth = S * 0.09;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // Cute Mushroom Ball hand dot
      ctx.beginPath();
      ctx.arc(ex, ey, S * 0.052, 0, Math.PI * 2);
      ctx.fillStyle = p.skin;
      ctx.fill();
      ctx.lineWidth = outline * 0.85;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }

    // Back arm (always left behind torso, right in front — zero z-order flip pops when turning)
    drawArm(bodyX - S * 0.15, shoulderY + S * 0.06, lArmX, lArmY);

    // 4. ATHLETIC SHORTS & TEAM JERSEY (Mushroom Ball proportions & cel shading)
    ctx.beginPath();
    ctx.roundRect(bodyX - S * 0.175, hipY - S * 0.06, S * 0.35, S * 0.15, S * 0.05);
    ctx.fillStyle = '#2C3545';
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = INK;
    ctx.stroke();

    const torsoW = S * 0.38;
    const torsoH = hipY - shoulderY + S * 0.03;
    const jGrad = ctx.createLinearGradient(bodyX - torsoW * 0.5, shoulderY, bodyX + torsoW * 0.5, shoulderY);
    jGrad.addColorStop(0, jerseyCol);
    jGrad.addColorStop(0.65, jerseyCol);
    jGrad.addColorStop(1, jerseyDk);

    ctx.beginPath();
    ctx.roundRect(bodyX - torsoW * 0.5, shoulderY, torsoW, torsoH, S * 0.11);
    ctx.fillStyle = jGrad;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Mushroom Ball crisp white collar trim
    ctx.beginPath();
    ctx.arc(bodyX, shoulderY + S * 0.02, S * 0.08, 0.15, Math.PI - 0.15);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = Math.max(1.4, S * 0.042);
    ctx.stroke();

    // Crisp Jersey Number (1-5)
    ctx.font = `900 ${Math.round(S * 0.255)}px system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(25, 20, 18, 0.45)';
    ctx.lineWidth = 2.0;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const numY = shoulderY + torsoH * 0.56;
    ctx.strokeText(String(p.num), bodyX, numY);
    ctx.fillText(String(p.num), bodyX, numY);

    // 5. FRONT ARM
    drawArm(bodyX + S * 0.15, shoulderY + S * 0.06, rArmX, rArmY);

    // 6. HEAD, FACE & MUSHROOM BALL HAIR
    const hr = S * 0.195;
    const bobSway = Math.sin(p.walkPhase - 0.6) * runAmp * hr * 0.14;
    drawKidBackHair(bodyX, headY, hr, p.hair, p.style, bobSway, outline);

    ctx.beginPath();
    ctx.arc(bodyX, headY, hr, 0, Math.PI * 2);
    ctx.fillStyle = p.skin;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Crisp Mushroom Ball dot eyes smoothly tracking facing direction
    const eyeOff = sf * hr * 0.22;
    ctx.fillStyle = '#1E1A18';
    ctx.beginPath();
    ctx.arc(bodyX + eyeOff - hr * 0.24, headY + hr * 0.04, Math.max(1.2, hr * 0.135), 0, Math.PI * 2);
    ctx.arc(bodyX + eyeOff + hr * 0.24, headY + hr * 0.04, Math.max(1.2, hr * 0.135), 0, Math.PI * 2);
    ctx.fill();

    // Hair (Mushroom Ball styles + colorful headbands/hair ties on the 4 girls)
    drawKidHair(bodyX, headY, hr, p.hair, p.style, sf, outline, p.acc, p.accColor);

    ctx.restore();
  }

  function drawTeacher(tr) {
    // Adult PE teacher standing outside far sideline aligned with center line (x = 0, y = -8.15)
    // Taller than children (~80px vs ~63px), short dark hair swept up/back, light stubble, black hoodie with 'Ç', whistle on lanyard
    const foot = proj(tr.x, tr.y, 0);

    // Grounded soft shadow
    ctx.save();
    ctx.fillStyle = 'rgba(42, 32, 20, 0.28)';
    ctx.beginPath();
    ctx.ellipse(foot.x + 2, foot.y + 2, 18.5, 8.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(foot.x, foot.y);

    const breathe = Math.sin(tr.t * 2.1) * 0.9;
    const hipY = -30 + breathe * 0.4;
    const shoulderY = -55 + breathe;
    const headY = shoulderY - 14.4;

    // Palette: black hoodie & dark pants, light olive/wheat skin, dark hair
    const suitDark  = '#15161A';
    const suitMid   = '#212329';
    const suitHi    = '#31343D';
    const hoodFold  = '#282B33';
    const stripeCol = 'rgba(244, 245, 247, 0.78)';
    const skinBase  = '#E4BC91';
    const skinShade = '#D4A87C';
    const hairDark  = '#1E1A18';
    const hairSide  = '#2C2724';

    // Dark athletic pants & sneakers (two sturdy adult legs)
    function drawPantLeg(hx, fx) {
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 9.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hx, hipY + 2);
      ctx.lineTo(fx, -4);
      ctx.stroke();

      ctx.strokeStyle = suitDark;
      ctx.lineWidth = 6.8;
      ctx.beginPath();
      ctx.moveTo(hx, hipY + 2);
      ctx.lineTo(fx, -4);
      ctx.stroke();

      // Subtle white athletic side stripe on outer leg
      const sOff = hx < 0 ? -2.4 : 2.4;
      ctx.strokeStyle = stripeCol;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(hx + sOff, hipY + 3);
      ctx.lineTo(fx + sOff, -5);
      ctx.stroke();

      // Adult athletic sneaker
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(fx, -1.8, 6.8, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = COLORS.tq;
      ctx.fillRect(fx - 3.2, -2.7, 6.4, 1.7);
    }

    drawPantLeg(-5.2, -6.2);
    drawPantLeg( 5.2,  6.2);

    // Hood resting behind shoulders/neck
    ctx.fillStyle = hoodFold;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-10.8, shoulderY - 1.5);
    ctx.quadraticCurveTo(-9.2, shoulderY - 6.6, 0, shoulderY - 6.8);
    ctx.quadraticCurveTo(9.2, shoulderY - 6.6, 10.8, shoulderY - 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Black hoodie torso
    const jGrad = ctx.createLinearGradient(-14, shoulderY, 14, hipY);
    jGrad.addColorStop(0, suitHi);
    jGrad.addColorStop(0.5, suitMid);
    jGrad.addColorStop(1, suitDark);

    ctx.fillStyle = jGrad;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-13.5, shoulderY - 3, 27, 29, 7);
    ctx.fill();
    ctx.stroke();

    // Kangaroo pocket
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-7.5, hipY - 7, 15, 7, 2.2);
    ctx.stroke();

    // Cozy folded hoodie neckline + subtle eyelets (like foto-2)
    ctx.fillStyle = hoodFold;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-8.8, shoulderY - 2.6);
    ctx.quadraticCurveTo(-5.0, shoulderY + 1.4, 0, shoulderY + 1.7);
    ctx.quadraticCurveTo(5.0, shoulderY + 1.4, 8.8, shoulderY - 2.6);
    ctx.quadraticCurveTo(4.2, shoulderY - 4.2, 0, shoulderY - 4.0);
    ctx.quadraticCurveTo(-4.2, shoulderY - 4.2, -8.8, shoulderY - 2.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle dark metal eyelets on hoodie collar
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.beginPath();
    ctx.arc(-2.8, shoulderY + 0.1, 0.65, 0, Math.PI * 2);
    ctx.arc( 2.8, shoulderY + 0.1, 0.65, 0, Math.PI * 2);
    ctx.fill();

    // Small white 'Ç' emblem on left chest (viewer's right)
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 8.2px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Ç', 6.8, shoulderY + 8.6);

    // Arms: subtle gesturing while watching; raising hand to whistle during start & finale
    let lArmX = -17.5, lArmY = -36 + breathe + tr.wave * 3.8;
    let rArmX =  17.5, rArmY = -36 + breathe - tr.wave * 3.2;

    if (tr.whistling) {
      // Right hand brings whistle up to mouth; left hand signals start/end of match
      rArmX = 5.5;
      rArmY = headY + 4.8;
      lArmX = tr.isFinale ? -22 : -20;
      lArmY = tr.isFinale ? -68 + breathe : -56 + breathe;
    }

    function drawTeacherArm(sx, sy, hx, hy) {
      // Hoodie sleeve
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 8.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy); ctx.lineTo(hx, hy);
      ctx.stroke();

      ctx.strokeStyle = suitMid;
      ctx.lineWidth = 5.8;
      ctx.beginPath();
      ctx.moveTo(sx, sy); ctx.lineTo(hx, hy);
      ctx.stroke();

      // Hand
      ctx.fillStyle = skinBase;
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(hx, hy, 3.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    drawTeacherArm(-12, shoulderY + 1, lArmX, lArmY);

    // Neck peeking cleanly from hoodie collar
    ctx.fillStyle = skinShade;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-3.6, shoulderY - 5.6, 7.2, 6.4, 2.2);
    ctx.fill();
    ctx.stroke();

    // Ears (visible because of short trimmed sides)
    ctx.fillStyle = skinShade;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.ellipse(-9.0, headY + 0.9, 1.9, 2.7, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse( 9.0, headY + 0.9, 1.9, 2.7,  0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head: slightly long adult face (average radius ~10 units)
    function traceHeadPath() {
      ctx.beginPath();
      ctx.moveTo(0, headY - 10.4);
      ctx.bezierCurveTo(6.2, headY - 10.4, 9.2, headY - 6.8, 9.1, headY - 0.8);
      ctx.bezierCurveTo(9.0, headY + 4.4, 6.8, headY + 8.6, 3.2, headY + 10.2);
      ctx.quadraticCurveTo(0, headY + 11.3, -3.2, headY + 10.2);
      ctx.bezierCurveTo(-6.8, headY + 8.6, -9.0, headY + 4.4, -9.1, headY - 0.8);
      ctx.bezierCurveTo(-9.2, headY - 6.8, -6.2, headY - 10.4, 0, headY - 10.4);
      ctx.closePath();
    }

    traceHeadPath();
    ctx.fillStyle = skinBase;
    ctx.fill();

    // Very light, small, subtle short stubble along lower chin & jaw edge only
    ctx.save();
    traceHeadPath();
    ctx.clip();
    ctx.fillStyle = 'rgba(46, 36, 30, 0.13)';
    ctx.beginPath();
    ctx.moveTo(-9.4, headY + 5.6);
    ctx.quadraticCurveTo(-5.6, headY + 8.1, 0, headY + 8.4);
    ctx.quadraticCurveTo(5.6, headY + 8.1, 9.4, headY + 5.6);
    ctx.lineTo(9.4, headY + 12.2);
    ctx.lineTo(-9.4, headY + 12.2);
    ctx.closePath();
    ctx.fill();

    // Short cropped tapered sides (clean tight fade along temples)
    ctx.fillStyle = hairSide;
    ctx.beginPath();
    ctx.moveTo(-9.3, headY - 6.8);
    ctx.lineTo(-7.9, headY - 5.2);
    ctx.lineTo(-8.5, headY - 0.3);
    ctx.lineTo(-9.3, headY + 0.1);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(9.3, headY - 6.8);
    ctx.lineTo(7.9, headY - 5.2);
    ctx.lineTo(8.5, headY - 0.3);
    ctx.lineTo(9.3, headY + 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Crisp head outline
    traceHeadPath();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Short dark hair: tight short sides + fuller textured top swept up & back (foto-2)
    ctx.fillStyle = hairDark;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.35;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    // Tight short left side rising cleanly from above ear
    ctx.moveTo(-8.9, headY - 1.2);
    ctx.bezierCurveTo(-9.2, headY - 4.4, -9.2, headY - 8.0, -8.1, headY - 10.8);
    // Fuller swept-up front/top volume (higher crest sweeping up & back-right, foto-2)
    ctx.bezierCurveTo(-6.8, headY - 13.9, -2.6, headY - 15.6, 2.2, headY - 15.2);
    // Subtle natural swept-back lift/tuft at upper-right crown
    ctx.quadraticCurveTo(4.9, headY - 14.9, 6.5, headY - 13.5);
    ctx.quadraticCurveTo(5.4, headY - 13.2, 4.9, headY - 13.0);
    ctx.quadraticCurveTo(7.5, headY - 12.7, 8.7, headY - 9.7);
    // Tight short right side tapering closely down to above ear
    ctx.bezierCurveTo(9.3, headY - 7.0, 9.2, headY - 3.8, 8.9, headY - 1.2);
    // Natural open forehead hairline: slim right temple -> gently swept hairline -> slim left temple
    ctx.quadraticCurveTo(8.3, headY - 4.4, 7.1, headY - 6.0);
    ctx.bezierCurveTo(4.2, headY - 7.1, -1.6, headY - 8.0, -6.9, headY - 6.1);
    ctx.quadraticCurveTo(-8.3, headY - 4.5, -8.9, headY - 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle flat highlight accent showing upward/back sweep on fuller crown
    ctx.strokeStyle = 'rgba(104, 88, 76, 0.34)';
    ctx.lineWidth = 1.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4.8, headY - 10.6);
    ctx.quadraticCurveTo(-0.6, headY - 13.5, 4.4, headY - 12.3);
    ctx.moveTo(-1.8, headY - 9.6);
    ctx.quadraticCurveTo(1.6, headY - 11.2, 5.4, headY - 10.3);
    ctx.stroke();

    // Facial features tracking active focus point left/right
    const lookX = tr.lookDir * 2.1;

    // Thick dark straight eyebrows (foto-1 & foto-2 signature)
    ctx.strokeStyle = '#1B1614';
    ctx.lineWidth = 1.85;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lookX - 4.9, headY - 2.65);
    ctx.lineTo(lookX - 1.35, headY - 2.8);
    ctx.moveTo(lookX + 1.35, headY - 2.8);
    ctx.lineTo(lookX + 4.9, headY - 2.65);
    ctx.stroke();

    // Expressive almond-shaped dark eyes
    function drawAlmondEye(ex, ey, smiling) {
      ctx.fillStyle = '#1A1517';
      ctx.beginPath();
      ctx.moveTo(ex - 1.75, ey + 0.15);
      ctx.quadraticCurveTo(ex, ey - 1.68, ex + 1.75, ey + 0.15);
      ctx.quadraticCurveTo(ex, ey + (smiling ? 1.22 : 1.38), ex - 1.75, ey + 0.15);
      ctx.closePath();
      ctx.fill();

      // Subtle pinpoint catchlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
      ctx.beginPath();
      ctx.arc(ex - 0.5 + tr.lookDir * 0.22, ey - 0.38, 0.28, 0, Math.PI * 2);
      ctx.fill();
    }

    drawAlmondEye(lookX - 3.1, headY + 0.15, !tr.whistling);
    drawAlmondEye(lookX + 3.1, headY + 0.15, !tr.whistling);

    // Subtle minimal nose hint
    ctx.strokeStyle = 'rgba(148, 102, 66, 0.40)';
    ctx.lineWidth = 0.9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lookX * 0.72 - 0.75, headY + 2.45);
    ctx.quadraticCurveTo(lookX * 0.72, headY + 2.9, lookX * 0.72 + 0.75, headY + 2.45);
    ctx.stroke();

    // Mouth: broad friendly smile with teeth when idle; pursed when whistling
    const mx = lookX * 0.52;
    if (tr.whistling) {
      ctx.fillStyle = '#4A2B2A';
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(lookX * 0.35, headY + 4.9, 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      function traceSmilePath() {
        ctx.beginPath();
        ctx.moveTo(mx - 4.3, headY + 4.0);
        ctx.quadraticCurveTo(mx, headY + 4.7, mx + 4.3, headY + 4.0);
        ctx.quadraticCurveTo(mx, headY + 8.45, mx - 4.3, headY + 4.0);
        ctx.closePath();
      }

      // Warm open mouth interior + bright upper teeth clipped inside smile
      traceSmilePath();
      ctx.fillStyle = '#9C4246';
      ctx.fill();

      ctx.save();
      traceSmilePath();
      ctx.clip();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(mx, headY + 4.15, 4.6, 2.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Re-trace smile path and stroke cleanly
      traceSmilePath();
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.15;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    // Lanyard & silver metallic whistle
    const whX = tr.whistling ? 2.4 : 0;
    const whY = tr.whistling ? headY + 5.2 : shoulderY + 13.5;

    ctx.strokeStyle = '#3B4252';
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4.4, shoulderY - 1.5);
    ctx.lineTo(whX, whY - 2);
    ctx.lineTo(4.4, shoulderY - 1.5);
    ctx.stroke();

    // Silver whistle body
    ctx.fillStyle = '#E2E8F0';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(whX + 1.2, whY, 3.6, 2.4, tr.whistling ? -0.15 : 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Draw right arm in front (holds whistle up when whistling)
    drawTeacherArm(12, shoulderY + 1, rArmX, rArmY);

    // Crisp comic whistle sound waves when blowing whistle
    if (tr.whistling) {
      const pulse = (tr.t * 3.2) % 1;
      ctx.save();
      ctx.strokeStyle = `rgba(217, 119, 6, ${0.88 - pulse * 0.45})`;
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const rr = 6 + k * 4.5 + pulse * 3.5;
        ctx.beginPath();
        ctx.arc(whX + 5, whY, rr, -0.58, 0.58);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function drawBallShadow(ball) {
    const g = proj(ball.x, ball.y, 0);
    const hFactor = clamp(1 - ball.z * 0.16, 0.42, 1.0);
    const alpha = clamp(0.32 - ball.z * 0.06, 0.1, 0.32);
    ctx.save();
    ctx.fillStyle = `rgba(35, 24, 12, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(g.x, g.y + 1, 10.5 * hFactor, 5.2 * hFactor, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBall(ball) {
    // Motion trail during throws/passes
    if (ball.trail && ball.trail.length > 0) {
      ctx.save();
      for (let i = 0; i < ball.trail.length; i++) {
        const tp = proj(ball.trail[i].x, ball.trail[i].y, ball.trail[i].z);
        const frac = 1 - (i + 1) / (ball.trail.length + 1);
        ctx.fillStyle = `rgba(245, 158, 11, ${0.34 * frac})`;
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, 7.2 * frac + 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    const p = proj(ball.x, ball.y, ball.z);
    const r = 9.4;

    ctx.save();
    ctx.translate(p.x, p.y);

    const grad = ctx.createRadialGradient(-3, -3.2, 1.5, 0, 0, r);
    grad.addColorStop(0, COLORS.ballHi);
    grad.addColorStop(0.38, COLORS.ball);
    grad.addColorStop(1, COLORS.ballDark);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Subtle rotating seam arc
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r - 0.6, 0, Math.PI * 2);
    ctx.clip();
    ctx.rotate(ball.spin);
    ctx.strokeStyle = 'rgba(120, 40, 8, 0.42)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -5, r * 0.9, 0.35, Math.PI - 0.35);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 5, r * 0.9, Math.PI + 0.35, Math.PI * 2 - 0.35);
    ctx.stroke();
    ctx.restore();

    // Crisp outline
    ctx.strokeStyle = '#3E1C07';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  function drawConfetti(confetti) {
    if (!confetti || confetti.length === 0) return;
    ctx.save();
    for (let i = 0; i < confetti.length; i++) {
      const c = confetti[i];
      ctx.save();
      ctx.globalAlpha = c.alpha;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawBadge(badge, camera) {
    if (!badge || badge.alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = badge.alpha;

    const isVictory = !!badge.victory;
    const isCenter = badge.mode === 'center';
    ctx.font = isVictory
      ? '900 28px system-ui, -apple-system, sans-serif'
      : isCenter
        ? '800 24px system-ui, -apple-system, sans-serif'
        : '800 18px system-ui, -apple-system, sans-serif';

    const textW = ctx.measureText(badge.text).width;
    const padX = isCenter ? 24 : 16;
    const padY = isCenter ? 13 : 9;
    const boxW = textW + padX * 2;
    const boxH = (isVictory ? 34 : isCenter ? 30 : 22) + padY * 2;

    let bx = STAGE_W * 0.5;
    let by = isVictory ? 112 : 124;

    if (!isCenter) {
      const wp = proj(badge.wx, badge.wy, badge.wz);
      // Apply same camera transform so world badge aligns cleanly
      bx = (wp.x - STAGE_W * 0.5) * camera.zoom + STAGE_W * 0.5 + camera.panX;
      by = (wp.y - STAGE_H * 0.5) * camera.zoom + STAGE_H * 0.5 + camera.panY - 12;
      bx = clamp(bx, boxW * 0.5 + 18, STAGE_W - boxW * 0.5 - 18);
      by = clamp(by, boxH * 0.5 + 16, STAGE_H - boxH * 0.5 - 24);
    }

    ctx.translate(bx, by);
    ctx.scale(badge.scale, badge.scale);

    // Comic offset shadow
    ctx.fillStyle = 'rgba(28, 30, 38, 0.22)';
    ctx.beginPath();
    ctx.roundRect(-boxW * 0.5 + 4, -boxH * 0.5 + 5, boxW, boxH, 14);
    ctx.fill();

    // Pointer tail for world callouts
    if (!isCenter) {
      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-7, boxH * 0.5 - 2);
      ctx.lineTo(0, boxH * 0.5 + 10);
      ctx.lineTo(8, boxH * 0.5 - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Bubble fill
    ctx.fillStyle = isVictory ? '#0B9E9E' : '#FFFDF9';
    ctx.strokeStyle = isVictory ? '#065A5A' : COLORS.ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-boxW * 0.5, -boxH * 0.5, boxW, boxH, 14);
    ctx.fill();
    ctx.stroke();

    // Colored comic accent bar on left of non-victory bubbles
    if (!isVictory) {
      ctx.fillStyle = badge.accent || COLORS.tq;
      ctx.beginPath();
      ctx.roundRect(-boxW * 0.5 + 5, -boxH * 0.5 + 6, 5.5, boxH - 12, 3);
      ctx.fill();
    }

    // Cover seam where pointer joins box
    if (!isCenter) {
      ctx.fillStyle = '#FFFDF9';
      ctx.fillRect(-6, boxH * 0.5 - 4, 13, 4);
    }

    // Label text
    ctx.fillStyle = isVictory ? '#FFFFFF' : COLORS.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badge.text, isVictory ? 0 : 3, 1);

    ctx.restore();
  }


  // Bank tabelaları: sağda "dönüş hakkı var", solda "bu tur dışarıda"
  function drawZoneSigns(state) {
    const signs = [
      { x: 6.2,  text: T('kenarB'),  color: '#0B9E9E', glow: state.benchGlow },
      { x: -6.2, text: T('disariB'), color: '#6B7280', glow: state.elimGlow }
    ];
    for (let i = 0; i < signs.length; i++) {
      const s = signs[i];
      const p = proj(s.x, -9.55, 1.95);
      ctx.save();
      ctx.font = '800 13px system-ui, -apple-system, sans-serif';
      const w = ctx.measureText(s.text).width + 26;
      const h = 24;
      if (s.glow > 0.01) {
        ctx.fillStyle = s.color;
        ctx.globalAlpha = 0.28 * s.glow;
        ctx.beginPath();
        ctx.roundRect(p.x - w / 2 - 7, p.y - h / 2 - 6, w + 14, h + 12, 12);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(p.x - w / 2, p.y - h / 2, w, h, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = s.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.text, p.x, p.y + 1);
      ctx.restore();
    }
    // Bankların önünde bekleme şeridi
    const zones = [
      { x0: 3.2, x1: 9.2, color: 'rgba(11, 158, 158, ', a: 0.13 + 0.22 * state.benchGlow },
      { x0: -9.2, x1: -3.2, color: 'rgba(107, 114, 128, ', a: 0.12 + 0.2 * state.elimGlow }
    ];
    for (let i = 0; i < zones.length; i++) {
      const z = zones[i];
      polyPath([proj(z.x0, -8.3, 0), proj(z.x1, -8.3, 0), proj(z.x1, -7.62, 0), proj(z.x0, -7.62, 0)]);
      ctx.fillStyle = z.color + z.a + ')';
      ctx.fill();
    }
  }

  function drawReturnPath(rp) {
    if (!rp || rp.alpha <= 0.01) return;
    const a = proj(rp.x0, rp.y0, 0.05), b = proj(rp.x1, rp.y1, 0.05);
    ctx.save();
    ctx.globalAlpha = rp.alpha;
    ctx.strokeStyle = rp.color;
    ctx.lineWidth = 3.2;
    ctx.setLineDash([9, 7]);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.setLineDash([]);
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    ctx.fillStyle = rp.color;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x - Math.cos(ang - 0.45) * 13, b.y - Math.sin(ang - 0.45) * 13);
    ctx.lineTo(b.x - Math.cos(ang + 0.45) * 13, b.y - Math.sin(ang + 0.45) * 13);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawEffects(state) {
    for (let i = 0; i < state.effects.length; i++) {
      const ef = state.effects[i];
      const p = proj(ef.x, ef.y, ef.z);
      const u = clamp(ef.prog, 0, 1);
      const a = 1 - u;
      ctx.save();
      ctx.translate(p.x, p.y);
      if (ef.type === 'hit') {
        if (u < 0.7) {
          const ra = 1 - u / 0.7;
          for (let k = 0; k < 10; k++) {
            const ang = (k / 10) * Math.PI * 2;
            const r0 = 8 + u * 18, r1 = 20 + u * 30;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
            ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
            ctx.strokeStyle = k % 2 === 0 ? `rgba(245, 158, 11, ${0.95 * ra})` : `rgba(210, 85, 58, ${0.95 * ra})`;
            ctx.lineWidth = 2.8;
            ctx.stroke();
          }
        }
        ctx.strokeStyle = `rgba(210, 85, 58, ${0.8 * a})`;
        ctx.lineWidth = 3 * (1 - u * 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, 10 + u * 24, 0, Math.PI * 2);
        ctx.stroke();
      } else if (ef.type === 'catch') {
        ctx.globalAlpha = a;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 3.4 * (1 - u * 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, 12 + u * 28, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + u * 0.8;
          ctx.fillStyle = k % 2 === 0 ? ef.color : '#FFD84D';
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * (16 + u * 24), Math.sin(ang) * (16 + u * 24), 3.6 * (1 - u * 0.6), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (ef.type === 'return') {
        ctx.globalAlpha = a;
        ctx.strokeStyle = ef.color;
        ctx.lineWidth = 3.2 * (1 - u * 0.5);
        ctx.beginPath();
        ctx.ellipse(0, 4, 18 + u * 26, 9 + u * 13, 0, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + u * 0.7;
          ctx.fillStyle = k % 2 === 0 ? ef.color : '#FFD84D';
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * (16 + u * 22), Math.sin(ang) * (9 + u * 12) - u * 18, 3.4 * (1 - u * 0.6), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  // 6. MAIN FRAME RENDERER
  let currentDpr = 1;

  function renderFrame(t) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      currentDpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const tw = Math.round(rect.width * currentDpr), th = Math.round(rect.height * currentDpr);
      if (canvas.width !== tw || canvas.height !== th) { canvas.width = tw; canvas.height = th; }
    }
    const state = computeState(t);

    ctx.save();
    ctx.setTransform(currentDpr, 0, 0, currentDpr, 0, 0);
    ctx.scale((canvas.width / currentDpr) / STAGE_W, (canvas.height / currentDpr) / STAGE_H);

    ctx.save();
    ctx.translate(STAGE_W * 0.5 + state.camera.panX, STAGE_H * 0.5 + state.camera.panY);
    ctx.scale(state.camera.zoom, state.camera.zoom);
    ctx.translate(-STAGE_W * 0.5, -STAGE_H * 0.5);

    drawGymEnvironment(state);
    drawZoneSigns(state);
    drawBasketballHoop(-1);
    drawReturnPath(state.returnPath);
    drawBallShadow(state.ball);

    const drawables = [];
    drawables.push({ depth: depthOf(state.teacher.x, state.teacher.y), draw: () => drawTeacher(state.teacher) });
    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      drawables.push({
        depth: depthOf(p.x, p.y) + 0.05,
        draw: () => {
          ctx.save();
          if (p.status === 2) ctx.globalAlpha = 0.62;
          drawPlayer(p);
          ctx.restore();
        }
      });
    }
    const b = state.ball;
    drawables.push({ depth: depthOf(b.x, b.y) + (b.z > 1.4 ? 1.8 : 0.14), draw: () => drawBall(b) });
    drawables.sort((a, c) => a.depth - c.depth);
    for (let i = 0; i < drawables.length; i++) drawables[i].draw();

    drawEffects(state);
    drawBasketballHoop(1);

    ctx.restore();

    drawConfetti(state.confetti);
    if (state.transitionAlpha > 0.005) {
      ctx.fillStyle = `rgba(246, 241, 231, ${state.transitionAlpha})`;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    }
    drawBadge(state.badge, state.camera);

    ctx.restore();
    return state;
  }

  return { DURATION, RULES, TEAM_COLORS, render: renderFrame, rate: getDramaticRate };
})();
