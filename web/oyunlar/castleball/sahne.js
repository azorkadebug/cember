// Castleball sahnesi: izometrik 2.5D salon, 6 top, 6 çemberden kaleler. Çizim: Gemini 4 Neon (2026-12-10), Çember sayfasına uyarlandı.
// Zamanın saf fonksiyonu: CastleSahne.render(t) kareyi çizer ve durumu döndürür.
window.CastleSahne = (() => {
  'use strict';
  const T = k => Dil.t(k);


  // 1. CONSTANTS & RULES
  const DURATION = 32.0;

  const RULES = [
    {
      startT: 0.0,
      jumpT: 0.0
    },
    {
      startT: 3.2,
      jumpT: 3.6
    },
    {
      startT: 8.7,
      jumpT: 8.9
    },
    {
      startT: 14.3,
      jumpT: 14.5
    },
    {
      startT: 26.4,
      jumpT: 26.6
    }
  ];

  // Court, hoop-castle & team palette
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

  // Çember app logo palette for the 5 upper hoops of each 6-hoop castle
  const HOOP_LOGO_COLORS = [
    '#4FA3F7', // mavi
    '#63C77A', // yeşil
    '#FFD84D', // sarı
    '#FFA63D', // turuncu
    '#FF6B57', // kırmızı
    '#B794F6'  // mor
  ];

  // Virtual stage & isometric projection parameters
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

  // Court dimensions (meters)
  const COURT_HX = 14.0;
  const COURT_HY = 7.5;
  const R_HOOP = 1.15;
  const MIN_HOOP_DIST = R_HOOP + 0.95; // izometrik açıda ayaklar halkanın belirgin dışında görünsün
  const CUT_T = 25.4;

  // 6 Castles: 0..2 Turkuaz (left), 3..5 Bordo (right)
  const CASTLE_DEFS = [
    { id: 0, team: 'tq', x: -11.0, y: -4.6 },
    { id: 1, team: 'tq', x: -11.0, y:  0.0 },
    { id: 2, team: 'tq', x: -11.0, y:  4.6 },
    { id: 3, team: 'bd', x:  11.0, y: -4.6 },
    { id: 4, team: 'bd', x:  11.0, y:  0.0 },
    { id: 5, team: 'bd', x:  11.0, y:  4.6 }
  ];

  // 10 Players appearance metadata (Mushroom Ball hair style variety; 4 girls T3, T5, B2, B4 with headbands & hair ties)
  const PLAYER_META = [
    // Turkuaz 1..5
    { id: 'T1', team: 'tq', num: 1, skin: '#F2C6A0', hair: '#3B281E', style: 'crop'  },
    { id: 'T2', team: 'tq', num: 2, skin: '#E6B28A', hair: '#1E1B20', style: 'spiky' },
    { id: 'T3', team: 'tq', num: 3, skin: '#F6D1B0', hair: '#6A4024', style: 'buns',  acc: 'ties',     accColor: '#FF5FA2' },
    { id: 'T4', team: 'tq', num: 4, skin: '#D49A6E', hair: '#231C18', style: 'curly' },
    { id: 'T5', team: 'tq', num: 5, skin: '#F1C59E', hair: '#8B5A2B', style: 'bob',   acc: 'headband', accColor: '#FF6BA9' },
    // Bordo 1..5
    { id: 'B1', team: 'bd', num: 1, skin: '#E9B78E', hair: '#221C19', style: 'spiky' },
    { id: 'B2', team: 'bd', num: 2, skin: '#F5CEAC', hair: '#7A4B26', style: 'bob',   acc: 'headband', accColor: '#FFD84D' },
    { id: 'B3', team: 'bd', num: 3, skin: '#CF9368', hair: '#1C191E', style: 'crop'  },
    { id: 'B4', team: 'bd', num: 4, skin: '#F3C7A3', hair: '#4A2E1E', style: 'puffs', acc: 'ties',     accColor: '#C084FC' },
    { id: 'B5', team: 'bd', num: 5, skin: '#E2AC82', hair: '#2B211C', style: 'wavy'  }
  ];

  // Keyframes before time-skip (t < CUT_T): [t, x, y, pose, facing]
  // facing: +1 right, -1 left
  const TRACKS_PRE = {
    T1: [
      [0.0,  -5.6,  4.0, 'idle',   1],
      [1.15, -5.5,  4.1, 'idle',   1],
      [2.40, -1.15, 5.3, 'pickup', 1],
      [2.75, -1.2,  5.2, 'catch',  1],
      [4.15, -3.2,  4.4, 'throw',  1],
      [4.60, -3.3,  4.3, 'follow', 1],
      [8.20, -4.6,  3.5, 'idle',   1],
      [11.75,-5.0,  3.6, 'catch',  1],
      [13.45,-1.8,  3.2, 'throw',  1],
      [14.00,-2.0,  3.2, 'follow', 1],
      [17.50,-3.4,  3.5, 'idle',   1],
      [20.75,-1.2,  3.8, 'catch',  1],
      [21.15,-0.72, 4.15,'throw',  1],
      [21.80,-0.85, 4.10,'follow', 1],
      [25.40,-2.1,  3.6, 'idle',   1]
    ],
    T2: [
      [0.0,  -6.8,  2.0, 'idle',   1],
      [1.10, -6.6,  2.1, 'idle',   1],
      [2.20, -1.15, 4.45,'pickup', 1],
      [2.55, -1.15, 4.4, 'catch',  1],
      [4.65, -0.68,-0.8, 'brake',  1],
      [5.35, -0.68,-0.8, 'throw',  1],
      [6.10, -0.95,-0.85,'follow', 1],
      [8.40, -6.5, -1.6, 'idle',  -1],
      [10.20,-12.2,-2.4, 'pickup',-1],
      [10.55,-12.1,-2.4, 'catch',  1],
      [12.00,-3.8, -1.8, 'throw',  1],
      [12.50,-4.0, -1.8, 'follow', 1],
      [14.80,-6.2, -2.0, 'idle',  -1],
      [16.50,-7.1, -2.4, 'pickup',-1],
      [16.85,-7.0, -2.4, 'catch',  1],
      [18.10,-2.2, -2.4, 'throw',  1],
      [18.60,-2.4, -2.4, 'follow', 1],
      [22.00,-4.2, -1.8, 'defend', 1],
      [25.40,-4.0, -1.6, 'idle',   1]
    ],
    T3: [
      [0.0,  -5.0,  2.8, 'idle',   1],
      [1.25, -4.9,  3.0, 'idle',   1],
      [2.60, -1.15, 6.0, 'pickup', 1],
      [2.95, -1.2,  5.9, 'catch',  1],
      [6.10, -3.8, -1.6, 'throw',  1],
      [6.60, -4.0, -1.6, 'follow', 1],
      [9.50, -5.6, -1.9, 'defend', 1],
      [12.10,-5.2, -1.6, 'catch',  1],
      [13.30,-2.0, -1.2, 'throw',  1],
      [13.80,-2.2, -1.2, 'follow', 1],
      [16.80,-4.6,  0.4, 'idle',   1],
      [18.60,-5.3,  1.3, 'pickup', 1],
      [18.95,-5.2,  1.2, 'catch',  1],
      [19.80,-4.0,  0.6, 'throw',  1],
      [20.30,-3.8,  0.5, 'follow', 1],
      [25.40,-3.8, -0.4, 'idle',   1]
    ],
    T4: [
      [0.0,  -8.4, -3.4, 'idle',   1],
      [4.0,  -8.0, -3.0, 'defend', 1],
      [7.8,  -8.4, -4.4, 'idle',  -1],
      [9.80, -9.1, -5.7, 'pickup',-1],
      [10.15,-9.0, -5.6, 'catch',  1],
      [11.10,-7.6, -3.2, 'throw',  1],
      [12.85,-8.7, -3.4, 'defend', 1],
      [14.25,-9.55,-3.65,'build', -1],
      [18.45,-9.55,-3.65,'build', -1],
      [19.30,-8.5, -2.6, 'idle',   1],
      [22.40,-8.4, -2.0, 'defend', 1],
      [25.40,-8.4, -1.8, 'idle',   1]
    ],
    T5: [
      [0.0,  -8.6,  3.6, 'idle',   1],
      [4.5,  -8.4,  3.8, 'defend', 1],
      [7.8,  -8.6,  4.4, 'idle',   1],
      [9.30, -8.9,  5.1, 'pickup',-1],
      [9.65, -8.8,  5.0, 'catch',  1],
      [10.70,-7.8,  4.0, 'throw',  1],
      [12.80,-8.6, -1.2, 'idle',  -1],
      [14.30,-9.95,-5.95,'build', -1],
      [18.45,-9.95,-5.95,'build', -1],
      [20.20,-8.8,  1.2, 'idle',   1],
      [22.60,-8.6,  3.5, 'defend', 1],
      [25.40,-8.5,  3.7, 'idle',   1]
    ],
    B1: [
      [0.0,   5.4, -3.2, 'idle',  -1],
      [1.10,  5.3, -3.3, 'idle',  -1],
      [2.30,  1.15,-4.5, 'pickup',-1],
      [2.65,  1.2, -4.4, 'catch', -1],
      [3.90,  1.8, -3.6, 'throw', -1],
      [4.40,  2.1, -3.5, 'follow',-1],
      [7.40,  4.6, -3.4, 'idle',  -1],
      [9.55,  4.0, -3.5, 'catch', -1],
      [11.15, 0.68,-3.8, 'brake', -1],
      [11.40, 0.68,-3.8, 'throw', -1],
      [12.10, 0.95,-3.75,'follow',-1],
      [15.10, 3.6, -2.6, 'catch', -1],
      [16.30, 1.2, -1.6, 'throw', -1],
      [16.90, 1.5, -1.7, 'follow',-1],
      [20.40, 4.6, -2.6, 'defend',-1],
      [22.80, 4.4, -2.8, 'catch', -1],
      [25.40, 3.8, -2.4, 'idle',  -1]
    ],
    B2: [
      [0.0,   5.6, -1.8, 'idle',  -1],
      [1.20,  5.4, -2.0, 'idle',  -1],
      [2.50,  1.15,-5.3, 'pickup',-1],
      [2.85,  1.2, -5.2, 'catch', -1],
      [4.30,  3.4, -1.6, 'throw', -1],
      [4.80,  3.6, -1.4, 'follow',-1],
      [9.00,  4.4,  1.8, 'idle',  -1],
      [12.10, 4.2,  2.8, 'catch', -1],
      [13.70, 1.4,  2.4, 'throw', -1],
      [14.20, 1.6,  2.4, 'follow',-1],
      [18.80, 4.0,  1.6, 'catch', -1],
      [20.00, 1.5,  1.2, 'throw', -1],
      [21.50, 4.3,  3.5, 'pickup', 1],
      [21.85, 4.2,  3.4, 'catch', -1],
      [23.00, 3.2,  2.8, 'throw', -1],
      [23.50, 3.4,  2.8, 'follow',-1],
      [25.40, 4.6,  2.2, 'idle',  -1]
    ],
    B3: [
      [0.0,   8.4, -1.2, 'idle',  -1],
      [3.2,   8.5, -1.0, 'defend',-1],
      [5.2,   8.8, -0.45,'defend',-1],
      [6.85,  8.96,-0.14,'block', -1],
      [7.55,  7.7,  0.15,'catch', -1],
      [8.65,  7.55, 0.10,'throw', -1],
      [9.20,  7.7,  0.05,'follow',-1],
      [13.20, 8.5, -0.4, 'defend',-1],
      [16.20, 8.5,  1.3, 'pickup',-1],
      [16.55, 8.4,  1.2, 'catch', -1],
      [17.70, 6.8,  0.5, 'throw', -1],
      [18.20, 7.0,  0.4, 'follow',-1],
      [21.50, 8.6, -0.2, 'defend',-1],
      [25.40, 8.5, -0.3, 'idle',  -1]
    ],
    B4: [
      [0.0,   8.4,  2.8, 'idle',  -1],
      [3.5,   8.1,  2.5, 'defend',-1],
      [5.30,  7.8,  2.2, 'catch', -1],
      [6.50,  5.8,  2.6, 'throw', -1],
      [7.00,  6.2,  2.8, 'follow',-1],
      [9.60, 12.4,  6.0, 'pickup', 1],
      [9.95, 12.3,  5.9, 'catch', -1],
      [11.00, 9.0,  4.2, 'throw', -1],
      [11.50, 8.8,  4.0, 'follow',-1],
      [16.00, 8.4,  2.6, 'defend',-1],
      [20.80, 9.25, 3.05,'defend',-1],
      [22.55, 9.45, 3.25,'reach', -1],
      [24.00, 8.8,  3.6, 'idle',  -1],
      [25.40, 8.6,  3.4, 'idle',  -1]
    ],
    B5: [
      [0.0,   7.2, -5.0, 'idle',  -1],
      [1.30,  7.0, -5.1, 'idle',  -1],
      [2.70,  1.15,-6.0, 'pickup',-1],
      [3.05,  1.3, -5.9, 'catch', -1],
      [5.10,  3.2, -5.2, 'throw', -1],
      [5.60,  3.6, -5.1, 'follow',-1],
      [9.50,  7.8, -4.4, 'defend',-1],
      [12.20, 7.7, -3.9, 'pickup',-1],
      [12.55, 7.6, -3.9, 'catch', -1],
      [14.00, 6.0, -4.4, 'throw', -1],
      [14.50, 6.3, -4.4, 'follow',-1],
      [18.20, 8.5, -4.3, 'defend',-1],
      [20.00,12.3, -6.1, 'pickup', 1],
      [20.35,12.2, -6.0, 'catch', -1],
      [21.70, 8.2, -5.2, 'throw', -1],
      [22.20, 8.4, -5.0, 'follow',-1],
      [25.40, 8.4, -4.4, 'idle',  -1]
    ]
  };

  // Keyframes after time-skip (t >= CUT_T): climax & victory celebration
  const TRACKS_POST = {
    T1: [
      [25.3, -4.2,  3.6, 'idle',      1],
      [26.70,-2.4,  3.4, 'throw',     1],
      [27.20,-2.3,  3.3, 'follow',    1],
      [28.60,-2.2,  3.2, 'idle',      1],
      [28.95,-2.1,  3.1, 'celebrate', 1],
      [32.0, -2.0,  2.9, 'celebrate', 1]
    ],
    T2: [
      [25.3, -5.6, -2.6, 'idle',      1],
      [27.4, -3.2, -2.5, 'idle',      1],
      [28.6, -2.9, -2.4, 'idle',      1],
      [28.95,-2.8, -2.3, 'celebrate', 1],
      [32.0, -2.5, -2.1, 'celebrate', 1]
    ],
    T3: [
      [25.3, -4.6, -0.6, 'idle',      1],
      [27.15,-0.68,-0.3, 'brake',     1],
      [27.35,-0.68,-0.3, 'throw',     1],
      [28.15,-0.9, -0.25,'follow',    1],
      [28.85,-1.0, -0.2, 'celebrate', 1],
      [32.0, -1.1, -0.2, 'celebrate', 1]
    ],
    T4: [
      [25.3, -8.2, -1.8, 'defend',    1],
      [28.5, -7.4, -1.5, 'idle',      1],
      [28.95,-6.6, -1.2, 'celebrate', 1],
      [32.0, -5.8, -1.0, 'celebrate', 1]
    ],
    T5: [
      [25.3, -8.4,  3.9, 'defend',    1],
      [28.5, -7.6,  3.4, 'idle',      1],
      [28.95,-6.7,  2.8, 'celebrate', 1],
      [32.0, -5.8,  2.4, 'celebrate', 1]
    ],
    B1: [
      [25.3,  3.8, -2.8, 'defend',   -1],
      [26.50, 3.6, -2.6, 'throw',    -1],
      [27.00, 3.9, -2.5, 'follow',   -1],
      [28.50, 5.2, -2.1, 'defend',   -1],
      [29.10, 5.4, -2.0, 'deflated', -1],
      [32.0,  5.6, -1.9, 'deflated', -1]
    ],
    B2: [
      [25.3,  4.8,  2.5, 'defend',   -1],
      [28.5,  6.4,  2.0, 'defend',   -1],
      [29.1,  6.6,  2.0, 'deflated', -1],
      [32.0,  6.7,  2.0, 'deflated', -1]
    ],
    B3: [
      [25.3,  8.7, -0.7, 'defend',   -1],
      [27.2,  8.8, -1.45,'defend',   -1],
      [28.65, 9.1, -1.25,'reach',    -1],
      [29.2,  8.7, -1.1, 'deflated', -1],
      [32.0,  8.5, -1.0, 'deflated', -1]
    ],
    B4: [
      [25.3,  8.5,  2.1, 'defend',   -1],
      [28.4,  8.9,  1.65,'defend',   -1],
      [29.1,  8.6,  1.8, 'deflated', -1],
      [32.0,  8.4,  1.9, 'deflated', -1]
    ],
    B5: [
      [25.3,  7.6, -3.8, 'idle',     -1],
      [28.5,  7.9, -3.2, 'defend',   -1],
      [29.1,  7.8, -3.1, 'deflated', -1],
      [32.0,  7.7, -3.0, 'deflated', -1]
    ]
  };

  // 6 Sponge balls: physically continuous tracks (pre-cut & post-cut)
  // Opening setup: Turkuaz's 3 balls just behind center line on Turkuaz's RIGHT (+y: 4.5, 5.3, 6.1)
  // Bordo's 3 balls just behind center line on Bordo's RIGHT (-y: -4.5, -5.3, -6.1) -> diagonally opposite!
  const BALL_TRACKS_PRE = [
    // Ball 0 (Hero A: T2 -> B3 block -> B3->B1 pass -> C0 collapses -> T2 picks up & throws)
    [
      { type: 'ground',  t0: 0.00, t1: 2.20, x0: -0.85, y0: 4.5, x1: -0.85, y1: 4.5 },
      { type: 'pickup',  t0: 2.20, t1: 2.55, x0: -0.85, y0: 4.5, holder: 'T2' },
      { type: 'held',    t0: 2.55, t1: 5.50, holder: 'T2' },
      { type: 'air',     t0: 5.50, t1: 6.85, from: { holder: 'T2' }, to: { x: 8.96, y: -0.14, z: 1.05 }, peakZ: 2.55, isThrow: true },
      { type: 'rebound', t0: 6.85, t1: 7.55, from: { x: 8.96, y: -0.14, z: 1.05 }, to: { holder: 'B3' }, b1: 0.0, b2: 0.0, singleBounce: true },
      { type: 'held',    t0: 7.55, t1: 8.70, holder: 'B3' },
      { type: 'air',     t0: 8.70, t1: 9.55, from: { holder: 'B3' }, to: { holder: 'B1' }, peakZ: 2.05, isThrow: false },
      { type: 'held',    t0: 9.55, t1: 11.45, holder: 'B1' },
      { type: 'air',     t0: 11.45, t1: 12.85, from: { holder: 'B1' }, to: { x: -11.0, y: -4.6, z: 0.48 }, peakZ: 2.75, isThrow: true },
      { type: 'rebound', t0: 12.85, t1: 14.30, from: { x: -11.0, y: -4.6, z: 0.48 }, to: { x: -7.4, y: -2.5, z: 0.22 }, b1: 0.92, b2: 0.30 },
      { type: 'ground',  t0: 14.30, t1: 16.50, x0: -7.4, y0: -2.5, x1: -7.4, y1: -2.5 },
      { type: 'pickup',  t0: 16.50, t1: 16.85, x0: -7.4, y0: -2.5, holder: 'T2' },
      { type: 'held',    t0: 16.85, t1: 18.20, holder: 'T2' },
      { type: 'air',     t0: 18.20, t1: 19.60, from: { holder: 'T2' }, to: { x: 8.8, y: -3.2, z: 0.42 }, peakZ: 2.45, isThrow: true },
      { type: 'rebound', t0: 19.60, t1: 21.30, from: { x: 8.8, y: -3.2, z: 0.42 }, to: { x: 12.6, y: -2.4, z: 0.22 }, b1: 0.72, b2: 0.24 },
      { type: 'ground',  t0: 21.30, t1: 25.40, x0: 12.6, y0: -2.4, x1: 12.6, y1: -2.4 }
    ],
    // Ball 1 (Hero B: T1 -> corner -> B4->B2 -> Turkuaz -> T3->T1 pass -> C5 collapses)
    [
      { type: 'ground',  t0: 0.00, t1: 2.40, x0: -0.85, y0: 5.3, x1: -0.85, y1: 5.3 },
      { type: 'pickup',  t0: 2.40, t1: 2.75, x0: -0.85, y0: 5.3, holder: 'T1' },
      { type: 'held',    t0: 2.75, t1: 4.30, holder: 'T1' },
      { type: 'air',     t0: 4.30, t1: 5.45, from: { holder: 'T1' }, to: { x: 8.8, y: 5.0, z: 0.38 }, peakZ: 2.35, isThrow: true },
      { type: 'rebound', t0: 5.45, t1: 7.20, from: { x: 8.8, y: 5.0, z: 0.38 }, to: { x: 12.7, y: 6.2, z: 0.22 }, b1: 0.68, b2: 0.22 },
      { type: 'ground',  t0: 7.20, t1: 9.60, x0: 12.7, y0: 6.2, x1: 12.7, y1: 6.2 },
      { type: 'pickup',  t0: 9.60, t1: 9.95, x0: 12.7, y0: 6.2, holder: 'B4' },
      { type: 'held',    t0: 9.95, t1: 11.10, holder: 'B4' },
      { type: 'air',     t0: 11.10, t1: 12.10, from: { holder: 'B4' }, to: { holder: 'B2' }, peakZ: 1.90, isThrow: false },
      { type: 'held',    t0: 12.10, t1: 13.80, holder: 'B2' },
      { type: 'air',     t0: 13.80, t1: 15.10, from: { holder: 'B2' }, to: { x: -7.0, y: 2.0, z: 0.36 }, peakZ: 2.30, isThrow: true },
      { type: 'rebound', t0: 15.10, t1: 16.50, from: { x: -7.0, y: 2.0, z: 0.36 }, to: { x: -5.6, y: 1.4, z: 0.22 }, b1: 0.60, b2: 0.20 },
      { type: 'ground',  t0: 16.50, t1: 18.60, x0: -5.6, y0: 1.4, x1: -5.6, y1: 1.4 },
      { type: 'pickup',  t0: 18.60, t1: 18.95, x0: -5.6, y0: 1.4, holder: 'T3' },
      { type: 'held',    t0: 18.95, t1: 19.90, holder: 'T3' },
      { type: 'air',     t0: 19.90, t1: 20.75, from: { holder: 'T3' }, to: { holder: 'T1' }, peakZ: 2.00, isThrow: false },
      { type: 'held',    t0: 20.75, t1: 21.25, holder: 'T1' },
      { type: 'air',     t0: 21.25, t1: 22.55, from: { holder: 'T1' }, to: { x: 11.0, y: 4.6, z: 0.48 }, peakZ: 2.65, isThrow: true },
      { type: 'rebound', t0: 22.55, t1: 24.40, from: { x: 11.0, y: 4.6, z: 0.48 }, to: { x: 8.2, y: 5.6, z: 0.22 }, b1: 0.85, b2: 0.26 },
      { type: 'ground',  t0: 24.40, t1: 25.40, x0: 8.2, y0: 5.6, x1: 8.2, y1: 5.6 }
    ],
    // Ball 2 (Turkuaz 3rd opening ball: T3 -> B5 -> B1 -> Turkuaz back wall)
    [
      { type: 'ground',  t0: 0.00, t1: 2.60, x0: -0.85, y0: 6.1, x1: -0.85, y1: 6.1 },
      { type: 'pickup',  t0: 2.60, t1: 2.95, x0: -0.85, y0: 6.1, holder: 'T3' },
      { type: 'held',    t0: 2.95, t1: 6.20, holder: 'T3' },
      { type: 'air',     t0: 6.20, t1: 7.40, from: { holder: 'T3' }, to: { x: 5.8, y: -3.0, z: 0.36 }, peakZ: 2.20, isThrow: true },
      { type: 'rebound', t0: 7.40, t1: 8.90, from: { x: 5.8, y: -3.0, z: 0.36 }, to: { x: 7.4, y: -3.8, z: 0.22 }, b1: 0.62, b2: 0.20 },
      { type: 'ground',  t0: 8.90, t1: 12.20, x0: 7.4, y0: -3.8, x1: 7.4, y1: -3.8 },
      { type: 'pickup',  t0: 12.20, t1: 12.55, x0: 7.4, y0: -3.8, holder: 'B5' },
      { type: 'held',    t0: 12.55, t1: 14.10, holder: 'B5' },
      { type: 'air',     t0: 14.10, t1: 15.10, from: { holder: 'B5' }, to: { holder: 'B1' }, peakZ: 1.90, isThrow: false },
      { type: 'held',    t0: 15.10, t1: 16.40, holder: 'B1' },
      { type: 'air',     t0: 16.40, t1: 17.75, from: { holder: 'B1' }, to: { x: -8.2, y: 3.4, z: 0.40 }, peakZ: 2.40, isThrow: true },
      { type: 'rebound', t0: 17.75, t1: 19.40, from: { x: -8.2, y: 3.4, z: 0.40 }, to: { x: -12.6, y: 2.4, z: 0.22 }, b1: 0.72, b2: 0.24 },
      { type: 'ground',  t0: 19.40, t1: 25.40, x0: -12.6, y0: 2.4, x1: -12.6, y1: 2.4 }
    ],
    // Ball 3 (Bordo 1st opening ball: B1 -> T4 -> T3 -> B3 -> B2 -> Turkuaz mid-left)
    [
      { type: 'ground',  t0: 0.00, t1: 2.30, x0: 0.85, y0: -4.5, x1: 0.85, y1: -4.5 },
      { type: 'pickup',  t0: 2.30, t1: 2.65, x0: 0.85, y0: -4.5, holder: 'B1' },
      { type: 'held',    t0: 2.65, t1: 4.00, holder: 'B1' },
      { type: 'air',     t0: 4.00, t1: 5.30, from: { holder: 'B1' }, to: { x: -7.4, y: -4.2, z: 0.40 }, peakZ: 2.40, isThrow: true },
      { type: 'rebound', t0: 5.30, t1: 6.80, from: { x: -7.4, y: -4.2, z: 0.40 }, to: { x: -9.4, y: -5.8, z: 0.22 }, b1: 0.65, b2: 0.22 },
      { type: 'ground',  t0: 6.80, t1: 9.80, x0: -9.4, y0: -5.8, x1: -9.4, y1: -5.8 },
      { type: 'pickup',  t0: 9.80, t1: 10.15, x0: -9.4, y0: -5.8, holder: 'T4' },
      { type: 'held',    t0: 10.15, t1: 11.20, holder: 'T4' },
      { type: 'air',     t0: 11.20, t1: 12.10, from: { holder: 'T4' }, to: { holder: 'T3' }, peakZ: 1.85, isThrow: false },
      { type: 'held',    t0: 12.10, t1: 13.40, holder: 'T3' },
      { type: 'air',     t0: 13.40, t1: 14.70, from: { holder: 'T3' }, to: { x: 6.8, y: 0.8, z: 0.40 }, peakZ: 2.35, isThrow: true },
      { type: 'rebound', t0: 14.70, t1: 16.20, from: { x: 6.8, y: 0.8, z: 0.40 }, to: { x: 8.2, y: 1.4, z: 0.22 }, b1: 0.64, b2: 0.20 },
      { type: 'pickup',  t0: 16.20, t1: 16.55, x0: 8.2, y0: 1.4, holder: 'B3' },
      { type: 'held',    t0: 16.55, t1: 17.80, holder: 'B3' },
      { type: 'air',     t0: 17.80, t1: 18.80, from: { holder: 'B3' }, to: { holder: 'B2' }, peakZ: 1.90, isThrow: false },
      { type: 'held',    t0: 18.80, t1: 20.10, holder: 'B2' },
      { type: 'air',     t0: 20.10, t1: 21.45, from: { holder: 'B2' }, to: { x: -7.6, y: 0.6, z: 0.40 }, peakZ: 2.35, isThrow: true },
      { type: 'rebound', t0: 21.45, t1: 23.10, from: { x: -7.6, y: 0.6, z: 0.40 }, to: { x: -10.2, y: 1.8, z: 0.22 }, b1: 0.70, b2: 0.22 },
      { type: 'ground',  t0: 23.10, t1: 25.40, x0: -10.2, y0: 1.8, x1: -10.2, y1: 1.8 }
    ],
    // Ball 4 (Bordo 2nd opening ball: B2 -> B4 -> T5 -> T1 -> B2 -> Turkuaz)
    [
      { type: 'ground',  t0: 0.00, t1: 2.50, x0: 0.85, y0: -5.3, x1: 0.85, y1: -5.3 },
      { type: 'pickup',  t0: 2.50, t1: 2.85, x0: 0.85, y0: -5.3, holder: 'B2' },
      { type: 'held',    t0: 2.85, t1: 4.40, holder: 'B2' },
      { type: 'air',     t0: 4.40, t1: 5.30, from: { holder: 'B2' }, to: { holder: 'B4' }, peakZ: 1.95, isThrow: false },
      { type: 'held',    t0: 5.30, t1: 6.60, holder: 'B4' },
      { type: 'air',     t0: 6.60, t1: 7.90, from: { holder: 'B4' }, to: { x: -7.2, y: 4.4, z: 0.40 }, peakZ: 2.40, isThrow: true },
      { type: 'rebound', t0: 7.90, t1: 9.30, from: { x: -7.2, y: 4.4, z: 0.40 }, to: { x: -9.2, y: 5.2, z: 0.22 }, b1: 0.64, b2: 0.20 },
      { type: 'pickup',  t0: 9.30, t1: 9.65, x0: -9.2, y0: 5.2, holder: 'T5' },
      { type: 'held',    t0: 9.65, t1: 10.80, holder: 'T5' },
      { type: 'air',     t0: 10.80, t1: 11.75, from: { holder: 'T5' }, to: { holder: 'T1' }, peakZ: 1.90, isThrow: false },
      { type: 'held',    t0: 11.75, t1: 13.60, holder: 'T1' },
      { type: 'air',     t0: 13.60, t1: 14.95, from: { holder: 'T1' }, to: { x: 6.2, y: 3.2, z: 0.40 }, peakZ: 2.30, isThrow: true },
      { type: 'rebound', t0: 14.95, t1: 16.50, from: { x: 6.2, y: 3.2, z: 0.40 }, to: { x: 4.4, y: 3.6, z: 0.22 }, b1: 0.60, b2: 0.18 },
      { type: 'ground',  t0: 16.50, t1: 21.50, x0: 4.4, y0: 3.6, x1: 4.4, y1: 3.6 },
      { type: 'pickup',  t0: 21.50, t1: 21.85, x0: 4.4, y0: 3.6, holder: 'B2' },
      { type: 'held',    t0: 21.85, t1: 23.10, holder: 'B2' },
      { type: 'air',     t0: 23.10, t1: 24.30, from: { holder: 'B2' }, to: { x: -6.2, y: 3.0, z: 0.40 }, peakZ: 2.30, isThrow: true },
      { type: 'rebound', t0: 24.30, t1: 25.40, from: { x: -6.2, y: 3.0, z: 0.40 }, to: { x: -8.4, y: 3.6, z: 0.22 }, b1: 0.58, b2: 0.18 }
    ],
    // Ball 5 (Bordo 3rd opening ball: B5 -> Turkuaz back wall -> T2 -> Bordo corner -> B5 -> B1)
    [
      { type: 'ground',  t0: 0.00, t1: 2.70, x0: 0.85, y0: -6.1, x1: 0.85, y1: -6.1 },
      { type: 'pickup',  t0: 2.70, t1: 3.05, x0: 0.85, y0: -6.1, holder: 'B5' },
      { type: 'held',    t0: 3.05, t1: 5.20, holder: 'B5' },
      { type: 'air',     t0: 5.20, t1: 6.60, from: { holder: 'B5' }, to: { x: -9.2, y: -2.4, z: 0.40 }, peakZ: 2.45, isThrow: true },
      { type: 'rebound', t0: 6.60, t1: 8.20, from: { x: -9.2, y: -2.4, z: 0.40 }, to: { x: -12.6, y: -2.5, z: 0.22 }, b1: 0.72, b2: 0.24 },
      { type: 'ground',  t0: 8.20, t1: 10.20, x0: -12.6, y0: -2.5, x1: -12.6, y1: -2.5 },
      { type: 'pickup',  t0: 10.20, t1: 10.55, x0: -12.6, y0: -2.5, holder: 'T2' },
      { type: 'held',    t0: 10.55, t1: 12.10, holder: 'T2' },
      { type: 'air',     t0: 12.10, t1: 13.45, from: { holder: 'T2' }, to: { x: 8.4, y: -4.2, z: 0.40 }, peakZ: 2.35, isThrow: true },
      { type: 'rebound', t0: 13.45, t1: 15.20, from: { x: 8.4, y: -4.2, z: 0.40 }, to: { x: 12.7, y: -6.2, z: 0.22 }, b1: 0.72, b2: 0.24 },
      { type: 'ground',  t0: 15.20, t1: 20.00, x0: 12.7, y0: -6.2, x1: 12.7, y1: -6.2 },
      { type: 'pickup',  t0: 20.00, t1: 20.35, x0: 12.7, y0: -6.2, holder: 'B5' },
      { type: 'held',    t0: 20.35, t1: 21.80, holder: 'B5' },
      { type: 'air',     t0: 21.80, t1: 22.80, from: { holder: 'B5' }, to: { holder: 'B1' }, peakZ: 1.95, isThrow: false },
      { type: 'held',    t0: 22.80, t1: 25.40, holder: 'B1' }
    ]
  ];

  // Post-cut (t >= CUT_T = 25.4) 6-ball tracks through climax & victory
  const BALL_TRACKS_POST = [
    // Ball 0 (Winning shot: T3 -> C4 collapses at 28.65!)
    [
      { type: 'held',    t0: 25.40, t1: 27.40, holder: 'T3' },
      { type: 'air',     t0: 27.40, t1: 28.65, from: { holder: 'T3' }, to: { x: 11.0, y: 0.0, z: 0.48 }, peakZ: 2.50, isThrow: true },
      { type: 'rebound', t0: 28.65, t1: 30.40, from: { x: 11.0, y: 0.0, z: 0.48 }, to: { x: 8.2, y: 1.55, z: 0.22 }, b1: 0.90, b2: 0.28 },
      { type: 'ground',  t0: 30.40, t1: 32.00, x0: 8.2, y0: 1.55, x1: 8.2, y1: 1.55 }
    ],
    // Ball 1 (T1 background throw)
    [
      { type: 'held',    t0: 25.40, t1: 26.80, holder: 'T1' },
      { type: 'air',     t0: 26.80, t1: 28.10, from: { holder: 'T1' }, to: { x: 7.4, y: 2.8, z: 0.40 }, peakZ: 2.20, isThrow: true },
      { type: 'rebound', t0: 28.10, t1: 29.70, from: { x: 7.4, y: 2.8, z: 0.40 }, to: { x: 10.2, y: 3.1, z: 0.22 }, b1: 0.62, b2: 0.20 },
      { type: 'ground',  t0: 29.70, t1: 32.00, x0: 10.2, y0: 3.1, x1: 10.2, y1: 3.1 }
    ],
    // Ball 2 (B1 background throw before final whistle)
    [
      { type: 'held',    t0: 25.40, t1: 26.60, holder: 'B1' },
      { type: 'air',     t0: 26.60, t1: 27.95, from: { holder: 'B1' }, to: { x: -6.8, y: -1.8, z: 0.40 }, peakZ: 2.30, isThrow: true },
      { type: 'rebound', t0: 27.95, t1: 29.50, from: { x: -6.8, y: -1.8, z: 0.40 }, to: { x: -9.2, y: -1.4, z: 0.22 }, b1: 0.60, b2: 0.18 },
      { type: 'ground',  t0: 29.50, t1: 32.00, x0: -9.2, y0: -1.4, x1: -9.2, y1: -1.4 }
    ],
    // Ball 3 (Resting near Turkuaz back wall)
    [
      { type: 'ground',  t0: 25.40, t1: 32.00, x0: -12.4, y0: 2.6, x1: -12.4, y1: 2.6 }
    ],
    // Ball 4 (Held by B2, dropped gently when Bordo loses at 28.9)
    [
      { type: 'held',    t0: 25.40, t1: 28.90, holder: 'B2' },
      { type: 'rebound', t0: 28.90, t1: 29.60, from: { holder: 'B2' }, to: { x: 6.9, y: 2.35, z: 0.22 }, b1: 0.26, b2: 0.08 },
      { type: 'ground',  t0: 29.60, t1: 32.00, x0: 6.9, y0: 2.35, x1: 6.9, y1: 2.35 }
    ],
    // Ball 5 (Resting near Bordo far sideline)
    [
      { type: 'ground',  t0: 25.40, t1: 32.00, x0: 12.2, y0: -6.1, x1: 12.2, y1: -6.1 }
    ]
  ];

  // Precomputed deterministic confetti seeds
  const CONFETTI_SEEDS = [];
  for (let i = 0; i < 68; i++) {
    const s1 = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
    const r1 = s1 - Math.floor(s1);
    const s2 = Math.sin(i * 78.233 + 1.913) * 24634.6345;
    const r2 = s2 - Math.floor(s2);
    const s3 = Math.sin(i * 39.425 + 9.217) * 19384.2193;
    const r3 = s3 - Math.floor(s3);
    const palette = ['#0B9E9E', '#38BDF8', '#F59E0B', '#FB7185', '#FFFFFF', '#34D399'];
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

  // Math helpers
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
    // Gently slow playback near key athletic moments so they read crisply
    const peaks = [
      { c: 6.85,  w: 0.42, dip: 0.26 }, // Bordo block
      { c: 12.85, w: 0.45, dip: 0.28 }, // First Turkuaz castle falls
      { c: 18.40, w: 0.42, dip: 0.16 }, // Turkuaz castle rebuilt
      { c: 22.55, w: 0.45, dip: 0.28 }, // Bordo bottom castle falls
      { c: 28.65, w: 0.55, dip: 0.34 }  // Winning castle falls
    ];
    let rate = 1.0;
    for (let i = 0; i < peaks.length; i++) {
      const d = (t - peaks[i].c) / peaks[i].w;
      rate -= peaks[i].dip * Math.exp(-d * d);
    }
    return clamp(rate, 0.62, 1.0);
  }

  // Enforce court rules analytically: never cross center line, never step inside any protection circle
  function enforceCourtRules(x, y, team) {
    let cx = clamp(x, -13.25, 13.25);
    let cy = clamp(y, -6.9, 6.9);
    if (team === 'tq') {
      cx = Math.min(cx, -0.58);
    } else {
      cx = Math.max(cx, 0.58);
    }
    for (let i = 0; i < CASTLE_DEFS.length; i++) {
      const h = CASTLE_DEFS[i];
      const dx = cx - h.x;
      const dy = cy - h.y;
      const dist = Math.hypot(dx, dy);
      if (dist < MIN_HOOP_DIST) {
        const ang = dist > 0.001 ? Math.atan2(dy, dx) : (team === 'tq' ? 0 : Math.PI);
        cx = h.x + Math.cos(ang) * MIN_HOOP_DIST;
        cy = h.y + Math.sin(ang) * MIN_HOOP_DIST;
      }
    }
    return { x: cx, y: cy };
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

    const safe = enforceCourtRules(x, y, meta.team);
    const speed = Math.hypot(vx, vy);

    // Exact Mushroom Ball stepping cadence (pure smooth f(t), zero jitter at 1/120s)
    const pIdx = (meta.team === 'bd' ? 5 : 0) + (meta.num - 1);
    const walkPhase = t * 11.2 + pIdx * 1.37;

    // Celebration hop (preserved on jumpZ for getHandWorld)
    let jumpZ = 0;
    if (pose === 'celebrate') {
      const hop = Math.abs(Math.sin((t - 28.85) * 5.6 + meta.num * 0.85));
      jumpZ = hop * 0.42;
    } else if (pose === 'block') {
      jumpZ = 0.06;
    }

    // Smooth visual jump height (Mushroom Ball parabolic celebration hops + smooth block/reach lift)
    const rawHop = (t - 28.85) * 1.9 + meta.num * 0.27;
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
      t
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

  function evalBallTrack(segments, t, playerMap, ballId) {
    function handOf(id, atT) {
      const meta = PLAYER_META.find(m => m.id === id);
      const p = Math.abs(atT - t) < 0.0001 ? playerMap[id] : evalPlayerAt(meta, atT);
      return getHandWorld(p);
    }

    function resolveEndpoint(ep, atT) {
      if (ep.holder) return handOf(ep.holder, atT);
      return { x: ep.x, y: ep.y, z: ep.z };
    }

    let seg = segments[segments.length - 1];
    for (let i = 0; i < segments.length; i++) {
      if (t >= segments[i].t0 && t <= segments[i].t1) {
        seg = segments[i];
        break;
      }
    }
    if (t < segments[0].t0) seg = segments[0];

    const dt = Math.max(0.0001, seg.t1 - seg.t0);
    const u = clamp((t - seg.t0) / dt, 0, 1);

    let x = 0, y = 0, z = 0.22, state = 'ground', isThrow = false;
    const trail = [];

    if (seg.type === 'ground') {
      const s = smoothstep(u);
      x = lerp(seg.x0, seg.x1, s);
      y = lerp(seg.y0, seg.y1, s);
      z = 0.22;
      state = 'ground';
    } else if (seg.type === 'pickup') {
      const h1 = handOf(seg.holder, seg.t1);
      const s = smoothstep(u);
      x = lerp(seg.x0, h1.x, s);
      y = lerp(seg.y0, h1.y, s);
      z = lerp(0.22, h1.z, s);
      state = 'held';
    } else if (seg.type === 'held') {
      const h = handOf(seg.holder, t);
      x = h.x; y = h.y; z = h.z;
      state = 'held';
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
      if (seg.singleBounce) {
        // Deflection off blocker -> single crisp floor bounce -> into catcher's hands
        x = lerp(p0.x, p1.x, u);
        y = lerp(p0.y, p1.y, u);
        if (u < 0.52) {
          const b = u / 0.52;
          z = lerp(p0.z, 0.22, b * b);
        } else {
          const b = (u - 0.52) / 0.48;
          z = lerp(0.22, p1.z, Math.sin(b * Math.PI * 0.5));
        }
        state = 'bounce';
      } else {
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
    }

    return {
      id: ballId,
      x,
      y,
      z,
      state,
      isThrow,
      trail,
      spin: t * (state === 'air' ? 11.5 : state === 'bounce' ? 7.0 : 1.2) + ballId * 1.3
    };
  }

  function evalBalls(t, playerMap) {
    const tracks = t < CUT_T ? BALL_TRACKS_PRE : BALL_TRACKS_POST;
    const balls = [];
    for (let i = 0; i < tracks.length; i++) {
      balls.push(evalBallTrack(tracks[i], t, playerMap, i));
    }
    return balls;
  }

  function evalTeacher(t, focusX) {
    // Adult PE teacher standing outside far sideline aligned with center line (x = 0, y = -8.15)
    const whistling = (t >= 0.45 && t <= 1.65) || t >= 28.65;
    const lookDir = clamp(focusX / 9.0, -1, 1);
    const wave = Math.sin(t * 2.2) * 0.5 + Math.sin(t * 1.1 + 0.8) * 0.5;
    return {
      x: 0.0,
      y: -8.15,
      lookDir,
      whistling,
      isFinale: t >= 28.65,
      wave,
      t
    };
  }

  // 3. BADGES & STATUS (plain Turkish string literals)
  function evalBadge(t, players, castles) {
    // Only ONE badge at a time
    function popAlphaScale(t0, t1) {
      const fadeIn = clamp((t - t0) / 0.2, 0, 1);
      const fadeOut = clamp((t1 - t) / 0.22, 0, 1);
      return {
        alpha: Math.min(fadeIn, fadeOut),
        scale: 0.72 + 0.28 * easeOutBack(clamp((t - t0) / 0.26, 0, 1))
      };
    }

    if (t >= 0.50 && t <= 1.95) {
      const p = popAlphaScale(0.50, 1.95);
      return {
        text: T('basla'),
        mode: 'center',
        accent: '#0B9E9E',
        alpha: p.alpha,
        scale: p.scale
      };
    }
    if (t >= 4.10 && t <= 5.30) {
      const p = popAlphaScale(4.10, 5.30);
      const t2 = players.T2;
      return {
        text: T('cizgiB'),
        mode: 'world',
        wx: t2.x + 0.4,
        wy: t2.y,
        wz: 2.35,
        accent: '#D97706',
        alpha: p.alpha,
        scale: p.scale
      };
    }
    if (t >= 6.85 && t <= 8.25) {
      const p = popAlphaScale(6.85, 8.25);
      const b3 = players.B3;
      return {
        text: T('kurtardi'),
        mode: 'world',
        wx: b3.x - 0.2,
        wy: b3.y,
        wz: 2.4,
        accent: '#9B1D42',
        alpha: p.alpha,
        scale: p.scale
      };
    }
    if (t >= 8.80 && t <= 9.95) {
      const p = popAlphaScale(8.80, 9.95);
      return {
        text: T('pasB'),
        mode: 'world',
        wx: 5.8,
        wy: -1.8,
        wz: 2.55,
        accent: '#9B1D42',
        alpha: p.alpha,
        scale: p.scale
      };
    }
    if (t >= 12.85 && t <= 14.25) {
      const p = popAlphaScale(12.85, 14.25);
      const c0 = castles[0];
      return {
        text: T('yikildi'),
        mode: 'world',
        wx: c0.x + 0.5,
        wy: c0.y,
        wz: 2.15,
        accent: '#9B1D42',
        alpha: p.alpha,
        scale: p.scale
      };
    }
    if (t >= 18.35 && t <= 19.80) {
      const p = popAlphaScale(18.35, 19.80);
      const c0 = castles[0];
      return {
        text: T('yenidenB'),
        mode: 'world',
        wx: c0.x + 0.7,
        wy: c0.y,
        wz: 2.25,
        accent: '#0B9E9E',
        alpha: p.alpha,
        scale: p.scale
      };
    }
    if (t >= 20.00 && t <= 21.05) {
      const p = popAlphaScale(20.00, 21.05);
      return {
        text: T('pasB'),
        mode: 'world',
        wx: -2.6,
        wy: 2.2,
        wz: 2.45,
        accent: '#0B9E9E',
        alpha: p.alpha,
        scale: p.scale
      };
    }
    if (t >= 22.55 && t <= 23.95) {
      const p = popAlphaScale(22.55, 23.95);
      const c5 = castles[5];
      return {
        text: T('yikildi'),
        mode: 'world',
        wx: c5.x - 0.5,
        wy: c5.y,
        wz: 2.15,
        accent: '#0B9E9E',
        alpha: p.alpha,
        scale: p.scale
      };
    }
    if (t >= 24.35 && t <= 26.25) {
      const p = popAlphaScale(24.35, 26.25);
      return {
        text: T('sonra'),
        mode: 'center',
        accent: '#4B5563',
        alpha: p.alpha,
        scale: p.scale
      };
    }
    if (t >= 28.90 && t <= 32.0) {
      const p = popAlphaScale(28.90, 32.3);
      return {
        text: T('kazandi'),
        mode: 'center',
        accent: '#0B9E9E',
        victory: true,
        alpha: p.alpha,
        scale: p.scale
      };
    }
    return null;
  }

  function evalStatusAndRule(t) {
    let ruleIdx = 0;
    let text = T('dn')[0];

    if (t < 3.2) {
      ruleIdx = 0;
      text = T('dn')[0];
    } else if (t < 5.6) {
      ruleIdx = 1;
      text = T('dn')[1];
    } else if (t < 8.7) {
      ruleIdx = 1;
      text = T('dn')[2];
    } else if (t < 11.4) {
      ruleIdx = 2;
      text = T('dn')[3];
    } else if (t < 14.3) {
      ruleIdx = 2;
      text = T('dn')[4];
    } else if (t < 18.4) {
      ruleIdx = 3;
      text = T('dn')[5];
    } else if (t < 20.8) {
      ruleIdx = 3;
      text = T('dn')[6];
    } else if (t < 24.2) {
      ruleIdx = 3;
      text = T('dn')[7];
    } else if (t < 26.4) {
      ruleIdx = 3;
      text = T('dn')[8];
    } else if (t < 28.65) {
      ruleIdx = 4;
      text = T('dn')[9];
    } else {
      ruleIdx = 4;
      text = T('dn')[10];
    }

    return { ruleIdx, statusText: text };
  }

  // 4. PURE STATE COMPUTATION
  function computeState(tRaw) {
    const t = clamp(tRaw, 0, DURATION);

    // Evaluate players
    const playersList = [];
    const playerMap = {};
    for (let i = 0; i < PLAYER_META.length; i++) {
      const p = evalPlayerAt(PLAYER_META[i], t);
      playersList.push(p);
      playerMap[p.id] = p;
    }

    // Evaluate 6-hoop castles (hits, collapse, and C0's rebuild at 14.4..18.4)
    // C0 (tq top): falls at 12.85, rebuilt by T4 & T5 during 14.4..18.4 -> standing again at 18.4!
    // C2 (tq bot): down after time-skip CUT_T (25.4) so match stands 2 : 1
    // C5 (bd bot): falls at 22.55 (stays down after CUT_T)
    // C3 (bd top): down after time-skip CUT_T (25.4) -> Bordo has 2 down, 1 standing
    // C4 (bd mid): falls at 28.65 -> all 3 Bordo castles down simultaneously -> Turkuaz wins!
    const castles = CASTLE_DEFS.map(def => ({
      id: def.id,
      team: def.team,
      x: def.x,
      y: def.y,
      standing: true,
      fallProg: 0,
      rebuildProg: -1, // -1 = not rebuilding; 0..1 = rebuilding step-by-step
      fallDirX: def.team === 'tq' ? -1 : 1,
      fallDirY: 0.25,
      hitAgo: -1,
      rebuiltAgo: -1
    }));

    function applyFall(idx, hitT, dirX, dirY, instant) {
      const c = castles[idx];
      if (t >= hitT) {
        c.standing = false;
        c.fallDirX = dirX;
        c.fallDirY = dirY;
        if (instant) {
          c.fallProg = 1.0;
          c.hitAgo = -1;
        } else {
          const dt = t - hitT;
          c.fallProg = easeOutBounce(clamp(dt / 0.62, 0, 1));
          c.hitAgo = dt;
        }
      }
    }

    // C0: hit at 12.85, then rebuilt during 14.40..18.40
    if (t >= 12.85 && t < 18.40) {
      applyFall(0, 12.85, -0.92, -0.39, false);
      if (t >= 14.40) {
        castles[0].rebuildProg = clamp((t - 14.40) / 4.0, 0, 1);
      }
    } else if (t >= 18.40) {
      castles[0].standing = true;
      castles[0].fallProg = 0;
      castles[0].rebuildProg = -1;
      castles[0].rebuiltAgo = t - 18.40;
    }

    applyFall(5, 22.55,  0.94,  0.34, false);
    applyFall(2, CUT_T, -0.90,  0.42, true);
    applyFall(3, CUT_T,  0.90, -0.44, true);
    applyFall(4, 28.65,  0.96,  0.28, false);

    let kaleTq = 0;
    let kaleBd = 0;
    for (let i = 0; i < castles.length; i++) {
      if (castles[i].standing) {
        if (castles[i].team === 'tq') kaleTq++;
        else kaleBd++;
      }
    }

    const balls = evalBalls(t, playerMap);
    // Focus ball (used for gentle camera & teacher gaze)
    let focusBall = balls[0];
    if (t >= 19.6 && t < CUT_T) focusBall = balls[1];
    let focusX = focusBall.x;
    let focusY = focusBall.y;
    if (t >= 14.25 && t < 19.5) {
      // Gently look toward Turkuaz's top castle during rebuild
      focusX = lerp(focusX, castles[0].x * 0.65, smoothstep((t - 14.25) / 0.6) * (1 - smoothstep((t - 18.8) / 0.7)));
      focusY = lerp(focusY, castles[0].y * 0.55, smoothstep((t - 14.25) / 0.6) * (1 - smoothstep((t - 18.8) / 0.7)));
    }

    const teacher = evalTeacher(t, focusX);
    const { ruleIdx, statusText } = evalStatusAndRule(t);
    const badge = evalBadge(t, playerMap, castles);

    // Subtle visual highlights
    let centerLineGlow = 0;
    if (t >= 3.8 && t <= 5.6) {
      centerLineGlow = Math.sin(clamp((t - 3.8) / 1.8, 0, 1) * Math.PI);
    } else if (t >= 10.5 && t <= 12.0) {
      centerLineGlow = Math.sin(clamp((t - 10.5) / 1.5, 0, 1) * Math.PI) * 0.85;
    } else if (t >= 26.6 && t <= 27.9) {
      centerLineGlow = Math.sin(clamp((t - 26.6) / 1.3, 0, 1) * Math.PI) * 0.75;
    }

    // Highlight protection circle with dashed ring during close defense or rebuild
    let highlightHoopIdx = -1;
    let highlightHoopPulse = 0;
    if (t >= 5.6 && t <= 8.2) {
      highlightHoopIdx = 4;
      highlightHoopPulse = 0.45 + 0.35 * Math.sin(t * 8.0);
    } else if (t >= 20.6 && t <= 23.4) {
      highlightHoopIdx = 5;
      highlightHoopPulse = 0.55 + 0.45 * Math.sin(t * 9.0);
    }

    // Impact, block & rebuild completion effects
    const effects = [];
    if (t >= 6.85 && t <= 7.45) {
      effects.push({
        type: 'block',
        x: 8.96,
        y: -0.14,
        z: 1.05,
        prog: (t - 6.85) / 0.6,
        color: '#9B1D42'
      });
    }
    for (let i = 0; i < castles.length; i++) {
      const c = castles[i];
      if (c.hitAgo >= 0 && c.hitAgo <= 0.85) {
        effects.push({
          type: 'impact',
          x: c.x,
          y: c.y,
          z: 0.45,
          prog: c.hitAgo / 0.85,
          dirX: c.fallDirX,
          dirY: c.fallDirY,
          big: c.id === 4
        });
      }
      if (c.rebuiltAgo >= 0 && c.rebuiltAgo <= 0.9) {
        effects.push({
          type: 'rebuild',
          x: c.x,
          y: c.y,
          z: 0.55,
          prog: c.rebuiltAgo / 0.9,
          color: c.team === 'tq' ? COLORS.tq : COLORS.bd
        });
      }
    }

    // Time-skip veil alpha around CUT_T (25.4)
    let transitionAlpha = 0;
    if (t >= 24.25 && t <= 26.45) {
      if (t < 24.95) {
        transitionAlpha = smoothstep((t - 24.25) / 0.7) * 0.84;
      } else if (t <= 25.75) {
        transitionAlpha = 0.84;
      } else {
        transitionAlpha = (1 - smoothstep((t - 25.75) / 0.7)) * 0.84;
      }
    }

    // Gentle camera tracking — opens full court, keeps BOTH halves, all 6 castles & teacher legible always
    let camPanX = 0;
    let camPanY = 0;
    let camZoom = 1.0;
    if (t >= 2.8 && t < 24.2) {
      const trackWeight = smoothstep((t - 2.8) / 1.4) * (1 - smoothstep((t - 23.4) / 0.8));
      camPanX = clamp(-focusX * 1.35, -16, 16) * trackWeight;
      camPanY = clamp(-focusY * 0.8, -6, 6) * trackWeight;
      camZoom = 1.0 + 0.032 * trackWeight;
    } else if (t >= 26.6) {
      const w = smoothstep((t - 26.6) / 1.2);
      camPanX = clamp(-focusX * 1.05, -14, 14) * w * (1 - smoothstep((t - 28.9) / 1.2));
      camZoom = 1.0 + 0.038 * w * (1 - 0.5 * smoothstep((t - 29.2) / 1.2));
    }

    // Deterministic victory confetti
    const confetti = [];
    if (t >= 28.75) {
      const dt = t - 28.75;
      for (let i = 0; i < CONFETTI_SEEDS.length; i++) {
        const s = CONFETTI_SEEDS[i];
        const py = s.y0 + dt * s.vy + 0.5 * 22 * dt * dt;
        const px = s.x0 + Math.sin(dt * s.swayFreq + s.phase) * s.swayAmp;
        if (py > -20 && py < STAGE_H + 30) {
          confetti.push({
            x: px,
            y: py,
            rot: s.phase + dt * s.rotSpeed,
            w: s.w,
            h: s.h,
            color: s.color,
            alpha: clamp((STAGE_H + 20 - py) / 90, 0, 1) * clamp(dt / 0.35, 0, 1)
          });
        }
      }
    }

    return {
      t,
      ruleIdx,
      statusText,
      kaleTq,
      kaleBd,
      players: playersList,
      playerMap,
      teacher,
      castles,
      balls,
      ball: focusBall,
      badge,
      effects,
      confetti,
      centerLineGlow,
      highlightHoopIdx,
      highlightHoopPulse,
      transitionAlpha,
      // Video için yakın kadraj (sitede kullanılmıyor): window.VIDEO_YAKIN = [büyütme, dikey kaydırma oranı]
      camera: { zoom: camZoom * (window.VIDEO_YAKIN ? window.VIDEO_YAKIN[0] : 1), panX: camPanX, panY: camPanY + (window.VIDEO_YAKIN ? window.VIDEO_YAKIN[1] * STAGE_H : 0) }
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
    ctx.fillStyle = 'rgba(11, 158, 158, 0.12)';
    ctx.fill();

    // Right (Bordo) key
    polyPath([
      proj(  8.2, -2.45, 0),
      proj( 14.0, -2.45, 0),
      proj( 14.0,  2.45, 0),
      proj(  8.2,  2.45, 0)
    ]);
    ctx.fillStyle = 'rgba(155, 29, 66, 0.11)';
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

  function drawFloorHoops(state) {
    // Soft team-tinted protection zone circle around each 6-hoop castle (no-entry zone)
    for (let i = 0; i < state.castles.length; i++) {
      const c = state.castles[i];
      const fillCol = c.team === 'tq' ? 'rgba(11, 158, 158, 0.13)' : 'rgba(155, 29, 66, 0.12)';
      const rimCol  = c.team === 'tq' ? 'rgba(11, 158, 158, 0.42)' : 'rgba(155, 29, 66, 0.40)';

      const pts = [];
      const segs = 36;
      for (let k = 0; k < segs; k++) {
        const a = (k / segs) * Math.PI * 2;
        pts.push(proj(c.x + Math.cos(a) * R_HOOP, c.y + Math.sin(a) * R_HOOP, 0));
      }

      polyPath(pts);
      ctx.fillStyle = fillCol;
      ctx.fill();

      ctx.save();
      polyPath(pts);
      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 2.0;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.restore();

      // Highlighted dashed no-entry ring when defending close to the protection zone
      if (state.highlightHoopIdx === i) {
        const outerPts = [];
        const rOut = R_HOOP + 0.18;
        for (let k = 0; k < segs; k++) {
          const a = (k / segs) * Math.PI * 2;
          outerPts.push(proj(c.x + Math.cos(a) * rOut, c.y + Math.sin(a) * rOut, 0));
        }
        ctx.save();
        polyPath(outerPts);
        ctx.setLineDash([8, 6]);
        ctx.lineDashOffset = -state.t * 24;
        ctx.strokeStyle = `rgba(217, 119, 6, ${0.48 + 0.46 * state.highlightHoopPulse})`;
        ctx.lineWidth = 3.2;
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function draw3DHoop(cx, cy, cz, uVec, vVec, radius, color, tubeW) {
    const segs = 32;
    const pts = [];
    for (let k = 0; k < segs; k++) {
      const th = (k / segs) * Math.PI * 2;
      const ca = Math.cos(th);
      const sa = Math.sin(th);
      const wx = cx + radius * (ca * uVec[0] + sa * vVec[0]);
      const wy = cy + radius * (ca * uVec[1] + sa * vVec[1]);
      const wz = Math.max(0.015, cz + radius * (ca * uVec[2] + sa * vVec[2]));
      pts.push(proj(wx, wy, wz));
    }

    // Contact shadow for hoops lying flat near the floor
    if (cz < 0.14) {
      ctx.save();
      ctx.translate(0, 1.8);
      polyPath(pts);
      ctx.strokeStyle = 'rgba(35, 24, 12, 0.22)';
      ctx.lineWidth = tubeW + 1.8;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // Crisp thin dark outline (#1F2430)
    polyPath(pts);
    ctx.strokeStyle = COLORS.hoopInk;
    ctx.lineWidth = tubeW + 2.3;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Thick vibrant hula-hoop tube body
    polyPath(pts);
    ctx.strokeStyle = color;
    ctx.lineWidth = tubeW;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Subtle specular plastic sheen
    ctx.save();
    ctx.translate(0, -0.75);
    polyPath(pts);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = Math.max(1.2, tubeW * 0.28);
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  function drawCastle(c) {
    // 6-hoop Castleball castle (like a house of cards / Çember logo palette):
    // 1 base hoop flat on floor (team color)
    // + 2 hoops on far side leaning together in an inverted V (/\)
    // + 2 hoops on near side leaning together in an inverted V (/\)
    // + 1 top hoop flat on top of the four leaning hoops
    const R_BASE = 0.44;
    const R_SIDE = 0.47;
    const R_TOP  = 0.43;
    const STAND_BETA = (90 + 23) * Math.PI / 180; // leans inward 23 deg from vertical -> inverted V
    const TOP_Z = 0.03 + 2 * R_SIDE * Math.sin(STAND_BETA); // ~0.90 m

    const baseColor = c.team === 'tq' ? COLORS.tq : COLORS.bd;
    const palOffset = c.id % HOOP_LOGO_COLORS.length;
    const sideColors = [
      HOOP_LOGO_COLORS[(palOffset + 0) % 6],
      HOOP_LOGO_COLORS[(palOffset + 1) % 6],
      HOOP_LOGO_COLORS[(palOffset + 2) % 6],
      HOOP_LOGO_COLORS[(palOffset + 3) % 6]
    ];
    const topColor = HOOP_LOGO_COLORS[(palOffset + 4) % 6];

    // 4 side hoops arranged as two inverted-V pairs: back pair (212°, 328°) & front pair (148°, 32°)
    const sideAnglesDeg = [212, 328, 148, 32];
    const sideStagger   = [0.00, 0.05, 0.10, 0.15];

    // Determine per-hoop standing factor s in [0 (flat on floor), 1 (upright in castle)]
    const sideStand = [1, 1, 1, 1];
    let topStand = 1;
    let topLiftArc = 0;

    if (c.rebuildProg >= 0) {
      // Ordered rebuild by 2 players: base settles -> back inverted V -> front inverted V -> top hoop
      const rp = c.rebuildProg;
      const backU  = smoothstep(clamp((rp - 0.12) / 0.34, 0, 1));
      const frontU = smoothstep(clamp((rp - 0.42) / 0.34, 0, 1));
      const topU   = smoothstep(clamp((rp - 0.72) / 0.28, 0, 1));
      sideStand[0] = backU;
      sideStand[1] = smoothstep(clamp((rp - 0.18) / 0.32, 0, 1));
      sideStand[2] = frontU;
      sideStand[3] = smoothstep(clamp((rp - 0.48) / 0.32, 0, 1));
      topStand = topU;
      topLiftArc = Math.sin(topU * Math.PI) * 0.24;
    } else if (c.fallProg > 0) {
      for (let k = 0; k < 4; k++) {
        const fp = clamp((c.fallProg - sideStagger[k]) / (1 - sideStagger[k]), 0, 1);
        sideStand[k] = 1 - smoothstep(fp);
      }
      topStand = 1 - smoothstep(clamp(c.fallProg * 1.08, 0, 1));
    }

    // Soft ambient floor shadow beneath standing structure
    const avgStand = (sideStand[0] + sideStand[1] + sideStand[2] + sideStand[3]) * 0.25;
    if (avgStand > 0.05) {
      const baseP = proj(c.x, c.y, 0);
      ctx.save();
      ctx.fillStyle = `rgba(45, 32, 16, ${0.24 * avgStand})`;
      ctx.beginPath();
      ctx.ellipse(baseP.x + 3, baseP.y + 2, 19, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const hoops = [];

    // 0: Base hoop (flat on floor, team color)
    const baseShift = (1 - avgStand) * 0.04;
    hoops.push({
      idx: 0,
      cx: c.x + c.fallDirX * baseShift,
      cy: c.y + c.fallDirY * baseShift,
      cz: 0.028,
      u: [1, 0, 0],
      v: [0, 1, 0],
      r: R_BASE,
      color: baseColor,
      sortKey: -1000
    });

    // 1..4: Four side hoops (two inverted-V pairs)
    for (let k = 0; k < 4; k++) {
      const st = sideStand[k];
      const flat = 1 - st;
      const phi = sideAnglesDeg[k] * Math.PI / 180;
      const cp = Math.cos(phi);
      const sp = Math.sin(phi);

      const beta = lerp(0, STAND_BETA, st);
      const cb = Math.cos(beta);
      const sb = Math.sin(beta);

      const uVec = [-sp, cp, 0];
      const vVec = [cp * cb, sp * cb, sb];

      // Bottom edge rests on base rim when standing; slides slightly outward/flat when fallen
      const rEdge = lerp(0.24, R_BASE, st);
      const bx = c.x + cp * rEdge + c.fallDirX * flat * 0.14;
      const by = c.y + sp * rEdge + c.fallDirY * flat * 0.14;
      const bz = 0.032 + flat * k * 0.005;

      const hx = bx + R_SIDE * vVec[0];
      const hy = by + R_SIDE * vVec[1];
      const hz = bz + R_SIDE * vVec[2];

      const sortKey = hz < 0.12
        ? -500 + hz * 100 + depthOf(hx, hy)
        : depthOf(hx, hy);

      hoops.push({
        idx: k + 1,
        cx: hx,
        cy: hy,
        cz: hz,
        u: uVec,
        v: vVec,
        r: R_SIDE,
        color: sideColors[k],
        sortKey
      });
    }

    // 5: Top hoop (flat on top of the 4 standing hoops; drops flat beside base when fallen)
    const topFlat = 1 - topStand;
    const wobble = Math.sin(topFlat * Math.PI) * 0.28;
    const tx = c.x + c.fallDirX * topFlat * 0.48;
    const ty = c.y + c.fallDirY * topFlat * 0.48;
    const tz = lerp(0.062, TOP_Z, topStand) + topLiftArc;
    const topU = [Math.cos(wobble), 0, Math.sin(wobble)];
    const topV = [0, 1, 0];
    const topSortKey = tz < 0.14
      ? -500 + tz * 100 + depthOf(tx, ty)
      : 500 + depthOf(tx, ty);

    hoops.push({
      idx: 5,
      cx: tx,
      cy: ty,
      cz: tz,
      u: topU,
      v: topV,
      r: R_TOP,
      color: topColor,
      sortKey: topSortKey
    });

    // Draw hoops in strict back-to-front / bottom-to-top order
    hoops.sort((a, b) => a.sortKey - b.sortKey);
    for (let i = 0; i < hoops.length; i++) {
      const h = hoops[i];
      draw3DHoop(h.cx, h.cy, h.cz, h.u, h.v, h.r, h.color, 4.6);
    }
  }

  // Mushroom Ball style kid hair drawing (clean outlines, natural girl & boy styles, no headbands/ties)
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
    const teamOff = p.team === 'bd' ? 2.1 : 0;
    const idleBreath = Math.sin(t * 3.4 + p.num * 1.3 + teamOff);
    const defendBounce = Math.sin(t * 5.2 + p.num * 1.15 + teamOff);

    // Subtle body lean ONLY on reach lunge (like Mushroom Ball), keeping legs & body aligned over shadow
    const leanX = w.reach * 0.14 * sf * S;
    const hipY = -S * 0.46 - bob + w.pickup * S * 0.045;
    const shoulderY = hipY - S * 0.40;
    const headDrop = (w.deflated * 0.040 + w.pickup * 0.025 - w.celebrate * 0.015) * S;
    const headY = shoulderY - S * 0.24 + headDrop;
    const bodyX = leanX;

    const jerseyCol = p.team === 'tq' ? COLORS.tq : COLORS.bd;
    const jerseyDk  = p.team === 'tq' ? COLORS.tqDark : COLORS.bdDark;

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

  function drawEffects(state) {
    for (let i = 0; i < state.effects.length; i++) {
      const ef = state.effects[i];
      const p = proj(ef.x, ef.y, ef.z);
      const u = clamp(ef.prog, 0, 1);

      ctx.save();
      ctx.translate(p.x, p.y);

      if (ef.type === 'block') {
        // Comic block ring + rays
        const a = 1 - u;
        ctx.strokeStyle = `rgba(155, 29, 66, ${0.85 * a})`;
        ctx.lineWidth = 3 * (1 - u * 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, 10 + u * 26, 0, Math.PI * 2);
        ctx.stroke();

        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2 + 0.2;
          const r0 = 10 + u * 16;
          const r1 = 18 + u * 28;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
          ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
          ctx.strokeStyle = `rgba(245, 158, 11, ${0.9 * a})`;
          ctx.lineWidth = 2.4;
          ctx.stroke();
        }
      } else if (ef.type === 'impact') {
        // Dust puffs & comic collision sparks when castle topples
        const a = 1 - u;
        const scale = ef.big ? 1.32 : 1.0;

        // Soft cream dust clouds
        const puffs = [
          [-16, 4, 11], [15, 6, 10], [0, -10, 9.5], [-8, 11, 8.5], [10, -7, 8]
        ];
        for (let k = 0; k < puffs.length; k++) {
          const px = puffs[k][0] * (0.5 + u * 1.45) * scale;
          const py = puffs[k][1] * (0.5 + u * 1.1) * scale - u * 8;
          const pr = puffs[k][2] * (0.65 + u * 0.75) * scale;
          ctx.fillStyle = `rgba(246, 239, 224, ${0.72 * a})`;
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
        }

        // Sharp comic impact rays
        if (u < 0.65) {
          const ra = 1 - u / 0.65;
          for (let k = 0; k < 10; k++) {
            const ang = (k / 10) * Math.PI * 2;
            const r0 = (8 + u * 18) * scale;
            const r1 = (20 + u * 30) * scale;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
            ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
            ctx.strokeStyle = k % 2 === 0
              ? `rgba(245, 158, 11, ${0.95 * ra})`
              : `rgba(255, 255, 255, ${0.95 * ra})`;
            ctx.lineWidth = 2.6;
            ctx.stroke();
          }
        }
      } else if (ef.type === 'rebuild') {
        // Uplifting completion halo & crisp sparkles when a fallen castle is rebuilt
        const a = 1 - u;
        ctx.strokeStyle = `rgba(11, 158, 158, ${0.85 * a})`;
        ctx.lineWidth = 3.2 * (1 - u * 0.5);
        ctx.beginPath();
        ctx.ellipse(0, 4, 18 + u * 26, 9 + u * 13, 0, 0, Math.PI * 2);
        ctx.stroke();

        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + u * 0.7;
          const sx = Math.cos(ang) * (16 + u * 22);
          const sy = Math.sin(ang) * (9 + u * 12) - u * 18;
          const sr = 3.4 * (1 - u * 0.6);
          ctx.fillStyle = k % 2 === 0 ? `rgba(11, 158, 158, ${0.9 * a})` : `rgba(255, 216, 77, ${0.95 * a})`;
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }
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

  // 6. MAIN FRAME RENDERER
  let currentDpr = 1;

  function renderFrame(t) {
    // Tuvali ekrandaki boyutuna ve piksel yoğunluğuna uydur (net çizim)
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      currentDpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const tw = Math.round(rect.width * currentDpr), th = Math.round(rect.height * currentDpr);
      if (canvas.width !== tw || canvas.height !== th) { canvas.width = tw; canvas.height = th; }
    }
    const state = computeState(t);

    ctx.save();
    ctx.setTransform(currentDpr, 0, 0, currentDpr, 0, 0);
    const scaleToCanvasX = (canvas.width / currentDpr) / STAGE_W;
    const scaleToCanvasY = (canvas.height / currentDpr) / STAGE_H;
    ctx.scale(scaleToCanvasX, scaleToCanvasY);

    // Apply subtle camera transform
    ctx.save();
    ctx.translate(STAGE_W * 0.5 + state.camera.panX, STAGE_H * 0.5 + state.camera.panY);
    ctx.scale(state.camera.zoom, state.camera.zoom);
    ctx.translate(-STAGE_W * 0.5, -STAGE_H * 0.5);

    // Layer 1: Gym walls, windows, parquet floor, court lines, bench
    drawGymEnvironment(state);

    // Layer 2: Team-colored floor hoops
    drawFloorHoops(state);

    // Layer 3: Back-left basketball hoop (behind court)
    drawBasketballHoop(-1);

    // Layer 4: Ground shadows for all 6 sponge balls (always on floor)
    for (let i = 0; i < state.balls.length; i++) {
      drawBallShadow(state.balls[i]);
    }

    // Layer 5: Depth-sorted 3D entities (teacher + 6 hoop-castles + 10 players + 6 balls)
    const drawables = [];
    drawables.push({
      depth: depthOf(state.teacher.x, state.teacher.y),
      draw: () => drawTeacher(state.teacher)
    });
    for (let i = 0; i < state.castles.length; i++) {
      const c = state.castles[i];
      drawables.push({
        depth: depthOf(c.x, c.y),
        draw: () => drawCastle(c)
      });
    }
    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      drawables.push({
        depth: depthOf(p.x, p.y) + 0.05,
        draw: () => drawPlayer(p)
      });
    }
    // Sort balls slightly forward when high in the air so arcs read cleanly over heads
    for (let i = 0; i < state.balls.length; i++) {
      const b = state.balls[i];
      drawables.push({
        depth: depthOf(b.x, b.y) + (b.z > 1.4 ? 1.8 : 0.14),
        draw: () => drawBall(b)
      });
    }

    drawables.sort((a, b) => a.depth - b.depth);
    for (let i = 0; i < drawables.length; i++) {
      drawables[i].draw();
    }

    // Layer 6: Impact dust & block sparks
    drawEffects(state);

    // Layer 7: Front-right basketball hoop (translucent glass so Bordo castles stay legible)
    drawBasketballHoop(1);

    ctx.restore(); // end camera transform

    // Layer 8: Victory confetti (screen space)
    drawConfetti(state.confetti);

    // Layer 9: Time-skip warm veil ("Bir süre sonra…")
    if (state.transitionAlpha > 0.005) {
      ctx.fillStyle = `rgba(246, 241, 231, ${state.transitionAlpha})`;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    }

    // Layer 10: Single comic callout badge on top (video kaplamasında rozeti Python çizer)
    if (!window.VIDEO_KAPLAMA) drawBadge(state.badge, state.camera);

    // Video kamerası için: rozet ve topun ekran konumu (sitede kullanılmıyor)
    {
      const sx = (canvas.width / STAGE_W), sy = (canvas.height / STAGE_H), cam = state.camera;
      const ekran = (wx, wy, wz) => { const q = proj(wx, wy, wz); return { x: ((q.x - STAGE_W * 0.5) * cam.zoom + STAGE_W * 0.5 + cam.panX) * sx, y: ((q.y - STAGE_H * 0.5) * cam.zoom + STAGE_H * 0.5 + cam.panY) * sy }; };
      const bd = state.badge && state.badge.alpha > 0.01 ? state.badge : null;
      const STIL = { [T('basla')]: 'gold', [T('cizgiB')]: 'gold', [T('kurtardi')]: 'catch', [T('pasB')]: 'swap', [T('yikildi')]: 'hit', [T('yenidenB')]: 'catch', [T('sonra')]: 'action', [T('kazandi')]: 'win' };
      let rb = null;
      if (bd) {
        const q = bd.mode === 'world' ? ekran(bd.wx, bd.wy, bd.wz || 0) : { x: canvas.width / 2, y: canvas.height * 0.22 };
        rb = { x: q.x, y: q.y, metin: bd.text, stil: STIL[bd.text] || 'action', alfa: bd.alpha, olcek: bd.scale || 1 };
      }
      const fb = state.ball;
      state.odak = { rozet: rb ? rb.x : null, rozetBilgi: rb, toplar: fb ? [[ekran(fb.x, fb.y, 0).x, fb.state]] : [] };
    }

    ctx.restore();

    return state;
  }


  return { DURATION, RULES, render: renderFrame, rate: getDramaticRate };
})();
