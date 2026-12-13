// Üç Top sahnesi: izometrik 2.5D tam saha salon. Mantar sahnesiyle aynı görsel dil ve yapıda.
// Zamanın saf fonksiyonu: UcTopSahne.render(t) kareyi çizer ve durumu döndürür.
window.UcTopSahne = (() => {
  'use strict';
  const T = k => Dil.t(k);

  const DURATION = 34.0;
  const SKIP_T = 30.15;

  // Court & gym geometry (full school basketball court centered at origin)
  const COURT_X = 11.4;
  const COURT_Y = 6.2;
  const APRON_X = 13.8;
  const APRON_Y = 8.3;
  const FT_X = 6.7;
  const BALL_R = 0.14;

  // ---------------------------------------------------------------------------
  // 1. RULES METADATA (6 steps, click-to-jump timestamps)
  // ---------------------------------------------------------------------------
  const RULES = [
    { jumpT: 0.0,   startT: 0.0  }, // 1. Everyone starts outside
    { jumpT: 4.6,   startT: 4.6  }, // 2. Hit? Out (+ stepped with ball)
    { jumpT: 11.4,  startT: 11.4 }, // 3. Getting back in (hit from outside + edge tag)
    { jumpT: 18.8,  startT: 18.8 }, // 4. Catching (thrower out)
    { jumpT: 24.4,  startT: 24.4 }, // 5. Basket bonus (walk outside + lob into center bin)
    { jumpT: 29.65, startT: 29.6 }  // 6. Last one standing wins
  ];

  // ---------------------------------------------------------------------------
  // 2. MATH & EASING UTILITIES (pure functions)
  // ---------------------------------------------------------------------------
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, u) => a + (b - a) * u;
  const smoothstep = (u) => {
    const c = clamp(u, 0, 1);
    return c * c * (3 - 2 * c);
  };
  const easeOutCubic = (u) => {
    const c = clamp(u, 0, 1);
    return 1 - Math.pow(1 - c, 3);
  };
  const easeOutBack = (u) => {
    const c = clamp(u, 0, 1);
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
  };
  const easeInOutQuad = (u) => {
    const c = clamp(u, 0, 1);
    return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
  };

  function lerpAngle(a, b, u) {
    const d = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    return a + d * u;
  }

  // Subtle dramatic slow-motion multiplier during playback only (render stays pure f(t))
  function getDramaticRate(t) {
    const beats = [
      [5.40,  5.85,  0.55], // Rule 2: Blue hit
      [13.40, 13.85, 0.55], // Rule 3: Blue hits Pink from outside
      [16.45, 16.90, 0.55], // Rule 3: Orange tags Yellow at edge
      [19.80, 20.25, 0.55], // Rule 4: Brown catches Grey's throw
      [27.35, 27.85, 0.55], // Rule 5: Ball drops into center ball basket
      [31.75, 32.20, 0.55]  // Rule 6: Final winning hit
    ];
    for (let i = 0; i < beats.length; i++) {
      const [s, e, minR] = beats[i];
      if (t >= s && t <= e) {
        const u = (t - s) / (e - s);
        const w = Math.sin(u * Math.PI);
        return 1 - (1 - minR) * w;
      }
    }
    return 1.0;
  }

  // ---------------------------------------------------------------------------
  // 3. ISOMETRIC 2.5D PROJECTION (full-court centered framing, 16:9 & 16:10 & 4:3)
  // ---------------------------------------------------------------------------
  const YAW = 16 * Math.PI / 180;
  const PITCH = 42 * Math.PI / 180;
  const COS_Y = Math.cos(YAW);
  const SIN_Y = Math.sin(YAW);
  const SIN_P = Math.sin(PITCH);
  const COS_P = Math.cos(PITCH);

  function createProjector(w, h) {
    // Full gym diorama spans ~31.1 wide by ~19.0 tall; leave clean margins + bottom room
    const scale = Math.min(w / 32.0, h / 20.2);
    const ox = w * 0.5;
    const oy = h * 0.545;

    return {
      scale,
      project(x, y, z = 0) {
        const camR = x * COS_Y + y * SIN_Y;
        const depth = x * SIN_Y - y * COS_Y;
        return {
          x: ox + scale * camR,
          y: oy - scale * (SIN_P * depth + COS_P * z),
          depth
        };
      },
      depthOf(x, y) {
        return x * SIN_Y - y * COS_Y;
      }
    };
  }

  // ---------------------------------------------------------------------------
  // 4. CHARACTER DEFINITIONS (12 unique kids + 1 teacher)
  //    Colors match Dil.t('durum') descriptions:
  //    #2 Blue (Mavi), #4 Pink (Pembe), #5 Orange (Turuncu), #8 Brown (Kahverengi), #12 Grey (Gri)
  // ---------------------------------------------------------------------------
  const PLAYERS_DEF = [
    { id: 0,  num: '1',  color: '#E0483E', dark: '#A62D25', skin: '#F4C5A2', hair: '#2B211C', hairStyle: 'spiky', shorts: '#2C3545' }, // Coral Red
    { id: 1,  num: '2',  color: '#2573E0', dark: '#174EA1', skin: '#F8D4BA', hair: '#6A4024', hairStyle: 'bob',   shorts: '#253147' }, // Blue (Mavi)
    { id: 2,  num: '3',  color: '#0F9690', dark: '#096662', skin: '#ECC09B', hair: '#1E1A18', hairStyle: 'puffs', shorts: '#27363A' }, // Teal
    { id: 3,  num: '4',  color: '#E84A9C', dark: '#AD276C', skin: '#F5CCB0', hair: '#7D5132', hairStyle: 'side',  shorts: '#342B3E' }, // Pink (Pembe)
    { id: 4,  num: '5',  color: '#F26D1B', dark: '#B54B0A', skin: '#B57B56', hair: '#211D1B', hairStyle: 'buzz',  shorts: '#2C333B' }, // Orange (Turuncu)
    { id: 5,  num: '6',  color: '#1D9A5E', dark: '#126B40', skin: '#9E6B4B', hair: '#241B19', hairStyle: 'crop',  shorts: '#263631' }, // Emerald Green
    { id: 6,  num: '7',  color: '#7E4AD8', dark: '#542BA1', skin: '#C88D68', hair: '#2A2522', hairStyle: 'buns',  shorts: '#2A2C44' }, // Violet Purple
    { id: 7,  num: '8',  color: '#965D2E', dark: '#683D1A', skin: '#E6B48C', hair: '#2B211C', hairStyle: 'wavy',  shorts: '#332C26' }, // Brown (Kahverengi)
    { id: 8,  num: '9',  color: '#A62C54', dark: '#731937', skin: '#E9BA96', hair: '#4A3121', hairStyle: 'messy', shorts: '#332630' }, // Burgundy (Rule 5 hero)
    { id: 9,  num: '10', color: '#E6A817', dark: '#AD7A08', skin: '#F4C5A2', hair: '#533522', hairStyle: 'bob',   shorts: '#2F3640' }, // Golden Yellow
    { id: 10, num: '11', color: '#6FB324', dark: '#4B7D13', skin: '#C88D68', hair: '#1E1A18', hairStyle: 'spiky', shorts: '#2A3628' }, // Lime Olive
    { id: 11, num: '12', color: '#7E8794', dark: '#525A66', skin: '#F5CCB0', hair: '#3A2E28', hairStyle: 'crop',  shorts: '#2B3038' }  // Grey (Gri)
  ];

  // Player movement keyframes [t, x, y, teleport?]
  // Court interior: X in [-11.4, 11.4], Y in [-6.2, 6.2].
  // Out players strictly stay outside: |X| >= 12.4 or |Y| >= 6.65.
  // Inside players stay strictly inside and steer clear of center ball basket (0, 0).
  const PLAYER_TRACKS = [
    // P0 (#1 Red): Starts top-left outside -> grabs Left FT Ball 0 -> hits Blue (#2) -> later hits Lime (#11) -> hit by Blue -> out -> back on basket
    [
      [0.0,   -7.6, -7.25],
      [1.35,  -7.6, -7.25],
      [3.25,  -6.7,  0.00], // grabs Ball 0 on left FT line
      [5.55,  -6.7,  0.00], // holds & throws at Blue (no steps!)
      [8.00,  -6.4,  0.60],
      [14.0,  -6.2,  0.30],
      [20.2,  -5.6, -0.40],
      [21.85, -5.0, -1.20], // scoops loose Ball 0
      [22.15, -5.0, -1.20], // throws at Lime (#11)
      [23.55, -7.2, -4.20], // runs back
      [23.70, -7.2, -4.20], // hit by Blue (#2)!
      [24.35, -7.2, -7.25], // walks out top sideline
      [27.75, -7.2, -7.25], // waits outside
      [29.15, -6.8, -3.40], // basket bonus -> runs back in!
      [29.85, -6.4, -2.80],
      [SKIP_T, -7.5, -7.25, true], // endgame spectator outside
      [34.0,  -7.5, -7.25]
    ],
    // P1 (#2 Blue): Starts top outside -> hit by Red at 5.55 -> walks out -> grabs escaped Ball 1 -> hits Pink at 13.55 -> SWAPS IN -> hits Red -> stays in Rule 5
    [
      [0.0,   -3.6, -7.25],
      [1.35,  -3.6, -7.25],
      [3.40,  -3.2, -3.10],
      [5.55,  -3.2, -3.10], // HIT by Red (#1) -> 'vuruldu'
      [5.80,  -3.2, -3.10],
      [7.20,  -3.2, -7.25], // walks outside top sideline
      [12.60, -3.2, -7.25], // receives escaped Ball 1 outside!
      [13.05, -2.0, -7.25], // walks laterally OUTSIDE line & throws at Pink (#4)
      [13.85, -2.0, -7.25], // 'degisti' pause before swapping
      [15.25, -2.2, -3.20], // SWAPS BACK IN!
      [22.20, -2.6, -2.90],
      [23.15, -2.8, -2.80], // scoops Ball 1 rebound
      [23.45, -2.8, -2.80], // throws at Red (#1)
      [24.40, -3.4, -2.20], // stays on court during Rule 5
      [28.50, -3.8, -1.90],
      [29.85, -3.6, -1.80],
      [SKIP_T, -2.5, -7.25, true], // endgame spectator outside
      [34.0,  -2.5, -7.25]
    ],
    // P2 (#3 Teal): Starts top outside -> curves around basket -> grabs Center Ball 1 -> throws wide to Blue -> hit in Rule 4B -> walks out -> back on basket
    [
      [0.0,    0.6, -7.25],
      [1.35,   0.6, -7.25],
      [2.35,   1.65, -2.60], // curves wide of center basket
      [3.25,   1.30,  0.30], // grabs Ball 1 beside basket
      [7.00,   1.45, -0.35],
      [11.40,  1.45, -0.35],
      [12.20,  1.45, -0.35], // throws Ball 1 wide at 11.85 -> escapes to Blue!
      [16.00,  0.60, -2.80],
      [21.60, -0.50, -4.20],
      [22.70, -0.60, -4.40], // hit by Orange (#5) in Rule 4B flurry!
      [23.80, -0.80, -7.25], // walks out top sideline
      [27.75, -0.80, -7.25],
      [29.15, -0.80, -3.30], // basket bonus -> runs back in!
      [29.85, -0.70, -2.80],
      [SKIP_T,  2.5, -7.25, true],
      [34.0,    2.5, -7.25]
    ],
    // P3 (#4 Pink): Starts top-right outside -> inside -> HIT by Blue from outside at 13.55 -> SWAPS OUT -> waits outside -> back on basket
    [
      [0.0,    4.4, -7.25],
      [1.35,   4.4, -7.25],
      [3.40,   2.8, -3.40],
      [11.40,  2.4, -3.20],
      [13.55,  2.4, -3.20], // HIT by Blue (#2) from outside -> 'degisti'
      [13.85,  2.4, -3.20],
      [15.25,  2.8, -7.25], // SWAPS OUT to top sideline!
      [27.75,  2.8, -7.25], // waits outside
      [29.15,  3.2, -3.40], // basket bonus -> runs back in!
      [29.85,  3.4, -2.90],
      [SKIP_T,  7.5, -7.25, true],
      [34.0,    7.5, -7.25]
    ],
    // P4 (#5 Orange): Starts top-right -> grabs Right FT Ball 2 -> 3 illegal steps ('yurudu') -> walks out -> tags Yellow at edge ('ebele') -> SWAPS IN -> stays in Rule 5
    [
      [0.0,    8.4, -7.25],
      [1.35,   8.4, -7.25],
      [3.25,   6.7,  0.00], // grabs Ball 2 on right FT line
      [7.35,   6.6,  0.20], // holds Ball 2
      [7.75,   6.15, 0.80], // illegal step 1!
      [8.20,   5.70, 1.40], // illegal step 2!
      [8.65,   5.25, 2.00], // illegal step 3! -> 'yurudu'
      [9.10,   5.25, 2.00], // drops ball & pause
      [10.95,  7.80, 7.35], // walks outside bottom-right sideline
      [15.35,  7.80, 7.35],
      [16.25,  8.20, 6.68], // approaches edge WITHOUT stepping on court (Y=6.68 > 6.2)!
      [16.95,  8.20, 6.68], // reaches across & tags Yellow at 16.60 -> 'ebele'
      [18.35,  6.40, 4.00], // SWAPS BACK IN!
      [20.40,  5.00, 1.20],
      [22.10,  3.40, -1.60], // scoops loose Ball 1
      [22.45,  3.40, -1.60], // throws at Teal (#3)
      [24.40,  5.40, -1.80], // stays on court during Rule 5
      [28.60,  5.60, -1.40],
      [29.85,  5.40, -1.20],
      [SKIP_T, -7.0,  7.35, true],
      [34.0,  -7.0,  7.35]
    ],
    // P5 (#6 Green): Active player -> hits Purple (#7) in Rule 4B -> stays in Rule 5 -> FINALIST #2 in Rule 6 (hit at 31.90!)
    [
      [0.0,   -6.6,  7.35],
      [1.35,  -6.6,  7.35],
      [3.40,  -6.8,  2.60],
      [11.40, -7.1,  2.50],
      [21.60, -7.2,  2.20],
      [23.25, -7.2,  2.20], // scoops Ball 0 & throws at Purple (#7) at 23.08
      [24.40, -7.0,  2.20], // stays on court during Rule 5
      [29.85, -6.4,  2.00],
      [SKIP_T,  4.2, -0.40, true], // endgame: 2nd player left on court!
      [31.10,  4.4, -0.50],
      [31.90,  4.8, -0.80], // HIT by Brown (#8)'s winning throw!
      [32.05,  4.8, -0.80],
      [33.10, 12.55, -1.00], // walks out right endline
      [34.0,  12.55, -1.00]
    ],
    // P6 (#7 Purple): Active player -> hit by Green (#6) in Rule 4B -> walks out bottom sideline -> back on basket
    [
      [0.0,   -2.2,  7.35],
      [1.35,  -2.2,  7.35],
      [3.40,  -3.2,  3.20],
      [14.00, -2.9,  3.40],
      [23.48, -2.8,  3.40], // hit by Green (#6) in Rule 4B!
      [24.35, -4.8,  7.35], // walks out bottom sideline
      [27.75, -4.8,  7.35],
      [29.15, -4.2,  3.60], // basket bonus -> runs back in!
      [29.85, -3.9,  3.20],
      [SKIP_T, -2.0,  7.35, true],
      [34.0,  -2.0,  7.35]
    ],
    // P7 (#8 Brown): Catches Grey's throw at 19.95 ('tuttu') -> hits Burgundy in Rule 4B -> stays in Rule 5 -> WINNER in Rule 6!
    [
      [0.0,    2.0,  7.35],
      [1.35,   2.0,  7.35],
      [3.40,   0.6,  3.40],
      [15.00,  0.4,  3.30],
      [19.95,  0.4,  3.30], // CATCHES Grey (#12)'s throw! -> 'tuttu'
      [21.95,  0.4,  3.30], // throws Ball 2 at Burgundy (#9) at 21.85
      [24.40,  3.8,  2.40], // stays on court during Rule 5
      [29.85,  3.6,  2.20],
      [SKIP_T, -3.8,  0.50, true], // endgame: 1 of 2 left, holds Ball 0!
      [31.35, -3.8,  0.50], // pivots & throws winning ball!
      [34.0,  -3.8,  0.50]  // LAST ONE STANDING WINNER!
    ],
    // P8 (#9 Burgundy): Rule 5 HERO! Hit by Brown at 22.30 -> walks out -> walks along bottom sideline with Ball 2 ('disari') -> lobs into basket ('basket') -> runs back in!
    [
      [0.0,    5.8,  7.35],
      [1.35,   5.8,  7.35],
      [3.40,   4.1,  4.20],
      [15.00,  4.2,  4.40],
      [22.30,  4.2,  4.40], // hit by Brown (#8) in Rule 4B!
      [23.75,  3.8,  7.35], // walks out bottom sideline, picks up Ball 2 at 23.90
      [24.40,  3.8,  7.35], // start of Rule 5: walks along OUTSIDE bottom sideline!
      [26.20, -0.8,  7.35], // stops strictly OUTSIDE line (Y=7.35 > 6.2) -> 'disari'
      [27.75, -0.8,  7.35], // lobs into center basket at 26.55 -> 'basket' at 27.55!
      [29.15, -0.5,  3.70], // runs back in with everyone!
      [29.85, -0.4,  3.20],
      [SKIP_T,  3.0,  7.35, true],
      [34.0,    3.0,  7.35]
    ],
    // P9 (#10 Yellow): Drifts too close to bottom-right edge -> tagged by Orange at 16.60 ('ebele') -> SWAPS OUT -> waits outside -> back on basket
    [
      [0.0,    9.2,  7.35],
      [1.35,   9.2,  7.35],
      [3.40,   7.4,  4.40],
      [15.25,  7.2,  4.50],
      [16.25,  8.1,  5.55], // drifts too close to bottom sideline (still inside: 5.55 < 6.2)
      [16.95,  8.1,  5.55], // TAGGED by Orange (#5) at 16.60 -> 'ebele'
      [18.35,  9.2,  7.35], // SWAPS OUT to bottom-right sideline!
      [27.75,  9.2,  7.35],
      [29.15,  7.6,  3.70], // basket bonus -> runs back in!
      [29.85,  7.2,  3.20],
      [SKIP_T,  8.0,  7.35, true],
      [34.0,    8.0,  7.35]
    ],
    // P10 (#11 Lime): Starts left endline -> inside -> hit by Red (#1) in Rule 4B -> walks out left endline -> back on basket
    [
      [0.0,  -12.65, -2.40],
      [1.35, -12.65, -2.40],
      [3.40,  -8.60, -2.50],
      [16.00, -8.40, -2.50],
      [22.45, -8.40, -2.50], // hit by Red (#1) in Rule 4B!
      [23.75, -12.65, -2.50], // walks out left endline
      [27.75, -12.65, -2.50],
      [29.15,  -8.80, -1.80], // basket bonus -> runs back in!
      [29.85,  -8.40, -1.50],
      [SKIP_T, -12.65, 0.80, true],
      [34.0,  -12.65,  0.80]
    ],
    // P11 (#12 Grey): Starts right endline -> picks up dropped Ball 2 -> throws at Brown (#8) at 19.35 -> Brown catches -> Grey walks out right endline -> back on basket
    [
      [0.0,   12.55, -2.20],
      [1.35,  12.55, -2.20],
      [3.40,   8.80, -1.60],
      [9.40,   8.20,  0.80],
      [10.90,  5.45,  2.05], // picks up Ball 2 dropped by Orange
      [19.35,  5.45,  2.05], // throws at Brown (#8)!
      [20.25,  5.45,  2.05], // Brown catches at 19.95 -> 'tuttu'
      [21.75, 12.55,  2.05], // THROWER walks out right endline!
      [27.75, 12.55,  2.05],
      [29.15,  8.60,  1.40], // basket bonus -> runs back in!
      [29.85,  8.20,  1.20],
      [SKIP_T, 12.55,  2.20, true],
      [34.0,  12.55,  2.20]
    ]
  ];

  // Throw wind-up & release animations [playerId, startT, releaseT, targetX, targetY, isLob?]
  const THROW_EVENTS = [
    [0,  4.72,  5.05, -3.2, -3.1, false], // Rule 2A: Red throws at Blue
    [2,  11.55, 11.85, -1.4, -4.8, false], // Rule 3A: Teal throws wide (escapes to Blue)
    [1,  12.78, 13.05,  2.4, -3.2, false], // Rule 3A: Blue throws from outside at Pink
    [11, 18.98, 19.35,  0.4,  3.3, false], // Rule 4A: Grey throws at Brown (caught!)
    [7,  21.65, 21.85,  4.2,  4.4, false], // Rule 4B: Brown hits Burgundy
    [0,  21.85, 22.05, -8.4, -2.5, false], // Rule 4B: Red hits Lime
    [4,  22.10, 22.30, -0.6, -4.4, false], // Rule 4B: Orange hits Teal
    [5,  22.90, 23.08, -2.8,  3.4, false], // Rule 4B: Green hits Purple
    [1,  23.15, 23.30, -7.2, -4.2, false], // Rule 4B: Blue hits Red
    [8,  26.22, 26.55,  0.0,  0.0, true],  // Rule 5: Burgundy lobs from outside into center basket!
    [7,  30.98, 31.35,  4.8, -0.8, false]  // Rule 6: Brown's winning throw at Green!
  ];

  // Impact & highlight sparks [t, x, y, z, kind]
  const IMPACT_SPARKS = [
    [5.55,  -3.20, -3.10, 0.85, 'hit'],    // Blue hit
    [8.65,   5.25,  2.00, 0.25, 'foul'],   // Orange illegal 3rd step
    [13.55,  2.40, -3.20, 0.85, 'hit'],    // Pink hit from outside
    [16.60,  8.15,  6.02, 0.85, 'tag'],    // Orange tags Yellow across line
    [19.95,  0.40,  3.30, 0.98, 'catch'],  // Brown catches Grey's throw!
    [22.30,  4.20,  4.40, 0.85, 'hit'],    // Burgundy hit
    [22.45, -8.40, -2.50, 0.85, 'hit'],    // Lime hit
    [22.70, -0.60, -4.40, 0.85, 'hit'],    // Teal hit
    [23.48, -2.80,  3.40, 0.85, 'hit'],    // Purple hit
    [23.70, -7.20, -4.20, 0.85, 'hit'],    // Red hit
    [27.55,  0.00,  0.00, 0.92, 'basket'], // Ball drops into center basket!
    [31.90,  4.80, -0.80, 0.85, 'hit']     // Final winning hit!
  ];

  // ---------------------------------------------------------------------------
  // 5. PURE STATE EVALUATORS
  // ---------------------------------------------------------------------------
  function sampleTrack(track, t) {
    if (t <= track[0][0]) {
      return { x: track[0][1], y: track[0][2], vx: 0, vy: 0 };
    }
    const last = track[track.length - 1];
    if (t >= last[0]) {
      return { x: last[1], y: last[2], vx: 0, vy: 0 };
    }
    for (let i = 0; i < track.length - 1; i++) {
      const k0 = track[i];
      const k1 = track[i + 1];
      if (t >= k0[0] && t <= k1[0]) {
        if (k1[3]) {
          // Teleport hidden strictly at SKIP_T behind opaque 'sonra' card
          return t < k1[0]
            ? { x: k0[1], y: k0[2], vx: 0, vy: 0 }
            : { x: k1[1], y: k1[2], vx: 0, vy: 0 };
        }
        const dt = k1[0] - k0[0];
        if (dt <= 0.0001) return { x: k1[1], y: k1[2], vx: 0, vy: 0 };
        const rawU = (t - k0[0]) / dt;
        const u = lerp(rawU, smoothstep(rawU), 0.55);
        const duDt = lerp(1, 6 * rawU * (1 - rawU), 0.55) / dt;
        return {
          x: lerp(k0[1], k1[1], u),
          y: lerp(k0[2], k1[2], u),
          vx: (k1[1] - k0[1]) * duDt,
          vy: (k1[2] - k0[2]) * duDt
        };
      }
    }
    return { x: last[1], y: last[2], vx: 0, vy: 0 };
  }

  function evalThrowAnim(playerId, t) {
    for (let i = 0; i < THROW_EVENTS.length; i++) {
      const [pid, s, rel, tx, ty, isLob] = THROW_EVENTS[i];
      if (pid === playerId && t >= s && t <= rel + 0.34) {
        return {
          active: true,
          phase: t < rel ? -(1 - (t - s) / (rel - s)) : (t - rel) / 0.34,
          tx,
          ty,
          isLob
        };
      }
    }
    return null;
  }

  function evalReach(playerId, t) {
    // P4 (#5 Orange) stands strictly outside at (8.2, 6.68) and reaches arm across line to tag P9 (#10 Yellow) at (8.1, 5.55)
    if (playerId === 4 && t >= 16.25 && t <= 16.95) {
      let amount = 0;
      if (t < 16.60) amount = easeOutCubic((t - 16.25) / 0.35);
      else amount = 1 - easeOutCubic((t - 16.60) / 0.35);
      return { active: true, amount, tx: 8.10, ty: 5.55 };
    }
    return null;
  }

  function evalJumpZ(playerId, t) {
    // All 8 out players hop joyfully right when basket bonus hits!
    const basketFreed = [0, 2, 3, 6, 8, 9, 10, 11];
    if (basketFreed.includes(playerId) && t >= 27.62 && t <= 28.22) {
      const u = (t - 27.62) / 0.60;
      return 4 * u * (1 - u) * 0.56;
    }
    // P7 (#8 Brown) small excited hop on clean catch
    if (playerId === 7 && t >= 19.95 && t <= 20.38) {
      const u = (t - 19.95) / 0.43;
      return 4 * u * (1 - u) * 0.28;
    }
    // P7 (#8 Brown) victory celebration hops!
    if (playerId === 7 && t >= 32.15 && t <= 33.85) {
      const phase = ((t - 32.15) / 0.52) % 1;
      return 4 * phase * (1 - phase) * 0.48;
    }
    return 0;
  }

  function handPosForPlayer(playerId, t) {
    const p = sampleTrack(PLAYER_TRACKS[playerId], t);
    const jz = evalJumpZ(playerId, t);
    let ox = 0.18, oy = 0.15, oz = 0.92 + jz;
    const th = evalThrowAnim(playerId, t);
    if (th) {
      const ang = Math.atan2(th.ty - p.y, th.tx - p.x);
      ox = Math.cos(ang) * 0.28;
      oy = Math.sin(ang) * 0.28;
      if (th.isLob && th.phase < 0) oz = 1.15 + jz;
    } else if (playerId === 7 && t >= 19.95 && t <= 20.85) {
      // Catching cradle height
      ox = 0.22; oy = -0.10; oz = 0.96 + jz;
    }
    return { x: p.x + ox, y: p.y + oy, z: oz };
  }

  function evalArc(p0, p1, u, extraHeight) {
    const c = clamp(u, 0, 1);
    return {
      x: lerp(p0.x, p1.x, c),
      y: lerp(p0.y, p1.y, c),
      z: lerp(p0.z, p1.z, c) + 4 * c * (1 - c) * extraHeight
    };
  }

  function evalRebound(p0, p1, u, h1, h2 = 0.16) {
    const c = clamp(u, 0, 1);
    const x = lerp(p0.x, p1.x, easeOutCubic(c));
    const y = lerp(p0.y, p1.y, easeOutCubic(c));
    let z = BALL_R;
    if (c < 0.62) {
      const b = c / 0.62;
      z = lerp(p0.z, BALL_R, b) + 4 * b * (1 - b) * h1;
    } else {
      const b = (c - 0.62) / 0.38;
      z = BALL_R + 4 * b * (1 - b) * h2;
    }
    return { x, y, z };
  }

  // Ball 0: starts Left FT (-6.7, 0) -> Red hits Blue -> Rule 4B hits -> Brown's winning throw
  function evalBall0(t) {
    if (t < 3.25) return { x: -FT_X, y: 0.0, z: BALL_R, state: 'ground', flying: false };
    if (t < 5.05) return { ...handPosForPlayer(0, t), state: 'held', holder: 0, flying: false };
    if (t < 5.55) {
      const u = (t - 5.05) / 0.50;
      return { ...evalArc(handPosForPlayer(0, 5.05), { x: -3.2, y: -3.1, z: 0.85 }, u, 0.38), state: 'air', flying: true };
    }
    if (t < 6.40) {
      const u = (t - 5.55) / 0.85;
      return { ...evalRebound({ x: -3.2, y: -3.1, z: 0.85 }, { x: -5.0, y: -1.2, z: BALL_R }, u, 0.52, 0.14), state: 'bounce', flying: false };
    }
    if (t < 21.85) return { x: -5.0, y: -1.2, z: BALL_R, state: 'ground', flying: false };
    if (t < 22.05) return { ...handPosForPlayer(0, t), state: 'held', holder: 0, flying: false };
    if (t < 22.45) {
      const u = (t - 22.05) / 0.40;
      return { ...evalArc(handPosForPlayer(0, 22.05), { x: -8.4, y: -2.5, z: 0.85 }, u, 0.32), state: 'air', flying: true };
    }
    if (t < 22.90) {
      const u = (t - 22.45) / 0.45;
      return { ...evalRebound({ x: -8.4, y: -2.5, z: 0.85 }, { x: -7.2, y: 2.2, z: BALL_R }, u, 0.48, 0.12), state: 'bounce', flying: false };
    }
    if (t < 23.08) return { ...handPosForPlayer(5, t), state: 'held', holder: 5, flying: false };
    if (t < 23.48) {
      const u = (t - 23.08) / 0.40;
      return { ...evalArc(handPosForPlayer(5, 23.08), { x: -2.8, y: 3.4, z: 0.85 }, u, 0.34), state: 'air', flying: true };
    }
    if (t < 24.20) {
      const u = (t - 23.48) / 0.72;
      return { ...evalRebound({ x: -2.8, y: 3.4, z: 0.85 }, { x: -5.8, y: 2.8, z: BALL_R }, u, 0.45, 0.12), state: 'bounce', flying: false };
    }
    if (t < SKIP_T) return { x: -5.8, y: 2.8, z: BALL_R, state: 'ground', flying: false };
    // Endgame: Brown (#8) holds & throws final winning shot!
    if (t < 31.35) return { ...handPosForPlayer(7, t), state: 'held', holder: 7, flying: false };
    if (t < 31.90) {
      const u = (t - 31.35) / 0.55;
      return { ...evalArc(handPosForPlayer(7, 31.35), { x: 4.8, y: -0.8, z: 0.85 }, u, 0.44), state: 'air', flying: true };
    }
    if (t < 32.85) {
      const u = (t - 31.90) / 0.95;
      return { ...evalRebound({ x: 4.8, y: -0.8, z: 0.85 }, { x: 7.5, y: -2.2, z: BALL_R }, u, 0.55, 0.14), state: 'bounce', flying: false };
    }
    return { x: 7.5, y: -2.2, z: BALL_R, state: 'ground', flying: false };
  }

  // Ball 1: starts Center beside ball basket (1.25, 0.35) -> Teal throws wide -> Blue hits Pink from outside -> Rule 4B hits
  function evalBall1(t) {
    if (t < 3.25) return { x: 1.25, y: 0.35, z: BALL_R, state: 'ground', flying: false };
    if (t < 11.85) return { ...handPosForPlayer(2, t), state: 'held', holder: 2, flying: false };
    // Wide throw bounces across top boundary line to Blue waiting outside!
    if (t < 12.22) {
      const u = (t - 11.85) / 0.37;
      return { ...evalArc(handPosForPlayer(2, 11.85), { x: -1.4, y: -4.8, z: BALL_R }, u, 0.45), state: 'air', flying: true };
    }
    if (t < 12.60) {
      const u = (t - 12.22) / 0.38;
      return { ...evalRebound({ x: -1.4, y: -4.8, z: BALL_R }, { x: -3.15, y: -7.15, z: BALL_R }, u, 0.34, 0.08), state: 'bounce', flying: false };
    }
    if (t < 13.05) return { ...handPosForPlayer(1, t), state: 'held', holder: 1, flying: false };
    // Blue throws from OUTSIDE line and hits Pink inside!
    if (t < 13.55) {
      const u = (t - 13.05) / 0.50;
      return { ...evalArc(handPosForPlayer(1, 13.05), { x: 2.4, y: -3.2, z: 0.85 }, u, 0.42), state: 'air', flying: true };
    }
    if (t < 14.35) {
      const u = (t - 13.55) / 0.80;
      return { ...evalRebound({ x: 2.4, y: -3.2, z: 0.85 }, { x: 3.4, y: -1.6, z: BALL_R }, u, 0.48, 0.14), state: 'bounce', flying: false };
    }
    if (t < 22.10) return { x: 3.4, y: -1.6, z: BALL_R, state: 'ground', flying: false };
    if (t < 22.30) return { ...handPosForPlayer(4, t), state: 'held', holder: 4, flying: false };
    if (t < 22.70) {
      const u = (t - 22.30) / 0.40;
      return { ...evalArc(handPosForPlayer(4, 22.30), { x: -0.6, y: -4.4, z: 0.85 }, u, 0.34), state: 'air', flying: true };
    }
    if (t < 23.15) {
      const u = (t - 22.70) / 0.45;
      return { ...evalRebound({ x: -0.6, y: -4.4, z: 0.85 }, { x: -2.8, y: -2.8, z: BALL_R }, u, 0.46, 0.12), state: 'bounce', flying: false };
    }
    if (t < 23.30) return { ...handPosForPlayer(1, t), state: 'held', holder: 1, flying: false };
    if (t < 23.70) {
      const u = (t - 23.30) / 0.40;
      return { ...evalArc(handPosForPlayer(1, 23.30), { x: -7.2, y: -4.2, z: 0.85 }, u, 0.34), state: 'air', flying: true };
    }
    if (t < 24.40) {
      const u = (t - 23.70) / 0.70;
      return { ...evalRebound({ x: -7.2, y: -4.2, z: 0.85 }, { x: -5.4, y: -3.8, z: BALL_R }, u, 0.46, 0.12), state: 'bounce', flying: false };
    }
    if (t < SKIP_T) return { x: -5.4, y: -3.8, z: BALL_R, state: 'ground', flying: false };
    return { x: -8.6, y: 3.8, z: BALL_R, state: 'ground', flying: false };
  }

  // Ball 2: starts Right FT (+6.7, 0) -> Orange steps ('yurudu') -> Grey throws, Brown catches ('tuttu') -> Burgundy walks outside & lobs into center ball basket!
  function evalBall2(t) {
    if (t < 3.25) return { x: FT_X, y: 0.0, z: BALL_R, state: 'ground', flying: false };
    if (t < 8.85) return { ...handPosForPlayer(4, t), state: 'held', holder: 4, flying: false };
    // Orange drops ball after stepping violation
    if (t < 9.22) {
      const u = (t - 8.85) / 0.37;
      return { ...evalRebound(handPosForPlayer(4, 8.85), { x: 5.45, y: 2.05, z: BALL_R }, u, 0.20, 0.06), state: 'bounce', flying: false };
    }
    if (t < 10.90) return { x: 5.45, y: 2.05, z: BALL_R, state: 'ground', flying: false };
    if (t < 19.35) return { ...handPosForPlayer(11, t), state: 'held', holder: 11, flying: false };
    // Rule 4: Grey throws cleanly -> Brown catches!
    if (t < 19.95) {
      const u = (t - 19.35) / 0.60;
      return { ...evalArc(handPosForPlayer(11, 19.35), { x: 0.62, y: 3.20, z: 0.96 }, u, 0.48), state: 'air', flying: true };
    }
    if (t < 21.85) return { ...handPosForPlayer(7, t), state: 'held', holder: 7, flying: false };
    // Brown hits Burgundy in Rule 4B -> ball rebounds outside bottom sideline!
    if (t < 22.30) {
      const u = (t - 21.85) / 0.45;
      return { ...evalArc(handPosForPlayer(7, 21.85), { x: 4.2, y: 4.4, z: 0.85 }, u, 0.35), state: 'air', flying: true };
    }
    if (t < 23.90) {
      const u = (t - 22.30) / 1.60;
      return { ...evalRebound({ x: 4.2, y: 4.4, z: 0.85 }, { x: 3.7, y: 7.25, z: BALL_R }, u, 0.58, 0.16), state: 'bounce', flying: false };
    }
    // Rule 5: Burgundy walks along OUTSIDE bottom sideline carrying Ball 2!
    if (t < 26.55) return { ...handPosForPlayer(8, t), state: 'held', holder: 8, flying: false };
    // High lob arc from outside bottom line straight into open top of center ball basket (0, 0)!
    if (t < 27.55) {
      const u = (t - 26.55) / 1.00;
      const p0 = handPosForPlayer(8, 26.55);
      return { ...evalArc(p0, { x: 0.0, y: 0.0, z: 0.88 }, u, 2.85), state: 'air', flying: true, lob: true };
    }
    // Drops inside basket bin!
    if (t < 27.78) {
      const u = (t - 27.55) / 0.23;
      return { x: 0.0, y: 0.0, z: lerp(0.88, 0.28, u * u), state: 'air', flying: true, lob: true, inBasket: true };
    }
    if (t < 28.05) {
      const u = (t - 27.78) / 0.27;
      return { x: 0.0, y: 0.0, z: 0.28 + 4 * u * (1 - u) * 0.18, state: 'ground', flying: false, inBasket: true };
    }
    if (t < SKIP_T) {
      return { x: 0.0, y: 0.0, z: 0.28, state: 'ground', flying: false, inBasket: true };
    }
    return { x: 8.2, y: 4.2, z: BALL_R, state: 'ground', flying: false };
  }

  const BALL_EVALS = [evalBall0, evalBall1, evalBall2];

  // Single active comic badge (strictly disjoint intervals — zero overlaps!)
  function evalBadge(t, players) {
    const pop = (s, e) => {
      if (t < s || t > e) return null;
      const inU = clamp((t - s) / 0.18, 0, 1);
      const outU = clamp((e - t) / 0.16, 0, 1);
      return { scale: easeOutBack(inU) * Math.min(1, outU * 1.2), alpha: Math.min(1, inU * 2, outU) };
    };

    let p;
    if ((p = pop(1.15, 2.55))) {
      return { ...p, text: T('basla'), x: 0.0, y: 1.5, z: 2.45, style: 'gold', noTail: true };
    }
    if ((p = pop(5.55, 7.05))) {
      return { ...p, text: T('vuruldu'), x: players[1].x, y: players[1].y, z: 2.10, style: 'hit' };
    }
    if ((p = pop(8.65, 10.25))) {
      return { ...p, text: T('yurudu'), x: players[4].x, y: players[4].y, z: 2.10, style: 'hit' };
    }
    if ((p = pop(13.55, 15.05))) {
      return { ...p, text: T('degisti'), x: players[3].x, y: players[3].y, z: 2.15, style: 'swap' };
    }
    if ((p = pop(16.60, 18.05))) {
      return { ...p, text: T('ebele'), x: players[9].x, y: players[9].y, z: 2.15, style: 'tag' };
    }
    if ((p = pop(19.95, 21.45))) {
      return { ...p, text: T('tuttu'), x: players[7].x, y: players[7].y, z: 2.15, style: 'catch' };
    }
    if ((p = pop(24.65, 26.10))) {
      return { ...p, text: T('disari'), x: players[8].x, y: players[8].y, z: 2.15, style: 'action' };
    }
    if ((p = pop(27.55, 29.30))) {
      return { ...p, text: T('basket'), x: 0.0, y: -0.4, z: 2.55, style: 'freeBig', noTail: true };
    }
    if ((p = pop(32.15, 34.00))) {
      return { ...p, text: T('kazandi'), x: players[7].x, y: players[7].y, z: 2.40, style: 'win' };
    }
    return null;
  }

  function evalRuleIdx(t) {
    let ruleIdx = 0;
    for (let i = RULES.length - 1; i >= 0; i--) {
      if (t >= RULES[i].startT) { ruleIdx = i; break; }
    }
    return ruleIdx;
  }

  // Pure function of t: computes complete scene snapshot
  function computeState(t) {
    const ct = clamp(t, 0, DURATION);

    const balls = BALL_EVALS.map((fn, idx) => {
      const b = fn(ct);
      const trail = [];
      if (b.flying) {
        for (let k = 1; k <= 6; k++) {
          const pt = ct - k * 0.028;
          if (pt >= 0) {
            const prev = fn(pt);
            if (prev.flying && !prev.inBasket) {
              trail.push({ x: prev.x, y: prev.y, z: prev.z, a: (7 - k) / 7 });
            }
          }
        }
      }
      return { ...b, id: idx, trail };
    });

    // Determine primary focal point for spectators/players to glance toward
    let focusX = 0, focusY = 0;
    const flyingBall = balls.find(b => b.flying);
    if (flyingBall) { focusX = flyingBall.x; focusY = flyingBall.y; }
    else if (ct >= 24.4 && ct < 27.6) { focusX = 0; focusY = 0; }
    else if (ct >= 32.0) { focusX = -3.8; focusY = 0.5; }

    let onCourt = 0;
    const players = PLAYERS_DEF.map((def, i) => {
      const pos = sampleTrack(PLAYER_TRACKS[i], ct);
      const speed = Math.hypot(pos.vx, pos.vy);
      const inside = Math.abs(pos.x) < COURT_X && Math.abs(pos.y) < COURT_Y;
      if (inside) onCourt++;

      const jumpZ = evalJumpZ(i, ct);
      const th = evalThrowAnim(i, ct);
      const reach = evalReach(i, ct);
      const holdingBall = balls.some(b => b.state === 'held' && b.holder === i);
      const catching = (i === 7 && ct >= 19.82 && ct <= 20.85);
      const celebrating = (i === 7 && ct >= 32.10);
      const clapping = (i !== 7 && ct >= 32.25);

      // Facing direction
      let faceAngle = Math.atan2(focusY - pos.y, focusX - pos.x);
      if (!inside && speed < 0.25) {
        // Out players face toward court center / action
        faceAngle = Math.atan2(focusY - pos.y, focusX - pos.x);
      }
      if (reach && reach.active) {
        faceAngle = Math.atan2(reach.ty - pos.y, reach.tx - pos.x);
      } else if (th && th.active) {
        faceAngle = Math.atan2(th.ty - pos.y, th.tx - pos.x);
      } else if (catching) {
        faceAngle = Math.atan2(2.05 - pos.y, 5.45 - pos.x);
      } else if (speed > 0.35) {
        const moveAngle = Math.atan2(pos.vy, pos.vx);
        faceAngle = lerpAngle(faceAngle, moveAngle, clamp((speed - 0.35) / 1.2, 0, 1));
      } else if (ct >= 32.10) {
        faceAngle = i === 7 ? Math.PI * 0.52 : Math.atan2(0.5 - pos.y, -3.8 - pos.x);
      }

      return {
        ...def,
        x: pos.x,
        y: pos.y,
        z: jumpZ,
        speed,
        inside,
        faceAngle,
        runPhase: ct * 11.0 + i * 1.37,
        throwAnim: th,
        reach,
        catching,
        celebrating,
        clapping,
        holdingBall
      };
    });

    // Teacher standing at bottom-left sideline outside court
    const teacher = {
      x: -10.5,
      y: 7.45,
      whistling: ct >= 1.05 && ct <= 1.85,
      whistleU: ct >= 1.05 && ct <= 1.85 ? (ct - 1.05) / 0.80 : -1,
      clapping: ct >= 32.20
    };

    // Active impact sparks
    const sparks = [];
    for (let i = 0; i < IMPACT_SPARKS.length; i++) {
      const [st, sx, sy, sz, kind] = IMPACT_SPARKS[i];
      if (ct >= st && ct <= st + 0.52) {
        sparks.push({ x: sx, y: sy, z: sz, u: (ct - st) / 0.52, kind });
      }
    }

    // Rule 2B: Illegal footsteps floor markers under Orange (#5)
    const stepMarks = [];
    if (ct >= 7.65 && ct <= 10.35) {
      const fade = ct > 9.75 ? 1 - (ct - 9.75) / 0.60 : 1;
      if (ct >= 7.72) stepMarks.push({ x: 6.15, y: 0.80, side: -1, alpha: fade * clamp((ct - 7.72) / 0.14, 0, 1) });
      if (ct >= 8.18) stepMarks.push({ x: 5.70, y: 1.40, side:  1, alpha: fade * clamp((ct - 8.18) / 0.14, 0, 1) });
      if (ct >= 8.62) stepMarks.push({ x: 5.25, y: 2.00, side: -1, foul: true, alpha: fade * clamp((ct - 8.62) / 0.14, 0, 1) });
    }

    // Rule 5: Subtle dotted outside-walk trail behind Burgundy (#9)
    let walkPath = null;
    if (ct >= 24.45 && ct <= 26.85) {
      const p8 = players[8];
      const fade = ct > 26.25 ? 1 - (ct - 26.25) / 0.60 : clamp((ct - 24.45) / 0.25, 0, 1);
      walkPath = { x0: 3.8, x1: p8.x, y: 7.35, alpha: fade };
    }

    // Rule 6: "Bir süre sonra…" intertitle card
    let transitionAlpha = 0;
    if (ct >= 29.60 && ct <= 30.70) {
      if (ct < 29.92) transitionAlpha = easeInOutQuad((ct - 29.60) / 0.32);
      else if (ct <= 30.38) transitionAlpha = 1;
      else transitionAlpha = 1 - easeInOutQuad((ct - 30.38) / 0.32);
    }

    const badge = evalBadge(ct, players);
    const ruleIdx = evalRuleIdx(ct);
    const durumList = T('durum');
    const statusText = Array.isArray(durumList) ? (durumList[ruleIdx] || '') : '';

    return {
      t: ct,
      players,
      teacher,
      balls,
      sparks,
      stepMarks,
      walkPath,
      badge,
      ruleIdx,
      statusText,
      onCourt,
      outCount: PLAYERS_DEF.length - onCourt,
      transitionAlpha
    };
  }

  // ---------------------------------------------------------------------------
  // 6. CANVAS 2.5D RENDERER
  // ---------------------------------------------------------------------------
  let canvas = null;
  let ctx = null;

  function ensureCanvas() {
    if (!canvas) {
      canvas = document.getElementById('stage');
      if (canvas) ctx = canvas.getContext('2d');
    }
    return canvas && ctx;
  }

  function poly(proj, pts, fill, stroke, lineWidth = 1) {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const p = proj.project(pts[i][0], pts[i][1], pts[i][2] || 0);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
  }

  function worldLine(proj, x1, y1, z1, x2, y2, z2, stroke, width = 1.5, dash = null) {
    const a = proj.project(x1, y1, z1);
    const b = proj.project(x2, y2, z2);
    ctx.save();
    ctx.beginPath();
    if (dash) ctx.setLineDash(dash);
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  function worldArc(proj, cx, cy, r, a0, a1, steps, stroke, width, fill = null, dash = null) {
    ctx.save();
    ctx.beginPath();
    if (dash) ctx.setLineDash(dash);
    for (let i = 0; i <= steps; i++) {
      const a = lerp(a0, a1, i / steps);
      const p = proj.project(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawGymEnvironment(proj, state) {
    const s = proj.scale;

    // 1. Cutaway 3D Floor Slab Bevel (Architectural diorama base)
    const slabThick = 0.60;
    poly(proj, [
      [-APRON_X, -APRON_Y, 0], [-APRON_X, APRON_Y, 0], [-APRON_X, APRON_Y, -slabThick], [-APRON_X, -APRON_Y, -slabThick]
    ], '#B5A58E');
    poly(proj, [
      [-APRON_X, APRON_Y, 0], [APRON_X, APRON_Y, 0], [APRON_X, APRON_Y, -slabThick], [-APRON_X, APRON_Y, -slabThick]
    ], '#9C8C75');

    // 2. Outer Gym Apron Floor (out-of-bounds area where out players wait)
    poly(proj, [
      [-APRON_X, -APRON_Y, 0], [APRON_X, -APRON_Y, 0], [APRON_X, APRON_Y, 0], [-APRON_X, APRON_Y, 0]
    ], '#D6C8B2', '#BEAE94', 1.2);

    // 3. Back Gym Walls (Y = -APRON_Y and X = +APRON_X)
    const wallH = 3.65;
    // Back-left wall along Y = -APRON_Y
    poly(proj, [
      [-APRON_X, -APRON_Y, 0], [APRON_X, -APRON_Y, 0], [APRON_X, -APRON_Y, wallH], [-APRON_X, -APRON_Y, wallH]
    ], '#F5EFE3', '#D6CCBA', 1);
    poly(proj, [
      [-APRON_X, -APRON_Y, 0], [APRON_X, -APRON_Y, 0], [APRON_X, -APRON_Y, 1.25], [-APRON_X, -APRON_Y, 1.25]
    ], '#E8DEC9');
    // Colorful gym wall stripes along Y = -APRON_Y
    poly(proj, [[-APRON_X, -APRON_Y, 1.25], [APRON_X, -APRON_Y, 1.25], [APRON_X, -APRON_Y, 1.44], [-APRON_X, -APRON_Y, 1.44]], '#2C7A7B');
    poly(proj, [[-APRON_X, -APRON_Y, 1.44], [APRON_X, -APRON_Y, 1.44], [APRON_X, -APRON_Y, 1.58], [-APRON_X, -APRON_Y, 1.58]], '#E6A12E');
    poly(proj, [[-APRON_X, -APRON_Y, 1.58], [APRON_X, -APRON_Y, 1.58], [APRON_X, -APRON_Y, 1.69], [-APRON_X, -APRON_Y, 1.69]], '#D9532F');

    // High clerestory windows on back wall
    for (let wx = -11.4; wx <= 9.2; wx += 5.4) {
      poly(proj, [
        [wx, -APRON_Y + 0.02, 2.22], [wx + 3.4, -APRON_Y + 0.02, 2.22],
        [wx + 3.4, -APRON_Y + 0.02, 3.22], [wx, -APRON_Y + 0.02, 3.22]
      ], '#D6ECFA', '#B8B0A0', 1.1);
      worldLine(proj, wx + 1.7, -APRON_Y + 0.02, 2.22, wx + 1.7, -APRON_Y + 0.02, 3.22, '#C8C0B0', 1);
    }

    // Back-right wall along X = +APRON_X
    poly(proj, [
      [APRON_X, -APRON_Y, 0], [APRON_X, APRON_Y, 0], [APRON_X, APRON_Y, wallH], [APRON_X, -APRON_Y, wallH]
    ], '#EBE3D3', '#CFC4B0', 1);
    poly(proj, [
      [APRON_X, -APRON_Y, 0], [APRON_X, APRON_Y, 0], [APRON_X, APRON_Y, 1.25], [APRON_X, -APRON_Y, 1.25]
    ], '#DFD4BF');
    poly(proj, [[APRON_X, -APRON_Y, 1.25], [APRON_X, APRON_Y, 1.25], [APRON_X, APRON_Y, 1.44], [APRON_X, -APRON_Y, 1.44]], '#246667');
    poly(proj, [[APRON_X, -APRON_Y, 1.44], [APRON_X, APRON_Y, 1.44], [APRON_X, APRON_Y, 1.58], [APRON_X, -APRON_Y, 1.58]], '#CE8E22');
    poly(proj, [[APRON_X, -APRON_Y, 1.58], [APRON_X, APRON_Y, 1.58], [APRON_X, APRON_Y, 1.69], [APRON_X, -APRON_Y, 1.69]], '#C14424');

    // Padded safety mat behind right basket
    poly(proj, [
      [APRON_X - 0.04, -2.2, 0], [APRON_X - 0.04, 2.2, 0], [APRON_X - 0.04, 2.2, 2.1], [APRON_X - 0.04, -2.2, 2.1]
    ], '#2B4C7E', '#1F3961', 1.1);
    for (let my = -1.2; my <= 1.2; my += 0.8) {
      worldLine(proj, APRON_X - 0.05, my, 0, APRON_X - 0.05, my, 2.1, 'rgba(255,255,255,0.18)', 1);
    }

    // Small wooden gym bench tucked tightly against back wall
    poly(proj, [[-12.6, -8.25, 0.40], [-8.8, -8.25, 0.40], [-8.8, -7.82, 0.40], [-12.6, -7.82, 0.40]], '#C68B4B', '#8E5F2D', 1);
    poly(proj, [[-12.6, -7.82, 0.40], [-8.8, -7.82, 0.40], [-8.8, -7.82, 0.28], [-12.6, -7.82, 0.28]], '#9F6A33');
    for (const bx of [-12.1, -10.7, -9.3]) {
      worldLine(proj, bx, -7.88, 0, bx, -7.88, 0.30, '#5C4328', 2.0);
    }

    // Wall corner seam
    worldLine(proj, APRON_X, -APRON_Y, 0, APRON_X, -APRON_Y, wallH, '#C6BAA4', 1.3);

    // 4. Main Hardwood Parquet Full Court [-COURT_X, COURT_X] x [-COURT_Y, COURT_Y]
    ctx.save();
    ctx.beginPath();
    const c0 = proj.project(-COURT_X, -COURT_Y, 0);
    const c1 = proj.project(COURT_X, -COURT_Y, 0);
    const c2 = proj.project(COURT_X, COURT_Y, 0);
    const c3 = proj.project(-COURT_X, COURT_Y, 0);
    ctx.moveTo(c0.x, c0.y); ctx.lineTo(c1.x, c1.y); ctx.lineTo(c2.x, c2.y); ctx.lineTo(c3.x, c3.y);
    ctx.closePath();

    const floorGrad = ctx.createLinearGradient(c0.x, c0.y, c2.x, c2.y);
    floorGrad.addColorStop(0, '#ECC78B');
    floorGrad.addColorStop(0.5, '#E4B974');
    floorGrad.addColorStop(1, '#D9A95F');
    ctx.fillStyle = floorGrad;
    ctx.fill();
    ctx.clip();

    // Subtle alternating wood parquet strips along X
    const stripH = (COURT_Y * 2) / 14;
    for (let i = 0; i < 14; i++) {
      const yA = -COURT_Y + i * stripH;
      const yB = yA + stripH;
      const shade = i % 3 === 0 ? 'rgba(255, 242, 212, 0.14)' : i % 3 === 1 ? 'rgba(148, 92, 32, 0.06)' : 'rgba(180, 118, 45, 0.03)';
      poly(proj, [[-COURT_X, yA, 0], [COURT_X, yA, 0], [COURT_X, yB, 0], [-COURT_X, yB, 0]], shade);
      worldLine(proj, -COURT_X, yA, 0, COURT_X, yA, 0, 'rgba(130, 82, 30, 0.11)', 0.75);
    }

    // Diagonal daylight sheen from clerestory windows
    poly(proj, [[-8.2, -COURT_Y, 0], [-3.2, -COURT_Y, 0], [1.6, COURT_Y, 0], [-3.4, COURT_Y, 0]], 'rgba(255, 250, 232, 0.10)');
    poly(proj, [[2.0, -COURT_Y, 0], [6.8, -COURT_Y, 0], [11.2, COURT_Y, 0], [6.4, COURT_Y, 0]], 'rgba(255, 250, 232, 0.09)');

    // Basketball Paint / Key areas (both halves equally bright — full court game!)
    const keyY = 2.05;
    poly(proj, [[FT_X, -keyY, 0], [COURT_X, -keyY, 0], [COURT_X, keyY, 0], [FT_X, keyY, 0]], 'rgba(43, 108, 134, 0.25)');
    poly(proj, [[-COURT_X, -keyY, 0], [-FT_X, -keyY, 0], [-FT_X, keyY, 0], [-COURT_X, keyY, 0]], 'rgba(43, 108, 134, 0.25)');

    // Center circle tint
    worldArc(proj, 0, 0, 1.65, 0, Math.PI * 2, 36, null, 0, 'rgba(15, 150, 144, 0.16)');
    ctx.restore();

    // 5. Crisp White Court Boundary & Markings
    const lw = Math.max(1.5, s * 0.068);
    const lineCol = 'rgba(255, 253, 248, 0.96)';

    // Outer boundary (the active game boundary!)
    poly(proj, [[-COURT_X, -COURT_Y, 0], [COURT_X, -COURT_Y, 0], [COURT_X, COURT_Y, 0], [-COURT_X, COURT_Y, 0]], null, '#FFFFFF', lw * 1.35);
    // Center line & center circle
    worldLine(proj, 0, -COURT_Y, 0, 0, COURT_Y, 0, lineCol, lw);
    worldArc(proj, 0, 0, 1.65, 0, Math.PI * 2, 40, lineCol, lw);

    // Keys, free-throw circles, and 3-point arcs on BOTH halves
    const ftR = 1.48;
    const r3 = 5.15;
    const cornerY = 5.05;
    const aMax = Math.asin(cornerY / r3);
    const arcEndX = (COURT_X - 1.25) - Math.cos(aMax) * r3;

    // Right half
    poly(proj, [[FT_X, -keyY, 0], [COURT_X, -keyY, 0], [COURT_X, keyY, 0], [FT_X, keyY, 0]], null, lineCol, lw);
    worldArc(proj, FT_X, 0, ftR, Math.PI * 0.5, Math.PI * 1.5, 24, lineCol, lw);
    worldArc(proj, FT_X, 0, ftR, -Math.PI * 0.5, Math.PI * 0.5, 18, lineCol, lw * 0.85, null, [4, 4]);
    worldArc(proj, COURT_X - 1.25, 0, r3, Math.PI - aMax, Math.PI + aMax, 32, lineCol, lw);
    worldLine(proj, arcEndX, -cornerY, 0, COURT_X, -cornerY, 0, lineCol, lw);
    worldLine(proj, arcEndX, cornerY, 0, COURT_X, cornerY, 0, lineCol, lw);

    // Left half
    poly(proj, [[-COURT_X, -keyY, 0], [-FT_X, -keyY, 0], [-FT_X, keyY, 0], [-COURT_X, keyY, 0]], null, lineCol, lw);
    worldArc(proj, -FT_X, 0, ftR, -Math.PI * 0.5, Math.PI * 0.5, 24, lineCol, lw);
    worldArc(proj, -FT_X, 0, ftR, Math.PI * 0.5, Math.PI * 1.5, 18, lineCol, lw * 0.85, null, [4, 4]);
    worldArc(proj, -(COURT_X - 1.25), 0, r3, -aMax, aMax, 32, lineCol, lw);
    worldLine(proj, -arcEndX, -cornerY, 0, -COURT_X, -cornerY, 0, lineCol, lw);
    worldLine(proj, -arcEndX, cornerY, 0, -COURT_X, cornerY, 0, lineCol, lw);

    // 6. Rule 2B: Illegal footstep floor marks under Orange (#5)
    for (let i = 0; i < state.stepMarks.length; i++) {
      const sm = state.stepMarks[i];
      const pt = proj.project(sm.x, sm.y, 0.02);
      ctx.save();
      ctx.globalAlpha = sm.alpha;
      worldArc(
        proj, sm.x, sm.y, sm.foul ? 0.46 : 0.36, 0, Math.PI * 2, 18,
        '#DC2626', sm.foul ? 2.4 : 1.9, 'rgba(254, 226, 226, 0.78)'
      );
      // Little sneaker footprint silhouette inside ring
      ctx.translate(pt.x, pt.y);
      ctx.rotate(-0.55 + sm.side * 0.14);
      ctx.fillStyle = '#B91C1C';
      ctx.beginPath();
      ctx.ellipse(-s * 0.07, 0, s * 0.095, s * 0.06, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(s * 0.09, 0, s * 0.065, s * 0.048, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 7. Rule 5: Subtle outside-walk dashed guide on apron showing out player stays outside line
    if (state.walkPath && state.walkPath.alpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = state.walkPath.alpha * 0.72;
      worldLine(
        proj, state.walkPath.x0, state.walkPath.y, 0.03,
        state.walkPath.x1, state.walkPath.y, 0.03,
        '#0F9690', Math.max(2.2, s * 0.09), [6, 6]
      );
      ctx.restore();
    }

    // 8. Rule 5: Celebratory expanding floor ring around center basket when ball scores!
    if (state.t >= 27.55 && state.t <= 29.10) {
      const u = clamp((state.t - 27.55) / 1.55, 0, 1);
      ctx.save();
      ctx.globalAlpha = (1 - u) * 0.85;
      worldArc(proj, 0, 0, 1.15 + easeOutCubic(u) * 3.8, 0, Math.PI * 2, 36, '#0F9690', 3.2);
      worldArc(proj, 0, 0, 0.95 + easeOutCubic(u) * 2.4, 0, Math.PI * 2, 32, '#F59E0B', 2.2);
      ctx.restore();
    }

    // 9. Rule 6: Winner spotlight ring on floor under P7 (#8 Brown)
    if (state.t >= 32.10) {
      const u = clamp((state.t - 32.10) / 0.45, 0, 1);
      const wP = state.players[7];
      const pulse = 1 + Math.sin(state.t * 8) * 0.06;
      ctx.save();
      ctx.globalAlpha = u * 0.88;
      worldArc(proj, wP.x, wP.y, 1.15 * pulse, 0, Math.PI * 2, 28, '#F59E0B', 2.8, 'rgba(254, 240, 138, 0.36)');
      worldArc(proj, wP.x, wP.y, 0.72 * pulse, 0, Math.PI * 2, 24, '#FFFFFF', 1.7);
      ctx.restore();
    }
  }

  // Low open-top PE ball basket at center spot (0, 0), split into back + front for real 3D ball entry!
  const BIN_RX = 0.68;
  const BIN_RY = 0.56;
  const BIN_H = 0.82;

  function drawBallBasketBack(proj) {
    const s = proj.scale;
    const outline = Math.max(1.2, s * 0.05);

    // Ground shadow
    ctx.save();
    worldArc(proj, 0.06, 0.08, 0.82, 0, Math.PI * 2, 24, null, 0, 'rgba(35, 26, 18, 0.22)');

    // Dark interior base floor
    poly(proj, [
      [-BIN_RX, -BIN_RY, 0.06], [BIN_RX, -BIN_RY, 0.06],
      [BIN_RX,  BIN_RY, 0.06], [-BIN_RX,  BIN_RY, 0.06]
    ], '#183C42', '#0E292E', 1);

    // Back-left inner wall (Y = -BIN_RY)
    poly(proj, [
      [-BIN_RX, -BIN_RY, 0.06], [BIN_RX, -BIN_RY, 0.06],
      [BIN_RX, -BIN_RY, BIN_H], [-BIN_RX, -BIN_RY, BIN_H]
    ], '#1A5E63', '#152B2E', outline);

    // Back-right inner wall (X = +BIN_RX)
    poly(proj, [
      [BIN_RX, -BIN_RY, 0.06], [BIN_RX, BIN_RY, 0.06],
      [BIN_RX, BIN_RY, BIN_H], [BIN_RX, -BIN_RY, BIN_H]
    ], '#144B50', '#152B2E', outline);

    // Inner mesh cross-lines on back walls
    for (let k = 1; k <= 3; k++) {
      const f = k / 4;
      const x = lerp(-BIN_RX, BIN_RX, f);
      worldLine(proj, x, -BIN_RY, 0.08, x, -BIN_RY, BIN_H, 'rgba(255,255,255,0.22)', 1);
      const y = lerp(-BIN_RY, BIN_RY, f);
      worldLine(proj, BIN_RX, y, 0.08, BIN_RX, y, BIN_H, 'rgba(255,255,255,0.18)', 1);
    }
    worldLine(proj, -BIN_RX, -BIN_RY, BIN_H * 0.5, BIN_RX, -BIN_RY, BIN_H * 0.5, 'rgba(255,255,255,0.20)', 1);
    worldLine(proj, BIN_RX, -BIN_RY, BIN_H * 0.5, BIN_RX, BIN_RY, BIN_H * 0.5, 'rgba(255,255,255,0.16)', 1);

    // Back rim lips (bright cream/white padded top edge)
    const rimW = Math.max(2.6, s * 0.11);
    worldLine(proj, -BIN_RX, -BIN_RY, BIN_H, BIN_RX, -BIN_RY, BIN_H, '#1F2937', rimW + 1.8);
    worldLine(proj, -BIN_RX, -BIN_RY, BIN_H, BIN_RX, -BIN_RY, BIN_H, '#FFF8E8', rimW);
    worldLine(proj, BIN_RX, -BIN_RY, BIN_H, BIN_RX, BIN_RY, BIN_H, '#1F2937', rimW + 1.8);
    worldLine(proj, BIN_RX, -BIN_RY, BIN_H, BIN_RX, BIN_RY, BIN_H, '#F2E7D0', rimW);

    ctx.restore();
  }

  function drawBallBasketFront(proj) {
    const s = proj.scale;
    const outline = Math.max(1.2, s * 0.05);
    ctx.save();

    // Front-left translucent mesh wall (X = -BIN_RX)
    poly(proj, [
      [-BIN_RX, -BIN_RY, 0.06], [-BIN_RX, BIN_RY, 0.06],
      [-BIN_RX, BIN_RY, BIN_H], [-BIN_RX, -BIN_RY, BIN_H]
    ], 'rgba(15, 150, 144, 0.72)', '#152B2E', outline);

    // Front-right translucent mesh wall (Y = +BIN_RY)
    poly(proj, [
      [-BIN_RX, BIN_RY, 0.06], [BIN_RX, BIN_RY, 0.06],
      [BIN_RX, BIN_RY, BIN_H], [-BIN_RX, BIN_RY, BIN_H]
    ], 'rgba(19, 174, 166, 0.74)', '#152B2E', outline);

    // Crisp PE bin lattice bars on front walls
    for (let k = 1; k <= 3; k++) {
      const f = k / 4;
      const x = lerp(-BIN_RX, BIN_RX, f);
      worldLine(proj, x, BIN_RY, 0.08, x, BIN_RY, BIN_H, 'rgba(255,255,255,0.45)', 1.2);
      const y = lerp(-BIN_RY, BIN_RY, f);
      worldLine(proj, -BIN_RX, y, 0.08, -BIN_RX, y, BIN_H, 'rgba(255,255,255,0.38)', 1.2);
    }
    worldLine(proj, -BIN_RX, BIN_RY, BIN_H * 0.5, BIN_RX, BIN_RY, BIN_H * 0.5, 'rgba(255,255,255,0.42)', 1.2);
    worldLine(proj, -BIN_RX, -BIN_RY, BIN_H * 0.5, -BIN_RX, BIN_RY, BIN_H * 0.5, 'rgba(255,255,255,0.36)', 1.2);

    // Corner feet / small casters
    for (const [cx, cy] of [[-BIN_RX, BIN_RY], [BIN_RX, BIN_RY], [-BIN_RX, -BIN_RY]]) {
      worldLine(proj, cx, cy, 0, cx, cy, 0.10, '#1E293B', Math.max(2.2, s * 0.09));
    }

    // Front rim lips (drawn on top so ball visually sinks inside the bin!)
    const rimW = Math.max(2.8, s * 0.115);
    worldLine(proj, -BIN_RX, -BIN_RY, BIN_H, -BIN_RX, BIN_RY, BIN_H, '#1F2937', rimW + 1.8);
    worldLine(proj, -BIN_RX, -BIN_RY, BIN_H, -BIN_RX, BIN_RY, BIN_H, '#FFF8E8', rimW);
    worldLine(proj, -BIN_RX, BIN_RY, BIN_H, BIN_RX, BIN_RY, BIN_H, '#1F2937', rimW + 1.8);
    worldLine(proj, -BIN_RX, BIN_RY, BIN_H, BIN_RX, BIN_RY, BIN_H, '#FFFFFF', rimW);

    ctx.restore();
  }

  function drawHoop(proj, side) {
    // Basketball hoops exist on both baselines (not used in 3 Ball)
    const s = proj.scale;
    const basePostX = side * (COURT_X + 0.65);
    const boardX = side * (COURT_X - 0.85);
    const rimX = side * (COURT_X - 1.25);

    ctx.save();
    worldArc(proj, rimX, 0, 0.44, 0, Math.PI * 2, 16, null, 0, 'rgba(35, 28, 22, 0.13)');

    // Base pad & stanchion
    poly(proj, [
      [basePostX - 0.30, -0.40, 0], [basePostX + 0.30, -0.40, 0],
      [basePostX + 0.30,  0.40, 0], [basePostX - 0.30,  0.40, 0]
    ], '#2A4365', '#1A2D47', 1.1);
    worldLine(proj, basePostX, 0, 0.1, basePostX, 0, 3.25, '#334155', Math.max(2.8, s * 0.14));
    worldLine(proj, basePostX, 0, 3.25, boardX, 0, 3.16, '#475569', Math.max(2.3, s * 0.11));
    worldLine(proj, basePostX, 0, 2.60, boardX, 0, 2.90, '#64748B', Math.max(1.4, s * 0.07));

    // Backboard (translucent gym glass on near-left side so nothing behind is obscured)
    poly(proj, [
      [boardX, -0.82, 2.75], [boardX, 0.82, 2.75],
      [boardX,  0.82, 3.72], [boardX, -0.82, 3.72]
    ], side < 0 ? 'rgba(255, 255, 255, 0.66)' : 'rgba(255, 255, 255, 0.85)', '#334155', 1.8);

    // Shooter's inner red square
    poly(proj, [
      [boardX - side * 0.02, -0.27, 2.88], [boardX - side * 0.02, 0.27, 2.88],
      [boardX - side * 0.02,  0.27, 3.30], [boardX - side * 0.02, -0.27, 3.30]
    ], null, '#E0483E', 1.4);

    // Net
    const rimR = 0.23;
    const netBottomR = 0.14;
    for (let i = 0; i < 7; i++) {
      const a0 = (i / 7) * Math.PI * 2;
      const a1 = ((i + 0.5) / 7) * Math.PI * 2;
      worldLine(
        proj,
        rimX + Math.cos(a0) * rimR, Math.sin(a0) * rimR, 2.88,
        rimX + Math.cos(a1) * netBottomR, Math.sin(a1) * netBottomR, 2.45,
        'rgba(255,255,255,0.82)', 1.0
      );
    }

    // Orange rim
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const p = proj.project(rimX + Math.cos(a) * rimR, Math.sin(a) * rimR, 2.88);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = Math.max(2.0, s * 0.085);
    ctx.stroke();
    ctx.restore();
  }

  function drawHair(hx, hy, hr, color, style) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = '#261E1A';
    ctx.lineWidth = Math.max(1.0, hr * 0.16);

    if (style === 'spiky') {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.12, hr * 1.02, Math.PI * 1.05, Math.PI * 1.95);
      ctx.lineTo(hx + hr * 0.72, hy - hr * 1.15);
      ctx.lineTo(hx + hr * 0.35, hy - hr * 0.92);
      ctx.lineTo(hx + hr * 0.05, hy - hr * 1.28);
      ctx.lineTo(hx - hr * 0.28, hy - hr * 0.92);
      ctx.lineTo(hx - hr * 0.75, hy - hr * 1.12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (style === 'puffs') {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.18, hr * 1.05, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hx - hr * 0.78, hy - hr * 0.72, hr * 0.45, 0, Math.PI * 2);
      ctx.arc(hx + hr * 0.78, hy - hr * 0.72, hr * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (style === 'buns') {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.12, hr * 1.0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hx - hr * 0.72, hy - hr * 0.85, hr * 0.34, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx + hr * 0.72, hy - hr * 0.85, hr * 0.34, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (style === 'bob') {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.1, hr * 1.06, Math.PI * 0.75, Math.PI * 2.25);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.16, hr * 1.03, Math.PI * 0.98, Math.PI * 2.02);
      ctx.quadraticCurveTo(hx, hy - hr * 0.42, hx - hr * 1.02, hy - hr * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawChild(proj, p, t) {
    // Slightly boosted character scale so players read crisply even on phones!
    const s = proj.scale * 1.18;
    const outline = Math.max(1.2, s * 0.048);

    // 1. Ground shadow
    const gPt = proj.project(p.x, p.y, 0);
    const shScale = clamp(1 - p.z * 0.35, 0.52, 1);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(gPt.x, gPt.y, s * 0.36 * shScale, s * 0.18 * shScale, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(38, 28, 20, ${0.24 * shScale})`;
    ctx.fill();
    ctx.restore();

    const base = proj.project(p.x, p.y, p.z);
    const fDirX = Math.cos(p.faceAngle) * COS_Y + Math.sin(p.faceAngle) * SIN_Y;
    const faceSign = fDirX >= 0 ? 1 : -1;

    const runAmp = clamp(p.speed / 3.0, 0, 1);
    const swing = Math.sin(p.runPhase) * runAmp;
    const bob = Math.abs(Math.sin(p.runPhase)) * runAmp * s * 0.065;

    let leanX = 0;
    if (p.reach && p.reach.active) {
      const rPt = proj.project(p.reach.tx, p.reach.ty, 0.6);
      leanX = clamp((rPt.x - base.x) * 0.16, -s * 0.16, s * 0.16) * p.reach.amount;
    }

    const hipY = base.y - s * 0.46 - bob;
    const shoulderY = hipY - s * 0.40;
    const headY = shoulderY - s * 0.24;
    const bodyX = base.x + leanX;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 2. LEGS & SNEAKERS
    const stride = swing * s * 0.22;
    const liftL = Math.max(0, Math.cos(p.runPhase)) * runAmp * s * 0.08;
    const liftR = Math.max(0, -Math.cos(p.runPhase)) * runAmp * s * 0.08;

    const legs = [
      { hx: bodyX - s * 0.08, fx: bodyX - s * 0.09 - stride, fy: base.y - liftL },
      { hx: bodyX + s * 0.08, fx: bodyX + s * 0.09 + stride, fy: base.y - liftR }
    ];
    for (let i = 0; i < 2; i++) {
      const lg = legs[i];
      ctx.strokeStyle = '#261E1A';
      ctx.lineWidth = s * 0.13 + outline * 1.4;
      ctx.beginPath(); ctx.moveTo(lg.hx, hipY); ctx.lineTo(lg.fx, lg.fy - s * 0.05); ctx.stroke();

      ctx.strokeStyle = p.skin;
      ctx.lineWidth = s * 0.115;
      ctx.beginPath(); ctx.moveTo(lg.hx, hipY); ctx.lineTo(lg.fx, lg.fy - s * 0.05); ctx.stroke();

      // Sneaker
      ctx.beginPath();
      ctx.ellipse(lg.fx + faceSign * s * 0.04, lg.fy - s * 0.03, s * 0.105, s * 0.055, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = outline;
      ctx.strokeStyle = '#261E1A';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(lg.fx + faceSign * s * 0.06, lg.fy - s * 0.04, s * 0.032, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }

    // 3. ARMS
    const drawArm = (sx, sy, ex, ey) => {
      ctx.strokeStyle = '#261E1A';
      ctx.lineWidth = s * 0.105 + outline * 1.4;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = p.skin;
      ctx.lineWidth = s * 0.09;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.beginPath();
      ctx.arc(ex, ey, s * 0.052, 0, Math.PI * 2);
      ctx.fillStyle = p.skin;
      ctx.fill();
      ctx.lineWidth = outline * 0.85;
      ctx.strokeStyle = '#261E1A';
      ctx.stroke();
    };

    const armLen = s * 0.30;
    let lArmX = bodyX - s * 0.20 - swing * s * 0.14;
    let lArmY = shoulderY + armLen * 0.85;
    let rArmX = bodyX + s * 0.20 + swing * s * 0.14;
    let rArmY = shoulderY + armLen * 0.85;

    if (p.celebrating) {
      const wave = Math.sin(t * 14) * s * 0.06;
      lArmX = bodyX - s * 0.28; lArmY = shoulderY - s * 0.28 + wave;
      rArmX = bodyX + s * 0.28; rArmY = shoulderY - s * 0.28 - wave;
    } else if (p.clapping) {
      const cl = Math.abs(Math.sin(t * 11 + p.id)) * s * 0.08;
      lArmX = bodyX - s * 0.08 - cl; lArmY = shoulderY + s * 0.16;
      rArmX = bodyX + s * 0.08 + cl; rArmY = shoulderY + s * 0.16;
    } else if (p.z > 0.16) {
      // Joyful basket-bonus jump!
      lArmX = bodyX - s * 0.28; lArmY = shoulderY - s * 0.24;
      rArmX = bodyX + s * 0.28; rArmY = shoulderY - s * 0.24;
    } else if (p.catching) {
      // Two-handed clean catch cradle!
      lArmX = bodyX + faceSign * s * 0.20; lArmY = shoulderY - s * 0.04;
      rArmX = bodyX + faceSign * s * 0.28; rArmY = shoulderY + s * 0.06;
    } else if (p.throwAnim && p.throwAnim.active) {
      const thPt = proj.project(p.throwAnim.tx, p.throwAnim.ty, p.throwAnim.isLob ? 1.8 : 0.6);
      const dx = thPt.x - bodyX;
      const dy = thPt.y - shoulderY;
      const d = Math.hypot(dx, dy) || 1;
      const ux = dx / d, uy = dy / d;
      if (p.throwAnim.isLob) {
        if (p.throwAnim.phase < 0) {
          lArmX = bodyX - s * 0.14; lArmY = shoulderY + s * 0.06;
          rArmX = bodyX + s * 0.14; rArmY = shoulderY + s * 0.06;
        } else {
          lArmX = bodyX + ux * s * 0.20 - s * 0.08; lArmY = shoulderY - s * 0.30;
          rArmX = bodyX + ux * s * 0.24 + s * 0.08; rArmY = shoulderY - s * 0.32;
        }
      } else if (p.throwAnim.phase < 0) {
        rArmX = bodyX - ux * s * 0.26;
        rArmY = shoulderY - s * 0.16;
      } else {
        rArmX = bodyX + ux * s * 0.36;
        rArmY = shoulderY + uy * s * 0.24;
      }
    } else if (p.holdingBall) {
      rArmX = bodyX + faceSign * s * 0.22;
      rArmY = shoulderY + s * 0.12;
      lArmX = bodyX + faceSign * s * 0.08;
      lArmY = shoulderY + s * 0.16;
    }

    // Reaching arm across sideline to tag inside player (Rule 3B)
    if (p.reach && p.reach.active) {
      const rPt = proj.project(p.reach.tx, p.reach.ty, 0.72);
      const reachEndX = lerp(bodyX + s * 0.18, rPt.x, p.reach.amount * 0.94);
      const reachEndY = lerp(shoulderY + s * 0.16, rPt.y, p.reach.amount * 0.94);
      if (rPt.x >= bodyX) {
        rArmX = reachEndX; rArmY = reachEndY;
      } else {
        lArmX = reachEndX; lArmY = reachEndY;
      }
    }

    drawArm(bodyX - s * 0.15, shoulderY + s * 0.06, lArmX, lArmY);

    // 4. SHORTS & TORSO JERSEY
    ctx.beginPath();
    ctx.roundRect(bodyX - s * 0.175, hipY - s * 0.06, s * 0.35, s * 0.15, s * 0.05);
    ctx.fillStyle = p.shorts;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    const torsoW = s * 0.38;
    const torsoH = hipY - shoulderY + s * 0.03;
    const jGrad = ctx.createLinearGradient(bodyX - torsoW * 0.5, shoulderY, bodyX + torsoW * 0.5, shoulderY);
    jGrad.addColorStop(0, p.color);
    jGrad.addColorStop(0.65, p.color);
    jGrad.addColorStop(1, p.dark);

    ctx.beginPath();
    ctx.roundRect(bodyX - torsoW * 0.5, shoulderY, torsoW, torsoH, s * 0.11);
    ctx.fillStyle = jGrad;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    // White collar V-trim
    ctx.beginPath();
    ctx.arc(bodyX, shoulderY + s * 0.02, s * 0.08, 0.15, Math.PI - 0.15);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = Math.max(1.1, s * 0.04);
    ctx.stroke();

    // Crisp jersey number
    ctx.font = `900 ${Math.max(8.5, s * 0.22)}px system-ui, sans-serif`;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(25, 20, 18, 0.48)';
    ctx.lineWidth = 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const numY = shoulderY + torsoH * 0.56;
    ctx.strokeText(p.num, bodyX, numY);
    ctx.fillText(p.num, bodyX, numY);

    // 5. FRONT ARM
    drawArm(bodyX + s * 0.15, shoulderY + s * 0.06, rArmX, rArmY);

    // 6. HEAD, FACE & HAIR
    const hr = s * 0.195;
    ctx.beginPath();
    ctx.arc(bodyX, headY, hr, 0, Math.PI * 2);
    ctx.fillStyle = p.skin;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    const eyeOff = faceSign * hr * 0.22;
    ctx.fillStyle = '#1E1A18';
    ctx.beginPath();
    ctx.arc(bodyX + eyeOff - hr * 0.24, headY + hr * 0.04, Math.max(1.1, hr * 0.13), 0, Math.PI * 2);
    ctx.arc(bodyX + eyeOff + hr * 0.24, headY + hr * 0.04, Math.max(1.1, hr * 0.13), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(230, 95, 85, 0.22)';
    ctx.beginPath();
    ctx.ellipse(bodyX + eyeOff - hr * 0.36, headY + hr * 0.24, hr * 0.16, hr * 0.09, 0, 0, Math.PI * 2);
    ctx.ellipse(bodyX + eyeOff + hr * 0.36, headY + hr * 0.24, hr * 0.16, hr * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();

    drawHair(bodyX, headY, hr, p.hair, p.hairStyle);
    ctx.restore();
  }

  function drawTeacher(proj, teacher, t) {
    const s = proj.scale * 1.18;
    const outline = Math.max(1.2, s * 0.048);
    const base = proj.project(teacher.x, teacher.y, 0);

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(base.x, base.y, s * 0.42, s * 0.20, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(38, 28, 20, 0.22)';
    ctx.fill();

    const hipY = base.y - s * 0.56;
    const shoulderY = hipY - s * 0.48;
    const headY = shoulderY - s * 0.26;
    ctx.lineCap = 'round';

    // Tracksuit pants
    for (const side of [-1, 1]) {
      ctx.strokeStyle = '#261E1A';
      ctx.lineWidth = s * 0.15 + outline * 1.4;
      ctx.beginPath(); ctx.moveTo(base.x + side * s * 0.09, hipY); ctx.lineTo(base.x + side * s * 0.11, base.y - s * 0.04); ctx.stroke();
      ctx.strokeStyle = '#253238';
      ctx.lineWidth = s * 0.135;
      ctx.beginPath(); ctx.moveTo(base.x + side * s * 0.09, hipY); ctx.lineTo(base.x + side * s * 0.11, base.y - s * 0.04); ctx.stroke();
    }

    // Tracksuit jacket
    ctx.beginPath();
    ctx.roundRect(base.x - s * 0.23, shoulderY, s * 0.46, hipY - shoulderY + s * 0.05, s * 0.12);
    ctx.fillStyle = '#2D6167';
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    // Zipper & whistle lanyard
    ctx.beginPath();
    ctx.moveTo(base.x, shoulderY + s * 0.02);
    ctx.lineTo(base.x, hipY);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(base.x - s * 0.08, shoulderY + s * 0.03);
    ctx.lineTo(base.x, shoulderY + s * 0.24);
    ctx.lineTo(base.x + s * 0.08, shoulderY + s * 0.03);
    ctx.strokeStyle = '#F6C445';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Arms (blowing whistle at start, clapping at end)
    let rArmX = base.x + s * 0.25, rArmY = shoulderY + s * 0.34;
    let lArmX = base.x - s * 0.25, lArmY = shoulderY + s * 0.34;
    if (teacher.whistling) {
      rArmX = base.x + s * 0.10;
      rArmY = headY + s * 0.10;
      lArmX = base.x - s * 0.26;
      lArmY = shoulderY + s * 0.22;
    } else if (teacher.clapping) {
      const cl = Math.abs(Math.sin(t * 10)) * s * 0.08;
      lArmX = base.x - s * 0.08 - cl; lArmY = shoulderY + s * 0.20;
      rArmX = base.x + s * 0.08 + cl; rArmY = shoulderY + s * 0.20;
    }
    for (const [sx, ex, ey] of [[base.x - s * 0.18, lArmX, lArmY], [base.x + s * 0.18, rArmX, rArmY]]) {
      ctx.strokeStyle = '#261E1A';
      ctx.lineWidth = s * 0.12 + outline * 1.4;
      ctx.beginPath(); ctx.moveTo(sx, shoulderY + s * 0.07); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = '#2D6167';
      ctx.lineWidth = s * 0.105;
      ctx.beginPath(); ctx.moveTo(sx, shoulderY + s * 0.07); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.beginPath(); ctx.arc(ex, ey, s * 0.055, 0, Math.PI * 2);
      ctx.fillStyle = '#EDC29F'; ctx.fill(); ctx.lineWidth = outline * 0.8; ctx.strokeStyle = '#261E1A'; ctx.stroke();
    }

    // Head
    const hr = s * 0.21;
    ctx.beginPath();
    ctx.arc(base.x, headY, hr, 0, Math.PI * 2);
    ctx.fillStyle = '#EDC29F';
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();
    drawHair(base.x, headY, hr, '#C9C9C4', 'crop');

    // Comic whistle sound arcs during opening whistle
    if (teacher.whistling && teacher.whistleU >= 0) {
      const u = teacher.whistleU;
      const wx = base.x + hr * 1.15;
      const wy = headY + hr * 0.15;
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = Math.max(1.8, s * 0.065);
      for (let k = 0; k < 3; k++) {
        const phase = (u * 2.2 + k * 0.33) % 1;
        ctx.globalAlpha = (1 - phase) * 0.9;
        ctx.beginPath();
        ctx.arc(wx, wy, s * (0.14 + phase * 0.36), -0.65, 0.55);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawBallShadow(proj, ball) {
    if (ball.inBasket) return;
    const s = proj.scale * 1.12;
    const gPt = proj.project(ball.x, ball.y, 0);
    const hFactor = clamp(1 - ball.z * 0.22, 0.34, 1);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(gPt.x, gPt.y, s * 0.18 * hFactor, s * 0.10 * hFactor, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(30, 22, 16, ${0.30 * hFactor})`;
    ctx.fill();
    ctx.restore();
  }

  function drawBall(proj, ball) {
    const s = proj.scale * 1.14;
    const r = Math.max(4.6, s * 0.155);

    // Motion trail when flying
    if (ball.trail && ball.trail.length > 0) {
      ctx.save();
      for (let i = ball.trail.length - 1; i >= 0; i--) {
        const tp = proj.project(ball.trail[i].x, ball.trail[i].y, ball.trail[i].z);
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, r * (0.45 + 0.45 * ball.trail[i].a), 0, Math.PI * 2);
        ctx.fillStyle = ball.lob
          ? `rgba(15, 150, 144, ${0.30 * ball.trail[i].a})`
          : `rgba(255, 183, 3, ${0.32 * ball.trail[i].a})`;
        ctx.fill();
      }
      ctx.restore();
    }

    // Yellow foam ball body
    const pt = proj.project(ball.x, ball.y, ball.z);
    ctx.save();
    const grad = ctx.createRadialGradient(pt.x - r * 0.32, pt.y - r * 0.34, r * 0.1, pt.x, pt.y, r);
    grad.addColorStop(0, '#FFF4A3');
    grad.addColorStop(0.45, '#FFC20A');
    grad.addColorStop(1, '#DF7F00');
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = Math.max(1.2, s * 0.048);
    ctx.strokeStyle = '#3B2314';
    ctx.stroke();
    ctx.restore();
  }

  function drawSparks(proj, sparks) {
    const s = proj.scale * 1.14;
    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i];
      const pt = proj.project(sp.x, sp.y, sp.z);
      const u = sp.u;
      const alpha = 1 - easeInOutQuad(u);
      const isBig = sp.kind === 'basket';
      const rad = s * ((isBig ? 0.34 : 0.22) + easeOutCubic(u) * (isBig ? 0.82 : 0.56));

      const styles = {
        hit:    { ring: '#EF4444', fill: '#FDE047', stroke: '#DC2626' },
        foul:   { ring: '#DC2626', fill: '#FECACA', stroke: '#991B1B' },
        tag:    { ring: '#10B981', fill: '#A7F3D0', stroke: '#047857' },
        catch:  { ring: '#0F9690', fill: '#CCFBF1', stroke: '#0F766E' },
        basket: { ring: '#0F9690', fill: '#FEF08A', stroke: '#0F766E' }
      };
      const st = styles[sp.kind] || styles.hit;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pt.x, pt.y);

      ctx.beginPath();
      ctx.arc(0, 0, rad * 0.88, 0, Math.PI * 2);
      ctx.strokeStyle = st.ring;
      ctx.lineWidth = Math.max(1.5, (1 - u) * 3.6);
      ctx.stroke();

      const spikes = isBig ? 10 : 8;
      ctx.beginPath();
      for (let k = 0; k < spikes * 2; k++) {
        const a = (k / (spikes * 2)) * Math.PI * 2 + 0.2;
        const rr = k % 2 === 0 ? rad : rad * 0.42;
        const x = Math.cos(a) * rr;
        const y = Math.sin(a) * rr;
        if (k === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = st.fill;
      ctx.fill();
      ctx.strokeStyle = st.stroke;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawComicBadge(proj, badge, canvasW, canvasH) {
    if (!badge || badge.alpha <= 0.01) return;
    const pt = proj.project(badge.x, badge.y, badge.z);

    const palettes = {
      gold:    { bg: '#FEF08A', fg: '#713F12', border: '#261E1A', tail: !badge.noTail },
      action:  { bg: '#FFFBEB', fg: '#92400E', border: '#261E1A', tail: true },
      hit:     { bg: '#FEE2E2', fg: '#B91C1C', border: '#261E1A', tail: true },
      swap:    { bg: '#CCFBF1', fg: '#115E59', border: '#261E1A', tail: true },
      tag:     { bg: '#FCE7F3', fg: '#9D174D', border: '#261E1A', tail: true },
      catch:   { bg: '#D1FAE5', fg: '#065F46', border: '#261E1A', tail: true },
      freeBig: { bg: '#DCFCE7', fg: '#166534', border: '#261E1A', tail: false },
      win:     { bg: '#FEF08A', fg: '#9A3412', border: '#261E1A', tail: true }
    };
    const pal = palettes[badge.style] || palettes.gold;

    let fontSize = Math.round(clamp(canvasW * 0.023, 13, 21));
    ctx.save();
    ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
    let tw = ctx.measureText(badge.text).width;
    let padX = fontSize * 0.78;
    const maxBW = canvasW - 26;
    if (tw + padX * 2 > maxBW) {
      const shrink = maxBW / (tw + padX * 2);
      fontSize = Math.max(10, Math.floor(fontSize * shrink));
      ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
      tw = ctx.measureText(badge.text).width;
      padX = fontSize * 0.72;
    }
    const padY = fontSize * 0.44;
    const bw = tw + padX * 2;
    const bh = fontSize + padY * 2;

    const bx = clamp(pt.x, bw * 0.5 + 12, canvasW - bw * 0.5 - 12);
    const by = clamp(pt.y, bh * 0.5 + 12, canvasH - bh * 0.5 - 18);

    ctx.globalAlpha = badge.alpha;
    ctx.translate(bx, by);
    ctx.scale(badge.scale, badge.scale);

    // Comic offset hard shadow
    ctx.fillStyle = 'rgba(31, 26, 22, 0.24)';
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5 + 3.5, -bh * 0.5 + 4, bw, bh, 11);
    ctx.fill();

    // Badge body
    ctx.fillStyle = pal.bg;
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, 11);
    ctx.fill();
    ctx.stroke();

    // Pointer tail
    if (pal.tail) {
      ctx.beginPath();
      ctx.moveTo(-6, bh * 0.5 - 1);
      ctx.lineTo(0, bh * 0.5 + 8);
      ctx.lineTo(7, bh * 0.5 - 1);
      ctx.closePath();
      ctx.fillStyle = pal.bg;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-6, bh * 0.5);
      ctx.lineTo(0, bh * 0.5 + 8);
      ctx.lineTo(7, bh * 0.5);
      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }

    ctx.fillStyle = pal.fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badge.text, 0, 1);
    ctx.restore();
  }

  // Deterministic celebratory confetti (pure function of t!)
  function drawVictoryConfetti(proj, state) {
    if (state.t < 32.10) return;
    const dt = state.t - 32.10;
    const wP = state.players[7];
    const origin = proj.project(wP.x, wP.y, 1.5);
    const colors = ['#E0483E', '#2573E0', '#1D9A5E', '#F59E0B', '#7E4AD8', '#E84A9C'];

    ctx.save();
    for (let i = 0; i < 30; i++) {
      const seed = i * 2.39996;
      const angle = -Math.PI * 0.5 + Math.sin(seed * 3.1) * 1.15;
      const speed = 58 + (i % 7) * 18;
      const gravity = 82;
      const px = origin.x + Math.cos(angle) * speed * dt;
      const py = origin.y + Math.sin(angle) * speed * dt + 0.5 * gravity * dt * dt;
      const alpha = clamp(1 - dt / 2.1, 0, 1);
      if (alpha <= 0.02) continue;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(px, py);
      ctx.rotate(seed + dt * (4 + (i % 5)));
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(-4, -2.5, 8, 5);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawTransitionCard(alpha, w, h) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;

    ctx.fillStyle = '#F7F1E3';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(15, 150, 144, 0.08)';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.65); ctx.lineTo(w, h * 0.25); ctx.lineTo(w, h * 0.48); ctx.lineTo(0, h * 0.88);
    ctx.closePath();
    ctx.fill();

    const fontSize = Math.round(clamp(w * 0.044, 22, 38));
    ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
    const txt = T('sonra');
    const tw = ctx.measureText(txt).width;
    const bw = tw + fontSize * 1.8;
    const bh = fontSize * 2.1;

    ctx.fillStyle = 'rgba(31, 26, 22, 0.16)';
    ctx.beginPath();
    ctx.roundRect(w * 0.5 - bw * 0.5 + 5, h * 0.5 - bh * 0.5 + 6, bw, bh, 16);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#261E1A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(w * 0.5 - bw * 0.5, h * 0.5 - bh * 0.5, bw, bh, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1F2421';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, w * 0.5, h * 0.5 + 1);
    ctx.restore();
  }

  function renderFrame(t) {
    if (!ensureCanvas()) return null;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (w <= 0 || h <= 0) return null;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Warm cream background matching Mantar
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#F5F0E6');
    bgGrad.addColorStop(1, '#E8E0D1');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const state = computeState(t);
    const proj = createProjector(w, h);

    // 1. Gym walls, full parquet court & floor markings
    drawGymEnvironment(proj, state);

    // 2. Ball shadows always on floor beneath characters/balls
    for (let i = 0; i < state.balls.length; i++) {
      drawBallShadow(proj, state.balls[i]);
    }

    // 3. Depth-sorted 3D entities (largest depth = furthest away, drawn first)
    const drawables = [];

    // Left & right basketball hoops (present in gym, not used in 3 Ball)
    drawables.push({ depth: proj.depthOf(-COURT_X + 0.6, 0), draw: () => drawHoop(proj, -1) });
    drawables.push({ depth: proj.depthOf(COURT_X - 0.6, 0),  draw: () => drawHoop(proj,  1) });

    // Low PE Ball Basket at center spot (split back + front so ball drops visibly inside!)
    drawables.push({ depth: proj.depthOf(0, 0) + 0.42, draw: () => drawBallBasketBack(proj) });
    drawables.push({ depth: proj.depthOf(0, 0) - 0.42, draw: () => drawBallBasketFront(proj) });

    // Teacher on sideline
    drawables.push({
      depth: proj.depthOf(state.teacher.x, state.teacher.y),
      draw: () => drawTeacher(proj, state.teacher, state.t)
    });

    // 12 Players
    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      drawables.push({
        depth: proj.depthOf(p.x, p.y),
        draw: () => drawChild(proj, p, state.t)
      });
    }

    // 3 Yellow Foam Balls
    for (let i = 0; i < state.balls.length; i++) {
      const b = state.balls[i];
      const depthBias = b.inBasket ? 0 : (b.state === 'held' ? -0.18 : 0);
      drawables.push({
        depth: proj.depthOf(b.x, b.y) + depthBias,
        draw: () => drawBall(proj, b)
      });
    }

    drawables.sort((a, b) => b.depth - a.depth);
    for (let i = 0; i < drawables.length; i++) {
      drawables[i].draw();
    }

    // 4. Effects above characters: impact sparks, confetti, single active comic badge
    drawSparks(proj, state.sparks);
    drawVictoryConfetti(proj, state);
    if (!window.VIDEO_KAPLAMA) drawComicBadge(proj, state.badge, w, h);

    // 5. "Bir süre sonra…" intertitle overlay
    drawTransitionCard(state.transitionAlpha, w, h);

    return {
      ruleIdx: state.ruleIdx,
      statusText: state.statusText,
      onCourt: state.onCourt,
      outCount: state.outCount,
      // Video kamerası için: rozet ve topların ekran x konumu (sitede kullanılmıyor)
      odak: {
        rozet: state.badge && state.badge.alpha > 0.01 ? proj.project(state.badge.x, state.badge.y, 0).x * dpr : null,
        rozetBilgi: state.badge && state.badge.alpha > 0.01 ? (() => { const q = proj.project(state.badge.x, state.badge.y, state.badge.z); return { x: q.x * dpr, y: q.y * dpr, metin: state.badge.text, stil: state.badge.style, alfa: state.badge.alpha, olcek: state.badge.scale }; })() : null,
        toplar: state.balls.map(b => [proj.project(b.x, b.y, 0).x * dpr, b.state])
      }
    };
  }

  return { DURATION, RULES, render: renderFrame, rate: getDramaticRate };
})();
