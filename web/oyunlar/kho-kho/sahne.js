// Kho Kho sahnesi: izometrik 2.5D tam saha salon. UcTopSahne ile aynı görsel dil ve yapıda.
// Zamanın saf fonksiyonu: KhoKhoSahne.render(t) kareyi çizer ve durumu döndürür.
window.KhoKhoSahne = (() => {
  'use strict';
  const T = k => Dil.t(k);

  const DURATION = 85.0;

  // Court & gym geometry (Kho Kho school court centered at origin, x long axis)
  const COURT_X = 10.0;
  const COURT_Y = 4.5;
  const APRON_X = 10.85;
  const APRON_Y_BACK = -5.95;
  const APRON_Y_FRONT = 5.35;
  const POST_X = 9.0;
  const POST_H = 1.20;
  const LANE_X = 8.0;
  const SQUARE_XS = [-7, -5, -3, -1, 1, 3, 5, 7];
  const WAIT_Y = -5.22;

  // ---------------------------------------------------------------------------
  // 1. RULES METADATA (8 steps, click-to-jump timestamps)
  // ---------------------------------------------------------------------------
  const RULES = [
    { startT: 0.0,  jumpT: 0.0  }, // 1. Kurulum
    { startT: 5.0,  jumpT: 5.0  }, // 2. Kho ile görev devri
    { startT: 15.0, jumpT: 15.0 }, // 3. Geri dönülmez
    { startT: 24.0, jumpT: 24.0 }, // 4. Ebeleme
    { startT: 30.0, jumpT: 30.0 }, // 5. Yeni grup
    { startT: 42.0, jumpT: 42.0 }, // 6. Kho zinciri
    { startT: 60.0, jumpT: 60.0 }, // 7. Son grup
    { startT: 76.0, jumpT: 76.0 }  // 8. Süre biter, roller değişir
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

  // Subtle dramatic slow-motion multiplier during key moments (render stays pure f(t))
  function getDramaticRate(t) {
    const beats = [
      [7.90,  8.38,  0.58], // Rule 2: Kho #1
      [11.40, 11.88, 0.58], // Rule 2: Kho #2
      [16.00, 16.70, 0.55], // Rule 3: Runner reverses, chaser cannot turn back
      [19.00, 19.65, 0.58], // Rule 3: Rounding right post
      [25.35, 26.00, 0.52], // Rule 4: Tag #1 (R0)
      [30.90, 31.38, 0.60], // Rule 5: Kho #3
      [33.18, 33.68, 0.56], // Rule 5: Tag #2 (R1)
      [37.08, 37.58, 0.56], // Rule 5: Tag #3 (R2)
      [43.72, 44.14, 0.65], // Rule 6: Kho #4
      [46.02, 46.44, 0.65], // Rule 6: Kho #5
      [47.90, 48.38, 0.56], // Rule 6: Tag #4 (R3 near left post)
      [51.48, 51.90, 0.65], // Rule 6: Kho #6
      [53.45, 53.92, 0.56], // Rule 6: Tag #5 (R4 near sideline)
      [55.02, 55.44, 0.65], // Rule 6: Kho #7
      [56.85, 57.32, 0.56], // Rule 6: Tag #6 (R5)
      [62.32, 62.92, 0.60], // Rule 7: Rounding left post
      [67.00, 67.48, 0.60], // Rule 7: Kho #8
      [70.25, 70.85, 0.54]  // Rule 7: Tag #7 (R6)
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
  // 3. ISOMETRIC 2.5D PROJECTION (close camera: court ~94% width, figures ~12.2% height)
  // ---------------------------------------------------------------------------
  const YAW = 9.5 * Math.PI / 180;
  const PITCH = 41 * Math.PI / 180;
  const COS_Y = Math.cos(YAW);
  const SIN_Y = Math.sin(YAW);
  const SIN_P = Math.sin(PITCH);
  const COS_P = Math.cos(PITCH);

  function createProjector(w, h) {
    const scale = Math.min(w / 22.56, h / 12.97);
    const ox = w * 0.502;
    const oy = h * 0.575;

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
  // 4. CHARACTER DEFINITIONS (9 Turquoise Chasers + 9 Burgundy Runners + Teacher)
  // ---------------------------------------------------------------------------
  const CHASER_PAL = { color: '#0B9E9E', light: '#33C0C0', dark: '#076F6F', shorts: '#1E3438' };
  const RUNNER_PAL = { color: '#9B1D42', light: '#C63861', dark: '#6E112D', shorts: '#2E2330' };

  const PLAYERS_DEF = [
    // 0..8: Chasers (Turquoise)
    { id: 0,  team: 'chaser', num: '1', ...CHASER_PAL, skin: '#F4C5A2', hair: '#2B211C', hairStyle: 'spiky' },
    { id: 1,  team: 'chaser', num: '2', ...CHASER_PAL, skin: '#D49A72', hair: '#1E1A18', hairStyle: 'buns'  },
    { id: 2,  team: 'chaser', num: '3', ...CHASER_PAL, skin: '#F8D4BA', hair: '#6A4024', hairStyle: 'crop'  },
    { id: 3,  team: 'chaser', num: '4', ...CHASER_PAL, skin: '#ECC09B', hair: '#241B19', hairStyle: 'bob'   },
    { id: 4,  team: 'chaser', num: '5', ...CHASER_PAL, skin: '#B57B56', hair: '#1D1816', hairStyle: 'buzz'  },
    { id: 5,  team: 'chaser', num: '6', ...CHASER_PAL, skin: '#F5CCB0', hair: '#7D5132', hairStyle: 'puffs' },
    { id: 6,  team: 'chaser', num: '7', ...CHASER_PAL, skin: '#C88D68', hair: '#2A2522', hairStyle: 'side'  },
    { id: 7,  team: 'chaser', num: '8', ...CHASER_PAL, skin: '#E6B48C', hair: '#3B281E', hairStyle: 'wavy'  },
    { id: 8,  team: 'chaser', num: '9', ...CHASER_PAL, skin: '#9E6B4B', hair: '#1E1A18', hairStyle: 'spiky' },
    // 9..17: Runners (Burgundy)
    { id: 9,  team: 'runner', num: '1', ...RUNNER_PAL, skin: '#F4C5A2', hair: '#4A3121', hairStyle: 'puffs' },
    { id: 10, team: 'runner', num: '2', ...RUNNER_PAL, skin: '#C88D68', hair: '#211D1B', hairStyle: 'spiky' },
    { id: 11, team: 'runner', num: '3', ...RUNNER_PAL, skin: '#F8D4BA', hair: '#533522', hairStyle: 'bob'   },
    { id: 12, team: 'runner', num: '4', ...RUNNER_PAL, skin: '#B57B56', hair: '#1E1A18', hairStyle: 'crop'  },
    { id: 13, team: 'runner', num: '5', ...RUNNER_PAL, skin: '#ECC09B', hair: '#6A4024', hairStyle: 'buns'  },
    { id: 14, team: 'runner', num: '6', ...RUNNER_PAL, skin: '#D49A72', hair: '#2B211C', hairStyle: 'buzz'  },
    { id: 15, team: 'runner', num: '7', ...RUNNER_PAL, skin: '#F5CCB0', hair: '#3A2E28', hairStyle: 'side'  },
    { id: 16, team: 'runner', num: '8', ...RUNNER_PAL, skin: '#9E6B4B', hair: '#1E1A18', hairStyle: 'wavy'  },
    { id: 17, team: 'runner', num: '9', ...RUNNER_PAL, skin: '#E9BA96', hair: '#4A3121', hairStyle: 'crop'  }
  ];

  // Continuous keyframes [t, x, y] — zero teleports across the full 85s round
  const PLAYER_TRACKS = [
    // 0: C0 (#1) - S0 (-7,+y) -> Kho #3 (31.10) -> tags R1 (33.40) & R2 (37.30) -> rounds right post -> Kho #4 at S4 (43.90) -> Kho #8 (67.20) -> tags R6 (70.50) -> rounds right post -> waiting (-1.8)
    [
      [0.00,  -7.00,  0.00],
      [31.10, -7.00,  0.00],
      [31.65, -6.20,  1.45],
      [32.55, -3.80,  2.25],
      [33.40, -1.55,  2.45], // Tag #2: touches R1
      [33.85, -0.95,  2.45],
      [35.40,  2.80,  2.35],
      [36.50,  5.20,  2.25],
      [37.30,  6.85,  2.15], // Tag #3: touches R2
      [37.80,  7.40,  2.10],
      [39.00,  8.70,  1.20], // Rounds right post legally while Group 2 enters
      [39.80,  9.72,  0.50],
      [40.30,  9.78, -0.48],
      [41.00,  8.80, -1.25],
      [42.00,  7.20, -1.65],
      [43.10,  3.60, -1.55],
      [43.90,  1.00, -0.68], // Kho #4: taps C3 on S4 (+1,+y) from behind
      [44.10,  1.00, -0.68],
      [44.60,  1.00,  0.00],
      [67.20,  1.00,  0.00],
      [67.75,  1.70,  1.50], // Launched by Kho #8 into +y (+x)
      [69.00,  3.60,  2.35],
      [70.50,  5.85,  2.55], // Tag #7: touches R6
      [71.00,  6.45,  2.55],
      [72.20,  8.55,  1.25], // Rounds right post chasing remaining G3 runners
      [72.95,  9.72,  0.50],
      [73.45,  9.78, -0.48],
      [74.15,  8.70, -1.35],
      [75.20,  5.40, -1.95],
      [76.10,  3.00, -2.10],
      [76.50,  2.80, -2.10],
      [77.80,  0.20, -3.60], // Role swap: back-middle corridor to waiting strip
      [79.00, -1.80,  WAIT_Y],
      [85.00, -1.80,  WAIT_Y]
    ],
    // 1: C1 (#2) - S1 (-5,-y) -> Kho #5 (46.20) -> tags R3 near left post (48.10) -> rounds left post -> Kho #6 at S3 (51.65) -> waiting (-3.8)
    [
      [0.00,  -5.00,  0.00],
      [46.20, -5.00,  0.00],
      [46.75, -5.75, -1.35],
      [47.50, -6.95, -1.25],
      [48.10, -7.85, -1.05], // Tag #4: corners & tags R3 near left post
      [48.45, -8.35, -0.95],
      [49.05, -9.68, -0.45], // Rounds left post legally
      [49.55, -9.68,  0.52],
      [50.15, -8.40,  1.20],
      [50.95, -4.60,  1.30],
      [51.65, -1.00,  0.68], // Kho #6: taps C8 on S3 (-1,-y) from behind
      [51.85, -1.00,  0.68],
      [52.35, -1.00,  0.00],
      [76.90, -1.00,  0.00],
      [78.00, -1.90, -2.35], // Role swap to waiting strip
      [79.60, -3.80,  WAIT_Y],
      [85.00, -3.80,  WAIT_Y]
    ],
    // 2: C2 (#3) - S2 (-3,+y) -> waiting (-4.8)
    [
      [0.00,  -3.00,  0.00],
      [76.80, -3.00,  0.00],
      [77.85, -3.60, -2.35],
      [79.40, -4.80,  WAIT_Y],
      [85.00, -4.80,  WAIT_Y]
    ],
    // 3: C3 (#4) - S3 (-1,-y) -> Kho #1 (8.10) -> Kho #2 at S4 (11.60) -> Kho #4 (43.90) -> Kho #5 at S1 (46.20) -> waiting (-5.8)
    [
      [0.00,  -1.00,  0.00],
      [8.10,  -1.00,  0.00],
      [8.70,  -0.70, -1.45],
      [9.65,  -0.10, -2.05],
      [10.65,  0.48, -1.55],
      [11.60,  1.00, -0.68], // Kho #2: taps C4 on S4 (+1,+y) from behind
      [11.80,  1.00, -0.68],
      [12.30,  1.00,  0.00],
      [43.90,  1.00,  0.00],
      [44.45,  0.25,  1.45], // Launched by Kho #4 into +y (-x)
      [45.35, -2.20,  1.65],
      [46.20, -5.00,  0.68], // Kho #5: taps C1 on S1 (-5,-y) from behind
      [46.40, -5.00,  0.68],
      [46.90, -5.00,  0.00],
      [76.70, -5.00,  0.00],
      [77.70, -5.25, -2.35],
      [79.20, -5.80,  WAIT_Y],
      [85.00, -5.80,  WAIT_Y]
    ],
    // 4: C4 (#5) - S4 (+1,+y) -> Kho #2 (11.60) -> blocked reverse (16.0) -> right post (19.25) -> tags R0 (25.60) -> Kho #3 at S0 (31.10) -> waiting (-6.8)
    [
      [0.00,   1.00,  0.00],
      [11.60,  1.00,  0.00],
      [12.25,  1.45,  1.50],
      [13.50,  2.85,  2.15],
      [14.80,  4.45,  2.15],
      [16.00,  6.05,  2.15],
      [17.30,  6.20,  2.15], // Brakes & cannot reverse!
      [18.30,  8.35,  1.25], // Sprints to right post
      [19.00,  9.70,  0.56], // Rounds +x post
      [19.45,  9.80, -0.45], // Switches to -y side
      [19.95,  8.85, -1.25], // Legally chasing -x
      [21.20,  6.00, -2.05],
      [22.70,  2.60, -2.45],
      [24.20, -0.25, -2.62],
      [25.60, -2.45, -2.68], // Tag #1: touches R0's shoulder
      [26.10, -2.80, -2.68],
      [28.20, -5.20, -2.35],
      [29.90, -6.45, -1.55],
      [31.10, -7.00, -0.68], // Kho #3: taps C0 on S0 (-7,+y) from behind
      [31.30, -7.00, -0.68],
      [31.80, -7.00,  0.00],
      [76.60, -7.00,  0.00],
      [77.60, -6.90, -2.35],
      [79.00, -6.80,  WAIT_Y],
      [85.00, -6.80,  WAIT_Y]
    ],
    // 5: C5 (#6) - S5 (+3,-y) -> waiting (-0.8)
    [
      [0.00,   3.00,  0.00],
      [77.10,  3.00,  0.00],
      [78.20,  1.60, -2.40],
      [79.80, -0.80,  WAIT_Y],
      [85.00, -0.80,  WAIT_Y]
    ],
    // 6: C6 (#7) - S6 (+5,+y) -> Kho #7 (55.20) -> tags R5 (57.05) -> rounds left post (62.6) -> Kho #8 at S4 (67.20) -> waiting (-2.8)
    [
      [0.00,   5.00,  0.00],
      [55.20,  5.00,  0.00],
      [55.75,  4.10,  1.55],
      [56.40,  2.45,  2.45],
      [57.05,  1.10,  2.70], // Tag #6: touches R5
      [57.50,  0.50,  2.65],
      [59.00, -2.80,  2.25],
      [60.40, -5.80,  1.80],
      [61.55, -8.35,  1.20], // Sprints to left post (Rule 7)
      [62.35, -9.72,  0.52],
      [62.85, -9.78, -0.48],
      [63.45, -8.75, -1.25],
      [64.80, -5.20, -2.15],
      [66.10, -1.40, -1.85],
      [67.20,  1.00, -0.68], // Kho #8: taps C0 on S4 (+1,+y) from behind
      [67.40,  1.00, -0.68],
      [67.90,  1.00,  0.00],
      [77.00,  1.00,  0.00],
      [78.10, -0.30, -2.40],
      [79.75, -2.80,  WAIT_Y],
      [85.00, -2.80,  WAIT_Y]
    ],
    // 7: C7 (#8) - S7 (+7,-y) -> waiting (+1.2)
    [
      [0.00,   7.00,  0.00],
      [77.30,  7.00,  0.00],
      [78.20,  5.60, -2.20],
      [79.30,  3.20, -3.70],
      [80.40,  1.20,  WAIT_Y],
      [85.00,  1.20,  WAIT_Y]
    ],
    // 8: C8 (#9) - Starts active chaser at left post -> Kho #1 at S3 (8.10) -> Kho #6 (51.65) -> tags R4 near sideline (53.65) -> Kho #7 at S6 (55.20) -> waiting (+0.2)
    [
      [0.00,  -8.55,  0.95],
      [4.50,  -8.55,  0.95],
      [5.10,  -8.30,  1.40],
      [6.25,  -5.20,  1.95],
      [7.25,  -2.65,  1.60],
      [8.10,  -1.00,  0.68], // Kho #1: taps C3 on S3 (-1,-y) from behind
      [8.30,  -1.00,  0.68],
      [8.80,  -1.00,  0.00],
      [51.65, -1.00,  0.00],
      [52.20, -0.35, -1.55], // Launched by Kho #6 into -y (+x)
      [52.95,  0.90, -3.20],
      [53.65,  2.10, -4.00], // Tag #5: corners & tags R4 near back sideline
      [54.05,  2.75, -3.85],
      [54.65,  4.05, -2.20],
      [55.20,  5.00, -0.68], // Kho #7: taps C6 on S6 (+5,+y) from behind
      [55.40,  5.00, -0.68],
      [55.90,  5.00,  0.00],
      [77.20,  5.00,  0.00],
      [78.30,  3.40, -2.40],
      [80.10,  0.20,  WAIT_Y],
      [85.00,  0.20,  WAIT_Y]
    ],

    // 9: R0 (#1, Group 1 hero runner) -> tagged at 25.60 -> sits at +2.2 -> role swap: active chaser at right post
    [
      [0.00,  -6.80,  WAIT_Y],
      [1.85,  -6.80,  WAIT_Y],
      [2.85,  -6.00, -2.40],
      [3.85,  -6.00,  0.00], // Gap S0/S1
      [4.90,  -4.90,  2.35],
      [6.20,  -2.50,  2.20],
      [7.15,  -2.00,  0.00], // Gap S2/S3
      [8.25,  -0.70, -2.25],
      [9.30,   0.25, -2.30],
      [10.20,  0.00,  0.00], // Gap S3/S4
      [11.30,  1.75,  2.20],
      [13.20,  4.10,  2.35],
      [14.80,  6.00,  2.35],
      [15.70,  7.40,  2.35], // Suddenly reverses!
      [16.65,  6.50,  3.65],
      [17.75,  4.00,  3.35],
      [18.70,  2.00,  0.00], // Gap S4/S5
      [20.00,  3.00, -2.40],
      [22.00,  1.30, -2.55],
      [24.00, -1.25, -2.65],
      [25.60, -3.20, -2.70], // Tag #1!
      [26.15, -3.65, -2.75],
      [27.30, -3.65, -4.75],
      [28.50, -0.50, -5.05],
      [29.60,  2.20,  WAIT_Y],
      [81.20,  2.20,  WAIT_Y],
      [82.50,  6.50, -2.50], // Role swap via right edge -> standing active chaser at right post
      [84.00,  8.55,  0.95],
      [85.00,  8.55,  0.95]
    ],
    // 10: R1 (#2, Group 1) -> tagged at 33.40 -> sits at +3.2 -> role swap: S7 (+7,-y)
    [
      [0.00,  -5.80,  WAIT_Y],
      [2.00,  -5.80,  WAIT_Y],
      [3.40,  -4.00, -2.80],
      [6.00,  -0.50, -2.90],
      [10.50,  4.20, -3.00],
      [15.50,  5.20, -2.85],
      [20.50, -1.80, -3.15],
      [25.50, -6.20, -2.85],
      [28.50, -6.00, -2.20],
      [29.80, -6.00,  0.00], // Gap S0/S1 into +y
      [31.10, -5.10,  1.85],
      [32.40, -3.00,  2.45],
      [33.40, -0.85,  2.48], // Tag #2!
      [33.90, -0.45,  2.50],
      [35.20,  0.00,  0.00], // Exits via gap S3/S4
      [36.10,  1.40, -4.75],
      [37.00,  3.20,  WAIT_Y],
      [80.60,  3.20,  WAIT_Y],
      [81.80,  7.40, -2.50], // Role swap via right edge & front corridor
      [82.90,  7.40,  1.40],
      [83.35,  7.00,  1.35],
      [83.90,  7.00,  0.00],
      [85.00,  7.00,  0.00]
    ],
    // 11: R2 (#3, Group 1) -> tagged at 37.30 -> sits at +4.2 -> role swap: S6 (+5,+y)
    [
      [0.00,  -4.80,  WAIT_Y],
      [2.15,  -4.80,  WAIT_Y],
      [3.50,   2.00, -2.75],
      [4.30,   4.00,  0.00], // Gap S5/S6
      [5.20,   5.20,  2.95],
      [11.00,  6.80,  3.35],
      [17.00,  1.50,  3.55],
      [23.00, -3.80,  3.25],
      [29.00,  1.50,  3.10],
      [33.40,  3.60,  2.85],
      [35.80,  5.90,  2.35],
      [37.30,  7.55,  2.15], // Tag #3!
      [37.85,  8.05,  2.10],
      [39.10,  8.50, -2.20],
      [39.95,  6.60, -4.80],
      [40.80,  4.20,  WAIT_Y],
      [80.00,  4.20,  WAIT_Y],
      [81.10,  7.70, -2.50], // Role swap via right edge & front corridor
      [82.30,  7.70,  1.60],
      [83.20,  5.00,  1.60],
      [83.90,  5.00,  0.00],
      [85.00,  5.00,  0.00]
    ],
    // 12: R3 (#4, Group 2) -> enters 38.80 -> zigzags -> tagged near left post (48.10) -> sits at +5.2 -> role swap: S5 (+3,-y)
    [
      [0.00,  -3.80,  WAIT_Y],
      [38.80, -3.80,  WAIT_Y],
      [40.20,  0.50, -2.60],
      [41.80,  3.50, -2.35],
      [42.80,  2.00,  0.00], // Zig #1 (S4/S5 into +y)
      [43.90,  0.40,  2.05],
      [45.10, -2.00,  0.00], // Zig #2 (S2/S3 into -y)
      [46.20, -4.40, -2.10],
      [47.25, -6.90, -1.75],
      [48.10, -8.55, -0.95], // Tag #4 near left post!
      [48.55, -8.85, -0.95],
      [49.80, -8.40, -4.85],
      [51.60, -1.20, -5.05],
      [53.20,  5.20,  WAIT_Y],
      [79.40,  5.20,  WAIT_Y],
      [80.50,  8.00, -2.50], // Role swap via right edge & front corridor
      [81.70,  8.00,  1.80],
      [83.10,  3.00,  1.80],
      [83.80,  3.00,  0.00],
      [85.00,  3.00,  0.00]
    ],
    // 13: R4 (#5, Group 2) -> enters 38.95 -> zigzags -> tagged near back sideline (53.65) -> sits at +6.2 -> role swap: S4 (+1,+y)
    [
      [0.00,  -2.80,  WAIT_Y],
      [38.95, -2.80,  WAIT_Y],
      [40.40, -2.00, -2.30],
      [41.20, -2.00,  0.00], // Zig #1 (S2/S3 into +y)
      [42.60, -2.50,  2.65],
      [45.50, -4.20,  2.85],
      [48.20, -4.00,  2.40],
      [49.50, -4.00,  0.00], // Zig #2 (S1/S2 into -y)
      [50.80, -2.20, -2.50],
      [52.20, -0.10, -3.55],
      [53.65,  2.80, -4.05], // Tag #5 near back sideline!
      [54.10,  3.30, -4.15],
      [54.90,  4.40, -4.85],
      [55.80,  6.20,  WAIT_Y],
      [78.80,  6.20,  WAIT_Y],
      [79.90,  8.30, -2.50], // Role swap via right edge & front corridor
      [81.10,  8.30,  2.00],
      [83.10,  1.00,  2.00],
      [83.80,  1.00,  0.00],
      [85.00,  1.00,  0.00]
    ],
    // 14: R5 (#6, Group 2) -> enters 39.10 -> zigzags -> tagged at 57.05 -> sits at +7.2 -> role swap: S3 (-1,-y)
    [
      [0.00,  -1.80,  WAIT_Y],
      [39.10, -1.80,  WAIT_Y],
      [40.60, -5.80, -2.55],
      [43.50, -6.00,  0.00], // Zig #1 (S0/S1 into +y)
      [46.00, -1.50,  3.10],
      [48.80,  4.00,  2.80],
      [50.20,  4.00,  0.00], // Zig #2 (S5/S6 into -y)
      [52.40,  5.20, -2.40],
      [54.00,  6.00,  0.00], // Zig #3 (S6/S7 back into +y)
      [55.20,  4.60,  2.55],
      [56.20,  2.20,  2.80],
      [57.05,  0.40,  2.70], // Tag #6!
      [57.50, -0.10,  2.70],
      [58.60,  0.00,  0.00], // Exits via gap S3/S4
      [59.80,  3.60, -4.85],
      [60.80,  7.20,  WAIT_Y],
      [78.20,  7.20,  WAIT_Y],
      [79.20,  8.60, -2.50], // Role swap via right edge & front corridor
      [80.50,  8.60,  2.20],
      [83.00, -1.00,  2.20],
      [83.70, -1.00,  0.00],
      [85.00, -1.00,  0.00]
    ],
    // 15: R6 (#7, Group 3) -> enters 58.15 -> long evasion -> tagged at 70.50 -> sits at +8.2 -> role swap: S2 (-3,+y)
    [
      [0.00,  -0.80,  WAIT_Y],
      [58.15, -0.80,  WAIT_Y],
      [59.50, -4.00, -2.40],
      [60.30, -4.00,  0.00], // Gap S1/S2
      [61.80, -2.50,  2.55],
      [63.40, -0.50,  2.30],
      [64.30, -2.00,  0.00], // Gap S2/S3
      [65.50, -0.50, -2.65],
      [66.40,  0.00,  0.00], // Gap S3/S4
      [67.50,  2.20,  2.35],
      [69.00,  4.40,  2.65],
      [70.50,  6.55,  2.60], // Tag #7!
      [71.05,  7.15,  2.55],
      [72.40,  8.20, -1.80],
      [73.60,  8.20, -4.70],
      [74.30,  8.20,  WAIT_Y],
      [77.60,  8.20,  WAIT_Y],
      [78.50,  8.90, -2.50], // Role swap: leads right-edge parade into front corridor
      [79.80,  8.90,  2.40],
      [82.80, -3.00,  2.40],
      [83.60, -3.00,  0.00],
      [85.00, -3.00,  0.00]
    ],
    // 16: R7 (#8, Group 3 survivor!) -> enters 58.30 -> survives until whistle -> role swap: S0 (-7,+y)
    [
      [0.00,   0.20,  WAIT_Y],
      [58.30,  0.20,  WAIT_Y],
      [59.80,  1.50, -2.65],
      [62.50,  4.50, -2.85],
      [65.50,  6.20, -2.60],
      [67.00,  6.00,  0.00], // Gap S6/S7
      [69.50,  3.00,  3.35],
      [72.50, -2.00,  3.10],
      [75.50, -5.50,  2.45],
      [76.20, -5.60,  2.40],
      [78.40, -5.60,  2.40], // Waits until S0 clears, then steps into S0
      [79.80, -7.00,  0.00],
      [85.00, -7.00,  0.00]
    ],
    // 17: R8 (#9, Group 3 survivor!) -> enters 58.45 -> survives until whistle -> role swap: S1 (-5,-y)
    [
      [0.00,   1.20,  WAIT_Y],
      [58.45,  1.20,  WAIT_Y],
      [59.95,  5.50, -2.55],
      [60.80,  6.00,  0.00], // Gap S6/S7
      [63.50,  5.50,  2.90],
      [66.50, -1.50,  3.20],
      [69.50, -6.00,  2.40],
      [71.00, -6.00,  0.00], // Gap S0/S1
      [73.20, -4.50, -2.80],
      [74.50, -2.00,  0.00], // Gap S2/S3 back into +y
      [75.90, -2.00,  2.50],
      [76.20, -2.00,  2.50],
      [78.70, -2.00,  2.50], // Waits until S1 clears, then steps into S1
      [80.30, -5.00,  0.00],
      [85.00, -5.00,  0.00]
    ]
  ];

  // Crouching intervals per player: [startT, endT, faceY (+1 or -1)]
  // Alternating square directions (+1, -1, +1, -1, +1, -1, +1, -1) preserved at all times!
  const CROUCH_INTERVALS = [
    [[0.0, 31.10,  1], [44.55, 67.20,  1]],                   // 0: C0 (S0, then S4)
    [[0.0, 46.20, -1], [52.30, 76.90, -1]],                   // 1: C1 (S1, then S3)
    [[0.0, 76.80,  1]],                                       // 2: C2 (S2)
    [[0.0,  8.10, -1], [12.25, 43.90,  1], [46.85, 76.70, -1]], // 3: C3 (S3, S4, S1)
    [[0.0, 11.60,  1], [31.75, 76.60,  1]],                   // 4: C4 (S4, then S0)
    [[0.0, 77.10, -1]],                                       // 5: C5 (S5)
    [[0.0, 55.20,  1], [67.85, 77.00,  1]],                   // 6: C6 (S6, then S4)
    [[0.0, 77.30, -1]],                                       // 7: C7 (S7)
    [[8.75, 51.65, -1], [55.85, 77.20, 1]],                   // 8: C8 (S3, then S6)
    [],                                                       // 9: R0 -> active chaser at right post
    [[83.85, 86.0, -1]],                                      // 10: R1 -> S7
    [[83.85, 86.0,  1]],                                      // 11: R2 -> S6
    [[83.75, 86.0, -1]],                                      // 12: R3 -> S5
    [[83.75, 86.0,  1]],                                      // 13: R4 -> S4
    [[83.65, 86.0, -1]],                                      // 14: R5 -> S3
    [[83.55, 86.0,  1]],                                      // 15: R6 -> S2
    [[79.75, 86.0,  1]],                                      // 16: R7 -> S0
    [[80.25, 86.0, -1]]                                       // 17: R8 -> S1
  ];

  // Waiting-strip sitting intervals per player: [startT, endT]
  const SIT_INTERVALS = [
    [[78.95, 86.0]],                                          // 0: C0
    [[79.55, 86.0]],                                          // 1: C1
    [[79.35, 86.0]],                                          // 2: C2
    [[79.15, 86.0]],                                          // 3: C3
    [[78.95, 86.0]],                                          // 4: C4
    [[79.75, 86.0]],                                          // 5: C5
    [[79.70, 86.0]],                                          // 6: C6
    [[80.35, 86.0]],                                          // 7: C7
    [[80.05, 86.0]],                                          // 8: C8
    [[0.0, 1.85],  [29.55, 81.20]],                           // 9: R0
    [[0.0, 2.00],  [36.95, 80.60]],                           // 10: R1
    [[0.0, 2.15],  [40.75, 80.00]],                           // 11: R2
    [[0.0, 38.80], [53.15, 79.40]],                           // 12: R3
    [[0.0, 38.95], [55.75, 78.80]],                           // 13: R4
    [[0.0, 39.10], [60.75, 78.20]],                           // 14: R5
    [[0.0, 58.15], [74.25, 77.60]],                           // 15: R6
    [[0.0, 58.30]],                                           // 16: R7
    [[0.0, 58.45]]                                            // 17: R8
  ];

  // Tag timestamps per runner index (9..17); Infinity = survived round
  const RUNNER_TAG_T = {
    9:  25.60,
    10: 33.40,
    11: 37.30,
    12: 48.10,
    13: 53.65,
    14: 57.05,
    15: 70.50,
    16: Infinity,
    17: Infinity
  };

  // Gentle touch / tap animations [actorId, startT, peakT, endT, targetX, targetY, targetZ]
  const REACH_EVENTS = [
    [8,  7.82,  8.10,  8.40, -1.00,  0.00, 0.72], // Kho #1: C8 taps C3's back (S3)
    [3, 11.32, 11.60, 11.90,  1.00,  0.00, 0.72], // Kho #2: C3 taps C4's back (S4)
    [4, 25.30, 25.60, 25.95, -3.20, -2.70, 0.90], // Tag #1: C4 touches R0
    [4, 30.82, 31.10, 31.40, -7.00,  0.00, 0.72], // Kho #3: C4 taps C0's back (S0)
    [0, 33.12, 33.40, 33.72, -0.85,  2.48, 0.90], // Tag #2: C0 touches R1
    [0, 37.02, 37.30, 37.62,  7.55,  2.15, 0.90], // Tag #3: C0 touches R2
    [0, 43.64, 43.90, 44.18,  1.00,  0.00, 0.72], // Kho #4: C0 taps C3's back (S4)
    [3, 45.94, 46.20, 46.48, -5.00,  0.00, 0.72], // Kho #5: C3 taps C1's back (S1)
    [1, 47.82, 48.10, 48.42, -8.55, -0.95, 0.90], // Tag #4: C1 touches R3 near left post
    [1, 51.39, 51.65, 51.93, -1.00,  0.00, 0.72], // Kho #6: C1 taps C8's back (S3)
    [8, 53.37, 53.65, 53.97,  2.80, -4.05, 0.90], // Tag #5: C8 touches R4 near sideline
    [8, 54.94, 55.20, 55.48,  5.00,  0.00, 0.72], // Kho #7: C8 taps C6's back (S6)
    [6, 56.77, 57.05, 57.37,  0.40,  2.70, 0.90], // Tag #6: C6 touches R5
    [6, 66.92, 67.20, 67.50,  1.00,  0.00, 0.72], // Kho #8: C6 taps C0's back (S4)
    [0, 70.20, 70.50, 70.85,  6.55,  2.60, 0.90]  // Tag #7: C0 touches R6
  ];

  // Impact & highlight sparks [t, x, y, z, kind]
  const IMPACT_SPARKS = [
    [8.10,  -1.00,  0.18, 0.78, 'kho'],   // Kho #1
    [11.60,  1.00, -0.18, 0.78, 'kho'],   // Kho #2
    [16.15,  6.08,  2.15, 0.95, 'foul'],  // Cannot reverse!
    [19.25,  9.00,  0.00, 1.05, 'post'],  // Right post rounding
    [25.60, -2.90, -2.69, 0.92, 'tag'],   // Tag #1 (R0)
    [31.10, -7.00, -0.18, 0.78, 'kho'],   // Kho #3
    [33.40, -1.18,  2.46, 0.92, 'tag'],   // Tag #2 (R1)
    [37.30,  7.22,  2.15, 0.92, 'tag'],   // Tag #3 (R2)
    [43.90,  1.00, -0.18, 0.78, 'kho'],   // Kho #4
    [46.20, -5.00,  0.18, 0.78, 'kho'],   // Kho #5
    [48.10, -8.22, -1.00, 0.92, 'tag'],   // Tag #4 (R3 near left post)
    [51.65, -1.00,  0.18, 0.78, 'kho'],   // Kho #6
    [53.65,  2.48, -4.02, 0.92, 'tag'],   // Tag #5 (R4 near sideline)
    [55.20,  5.00, -0.18, 0.78, 'kho'],   // Kho #7
    [57.05,  0.75,  2.70, 0.92, 'tag'],   // Tag #6 (R5)
    [62.60, -9.00,  0.00, 1.05, 'post'],  // Left post rounding
    [67.20,  1.00, -0.18, 0.78, 'kho'],   // Kho #8
    [70.50,  6.22,  2.58, 0.92, 'tag']    // Tag #7 (R6)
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
        const dt = k1[0] - k0[0];
        if (dt <= 0.0001) return { x: k1[1], y: k1[2], vx: 0, vy: 0 };
        const rawU = (t - k0[0]) / dt;
        const u = lerp(rawU, smoothstep(rawU), 0.50);
        const duDt = lerp(1, 6 * rawU * (1 - rawU), 0.50) / dt;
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

  function evalIntervalPose(intervals, t, ramp = 0.28) {
    let bestAmt = 0;
    let bestDir = 1;
    for (let i = 0; i < intervals.length; i++) {
      const iv = intervals[i];
      const s = iv[0];
      const e = iv[1];
      const dir = iv.length > 2 ? iv[2] : 1;
      if (t >= s - ramp && t <= e + ramp) {
        const inU = s <= 0.001 ? (t >= s ? 1 : 0) : smoothstep((t - (s - ramp * 0.5)) / ramp);
        const outU = e >= DURATION ? 1 : smoothstep(((e + ramp * 0.5) - t) / ramp);
        const amt = Math.min(inU, outU);
        if (amt > bestAmt) {
          bestAmt = amt;
          bestDir = dir;
        }
      }
    }
    return { amount: bestAmt, dir: bestDir };
  }

  function evalReach(playerId, t) {
    for (let i = 0; i < REACH_EVENTS.length; i++) {
      const [pid, s, peak, e, tx, ty, tz] = REACH_EVENTS[i];
      if (pid === playerId && t >= s && t <= e) {
        const amount = t < peak
          ? easeOutCubic((t - s) / (peak - s))
          : 1 - easeOutCubic((t - peak) / (e - peak));
        return { active: true, amount, tx, ty, tz };
      }
    }
    return null;
  }

  function getActiveChaserId(t) {
    if (t >= 76.20) return -1;
    if (t < 8.10)  return 8;
    if (t < 11.60) return 3;
    if (t < 31.10) return 4;
    if (t < 43.90) return 0;
    if (t < 46.20) return 3;
    if (t < 51.65) return 1;
    if (t < 55.20) return 8;
    if (t < 67.20) return 6;
    return 0;
  }

  // Single active comic badge (strictly disjoint intervals — zero overlaps!)
  function evalBadge(t, players) {
    const pop = (s, e) => {
      if (t < s || t > e) return null;
      const inU = clamp((t - s) / 0.18, 0, 1);
      const outU = clamp((e - t) / 0.16, 0, 1);
      return { scale: easeOutBack(inU) * Math.min(1, outU * 1.2), alpha: Math.min(1, inU * 2, outU) };
    };

    let p;
    // Rule 1: Start whistle
    if ((p = pop(1.20, 2.65))) {
      return { ...p, text: T('basla'), x: 0.0, y: 0.6, z: 2.25, style: 'gold', noTail: true };
    }
    // Rule 2: Two Kho handoffs
    if ((p = pop(8.05, 9.35))) {
      return { ...p, text: T('kho'), x: -1.0, y: 0.0, z: 2.05, style: 'kho' };
    }
    if ((p = pop(11.55, 12.85))) {
      return { ...p, text: T('kho'), x: 1.0, y: 0.0, z: 2.05, style: 'kho' };
    }
    // Rule 3: Cannot reverse & right post rounding
    if ((p = pop(16.10, 17.70))) {
      return { ...p, text: T('geriYok'), x: players[4].x, y: players[4].y, z: 2.05, style: 'noBack' };
    }
    if ((p = pop(18.85, 20.55))) {
      return { ...p, text: T('direk'), x: POST_X, y: 0.0, z: 2.20, style: 'post' };
    }
    // Rule 4: First tag (R0)
    if ((p = pop(25.60, 27.35))) {
      return { ...p, text: T('ebelendi'), x: players[9].x, y: players[9].y, z: 2.05, style: 'tag' };
    }
    // Rule 5: Kho #3, R1 & R2 tagged, Group 2 enters
    if ((p = pop(31.05, 32.15))) {
      return { ...p, text: T('kho'), x: -7.0, y: 0.0, z: 2.05, style: 'kho' };
    }
    if ((p = pop(33.35, 34.65))) {
      return { ...p, text: T('ebelendi'), x: players[10].x, y: players[10].y, z: 2.05, style: 'tag' };
    }
    if ((p = pop(37.25, 38.55))) {
      return { ...p, text: T('ebelendi'), x: players[11].x, y: players[11].y, z: 2.05, style: 'tag' };
    }
    if ((p = pop(39.00, 41.20))) {
      return { ...p, text: T('yeniGrup'), x: -2.2, y: -2.8, z: 2.20, style: 'newGroup', noTail: true };
    }
    // Rule 6: Rapid Kho chain (4 Kho's), 3 tags (post, sideline, center), Group 3 enters
    if ((p = pop(43.85, 44.95))) {
      return { ...p, text: T('kho'), x: 1.0, y: 0.0, z: 2.05, style: 'kho' };
    }
    if ((p = pop(46.15, 47.25))) {
      return { ...p, text: T('kho'), x: -5.0, y: 0.0, z: 2.05, style: 'kho' };
    }
    if ((p = pop(48.05, 49.25))) {
      return { ...p, text: T('ebelendi'), x: players[12].x, y: players[12].y, z: 2.05, style: 'tag' };
    }
    if ((p = pop(51.60, 52.70))) {
      return { ...p, text: T('kho'), x: -1.0, y: 0.0, z: 2.05, style: 'kho' };
    }
    if ((p = pop(53.60, 54.70))) {
      return { ...p, text: T('ebelendi'), x: players[13].x, y: players[13].y, z: 2.05, style: 'tag' };
    }
    if ((p = pop(55.15, 56.25))) {
      return { ...p, text: T('kho'), x: 5.0, y: 0.0, z: 2.05, style: 'kho' };
    }
    if ((p = pop(57.00, 58.05))) {
      return { ...p, text: T('ebelendi'), x: players[14].x, y: players[14].y, z: 2.05, style: 'tag' };
    }
    if ((p = pop(58.25, 59.90))) {
      return { ...p, text: T('yeniGrup'), x: 0.5, y: -2.8, z: 2.20, style: 'newGroup', noTail: true };
    }
    // Rule 7: Left post rounding, Kho #8, R6 tagged
    if ((p = pop(62.10, 63.75))) {
      return { ...p, text: T('direk'), x: -POST_X, y: 0.0, z: 2.20, style: 'post' };
    }
    if ((p = pop(67.15, 68.45))) {
      return { ...p, text: T('kho'), x: 1.0, y: 0.0, z: 2.05, style: 'kho' };
    }
    if ((p = pop(70.45, 72.10))) {
      return { ...p, text: T('ebelendi'), x: players[15].x, y: players[15].y, z: 2.05, style: 'tag' };
    }
    // Rule 8: Full-time whistle
    if ((p = pop(76.15, 78.75))) {
      return { ...p, text: T('bitti'), x: 0.0, y: 0.4, z: 2.30, style: 'win', noTail: true };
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

  function computeState(t) {
    const ct = clamp(t, 0, DURATION);
    const activeChaserId = getActiveChaserId(ct);

    // Sample primary tracked runner so crouching/waiting kids turn their heads toward the chase!
    let focusRunnerId = 9;
    if (ct >= 71.2) focusRunnerId = 16;
    else if (ct >= 57.8) focusRunnerId = 15;
    else if (ct >= 54.2) focusRunnerId = 14;
    else if (ct >= 48.8) focusRunnerId = 13;
    else if (ct >= 38.2) focusRunnerId = 12;
    else if (ct >= 34.0) focusRunnerId = 11;
    else if (ct >= 26.2) focusRunnerId = 10;

    const focusPos = sampleTrack(PLAYER_TRACKS[focusRunnerId], ct);
    const focusX = (ct < 1.8 || ct >= 76.2) ? 0 : focusPos.x;
    const focusY = (ct < 1.8 || ct >= 76.2) ? 0 : focusPos.y;

    let runnersOnCourt = 0;
    const players = PLAYERS_DEF.map((def, i) => {
      const pos = sampleTrack(PLAYER_TRACKS[i], ct);
      const speed = Math.hypot(pos.vx, pos.vy);
      const inside = Math.abs(pos.x) < COURT_X && Math.abs(pos.y) < COURT_Y;
      if (def.team === 'runner' && inside && ct < RUNNER_TAG_T[i]) {
        runnersOnCourt++;
      }

      const crouch = evalIntervalPose(CROUCH_INTERVALS[i], ct, 0.28);
      const sit = evalIntervalPose(SIT_INTERVALS[i], ct, 0.28);
      const reach = evalReach(i, ct);
      const isActiveChaser = (i === activeChaserId);
      const clapping = (ct >= 80.5 && def.team === 'chaser');

      // Facing direction
      let faceAngle = Math.atan2(focusY - pos.y, focusX - pos.x);
      if (reach && reach.active) {
        faceAngle = Math.atan2(reach.ty - pos.y, reach.tx - pos.x);
      } else if (i === 4 && ct >= 16.00 && ct <= 17.25) {
        // C4 glances back (-x) wanting to reverse, but cannot!
        faceAngle = Math.PI;
      } else if (speed > 0.28 && crouch.amount < 0.5 && sit.amount < 0.5) {
        const moveAngle = Math.atan2(pos.vy, pos.vx);
        faceAngle = lerpAngle(faceAngle, moveAngle, clamp((speed - 0.28) / 0.9, 0, 1));
      } else if (sit.amount >= 0.5) {
        faceAngle = Math.atan2(focusY - pos.y, focusX - pos.x);
      } else if (ct < 4.9 && i === 8) {
        faceAngle = 0.12;
      } else if (ct >= 83.8 && i === 9) {
        faceAngle = Math.PI - 0.12;
      }

      const headLookAngle = Math.atan2(focusY - pos.y, focusX - pos.x);

      return {
        ...def,
        x: pos.x,
        y: pos.y,
        z: 0,
        speed,
        inside,
        faceAngle,
        headLookAngle,
        crouchAmount: crouch.amount,
        crouchDir: crouch.dir, // +1 (+y) or -1 (-y)
        sitAmount: sit.amount,
        isActiveChaser,
        clapping,
        reach,
        runPhase: ct * 11.4 + i * 1.29
      };
    });

    // Teacher standing at front-left sideline outside court
    const w1 = ct >= 1.05 && ct <= 1.90;
    const w2 = ct >= 76.00 && ct <= 76.95;
    const teacher = {
      x: -8.85,
      y: 5.02,
      whistling: w1 || w2,
      whistleU: w1 ? (ct - 1.05) / 0.85 : (w2 ? (ct - 76.00) / 0.95 : -1),
      clapping: ct >= 77.10
    };

    // Active impact sparks
    const sparks = [];
    for (let i = 0; i < IMPACT_SPARKS.length; i++) {
      const [st, sx, sy, sz, kind] = IMPACT_SPARKS[i];
      if (ct >= st && ct <= st + 0.54) {
        sparks.push({ x: sx, y: sy, z: sz, u: (ct - st) / 0.54, kind });
      }
    }

    // Rule 3 visual floor cue: red no-reverse X behind C4
    let noBackCue = null;
    if (ct >= 16.00 && ct <= 17.65) {
      const fadeIn = clamp((ct - 16.00) / 0.16, 0, 1);
      const fadeOut = clamp((17.65 - ct) / 0.25, 0, 1);
      noBackCue = { x: players[4].x - 0.95, y: players[4].y, alpha: Math.min(fadeIn, fadeOut) };
    }

    // Glowing curved arrows wrapping around post during featured post roundings (Rule 3 right, Rule 7 left)
    let postArc = null;
    if (ct >= 17.60 && ct <= 21.00) {
      const fadeIn = clamp((ct - 17.60) / 0.30, 0, 1);
      const fadeOut = clamp((21.00 - ct) / 0.40, 0, 1);
      postArc = { side: 1, alpha: Math.min(fadeIn, fadeOut) };
    } else if (ct >= 61.35 && ct <= 64.25) {
      const fadeIn = clamp((ct - 61.35) / 0.30, 0, 1);
      const fadeOut = clamp((64.25 - ct) / 0.40, 0, 1);
      postArc = { side: -1, alpha: Math.min(fadeIn, fadeOut) };
    }

    // Tagged counter (ebelenen) & active runners on court (sahada)
    let ebelenen = 0;
    if (ct >= 70.50) ebelenen = 7;
    else if (ct >= 57.05) ebelenen = 6;
    else if (ct >= 53.65) ebelenen = 5;
    else if (ct >= 48.10) ebelenen = 4;
    else if (ct >= 37.30) ebelenen = 3;
    else if (ct >= 33.40) ebelenen = 2;
    else if (ct >= 25.60) ebelenen = 1;

    // Lock sahada at final count (2 survivors) once end-of-round whistle blows
    const sahada = ct >= 76.0 ? 2 : runnersOnCourt;

    const badge = evalBadge(ct, players);
    const ruleIdx = evalRuleIdx(ct);
    const durumList = T('durum');
    const statusText = Array.isArray(durumList) ? (durumList[ruleIdx] || '') : '';

    return {
      t: ct,
      players,
      teacher,
      activeChaserId,
      sparks,
      noBackCue,
      postArc,
      badge,
      ruleIdx,
      statusText,
      ebelenen,
      sahada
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
    const slabThick = 0.45;
    poly(proj, [
      [-APRON_X, APRON_Y_BACK, 0], [-APRON_X, APRON_Y_FRONT, 0],
      [-APRON_X, APRON_Y_FRONT, -slabThick], [-APRON_X, APRON_Y_BACK, -slabThick]
    ], '#B5A58E');
    poly(proj, [
      [-APRON_X, APRON_Y_FRONT, 0], [APRON_X, APRON_Y_FRONT, 0],
      [APRON_X, APRON_Y_FRONT, -slabThick], [-APRON_X, APRON_Y_FRONT, -slabThick]
    ], '#9C8C75');

    // 2. Outer Gym Apron Floor
    poly(proj, [
      [-APRON_X, APRON_Y_BACK, 0], [APRON_X, APRON_Y_BACK, 0],
      [APRON_X, APRON_Y_FRONT, 0], [-APRON_X, APRON_Y_FRONT, 0]
    ], '#D6C8B2', '#BEAE94', 1.2);

    // 3. Back Gym Walls (Y = APRON_Y_BACK and X = +APRON_X)
    const wallH = 3.05;
    poly(proj, [
      [-APRON_X, APRON_Y_BACK, 0], [APRON_X, APRON_Y_BACK, 0],
      [APRON_X, APRON_Y_BACK, wallH], [-APRON_X, APRON_Y_BACK, wallH]
    ], '#F5EFE3', '#D6CCBA', 1);
    poly(proj, [
      [-APRON_X, APRON_Y_BACK, 0], [APRON_X, APRON_Y_BACK, 0],
      [APRON_X, APRON_Y_BACK, 1.05], [-APRON_X, APRON_Y_BACK, 1.05]
    ], '#E8DEC9');
    // Turquoise-gold-orange wall stripes
    poly(proj, [[-APRON_X, APRON_Y_BACK, 1.05], [APRON_X, APRON_Y_BACK, 1.05], [APRON_X, APRON_Y_BACK, 1.22], [-APRON_X, APRON_Y_BACK, 1.22]], '#2C7A7B');
    poly(proj, [[-APRON_X, APRON_Y_BACK, 1.22], [APRON_X, APRON_Y_BACK, 1.22], [APRON_X, APRON_Y_BACK, 1.35], [-APRON_X, APRON_Y_BACK, 1.35]], '#E6A12E');
    poly(proj, [[-APRON_X, APRON_Y_BACK, 1.35], [APRON_X, APRON_Y_BACK, 1.35], [APRON_X, APRON_Y_BACK, 1.46], [-APRON_X, APRON_Y_BACK, 1.46]], '#D9532F');

    // High clerestory windows on back wall (partially cropped at top in close camera)
    for (let wx = -9.4; wx <= 7.6; wx += 4.5) {
      poly(proj, [
        [wx, APRON_Y_BACK + 0.02, 1.88], [wx + 3.0, APRON_Y_BACK + 0.02, 1.88],
        [wx + 3.0, APRON_Y_BACK + 0.02, 2.72], [wx, APRON_Y_BACK + 0.02, 2.72]
      ], '#D6ECFA', '#B8B0A0', 1.1);
      worldLine(proj, wx + 1.5, APRON_Y_BACK + 0.02, 1.88, wx + 1.5, APRON_Y_BACK + 0.02, 2.72, '#C8C0B0', 1);
    }

    // Back-right wall along X = +APRON_X
    poly(proj, [
      [APRON_X, APRON_Y_BACK, 0], [APRON_X, APRON_Y_FRONT, 0],
      [APRON_X, APRON_Y_FRONT, wallH], [APRON_X, APRON_Y_BACK, wallH]
    ], '#EBE3D3', '#CFC4B0', 1);
    poly(proj, [
      [APRON_X, APRON_Y_BACK, 0], [APRON_X, APRON_Y_FRONT, 0],
      [APRON_X, APRON_Y_FRONT, 1.05], [APRON_X, APRON_Y_BACK, 1.05]
    ], '#DFD4BF');
    poly(proj, [[APRON_X, APRON_Y_BACK, 1.05], [APRON_X, APRON_Y_FRONT, 1.05], [APRON_X, APRON_Y_FRONT, 1.22], [APRON_X, APRON_Y_BACK, 1.22]], '#246667');
    poly(proj, [[APRON_X, APRON_Y_BACK, 1.22], [APRON_X, APRON_Y_FRONT, 1.22], [APRON_X, APRON_Y_FRONT, 1.35], [APRON_X, APRON_Y_BACK, 1.35]], '#CE8E22');
    poly(proj, [[APRON_X, APRON_Y_BACK, 1.35], [APRON_X, APRON_Y_FRONT, 1.35], [APRON_X, APRON_Y_FRONT, 1.46], [APRON_X, APRON_Y_BACK, 1.46]], '#C14424');

    // Padded safety mat on right wall behind basket
    poly(proj, [
      [APRON_X - 0.04, -1.9, 0], [APRON_X - 0.04, 1.9, 0],
      [APRON_X - 0.04, 1.9, 1.85], [APRON_X - 0.04, -1.9, 1.85]
    ], '#2B4C7E', '#1F3961', 1.1);
    for (let my = -1.0; my <= 1.0; my += 0.66) {
      worldLine(proj, APRON_X - 0.05, my, 0, APRON_X - 0.05, my, 1.85, 'rgba(255,255,255,0.18)', 1);
    }

    // Wooden gym bench tucked against back-left wall (clear of waiting strip)
    poly(proj, [[-10.55, -5.90, 0.36], [-7.75, -5.90, 0.36], [-7.75, -5.54, 0.36], [-10.55, -5.54, 0.36]], '#C68B4B', '#8E5F2D', 1);
    poly(proj, [[-10.55, -5.54, 0.36], [-7.75, -5.54, 0.36], [-7.75, -5.54, 0.25], [-10.55, -5.54, 0.25]], '#9F6A33');
    for (const bx of [-10.15, -9.15, -8.15]) {
      worldLine(proj, bx, -5.60, 0, bx, -5.60, 0.26, '#5C4328', 2.0);
    }

    // Wall corner seam
    worldLine(proj, APRON_X, APRON_Y_BACK, 0, APRON_X, APRON_Y_BACK, wallH, '#C6BAA4', 1.3);

    // 4. Slim Waiting Area Strip hugging back court edge (y ∈ [-5.58, -4.82])
    poly(proj, [
      [-7.45, -5.58, 0], [8.85, -5.58, 0],
      [8.85, -4.82, 0], [-7.45, -4.82, 0]
    ], 'rgba(155, 29, 66, 0.09)', null, 0);
    worldLine(proj, -7.45, -5.58, 0,  8.85, -5.58, 0, 'rgba(255,253,248,0.82)', 1.6, [6, 5]);
    worldLine(proj, -7.45, -4.82, 0,  8.85, -4.82, 0, 'rgba(255,253,248,0.82)', 1.6, [6, 5]);
    worldLine(proj, -7.45, -5.58, 0, -7.45, -4.82, 0, 'rgba(255,253,248,0.82)', 1.6, [6, 5]);
    worldLine(proj,  8.85, -5.58, 0,  8.85, -4.82, 0, 'rgba(255,253,248,0.82)', 1.6, [6, 5]);

    // 5. Main Hardwood Parquet Court [-COURT_X, COURT_X] x [-COURT_Y, COURT_Y]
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
    const stripH = (COURT_Y * 2) / 12;
    for (let i = 0; i < 12; i++) {
      const yA = -COURT_Y + i * stripH;
      const yB = yA + stripH;
      const shade = i % 3 === 0 ? 'rgba(255, 242, 212, 0.14)' : i % 3 === 1 ? 'rgba(148, 92, 32, 0.06)' : 'rgba(180, 118, 45, 0.03)';
      poly(proj, [[-COURT_X, yA, 0], [COURT_X, yA, 0], [COURT_X, yB, 0], [-COURT_X, yB, 0]], shade);
      worldLine(proj, -COURT_X, yA, 0, COURT_X, yA, 0, 'rgba(130, 82, 30, 0.11)', 0.75);
    }

    // Diagonal daylight sheen from clerestory windows
    poly(proj, [[-7.2, -COURT_Y, 0], [-2.8, -COURT_Y, 0], [1.4, COURT_Y, 0], [-3.0, COURT_Y, 0]], 'rgba(255, 250, 232, 0.10)');
    poly(proj, [[2.2, -COURT_Y, 0], [6.4, -COURT_Y, 0], [10.0, COURT_Y, 0], [5.8, COURT_Y, 0]], 'rgba(255, 250, 232, 0.09)');

    // Subtle center lane highlight tint between -8 and +8
    poly(proj, [[-LANE_X, -0.38, 0], [LANE_X, -0.38, 0], [LANE_X, 0.38, 0], [-LANE_X, 0.38, 0]], 'rgba(11, 158, 158, 0.07)');
    ctx.restore();

    // 6. Crisp White Kho Kho Court Markings
    const lw = Math.max(1.8, s * 0.058);
    const lineCol = 'rgba(255, 253, 248, 0.96)';

    // Outer boundary rectangle (x ±10, y ±4.5)
    poly(proj, [
      [-COURT_X, -COURT_Y, 0], [COURT_X, -COURT_Y, 0],
      [COURT_X, COURT_Y, 0], [-COURT_X, COURT_Y, 0]
    ], null, '#FFFFFF', lw * 1.35);

    // Subtle end-zone post lines at x = ±9
    worldLine(proj, -POST_X, -COURT_Y, 0, -POST_X, COURT_Y, 0, 'rgba(255,253,248,0.42)', lw * 0.75, [5, 5]);
    worldLine(proj,  POST_X, -COURT_Y, 0,  POST_X, COURT_Y, 0, 'rgba(255,253,248,0.42)', lw * 0.75, [5, 5]);

    // Center line along y = 0 from x = -8 to x = +8
    worldLine(proj, -LANE_X, 0, 0, LANE_X, 0, 0, '#FFFFFF', lw * 1.25);

    // Post base target rings at (-9, 0) and (+9, 0)
    worldArc(proj, -POST_X, 0, 0.42, 0, Math.PI * 2, 20, 'rgba(255,253,248,0.85)', lw * 0.85, 'rgba(242,109,27,0.12)');
    worldArc(proj,  POST_X, 0, 0.42, 0, Math.PI * 2, 20, 'rgba(255,253,248,0.85)', lw * 0.85, 'rgba(242,109,27,0.12)');

    // 8 sitting squares along center line at x = -7, -5, -3, -1, 1, 3, 5, 7
    const sqR = 0.38;
    for (let k = 0; k < SQUARE_XS.length; k++) {
      const sx = SQUARE_XS[k];
      const dir = (k % 2 === 0) ? 1 : -1; // 1st square faces +y, 2nd -y, ...
      poly(proj, [
        [sx - sqR, -sqR, 0], [sx + sqR, -sqR, 0],
        [sx + sqR,  sqR, 0], [sx - sqR,  sqR, 0]
      ], 'rgba(11, 158, 158, 0.16)', lineCol, lw * 0.95);

      // Subtle directional floor chevron indicating which side this square faces
      const tipY = dir * (sqR + 0.30);
      const baseY = dir * (sqR + 0.08);
      poly(proj, [
        [sx, tipY, 0], [sx - 0.19, baseY, 0], [sx + 0.19, baseY, 0]
      ], 'rgba(255, 253, 248, 0.72)');
    }

    // 7. Subtle glowing floor ring beneath the currently active chaser
    if (state.activeChaserId >= 0 && state.t >= 1.5) {
      const ac = state.players[state.activeChaserId];
      const pulse = 1 + Math.sin(state.t * 7.5) * 0.07;
      ctx.save();
      ctx.globalAlpha = 0.65;
      worldArc(proj, ac.x, ac.y, 0.62 * pulse, 0, Math.PI * 2, 24, '#0B9E9E', 2.4, 'rgba(51, 192, 192, 0.16)');
      ctx.restore();
    }

    // 8. Rule 3: Red no-reverse indicator on floor when chaser tries to turn back
    if (state.noBackCue && state.noBackCue.alpha > 0.02) {
      const nb = state.noBackCue;
      ctx.save();
      ctx.globalAlpha = nb.alpha * 0.92;
      worldArc(proj, nb.x, nb.y, 0.56, 0, Math.PI * 2, 22, '#DC2626', 2.6, 'rgba(254, 226, 226, 0.72)');
      worldLine(proj, nb.x - 0.28, nb.y - 0.28, 0.02, nb.x + 0.28, nb.y + 0.28, 0.02, '#DC2626', 3.0);
      worldLine(proj, nb.x - 0.28, nb.y + 0.28, 0.02, nb.x + 0.28, nb.y - 0.28, 0.02, '#DC2626', 3.0);
      ctx.restore();
    }

    // 9. Glowing curved arrow wrapping around right or left post during post rounding
    if (state.postArc && state.postArc.alpha > 0.02) {
      const { side, alpha } = state.postArc;
      ctx.save();
      ctx.globalAlpha = alpha * 0.88;
      if (side > 0) {
        worldArc(proj, POST_X, 0, 0.92, -Math.PI * 0.68, Math.PI * 0.68, 28, '#EA580C', Math.max(2.6, s * 0.075), null, [7, 5]);
        const ax = POST_X - 0.45;
        const ay = -0.86;
        poly(proj, [
          [ax - 0.42, ay - 0.04, 0.02],
          [ax + 0.06, ay - 0.28, 0.02],
          [ax + 0.02, ay + 0.20, 0.02]
        ], '#EA580C', '#7C2D12', 1.1);
      } else {
        worldArc(proj, -POST_X, 0, 0.92, Math.PI * 0.32, Math.PI * 1.68, 28, '#EA580C', Math.max(2.6, s * 0.075), null, [7, 5]);
        const ax = -POST_X + 0.45;
        const ay = -0.86;
        poly(proj, [
          [ax + 0.42, ay - 0.04, 0.02],
          [ax - 0.06, ay - 0.28, 0.02],
          [ax - 0.02, ay + 0.20, 0.02]
        ], '#EA580C', '#7C2D12', 1.1);
      }
      ctx.restore();
    }
  }

  // Upright orange-white soft foam Kho Kho post (height ~1.2m)
  function drawFoamPost(proj, px) {
    const s = proj.scale;
    const outline = Math.max(1.3, s * 0.044);

    ctx.save();
    const sh = proj.project(px + 0.14, 0.08, 0);
    ctx.beginPath();
    ctx.ellipse(sh.x, sh.y, s * 0.28, s * 0.14, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(35, 26, 18, 0.24)';
    ctx.fill();

    const bPt = proj.project(px, 0, 0.02);
    ctx.beginPath();
    ctx.ellipse(bPt.x, bPt.y, s * 0.23, s * 0.12, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#334155';
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#1E293B';
    ctx.stroke();

    const pBot = proj.project(px, 0, 0.05);
    const pTop = proj.project(px, 0, POST_H);
    const colW = s * 0.26;
    const colH = pBot.y - pTop.y;

    const grad = ctx.createLinearGradient(pTop.x - colW * 0.5, 0, pTop.x + colW * 0.5, 0);
    grad.addColorStop(0, '#FB923C');
    grad.addColorStop(0.55, '#EA580C');
    grad.addColorStop(1, '#B43C08');

    ctx.beginPath();
    ctx.roundRect(pTop.x - colW * 0.5, pTop.y, colW, colH, colW * 0.36);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    for (const frac of [0.24, 0.62]) {
      const sy = pTop.y + colH * frac;
      const shBand = colH * 0.16;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(pTop.x - colW * 0.6, sy, colW * 1.2, shBand);
      ctx.fillStyle = 'rgba(30, 24, 20, 0.10)';
      ctx.fillRect(pTop.x + colW * 0.16, sy, colW * 0.45, shBand);
    }
    ctx.restore();

    ctx.beginPath();
    ctx.roundRect(pTop.x - colW * 0.5, pTop.y, colW, colH, colW * 0.36);
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(pTop.x, pTop.y + colW * 0.22, colW * 0.45, colW * 0.22, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#FDBA74';
    ctx.fill();
    ctx.lineWidth = outline * 0.85;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    ctx.restore();
  }

  function drawHoop(proj, side) {
    const s = proj.scale;
    const basePostX = side * (COURT_X + 0.65);
    const boardX = side * (COURT_X + 0.12);
    const rimX = side * (COURT_X - 0.24);

    ctx.save();
    worldArc(proj, rimX, 0, 0.38, 0, Math.PI * 2, 16, null, 0, 'rgba(35, 28, 22, 0.10)');

    poly(proj, [
      [basePostX - 0.22, -0.32, 0], [basePostX + 0.22, -0.32, 0],
      [basePostX + 0.22,  0.32, 0], [basePostX - 0.22,  0.32, 0]
    ], '#2A4365', '#1A2D47', 1.0);
    worldLine(proj, basePostX, 0, 0.1, basePostX, 0, 2.75, '#334155', Math.max(2.6, s * 0.10));
    worldLine(proj, basePostX, 0, 2.75, boardX, 0, 2.68, '#475569', Math.max(2.1, s * 0.085));
    worldLine(proj, basePostX, 0, 2.20, boardX, 0, 2.45, '#64748B', Math.max(1.3, s * 0.055));

    poly(proj, [
      [boardX, -0.74, 2.28], [boardX, 0.74, 2.28],
      [boardX,  0.74, 3.12], [boardX, -0.74, 3.12]
    ], side < 0 ? 'rgba(255, 255, 255, 0.52)' : 'rgba(255, 255, 255, 0.82)', '#334155', 1.6);

    poly(proj, [
      [boardX - side * 0.02, -0.24, 2.40], [boardX - side * 0.02, 0.24, 2.40],
      [boardX - side * 0.02,  0.24, 2.76], [boardX - side * 0.02, -0.24, 2.76]
    ], null, '#E0483E', 1.3);

    const rimR = 0.21;
    const netBottomR = 0.13;
    for (let i = 0; i < 7; i++) {
      const a0 = (i / 7) * Math.PI * 2;
      const a1 = ((i + 0.5) / 7) * Math.PI * 2;
      worldLine(
        proj,
        rimX + Math.cos(a0) * rimR, Math.sin(a0) * rimR, 2.40,
        rimX + Math.cos(a1) * netBottomR, Math.sin(a1) * netBottomR, 2.02,
        'rgba(255,255,255,0.78)', 0.95
      );
    }

    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const p = proj.project(rimX + Math.cos(a) * rimR, Math.sin(a) * rimR, 2.40);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = Math.max(1.8, s * 0.070);
    ctx.stroke();
    ctx.restore();
  }

  function drawHair(hx, hy, hr, color, style, backView = false) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = '#261E1A';
    ctx.lineWidth = Math.max(1.0, hr * 0.15);

    if (backView) {
      ctx.beginPath();
      ctx.arc(hx, hy - hr * 0.02, hr * 1.03, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (style === 'puffs') {
        ctx.beginPath();
        ctx.arc(hx - hr * 0.78, hy - hr * 0.68, hr * 0.43, 0, Math.PI * 2);
        ctx.arc(hx + hr * 0.78, hy - hr * 0.68, hr * 0.43, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      } else if (style === 'buns') {
        ctx.beginPath();
        ctx.arc(hx - hr * 0.72, hy - hr * 0.82, hr * 0.33, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.arc(hx + hr * 0.72, hy - hr * 0.82, hr * 0.33, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      } else if (style === 'spiky') {
        ctx.beginPath();
        ctx.moveTo(hx - hr * 0.72, hy - hr * 0.68);
        ctx.lineTo(hx - hr * 0.68, hy - hr * 1.15);
        ctx.lineTo(hx - hr * 0.22, hy - hr * 0.90);
        ctx.lineTo(hx + hr * 0.06, hy - hr * 1.24);
        ctx.lineTo(hx + hr * 0.34, hy - hr * 0.90);
        ctx.lineTo(hx + hr * 0.72, hy - hr * 1.12);
        ctx.lineTo(hx + hr * 0.72, hy - hr * 0.68);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      return;
    }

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
      ctx.arc(hx, hy - hr * 0.10, hr * 1.06, Math.PI * 0.75, Math.PI * 2.25);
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
    // Figure standing height ~12.2% of canvas height at 1200×690
    const s = proj.scale * 1.18;
    const outline = Math.max(1.2, s * 0.042);

    const crouch = p.crouchAmount;
    const sit = p.sitAmount;
    const lowAmt = Math.max(crouch, sit);
    const isBackCrouch = crouch > 0.5 && p.crouchDir < 0;

    // 1. Ground shadow
    const gPt = proj.project(p.x, p.y, 0);
    const shW = s * (0.35 + lowAmt * 0.08);
    const shH = s * (0.17 + lowAmt * 0.04);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(gPt.x, gPt.y, shW, shH, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(38, 28, 20, 0.24)';
    ctx.fill();
    ctx.restore();

    const base = proj.project(p.x, p.y, p.z);
    const fDirX = Math.cos(p.faceAngle) * COS_Y + Math.sin(p.faceAngle) * SIN_Y;
    const faceSign = fDirX >= 0 ? 1 : -1;

    const lookDirX = Math.cos(p.headLookAngle) * COS_Y + Math.sin(p.headLookAngle) * SIN_Y;
    const lookSign = lookDirX >= 0 ? 1 : -1;

    const runAmp = clamp(p.speed / 2.9, 0, 1) * (1 - lowAmt);
    const swing = Math.sin(p.runPhase) * runAmp;
    const bob = Math.abs(Math.sin(p.runPhase)) * runAmp * s * 0.065;
    const breath = lowAmt > 0.2 ? Math.sin(t * 2.7 + p.id * 1.13) * s * 0.018 * lowAmt : 0;

    let leanX = 0;
    if (p.reach && p.reach.active) {
      const rPt = proj.project(p.reach.tx, p.reach.ty, p.reach.tz || 0.72);
      leanX = clamp((rPt.x - base.x) * 0.18, -s * 0.16, s * 0.16) * p.reach.amount;
    }

    const hipOff = lerp(0.46, sit > crouch ? 0.17 : 0.23, lowAmt);
    const torsoSpan = lerp(0.40, sit > crouch ? 0.36 : 0.34, lowAmt);
    const hipY = base.y - s * hipOff - bob;
    const shoulderY = hipY - s * torsoSpan - breath;
    const headY = shoulderY - s * 0.235;
    const bodyX = base.x + leanX;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawArm = (sx, sy, ex, ey) => {
      ctx.strokeStyle = '#261E1A';
      ctx.lineWidth = s * 0.102 + outline * 1.4;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = p.skin;
      ctx.lineWidth = s * 0.088;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.beginPath();
      ctx.arc(ex, ey, s * 0.050, 0, Math.PI * 2);
      ctx.fillStyle = p.skin;
      ctx.fill();
      ctx.lineWidth = outline * 0.85;
      ctx.strokeStyle = '#261E1A';
      ctx.stroke();
    };

    // 2. LEGS & SNEAKERS
    if (sit > 0.55) {
      for (const side of [-1, 1]) {
        const kx = bodyX + side * s * 0.22;
        const ky = base.y - s * 0.07;
        ctx.strokeStyle = '#261E1A';
        ctx.lineWidth = s * 0.12 + outline * 1.3;
        ctx.beginPath(); ctx.moveTo(bodyX + side * s * 0.08, hipY + s * 0.02); ctx.lineTo(kx, ky); ctx.stroke();
        ctx.strokeStyle = p.skin;
        ctx.lineWidth = s * 0.105;
        ctx.beginPath(); ctx.moveTo(bodyX + side * s * 0.08, hipY + s * 0.02); ctx.lineTo(kx, ky); ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(kx + side * s * 0.04, ky + s * 0.02, s * 0.095, s * 0.052, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = outline;
        ctx.strokeStyle = '#261E1A';
        ctx.stroke();
      }
    } else if (crouch > 0.55) {
      const dirShift = p.crouchDir * s * 0.05;
      for (const side of [-1, 1]) {
        const fx = bodyX + side * s * 0.14 + dirShift * 0.4;
        const fy = base.y - s * 0.02 + (isBackCrouch ? s * 0.02 : 0);
        const kx = bodyX + side * s * 0.18 + dirShift;
        const ky = hipY + s * 0.04;
        ctx.strokeStyle = '#261E1A';
        ctx.lineWidth = s * 0.125 + outline * 1.3;
        ctx.beginPath();
        ctx.moveTo(bodyX + side * s * 0.08, hipY);
        ctx.lineTo(kx, ky);
        ctx.lineTo(fx, fy - s * 0.03);
        ctx.stroke();
        ctx.strokeStyle = p.skin;
        ctx.lineWidth = s * 0.11;
        ctx.beginPath();
        ctx.moveTo(bodyX + side * s * 0.08, hipY);
        ctx.lineTo(kx, ky);
        ctx.lineTo(fx, fy - s * 0.03);
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(fx + p.crouchDir * s * 0.03, fy - s * 0.02, s * 0.10, s * 0.052, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = outline;
        ctx.strokeStyle = '#261E1A';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(fx + p.crouchDir * s * 0.04, fy - s * 0.03, s * 0.030, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
    } else {
      const stride = swing * s * 0.23;
      const liftL = Math.max(0, Math.cos(p.runPhase)) * runAmp * s * 0.085;
      const liftR = Math.max(0, -Math.cos(p.runPhase)) * runAmp * s * 0.085;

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
    }

    // 3. ARMS
    const armLen = s * 0.29;
    let lArmX = bodyX - s * 0.20 - swing * s * 0.15;
    let lArmY = shoulderY + armLen * 0.85;
    let rArmX = bodyX + s * 0.20 + swing * s * 0.15;
    let rArmY = shoulderY + armLen * 0.85;

    if (p.clapping) {
      const cl = Math.abs(Math.sin(t * 10 + p.id)) * s * 0.08;
      lArmX = bodyX - s * 0.08 - cl; lArmY = shoulderY + s * 0.16;
      rArmX = bodyX + s * 0.08 + cl; rArmY = shoulderY + s * 0.16;
    } else if (crouch > 0.55) {
      lArmX = bodyX - s * 0.18; lArmY = hipY + s * 0.02;
      rArmX = bodyX + s * 0.18; rArmY = hipY + s * 0.02;
    } else if (sit > 0.55) {
      lArmX = bodyX - s * 0.16; lArmY = hipY + s * 0.02;
      rArmX = bodyX + s * 0.16; rArmY = hipY + s * 0.02;
    }

    if (p.reach && p.reach.active) {
      const rPt = proj.project(p.reach.tx, p.reach.ty, p.reach.tz || 0.78);
      const reachEndX = lerp(bodyX + faceSign * s * 0.18, rPt.x, p.reach.amount * 0.94);
      const reachEndY = lerp(shoulderY + s * 0.12, rPt.y, p.reach.amount * 0.94);
      if (rPt.x >= bodyX) {
        rArmX = reachEndX; rArmY = reachEndY;
      } else {
        lArmX = reachEndX; lArmY = reachEndY;
      }
    }

    drawArm(bodyX - s * 0.15, shoulderY + s * 0.06, lArmX, lArmY);

    // 4. SHORTS & TORSO JERSEY
    ctx.beginPath();
    ctx.roundRect(bodyX - s * 0.18, hipY - s * 0.06, s * 0.36, s * 0.145, s * 0.05);
    ctx.fillStyle = p.shorts;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    const torsoW = s * (0.38 + crouch * 0.03);
    const torsoH = hipY - shoulderY + s * 0.03;
    const jGrad = ctx.createLinearGradient(bodyX - torsoW * 0.5, shoulderY, bodyX + torsoW * 0.5, shoulderY);
    if (isBackCrouch) {
      jGrad.addColorStop(0, p.color);
      jGrad.addColorStop(0.60, p.dark);
      jGrad.addColorStop(1, p.dark);
    } else {
      jGrad.addColorStop(0, p.light);
      jGrad.addColorStop(0.45, p.color);
      jGrad.addColorStop(1, p.dark);
    }

    ctx.beginPath();
    ctx.roundRect(bodyX - torsoW * 0.5, shoulderY, torsoW, torsoH, s * 0.11);
    ctx.fillStyle = jGrad;
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    if (!isBackCrouch) {
      ctx.beginPath();
      ctx.arc(bodyX, shoulderY + s * 0.02, s * 0.08, 0.15, Math.PI - 0.15);
      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.lineWidth = Math.max(1.1, s * 0.038);
      ctx.stroke();
    }

    ctx.font = `900 ${Math.max(8.5, s * 0.21)}px system-ui, sans-serif`;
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

    if (isBackCrouch) {
      const peek = clamp(lookDirX, -1, 1) * hr * 0.28;
      drawHair(bodyX - peek * 0.35, headY, hr, p.hair, p.hairStyle, true);
      if (Math.abs(lookDirX) > 0.32) {
        ctx.fillStyle = p.skin;
        ctx.beginPath();
        ctx.arc(bodyX + lookSign * hr * 0.72, headY + hr * 0.08, hr * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1E1A18';
        ctx.beginPath();
        ctx.arc(bodyX + lookSign * hr * 0.76, headY + hr * 0.04, Math.max(1.0, hr * 0.11), 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const eyeOff = (lowAmt > 0.5 ? clamp(lookDirX, -1, 1) * hr * 0.28 : faceSign * hr * 0.22);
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

      drawHair(bodyX, headY, hr, p.hair, p.hairStyle, false);
    }

    ctx.restore();
  }

  function drawTeacher(proj, teacher, t) {
    const s = proj.scale * 1.18;
    const outline = Math.max(1.2, s * 0.042);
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

    for (const side of [-1, 1]) {
      ctx.strokeStyle = '#261E1A';
      ctx.lineWidth = s * 0.15 + outline * 1.4;
      ctx.beginPath(); ctx.moveTo(base.x + side * s * 0.09, hipY); ctx.lineTo(base.x + side * s * 0.11, base.y - s * 0.04); ctx.stroke();
      ctx.strokeStyle = '#253238';
      ctx.lineWidth = s * 0.135;
      ctx.beginPath(); ctx.moveTo(base.x + side * s * 0.09, hipY); ctx.lineTo(base.x + side * s * 0.11, base.y - s * 0.04); ctx.stroke();
    }

    ctx.beginPath();
    ctx.roundRect(base.x - s * 0.23, shoulderY, s * 0.46, hipY - shoulderY + s * 0.05, s * 0.12);
    ctx.fillStyle = '#2D6167';
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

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

    const hr = s * 0.21;
    ctx.beginPath();
    ctx.arc(base.x, headY, hr, 0, Math.PI * 2);
    ctx.fillStyle = '#EDC29F';
    ctx.fill();
    ctx.lineWidth = outline;
    ctx.strokeStyle = '#261E1A';
    ctx.stroke();

    ctx.fillStyle = '#1E1A18';
    ctx.beginPath();
    ctx.arc(base.x + hr * 0.16, headY + hr * 0.03, Math.max(1.1, hr * 0.12), 0, Math.PI * 2);
    ctx.arc(base.x + hr * 0.52, headY + hr * 0.03, Math.max(1.1, hr * 0.12), 0, Math.PI * 2);
    ctx.fill();

    drawHair(base.x, headY, hr, '#C9C9C4', 'crop', false);

    if (teacher.whistling && teacher.whistleU >= 0) {
      const u = teacher.whistleU;
      const wx = base.x + hr * 1.15;
      const wy = headY + hr * 0.15;
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = Math.max(1.8, s * 0.060);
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

  function drawSparks(proj, sparks) {
    const s = proj.scale * 1.14;
    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i];
      const pt = proj.project(sp.x, sp.y, sp.z);
      const u = sp.u;
      const alpha = 1 - easeInOutQuad(u);
      const rad = s * (0.20 + easeOutCubic(u) * 0.56);

      const styles = {
        kho:  { ring: '#0B9E9E', fill: '#CCFBF1', stroke: '#076F6F' },
        foul: { ring: '#DC2626', fill: '#FECACA', stroke: '#991B1B' },
        post: { ring: '#EA580C', fill: '#FEF08A', stroke: '#C2410C' },
        tag:  { ring: '#9B1D42', fill: '#FDE047', stroke: '#6E112D' }
      };
      const st = styles[sp.kind] || styles.tag;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pt.x, pt.y);

      ctx.beginPath();
      ctx.arc(0, 0, rad * 0.88, 0, Math.PI * 2);
      ctx.strokeStyle = st.ring;
      ctx.lineWidth = Math.max(1.5, (1 - u) * 3.6);
      ctx.stroke();

      const spikes = 8;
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
      gold:     { bg: '#FEF08A', fg: '#713F12', border: '#261E1A', tail: !badge.noTail },
      kho:      { bg: '#CCFBF1', fg: '#075E5E', border: '#261E1A', tail: true },
      noBack:   { bg: '#FEE2E2', fg: '#B91C1C', border: '#261E1A', tail: true, redCross: true },
      post:     { bg: '#FFEDD5', fg: '#9A3412', border: '#261E1A', tail: true },
      tag:      { bg: '#FCE7F3', fg: '#9B1D42', border: '#261E1A', tail: true },
      newGroup: { bg: '#DCFCE7', fg: '#166534', border: '#261E1A', tail: !badge.noTail },
      win:      { bg: '#FEF08A', fg: '#9A3412', border: '#261E1A', tail: !badge.noTail }
    };
    const pal = palettes[badge.style] || palettes.gold;

    let fontSize = Math.round(clamp(canvasW * 0.023, 13, 21));
    ctx.save();
    ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
    let tw = ctx.measureText(badge.text).width;
    let padX = fontSize * 0.78;
    let iconW = pal.redCross ? fontSize * 1.25 : 0;
    const maxBW = canvasW - 26;
    if (tw + iconW + padX * 2 > maxBW) {
      const shrink = maxBW / (tw + iconW + padX * 2);
      fontSize = Math.max(10, Math.floor(fontSize * shrink));
      ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
      tw = ctx.measureText(badge.text).width;
      padX = fontSize * 0.72;
      iconW = pal.redCross ? fontSize * 1.25 : 0;
    }
    const padY = fontSize * 0.44;
    const bw = tw + iconW + padX * 2;
    const bh = fontSize + padY * 2;

    const bx = clamp(pt.x, bw * 0.5 + 12, canvasW - bw * 0.5 - 12);
    const by = clamp(pt.y, bh * 0.5 + 12, canvasH - bh * 0.5 - 18);

    ctx.globalAlpha = badge.alpha;
    ctx.translate(bx, by);
    ctx.scale(badge.scale, badge.scale);

    ctx.fillStyle = 'rgba(31, 26, 22, 0.24)';
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5 + 3.5, -bh * 0.5 + 4, bw, bh, 11);
    ctx.fill();

    ctx.fillStyle = pal.bg;
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, 11);
    ctx.fill();
    ctx.stroke();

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

    if (pal.redCross) {
      const r = fontSize * 0.48;
      const ix = -bw * 0.5 + padX + r;
      ctx.beginPath();
      ctx.arc(ix, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = '#DC2626';
      ctx.fill();
      ctx.strokeStyle = '#7F1D1D';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      const cr = r * 0.46;
      ctx.beginPath();
      ctx.moveTo(ix - cr, -cr); ctx.lineTo(ix + cr, cr);
      ctx.moveTo(ix + cr, -cr); ctx.lineTo(ix - cr, cr);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(2.0, fontSize * 0.14);
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    ctx.fillStyle = pal.fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badge.text, iconW * 0.5, 1);
    ctx.restore();
  }

  // Deterministic celebratory confetti on full-time whistle (pure function of t!)
  function drawEndConfetti(proj, state) {
    if (state.t < 76.25) return;
    const dt = state.t - 76.25;
    if (dt > 3.0) return;
    const origin = proj.project(0.0, 0.0, 1.8);
    const colors = ['#0B9E9E', '#33C0C0', '#9B1D42', '#C63861', '#F59E0B', '#EA580C'];

    ctx.save();
    for (let i = 0; i < 34; i++) {
      const seed = i * 2.39996;
      const angle = -Math.PI * 0.5 + Math.sin(seed * 3.1) * 1.25;
      const speed = 72 + (i % 7) * 24;
      const gravity = 86;
      const px = origin.x + Math.cos(angle) * speed * dt;
      const py = origin.y + Math.sin(angle) * speed * dt + 0.5 * gravity * dt * dt;
      const alpha = clamp(1 - dt / 2.6, 0, 1);
      if (alpha <= 0.02) continue;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(px, py);
      ctx.rotate(seed + dt * (4 + (i % 5)));
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(-4.5, -2.5, 9, 5);
      ctx.restore();
    }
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

    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#F5F0E6');
    bgGrad.addColorStop(1, '#E8E0D1');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const state = computeState(t);
    const proj = createProjector(w, h);

    // 1. Gym walls, parquet court, waiting strip & Kho Kho floor markings
    drawGymEnvironment(proj, state);

    // 2. Depth-sorted 3D entities (largest depth = furthest away, drawn first)
    const drawables = [];

    drawables.push({ depth: proj.depthOf(-COURT_X - 0.3, 0), draw: () => drawHoop(proj, -1) });
    drawables.push({ depth: proj.depthOf(COURT_X + 0.3, 0),  draw: () => drawHoop(proj,  1) });

    drawables.push({ depth: proj.depthOf(-POST_X, 0), draw: () => drawFoamPost(proj, -POST_X) });
    drawables.push({ depth: proj.depthOf(POST_X, 0),  draw: () => drawFoamPost(proj,  POST_X) });

    drawables.push({
      depth: proj.depthOf(state.teacher.x, state.teacher.y),
      draw: () => drawTeacher(proj, state.teacher, state.t)
    });

    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      drawables.push({
        depth: proj.depthOf(p.x, p.y),
        draw: () => drawChild(proj, p, state.t)
      });
    }

    drawables.sort((a, b) => b.depth - a.depth);
    for (let i = 0; i < drawables.length; i++) {
      drawables[i].draw();
    }

    // 3. Effects above characters: sparks, confetti, single active comic badge
    drawSparks(proj, state.sparks);
    drawEndConfetti(proj, state);
    if (!window.VIDEO_KAPLAMA) drawComicBadge(proj, state.badge, w, h);

    return {
      ruleIdx: state.ruleIdx,
      statusText: state.statusText,
      ebelenen: state.ebelenen,
      sahada: state.sahada,
      odak: {
        rozet: state.badge && state.badge.alpha > 0.01 ? proj.project(state.badge.x, state.badge.y, 0).x * dpr : null,
        rozetBilgi: state.badge && state.badge.alpha > 0.01 ? (() => {
          const q = proj.project(state.badge.x, state.badge.y, state.badge.z);
          return { x: q.x * dpr, y: q.y * dpr, metin: state.badge.text, stil: state.badge.style, alfa: state.badge.alpha, olcek: state.badge.scale };
        })() : null
      }
    };
  }

  return { DURATION, RULES, render: renderFrame, rate: getDramaticRate };
})();
