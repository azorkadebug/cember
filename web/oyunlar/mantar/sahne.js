// Mantar sahnesi: izometrik 2.5D salon. Çizim: Gemini 4 Neon (2026-12-10), Çember sayfasına uyarlandı.
// Zamanın saf fonksiyonu: MantarSahne.render(t) kareyi çizer ve durumu döndürür.
window.MantarSahne = (() => {
  'use strict';
  const T = k => Dil.t(k);


  const DURATION = 28.0;

  // ---------------------------------------------------------------------------
  // 1. RULES METADATA (6 steps, click-to-jump timestamps)
  // ---------------------------------------------------------------------------
  const RULES = [
    {
      jumpT: 0.0,
      startT: 0.0
    },
    {
      jumpT: 4.8,
      startT: 4.8
    },
    {
      jumpT: 7.1,
      startT: 7.0
    },
    {
      jumpT: 11.4,
      startT: 11.4
    },
    {
      jumpT: 16.0,
      startT: 16.0
    },
    {
      jumpT: 23.6,
      startT: 23.4
    }
  ];

  // ---------------------------------------------------------------------------
  // 2. MATH & EASING UTILITIES (pure functions)
  // ---------------------------------------------------------------------------
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, u) => a + (b - a) * u;
  const invLerp = (a, b, v) => (b === a ? 0 : clamp((v - a) / (b - a), 0, 1));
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
    let d = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    return a + d * u;
  }

  // Subtle dramatic slow-motion multiplier during playback only (render stays pure f(t))
  function getDramaticRate(t) {
    const beats = [
      [6.72, 7.20, 0.55],   // First below-knee hit
      [12.12, 12.60, 0.55], // Mushroom reaches & tags
      [21.40, 21.88, 0.55], // 5th pass catch
      [25.42, 25.90, 0.55]  // Final winning hit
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
  // 3. ISOMETRIC 2.5D PROJECTION (Yaw = 36 deg, Pitch = 38 deg)
  // ---------------------------------------------------------------------------
  const YAW = 36 * Math.PI / 180;
  const PITCH = 38 * Math.PI / 180;
  const COS_Y = Math.cos(YAW);
  const SIN_Y = Math.sin(YAW);
  const SIN_P = Math.sin(PITCH);
  const COS_P = Math.cos(PITCH);

  function createProjector(w, h, cam) {
    const scaleFull = Math.min(w / 37.5, h / 23.0);
    const scaleHalf = Math.min(w / 24.0, h / 17.4);
    // Video için yakın kadraj (sitede kullanılmıyor): window.VIDEO_YAKIN = [büyütme, dikey kaydırma oranı]
    const yk = window.VIDEO_YAKIN || [1, 0];
    const scale = lerp(scaleFull, scaleHalf * yk[0], cam.zoomU);
    const ox = w * 0.5;
    const oy = h * (lerp(0.55, 0.54, cam.zoomU) + yk[1] * cam.zoomU);

    return {
      scale,
      cam,
      project(x, y, z = 0) {
        const dx = x - cam.cx;
        const dy = y - cam.cy;
        const camR = dx * COS_Y + dy * SIN_Y;
        const depth = dx * SIN_Y - dy * COS_Y;
        return {
          x: ox + scale * camR,
          y: oy - scale * (SIN_P * depth + COS_P * z),
          depth: x * SIN_Y - y * COS_Y
        };
      },
      depthOf(x, y) {
        return x * SIN_Y - y * COS_Y;
      }
    };
  }

  // ---------------------------------------------------------------------------
  // 4. CHARACTER DEFINITIONS (9 unique kids + 1 teacher)
  // ---------------------------------------------------------------------------
  const PLAYERS_DEF = [
    { id: 0, num: '1', color: '#E0483E', dark: '#A62D25', skin: '#F4C5A2', hair: '#2B211C', hairStyle: 'spiky',  shorts: '#2C3545' },
    { id: 1, num: '2', color: '#2877DF', dark: '#1952A3', skin: '#F8D4BA', hair: '#6A4024', hairStyle: 'bob',    shorts: '#253147' },
    { id: 2, num: '3', color: '#1F9B66', dark: '#146E47', skin: '#9E6B4B', hair: '#1E1A18', hairStyle: 'puffs',  shorts: '#27363A' },
    { id: 3, num: '4', color: '#E39514', dark: '#A86A08', skin: '#E6B48C', hair: '#533522', hairStyle: 'wavy',   shorts: '#2F3640' },
    { id: 4, num: '5', color: '#7D4CD8', dark: '#542CA3', skin: '#C88D68', hair: '#241B19', hairStyle: 'buns',   shorts: '#2A2C44' },
    { id: 5, num: '6', color: '#119796', dark: '#0A6868', skin: '#ECC09B', hair: '#2A2522', hairStyle: 'crop',   shorts: '#28363E' },
    { id: 6, num: '7', color: '#D43C82', dark: '#992259', skin: '#F5CCB0', hair: '#7D5132', hairStyle: 'side',   shorts: '#342B3E' },
    { id: 7, num: '8', color: '#E6681C', dark: '#A6440A', skin: '#B57B56', hair: '#211D1B', hairStyle: 'buzz',   shorts: '#2C333B' },
    { id: 8, num: '9', color: '#3C4EC9', dark: '#243191', skin: '#E9BA96', hair: '#4A3121', hairStyle: 'messy',  shorts: '#262D42' }
  ];

  // Time-skip midpoint hidden behind 100% opaque "Bir süre sonra..." card
  const SKIP_T = 23.92;

  // Player movement keyframes [t, x, y, teleport?]
  // All players stay cleanly within X in [1.1, 12.6], Y in [-6.0, 6.0]
  const PLAYER_TRACKS = [
    // P0 (#1, Coral Red): Grabs opening ball, 3 steps, throws at P3, later dodges past P5 & gets tagged!
    [
      [0.0,  4.2, -2.6],
      [2.5,  4.5, -2.3],
      [4.15, 6.45, -0.15], // grabs ball
      [4.80, 6.50, -0.15], // step 0 ready
      [5.25, 7.30, -0.75], // step 1
      [5.70, 8.10, -1.32], // step 2
      [6.15, 8.80, -1.80], // step 3 plant & throw
      [6.90, 8.80, -1.80],
      [8.20, 8.90, -0.50],
      [10.8, 8.60,  0.10],
      [11.5, 8.20,  0.85],
      [12.25, 7.15, 2.00], // tagged by seated P5 at (7.8, 2.8)! Sits here!
      [22.15, 7.15, 2.00], // jumps up with all mushrooms!
      [23.35, 6.60, 1.40],
      [SKIP_T, 3.00, -3.50, true], // endgame seated mushroom
      [28.0,  3.00, -3.50]
    ],
    // P1 (#2, Ocean Blue): Sprints for opening ball, runs away, gets hit by P4 at 9.00s -> mushroom #2
    [
      [0.0,  9.5, -2.3],
      [2.5,  9.2, -2.1],
      [4.10, 7.4, -1.1],   // almost reaches ball
      [5.40, 7.8, -3.4],   // retreats
      [7.40, 6.9, -4.3],
      [9.00, 6.6, -4.2],   // hit by P4 -> sits here as mushroom!
      [22.15, 6.6, -4.2],  // jumps up!
      [23.35, 6.1, -3.4],
      [SKIP_T, 6.2, -4.5, true], // endgame mushroom
      [28.0,  6.2, -4.5]
    ],
    // P2 (#3, Emerald Green): Sprints for ball, retreats, grabs loose ball at 9.65, hits P5, later hit at 14.80 -> mushroom #5
    [
      [0.0,  5.5,  3.3],
      [2.5,  5.6,  2.9],
      [4.10, 5.7,  0.8],   // sprints toward center
      [5.50, 3.4,  0.9],   // retreats
      [8.20, 3.3, -0.8],
      [9.65, 4.35, -2.35], // grabs loose ball after P1 hit
      [10.05, 5.05, -1.15],// 2 steps & throws at P5
      [11.20, 4.40, -1.40],
      [13.40, 3.50, -1.80],
      [14.80, 3.20, -1.60],// hit by P4 -> sits here as mushroom!
      [22.15, 3.20, -1.60],// catches 5th pass & jumps up!
      [23.35, 3.80, -1.00],
      [SKIP_T, 9.80, -3.60, true], // endgame mushroom
      [28.0,  9.80, -3.60]
    ],
    // P3 (#4, Amber Gold): First target! Hit by P0 below knee at 6.85 -> mushroom #1
    [
      [0.0,  10.8, -0.5],
      [2.5,  10.4, -0.8],
      [4.6,   9.9, -1.6],
      [6.1,  10.2, -2.5],
      [6.85, 10.5, -2.8],  // hit by P0! Sits here as mushroom #1
      [22.15, 10.5, -2.8], // jumps up!
      [23.35, 9.8, -2.2],
      [SKIP_T, 11.4, -0.5, true], // endgame mushroom
      [28.0,  11.4, -0.5]
    ],
    // P4 (#5, Violet Purple): Active player! Grabs ball after P3 hit, hits P1, hits P2 & P7, lunges to intercept Pass 4, wins endgame!
    [
      [0.0,  6.8,  4.4],
      [2.5,  7.0,  3.8],
      [5.5,  7.2,  2.3],
      [7.1,  7.5,  1.8],
      [8.05, 8.68, -0.10], // scoops loose ball
      [8.55, 8.05, -1.55], // steps & throws at P1
      [10.5, 7.40, -0.60],
      [12.8, 7.60, -0.80],
      [14.20, 7.12, -0.80],// scoops loose ball after P8 hit
      [14.40, 6.35, -1.10],// throws at P2
      [15.20, 5.05,  0.68],// scoops rebound & throws at P7
      [15.70, 5.10,  0.85],
      [16.30, 5.55,  1.25],// reacts to mushroom passes!
      [17.20, 6.20,  1.65],// chases pass 1
      [18.30, 7.40,  0.80],// pivots across middle
      [19.45, 7.90, -0.60],// prepares to sprint for pass 4
      [20.08, 8.45, -3.35],// LUNGE to intercept Pass 4! Misses!
      [20.55, 8.35, -3.65],// lands & slows
      [21.60, 6.60, -2.20],// tries to chase pass 5
      [22.60, 6.80, -1.20],
      [23.35, 7.10, -0.80],
      [SKIP_T, 5.30, -0.60, true], // endgame: 1 of 2 standing, holds ball!
      [24.45, 5.40, -0.50],
      [25.05, 6.55,  0.15], // 2 decisive steps & final throw!
      [25.80, 6.75,  0.25],
      [28.00, 6.75,  0.25]  // WINNER!
    ],
    // P5 (#6, Teal Cyan): Hit by P2 at 10.50 -> mushroom #3 -> REACHES OUT & TAGS P0 at 12.25 -> FREED!
    [
      [0.0,  8.6,  3.8],
      [2.5,  8.4,  3.4],
      [5.5,  8.2,  2.9],
      [8.5,  8.0,  3.1],
      [10.50, 7.80, 2.80], // hit by P2 -> mushroom #3
      [12.90, 7.80, 2.80], // tags P0 at 12.25, springs up at 12.90!
      [13.80, 6.50, 4.10], // runs free!
      [15.80, 6.80, 4.30],
      [17.40, 7.80, 3.60], // tries to cover passes
      [19.20, 5.90, 0.20],
      [20.70, 5.40, -1.90],
      [21.55, 4.65, -2.55],// chases pass 5 — too late!
      [22.60, 5.20, -2.00],
      [23.35, 5.40, -1.60],
      [SKIP_T, 10.20, 3.50, true], // endgame mushroom
      [28.00, 10.20, 3.50]
    ],
    // P6 (#7, Magenta Rose): Grabs ball after P5 hit, throws at P8 at 13.30, chases passes in Phase 5
    [
      [0.0,  11.8,  2.8],
      [2.5,  11.6,  2.5],
      [6.5,  11.7,  1.9],
      [10.5, 11.4,  2.4],
      [11.20, 10.15, 3.45],// grabs loose ball
      [12.10,  9.35, 2.85],// eyes P0 / P8
      [13.30,  9.20, 2.55],// throws at P8
      [14.80,  9.20, 0.90],
      [16.30,  9.10, -0.30],
      [18.10,  9.55,  1.05],// chases pass 2
      [19.35,  9.80, -1.45],// chases pass 3
      [21.20,  8.80, -1.30],
      [22.80,  8.40, -0.40],
      [23.35,  8.50, -0.20],
      [SKIP_T, 6.40, 4.20, true], // endgame mushroom
      [28.00,  6.40, 4.20]
    ],
    // P7 (#8, Burnt Orange): Hit by P4 at 15.70 -> mushroom #6 -> grabs loose ball & starts 5-pass chain!
    [
      [0.0,  2.6,  1.8],
      [2.5,  2.9,  2.0],
      [6.5,  3.1,  3.6],
      [11.0, 3.6,  3.8],
      [14.2, 3.9,  3.5],
      [15.70, 4.00, 3.40], // hit by P4 -> mushroom #6!
      [22.15, 4.00, 3.40], // jumps up!
      [23.35, 4.50, 2.60],
      [SKIP_T, 3.20, 2.20, true], // endgame mushroom
      [28.00,  3.20, 2.20]
    ],
    // P8 (#9, Indigo Navy): Hit by P6 at 13.70 -> mushroom #4; in endgame is the last target hit at 25.55!
    [
      [0.0,  11.6, -4.4],
      [2.5,  11.4, -3.9],
      [6.5,  11.8, -0.6],
      [10.5, 11.3,  0.8],
      [13.70, 10.80, 1.40],// hit by P6 -> mushroom #4!
      [22.15, 10.80, 1.40],// jumps up!
      [23.35, 10.10, 1.00],
      [SKIP_T, 8.20, 0.90, true], // endgame: 2nd remaining standing player!
      [24.50, 8.40, 1.10],
      [25.55, 9.10, 1.60], // hit by P4's final throw -> 8th mushroom!
      [28.00, 9.10, 1.60]
    ]
  ];

  // Mushroom sitting intervals per player: [sitStartT, standUpT (null if stays seated)]
  const MUSHROOM_INTERVALS = [
    [[12.25, 22.15], [SKIP_T, null]], // P0
    [[9.00,  22.15], [SKIP_T, null]], // P1
    [[14.80, 22.15], [SKIP_T, null]], // P2
    [[6.85,  22.15], [SKIP_T, null]], // P3
    [],                               // P4 (never sits! Winner!)
    [[10.50, 12.90], [SKIP_T, null]], // P5 (tags P0 & gets freed at 12.90!)
    [[SKIP_T, null]],                 // P6
    [[15.70, 22.15], [SKIP_T, null]], // P7
    [[13.70, 22.15], [25.55, null]]   // P8 (final hit at 25.55!)
  ];

  // Throw wind-up & release animations [playerId, startT, releaseT, targetX, targetY]
  const THROW_EVENTS = [
    [0, 5.95, 6.25, 10.5, -2.8],
    [4, 8.35, 8.55,  6.6, -4.2],
    [2, 9.85, 10.05, 7.8,  2.8],
    [6, 13.05, 13.30, 10.8, 1.4],
    [4, 14.22, 14.40, 3.2, -1.6],
    [4, 15.20, 15.35, 4.0,  3.4],
    [7, 16.18, 16.40, 7.15, 2.0],  // Pass 1
    [0, 17.28, 17.45, 10.8, 1.4],  // Pass 2
    [8, 18.32, 18.50, 10.5, -2.8], // Pass 3
    [3, 19.38, 19.55, 6.6, -4.2],  // Pass 4
    [1, 20.48, 20.65, 3.2, -1.6],  // Pass 5
    [4, 24.80, 25.05, 9.1,  1.6]   // Final throw
  ];

  // Impact sparks [t, x, y, z, kind]
  const IMPACT_SPARKS = [
    [6.85,  10.5, -2.8, 0.28, 'hit'],
    [9.00,   6.6, -4.2, 0.28, 'hit'],
    [10.50,  7.8,  2.8, 0.28, 'hit'],
    [12.25,  7.45, 2.40, 0.72, 'tag'],
    [13.70, 10.8,  1.4, 0.28, 'hit'],
    [14.80,  3.2, -1.6, 0.28, 'hit'],
    [15.70,  4.0,  3.4, 0.28, 'hit'],
    [25.55,  9.1,  1.6, 0.28, 'hit']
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
          // Teleport happens only at exact SKIP_T behind opaque transition card
          return t < k1[0]
            ? { x: k0[1], y: k0[2], vx: 0, vy: 0 }
            : { x: k1[1], y: k1[2], vx: 0, vy: 0 };
        }
        const dt = k1[0] - k0[0];
        if (dt <= 0.0001) return { x: k1[1], y: k1[2], vx: 0, vy: 0 };
        const rawU = (t - k0[0]) / dt;
        // Mild ease at segment boundaries so turns look natural
        const u = lerp(rawU, smoothstep(rawU), 0.55);
        const duDt = (lerp(1, 6 * rawU * (1 - rawU), 0.55)) / dt;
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

  function evalMushroomState(playerId, t) {
    const intervals = MUSHROOM_INTERVALS[playerId];
    let isMushroom = false;
    let sitProgress = 0;
    let capScale = 0;
    let capPopT = -1; // 0..1 when cap pops off into air

    for (let i = 0; i < intervals.length; i++) {
      const [s, e] = intervals[i];
      if (t >= s && (e === null || t < e)) {
        isMushroom = true;
        if (s === SKIP_T) {
          sitProgress = 1;
          capScale = 1;
        } else {
          const dt = t - s;
          sitProgress = easeOutCubic(dt / 0.44);
          capScale = dt > 0.14 ? easeOutBack((dt - 0.14) / 0.36) : 0;
        }
        break;
      }
      if (e !== null && t >= e && t < e + 0.52) {
        const dt = t - e;
        // Springing up from seated
        sitProgress = 1 - easeOutCubic(dt / 0.28);
        capPopT = dt / 0.52;
      }
    }
    return { isMushroom, sitProgress, capScale, capPopT };
  }

  function evalJumpZ(playerId, t) {
    // P4 lunge to intercept pass 4
    if (playerId === 4 && t >= 19.82 && t <= 20.36) {
      const u = (t - 19.82) / 0.54;
      return 4 * u * (1 - u) * 0.62;
    }
    // All 6 mushrooms jump up simultaneously at 5th pass!
    const freedAt22 = [0, 1, 2, 3, 7, 8];
    if (freedAt22.includes(playerId) && t >= 22.15 && t <= 22.85) {
      const u = (t - 22.15) / 0.70;
      return 4 * u * (1 - u) * 0.78;
    }
    // P5 small happy hop when freed by tagging P0
    if (playerId === 5 && t >= 12.90 && t <= 13.38) {
      const u = (t - 12.90) / 0.48;
      return 4 * u * (1 - u) * 0.42;
    }
    // P4 victory celebration hops!
    if (playerId === 4 && t >= 26.15 && t <= 27.75) {
      const phase = ((t - 26.15) / 0.52) % 1;
      return 4 * phase * (1 - phase) * 0.46;
    }
    return 0;
  }

  function evalThrowAnim(playerId, t) {
    for (let i = 0; i < THROW_EVENTS.length; i++) {
      const [pid, s, rel, tx, ty] = THROW_EVENTS[i];
      if (pid === playerId && t >= s && t <= rel + 0.32) {
        return {
          active: true,
          phase: t < rel ? -(1 - (t - s) / (rel - s)) : (t - rel) / 0.32, // -1..0 windup, 0..1 follow-through
          tx,
          ty
        };
      }
    }
    return null;
  }

  function evalReach(playerId, t) {
    // P5 seated at (7.8, 2.8) reaches out arm to tag P0 passing at (7.15, 2.0)
    if (playerId === 5 && t >= 11.88 && t <= 12.75) {
      let amount = 0;
      if (t < 12.25) amount = easeOutCubic((t - 11.88) / 0.37);
      else amount = 1 - easeOutCubic((t - 12.25) / 0.50);
      return { active: true, amount, tx: 7.15, ty: 2.00 };
    }
    // P7 seated at (4.0, 3.4) reaches to scoop loose ball at (4.35, 3.15)
    if (playerId === 7 && t >= 15.92 && t <= 16.30) {
      const u = (t - 15.92) / 0.38;
      return { active: true, amount: Math.sin(u * Math.PI), tx: 4.35, ty: 3.15 };
    }
    return null;
  }

  function handPosForPlayer(playerId, t) {
    const p = sampleTrack(PLAYER_TRACKS[playerId], t);
    const m = evalMushroomState(playerId, t);
    const jz = evalJumpZ(playerId, t);
    const baseZ = lerp(0.92, 0.56, m.sitProgress) + jz;
    // Slight offset toward throw target or camera
    let ox = 0.16, oy = 0.14;
    const th = evalThrowAnim(playerId, t);
    if (th) {
      const ang = Math.atan2(th.ty - p.y, th.tx - p.x);
      ox = Math.cos(ang) * 0.28;
      oy = Math.sin(ang) * 0.28;
    }
    return { x: p.x + ox, y: p.y + oy, z: baseZ };
  }

  function teacherHandPos(t) {
    // Teacher stands near sideline (1.7, 7.85)
    const tossW = t >= 2.05 && t <= 2.40 ? (t - 2.05) / 0.35 : 0;
    return {
      x: 1.75 + tossW * 0.22,
      y: 7.55 - tossW * 0.25,
      z: 1.24 + tossW * 0.16
    };
  }

  function evalArc(p0, p1, u, extraHeight) {
    const c = clamp(u, 0, 1);
    return {
      x: lerp(p0.x, p1.x, c),
      y: lerp(p0.y, p1.y, c),
      z: lerp(p0.z, p1.z, c) + 4 * c * (1 - c) * extraHeight
    };
  }

  function evalRebound(p0, p1, u, h1, h2 = 0.18) {
    const c = clamp(u, 0, 1);
    // Two damped bounces along ground
    const x = lerp(p0.x, p1.x, easeOutCubic(c));
    const y = lerp(p0.y, p1.y, easeOutCubic(c));
    let z = 0.13;
    if (c < 0.62) {
      const b = c / 0.62;
      z = lerp(p0.z, 0.13, b) + 4 * b * (1 - b) * h1;
    } else {
      const b = (c - 0.62) / 0.38;
      z = 0.13 + 4 * b * (1 - b) * h2;
    }
    return { x, y, z };
  }

  // Ball state covers [0, 28] with 100% continuity
  function evalBall(t) {
    const R = 0.13;
    // 1. Held by teacher
    if (t < 2.40) {
      const h = teacherHandPos(t);
      return { ...h, state: 'held', holder: 'teacher', flying: false };
    }
    // 2. Teacher toss to center
    if (t < 3.50) {
      const u = (t - 2.40) / 1.10;
      const p0 = teacherHandPos(2.40);
      return { ...evalArc(p0, { x: 6.8, y: 0.2, z: R }, u, 2.35), state: 'air', flying: true, pass: false };
    }
    // 3. Center bounce & settle to P0
    if (t < 4.15) {
      const u = (t - 3.50) / 0.65;
      return { ...evalRebound({ x: 6.8, y: 0.2, z: R }, { x: 6.55, y: -0.05, z: R }, u, 0.78, 0.14), state: 'bounce', flying: true };
    }
    // 4. Held by P0 (3 steps!)
    if (t < 6.25) {
      return { ...handPosForPlayer(0, t), state: 'held', holder: 0, flying: false };
    }
    // 5. P0 throws below knee at P3
    if (t < 6.85) {
      const u = (t - 6.25) / 0.60;
      return { ...evalArc(handPosForPlayer(0, 6.25), { x: 10.5, y: -2.8, z: 0.28 }, u, 0.42), state: 'air', flying: true, throwBall: true };
    }
    // 6. Rebound from P3 to loose ball
    if (t < 7.65) {
      const u = (t - 6.85) / 0.80;
      return { ...evalRebound({ x: 10.5, y: -2.8, z: 0.28 }, { x: 8.75, y: -0.15, z: R }, u, 0.58, 0.16), state: 'bounce', flying: false };
    }
    // 7. Rolling slowly until P4 grabs
    if (t < 8.05) {
      const u = (t - 7.65) / 0.40;
      return { x: lerp(8.75, 8.68, u), y: lerp(-0.15, -0.10, u), z: R, state: 'ground', flying: false };
    }
    // 8. Held by P4
    if (t < 8.55) {
      return { ...handPosForPlayer(4, t), state: 'held', holder: 4, flying: false };
    }
    // 9. P4 throws at P1
    if (t < 9.00) {
      const u = (t - 8.55) / 0.45;
      return { ...evalArc(handPosForPlayer(4, 8.55), { x: 6.6, y: -4.2, z: 0.28 }, u, 0.36), state: 'air', flying: true, throwBall: true };
    }
    // 10. Rebound from P1 to P2
    if (t < 9.65) {
      const u = (t - 9.00) / 0.65;
      return { ...evalRebound({ x: 6.6, y: -4.2, z: 0.28 }, { x: 4.35, y: -2.35, z: R }, u, 0.55, 0.14), state: 'bounce', flying: false };
    }
    // 11. Held by P2
    if (t < 10.05) {
      return { ...handPosForPlayer(2, t), state: 'held', holder: 2, flying: false };
    }
    // 12. P2 throws at P5
    if (t < 10.50) {
      const u = (t - 10.05) / 0.45;
      return { ...evalArc(handPosForPlayer(2, 10.05), { x: 7.8, y: 2.8, z: 0.28 }, u, 0.44), state: 'air', flying: true, throwBall: true };
    }
    // 13. Rebound from P5 to P6
    if (t < 11.20) {
      const u = (t - 10.50) / 0.70;
      return { ...evalRebound({ x: 7.8, y: 2.8, z: 0.28 }, { x: 10.15, y: 3.45, z: R }, u, 0.54, 0.14), state: 'bounce', flying: false };
    }
    // 14. Held by P6 (while P5 tags P0!)
    if (t < 13.30) {
      return { ...handPosForPlayer(6, t), state: 'held', holder: 6, flying: false };
    }
    // 15. P6 throws at P8
    if (t < 13.70) {
      const u = (t - 13.30) / 0.40;
      return { ...evalArc(handPosForPlayer(6, 13.30), { x: 10.8, y: 1.4, z: 0.28 }, u, 0.34), state: 'air', flying: true, throwBall: true };
    }
    // 16. Rebound from P8 to P4
    if (t < 14.20) {
      const u = (t - 13.70) / 0.50;
      return { ...evalRebound({ x: 10.8, y: 1.4, z: 0.28 }, { x: 7.12, y: -0.80, z: R }, u, 0.50, 0.12), state: 'bounce', flying: false };
    }
    // 17. Held by P4
    if (t < 14.40) {
      return { ...handPosForPlayer(4, t), state: 'held', holder: 4, flying: false };
    }
    // 18. P4 throws at P2
    if (t < 14.80) {
      const u = (t - 14.40) / 0.40;
      return { ...evalArc(handPosForPlayer(4, 14.40), { x: 3.2, y: -1.6, z: 0.28 }, u, 0.38), state: 'air', flying: true, throwBall: true };
    }
    // 19. Rebound from P2 to P4
    if (t < 15.20) {
      const u = (t - 14.80) / 0.40;
      return { ...evalRebound({ x: 3.2, y: -1.6, z: 0.28 }, { x: 5.05, y: 0.68, z: R }, u, 0.45, 0.10), state: 'bounce', flying: false };
    }
    // 20. Held by P4
    if (t < 15.35) {
      return { ...handPosForPlayer(4, t), state: 'held', holder: 4, flying: false };
    }
    // 21. P4 throws at P7
    if (t < 15.70) {
      const u = (t - 15.35) / 0.35;
      return { ...evalArc(handPosForPlayer(4, 15.35), { x: 4.0, y: 3.4, z: 0.28 }, u, 0.35), state: 'air', flying: true, throwBall: true };
    }
    // 22. Rebound from P7 right beside P7!
    if (t < 16.15) {
      const u = (t - 15.70) / 0.45;
      return { ...evalRebound({ x: 4.0, y: 3.4, z: 0.28 }, { x: 4.32, y: 3.15, z: R }, u, 0.36, 0.08), state: 'bounce', flying: false };
    }
    // 23. Mushroom P7 grabs loose ball!
    if (t < 16.40) {
      return { ...handPosForPlayer(7, t), state: 'held', holder: 7, flying: false };
    }
    // 24. Pass 1: P7 -> P0
    if (t < 17.25) {
      const u = (t - 16.40) / 0.85;
      return { ...evalArc(handPosForPlayer(7, 16.40), handPosForPlayer(0, 17.25), u, 1.65), state: 'air', flying: true, pass: true };
    }
    if (t < 17.45) {
      return { ...handPosForPlayer(0, t), state: 'held', holder: 0, flying: false };
    }
    // 25. Pass 2: P0 -> P8
    if (t < 18.30) {
      const u = (t - 17.45) / 0.85;
      return { ...evalArc(handPosForPlayer(0, 17.45), handPosForPlayer(8, 18.30), u, 1.75), state: 'air', flying: true, pass: true };
    }
    if (t < 18.50) {
      return { ...handPosForPlayer(8, t), state: 'held', holder: 8, flying: false };
    }
    // 26. Pass 3: P8 -> P3
    if (t < 19.35) {
      const u = (t - 18.50) / 0.85;
      return { ...evalArc(handPosForPlayer(8, 18.50), handPosForPlayer(3, 19.35), u, 1.80), state: 'air', flying: true, pass: true };
    }
    if (t < 19.55) {
      return { ...handPosForPlayer(3, t), state: 'held', holder: 3, flying: false };
    }
    // 27. Pass 4: P3 -> P1 (high arc right over lunging P4!)
    if (t < 20.45) {
      const u = (t - 19.55) / 0.90;
      return { ...evalArc(handPosForPlayer(3, 19.55), handPosForPlayer(1, 20.45), u, 2.05), state: 'air', flying: true, pass: true };
    }
    if (t < 20.65) {
      return { ...handPosForPlayer(1, t), state: 'held', holder: 1, flying: false };
    }
    // 28. Pass 5: P1 -> P2!
    if (t < 21.55) {
      const u = (t - 20.65) / 0.90;
      return { ...evalArc(handPosForPlayer(1, 20.65), handPosForPlayer(2, 21.55), u, 1.85), state: 'air', flying: true, pass: true };
    }
    // 29. Held by P2 until transition skip
    if (t < SKIP_T) {
      return { ...handPosForPlayer(2, t), state: 'held', holder: 2, flying: false };
    }
    // 30. Endgame: Held by P4 (#5)
    if (t < 25.05) {
      return { ...handPosForPlayer(4, t), state: 'held', holder: 4, flying: false };
    }
    // 31. Final throw below knee at P8
    if (t < 25.55) {
      const u = (t - 25.05) / 0.50;
      return { ...evalArc(handPosForPlayer(4, 25.05), { x: 9.1, y: 1.6, z: 0.28 }, u, 0.36), state: 'air', flying: true, throwBall: true };
    }
    // 32. Final rebound & rest
    if (t < 26.55) {
      const u = (t - 25.55) / 1.00;
      return { ...evalRebound({ x: 9.1, y: 1.6, z: 0.28 }, { x: 10.4, y: 0.55, z: R }, u, 0.52, 0.14), state: 'bounce', flying: false };
    }
    return { x: 10.4, y: 0.55, z: R, state: 'ground', flying: false };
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
    if ((p = pop(2.50, 3.45))) {
      return { ...p, text: T('basla'), x: 4.5, y: 4.0, z: 2.3, style: 'gold' };
    }
    if ((p = pop(4.82, 6.25))) {
      const stepTxt = t < 5.25 ? '1!' : t < 5.70 ? '1, 2!' : '1, 2, 3!';
      return { ...p, text: stepTxt, x: players[0].x, y: players[0].y, z: 2.05, style: 'action' };
    }
    if ((p = pop(6.85, 8.05))) {
      return { ...p, text: T('vuruldu'), x: players[3].x, y: players[3].y, z: 1.85, style: 'hit' };
    }
    if ((p = pop(12.22, 12.90))) {
      return { ...p, text: T('ebelendi'), x: players[0].x, y: players[0].y, z: 1.90, style: 'tag' };
    }
    if ((p = pop(12.92, 13.70))) {
      return { ...p, text: T('serbest'), x: players[5].x, y: players[5].y, z: 2.05, style: 'free' };
    }
    if ((p = pop(17.15, 18.02))) {
      return { ...p, text: T('pas').replace('{n}', 1), x: players[0].x, y: players[0].y, z: 1.78, style: 'pass' };
    }
    if ((p = pop(18.20, 19.08))) {
      return { ...p, text: T('pas').replace('{n}', 2), x: players[8].x, y: players[8].y, z: 1.78, style: 'pass' };
    }
    if ((p = pop(19.25, 20.12))) {
      return { ...p, text: T('pas').replace('{n}', 3), x: players[3].x, y: players[3].y, z: 1.78, style: 'pass' };
    }
    if ((p = pop(20.35, 21.18))) {
      return { ...p, text: T('pas').replace('{n}', 4), x: players[1].x, y: players[1].y, z: 1.78, style: 'pass' };
    }
    if ((p = pop(21.45, 22.12))) {
      return { ...p, text: T('pas').replace('{n}', 5), x: players[2].x, y: players[2].y, z: 1.92, style: 'pass5' };
    }
    if ((p = pop(22.15, 23.35))) {
      return { ...p, text: T('kalkin'), x: 7.0, y: -0.4, z: 2.55, style: 'freeBig' };
    }
    if ((p = pop(26.05, 28.00))) {
      return { ...p, text: T('kazandi'), x: players[4].x, y: players[4].y, z: 2.35, style: 'win' };
    }
    return null;
  }

  function evalStatusAndRule(t) {
    let ruleIdx = 0;
    for (let i = RULES.length - 1; i >= 0; i--) {
      if (t >= RULES[i].startT) { ruleIdx = i; break; }
    }

    let text = '';
    if (t < 2.4) text = T('dn')[0];
    else if (t < 4.15) text = T('dn')[1];
    else if (t < 4.8) text = T('dn')[2];
    else if (t < 6.25) text = T('dn')[3];
    else if (t < 6.85) text = T('dn')[4];
    else if (t < 8.05) text = T('dn')[5];
    else if (t < 11.4) text = T('dn')[6];
    else if (t < 12.22) text = T('dn')[7];
    else if (t < 13.70) text = T('dn')[8];
    else if (t < 16.0) text = T('dn')[9];
    else if (t < 17.2) text = T('dn')[10];
    else if (t < 19.5) text = T('dn')[11];
    else if (t < 21.45) text = T('dn')[12];
    else if (t < 22.15) text = T('dn')[13];
    else if (t < 23.4) text = T('dn')[14];
    else if (t < 24.45) text = T('dn')[15];
    else if (t < 25.55) text = T('dn')[16];
    else text = T('dn')[17];

    return { ruleIdx, text };
  }

  // Pure function of t: computes complete scene snapshot
  function computeState(t) {
    const ct = clamp(t, 0, DURATION);

    // Camera zoom: full court [0..1.1], smooth zoom [1.1..2.9], half court [2.9..28]
    const zoomU = easeInOutQuad(invLerp(1.1, 2.9, ct));
    const cam = {
      zoomU,
      cx: lerp(0.0, 6.9, zoomU),
      cy: lerp(0.0, 0.05, zoomU)
    };

    const ball = evalBall(ct);

    let mushroomCount = 0;
    const players = PLAYERS_DEF.map((def, i) => {
      const pos = sampleTrack(PLAYER_TRACKS[i], ct);
      const speed = Math.hypot(pos.vx, pos.vy);
      const mush = evalMushroomState(i, ct);
      if (mush.isMushroom) mushroomCount++;

      const jumpZ = evalJumpZ(i, ct);
      const th = evalThrowAnim(i, ct);
      const reach = evalReach(i, ct);

      // Determine facing angle smoothly
      let faceAngle = Math.atan2(ball.y - pos.y, ball.x - pos.x);
      if (reach && reach.active) {
        faceAngle = Math.atan2(reach.ty - pos.y, reach.tx - pos.x);
      } else if (th && th.active) {
        faceAngle = Math.atan2(th.ty - pos.y, th.tx - pos.x);
      } else if (speed > 0.35) {
        const moveAngle = Math.atan2(pos.vy, pos.vx);
        faceAngle = lerpAngle(faceAngle, moveAngle, clamp((speed - 0.35) / 1.2, 0, 1));
      } else if (ct >= 26.0) {
        faceAngle = i === 4 ? Math.PI * 0.55 : Math.atan2(0.25 - pos.y, 6.75 - pos.x);
      }

      const lunging = (i === 4 && ct >= 19.82 && ct <= 20.38);
      const celebrating = (i === 4 && ct >= 26.0);
      const clapping = (i !== 4 && ct >= 26.15);

      return {
        ...def,
        x: pos.x,
        y: pos.y,
        z: jumpZ,
        speed,
        faceAngle,
        runPhase: ct * 11.2 + i * 1.37,
        isMushroom: mush.isMushroom,
        sitProgress: mush.sitProgress,
        capScale: mush.capScale,
        capPopT: mush.capPopT,
        throwAnim: th,
        reach,
        lunging,
        celebrating,
        clapping,
        holdingBall: ball.state === 'held' && ball.holder === i
      };
    });

    // Teacher state
    const teacher = {
      x: 1.7,
      y: 7.85,
      faceAngle: Math.atan2(ball.y - 7.85, ball.x - 1.7),
      tossProgress: ct >= 2.05 && ct <= 2.85 ? (ct - 2.05) / 0.80 : -1,
      clapping: ct >= 26.1
    };

    // Active impact sparks
    const sparks = [];
    for (let i = 0; i < IMPACT_SPARKS.length; i++) {
      const [st, sx, sy, sz, kind] = IMPACT_SPARKS[i];
      if (ct >= st && ct <= st + 0.48) {
        sparks.push({ x: sx, y: sy, z: sz, u: (ct - st) / 0.48, kind });
      }
    }

    // 3-step floor markers during Rule 2
    const stepRings = [];
    if (ct >= 4.85 && ct <= 6.75) {
      const fade = ct > 6.30 ? 1 - (ct - 6.30) / 0.45 : 1;
      if (ct >= 5.10) stepRings.push({ x: 7.30, y: -0.75, n: '1', alpha: fade * clamp((ct - 5.10) / 0.15, 0, 1) });
      if (ct >= 5.55) stepRings.push({ x: 8.10, y: -1.32, n: '2', alpha: fade * clamp((ct - 5.55) / 0.15, 0, 1) });
      if (ct >= 6.00) stepRings.push({ x: 8.80, y: -1.80, n: '3', alpha: fade * clamp((ct - 6.00) / 0.15, 0, 1) });
    }

    // Transition overlay ("Bir süre sonra...")
    let transitionAlpha = 0;
    if (ct >= 23.40 && ct <= 24.45) {
      if (ct < 23.72) transitionAlpha = easeInOutQuad((ct - 23.40) / 0.32);
      else if (ct <= 24.14) transitionAlpha = 1;
      else transitionAlpha = 1 - easeInOutQuad((ct - 24.14) / 0.31);
    }

    // Ball motion trail (purely sampled from t - k*dt)
    const ballTrail = [];
    if (ball.flying) {
      for (let k = 1; k <= 6; k++) {
        const pt = ct - k * 0.028;
        if (pt >= 0) {
          const prev = evalBall(pt);
          if (prev.flying) ballTrail.push({ x: prev.x, y: prev.y, z: prev.z, a: (7 - k) / 7 });
        }
      }
    }

    const badge = evalBadge(ct, players);
    const { ruleIdx, text } = evalStatusAndRule(ct);

    return {
      t: ct,
      cam,
      players,
      teacher,
      ball,
      ballTrail,
      sparks,
      stepRings,
      badge,
      ruleIdx,
      statusText: text,
      standingCount: 9 - mushroomCount,
      mushroomCount,
      transitionAlpha
    };
  }

  // ---------------------------------------------------------------------------
  // 6. CANVAS 2.5D RENDERER
  // ---------------------------------------------------------------------------
  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d');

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
    const slabThick = 0.65;
    // Near-left edge (X = -15.5, Y from -8.8 to 8.8)
    poly(proj, [
      [-15.5, -8.8, 0], [-15.5, 8.8, 0], [-15.5, 8.8, -slabThick], [-15.5, -8.8, -slabThick]
    ], '#B5A58E');
    // Near-right edge (Y = 8.8, X from -15.5 to 15.5)
    poly(proj, [
      [-15.5, 8.8, 0], [15.5, 8.8, 0], [15.5, 8.8, -slabThick], [-15.5, 8.8, -slabThick]
    ], '#9C8C75');

    // 2. Outer Gym Apron Floor
    poly(proj, [
      [-15.5, -8.8, 0], [15.5, -8.8, 0], [15.5, 8.8, 0], [-15.5, 8.8, 0]
    ], '#DDD1BD', '#C4B59C', 1.2);

    // 3. Back Gym Walls (Y = -8.8 and X = 15.5)
    const wallH = 4.3;
    // Back-left wall along Y = -8.8
    poly(proj, [
      [-15.5, -8.8, 0], [15.5, -8.8, 0], [15.5, -8.8, wallH], [-15.5, -8.8, wallH]
    ], '#F5EFE3', '#D6CCBA', 1);
    // Lower wainscot panel
    poly(proj, [
      [-15.5, -8.8, 0], [15.5, -8.8, 0], [15.5, -8.8, 1.35], [-15.5, -8.8, 1.35]
    ], '#E8DEC9');
    // Colorful gym wall stripes along Y = -8.8
    poly(proj, [[-15.5, -8.8, 1.35], [15.5, -8.8, 1.35], [15.5, -8.8, 1.56], [-15.5, -8.8, 1.56]], '#2C7A7B');
    poly(proj, [[-15.5, -8.8, 1.56], [15.5, -8.8, 1.56], [15.5, -8.8, 1.72], [-15.5, -8.8, 1.72]], '#E6A12E');
    poly(proj, [[-15.5, -8.8, 1.72], [15.5, -8.8, 1.72], [15.5, -8.8, 1.84], [-15.5, -8.8, 1.84]], '#D9532F');

    // High clerestory windows on Y = -8.8 wall
    for (let wx = -12; wx <= 10; wx += 5.5) {
      poly(proj, [
        [wx, -8.78, 2.55], [wx + 3.6, -8.78, 2.55], [wx + 3.6, -8.78, 3.70], [wx, -8.78, 3.70]
      ], '#D6ECFA', '#B8B0A0', 1.2);
      // Window mullion
      worldLine(proj, wx + 1.8, -8.78, 2.55, wx + 1.8, -8.78, 3.70, '#C8C0B0', 1);
    }

    // Back-right wall along X = 15.5
    poly(proj, [
      [15.5, -8.8, 0], [15.5, 8.8, 0], [15.5, 8.8, wallH], [15.5, -8.8, wallH]
    ], '#EBE3D3', '#CFC4B0', 1);
    poly(proj, [
      [15.5, -8.8, 0], [15.5, 8.8, 0], [15.5, 8.8, 1.35], [15.5, -8.8, 1.35]
    ], '#DFD4BF');
    // Matching stripes on X = 15.5 wall
    poly(proj, [[15.5, -8.8, 1.35], [15.5, 8.8, 1.35], [15.5, 8.8, 1.56], [15.5, -8.8, 1.56]], '#246667');
    poly(proj, [[15.5, -8.8, 1.56], [15.5, 8.8, 1.56], [15.5, 8.8, 1.72], [15.5, -8.8, 1.72]], '#CE8E22');
    poly(proj, [[15.5, -8.8, 1.72], [15.5, 8.8, 1.72], [15.5, 8.8, 1.84], [15.5, -8.8, 1.84]], '#C14424');

    // Padded safety mat behind right basket
    poly(proj, [
      [15.46, -2.5, 0], [15.46, 2.5, 0], [15.46, 2.5, 2.25], [15.46, -2.5, 2.25]
    ], '#2B4C7E', '#1F3961', 1.2);
    for (let my = -1.5; my <= 1.5; my += 1.0) {
      worldLine(proj, 15.45, my, 0, 15.45, my, 2.25, 'rgba(255,255,255,0.18)', 1);
    }

    // Small wooden gym bench along back wall (X: 2.5..8.5, Y: -8.3..-7.85)
    poly(proj, [[2.6, -8.35, 0.42], [8.4, -8.35, 0.42], [8.4, -7.85, 0.42], [2.6, -7.85, 0.42]], '#C68B4B', '#8E5F2D', 1);
    poly(proj, [[2.6, -7.85, 0.42], [8.4, -7.85, 0.42], [8.4, -7.85, 0.30], [2.6, -7.85, 0.30]], '#9F6A33');
    for (let bx of [3.1, 5.5, 7.9]) {
      worldLine(proj, bx, -7.92, 0, bx, -7.92, 0.32, '#5C4328', 2.2);
    }

    // Wall corner seam
    worldLine(proj, 15.5, -8.8, 0, 15.5, -8.8, wallH, '#C6BAA4', 1.3);

    // 4. Main Hardwood Parquet Court Floor [-14, 14] x [-7.5, 7.5]
    ctx.save();
    ctx.beginPath();
    const c0 = proj.project(-14, -7.5, 0);
    const c1 = proj.project(14, -7.5, 0);
    const c2 = proj.project(14, 7.5, 0);
    const c3 = proj.project(-14, 7.5, 0);
    ctx.moveTo(c0.x, c0.y); ctx.lineTo(c1.x, c1.y); ctx.lineTo(c2.x, c2.y); ctx.lineTo(c3.x, c3.y);
    ctx.closePath();

    const floorGrad = ctx.createLinearGradient(c0.x, c0.y, c2.x, c2.y);
    floorGrad.addColorStop(0, '#E9C386');
    floorGrad.addColorStop(0.5, '#E2B670');
    floorGrad.addColorStop(1, '#D7A55B');
    ctx.fillStyle = floorGrad;
    ctx.fill();
    ctx.clip();

    // Subtle alternating wood parquet strips along X
    const stripCount = 15;
    for (let i = 0; i < stripCount; i++) {
      const yA = -7.5 + i;
      const yB = yA + 1;
      const shade = i % 3 === 0 ? 'rgba(255, 241, 210, 0.14)' : i % 3 === 1 ? 'rgba(148, 92, 32, 0.06)' : 'rgba(180, 118, 45, 0.03)';
      poly(proj, [[-14, yA, 0], [14, yA, 0], [14, yB, 0], [-14, yB, 0]], shade);
      worldLine(proj, -14, yA, 0, 14, yA, 0, 'rgba(130, 82, 30, 0.12)', 0.8);
    }

    // Subtle diagonal daylight sheen from windows
    poly(proj, [[-8, -7.5, 0], [-2, -7.5, 0], [4, 7.5, 0], [-2, 7.5, 0]], 'rgba(255, 250, 232, 0.10)');
    poly(proj, [[2, -7.5, 0], [7.5, -7.5, 0], [13.5, 7.5, 0], [8, 7.5, 0]], 'rgba(255, 250, 232, 0.09)');

    // Basketball Paint / Key areas (both halves)
    poly(proj, [[8.2, -2.45, 0], [14, -2.45, 0], [14, 2.45, 0], [8.2, 2.45, 0]], 'rgba(43, 108, 134, 0.28)');
    poly(proj, [[-14, -2.45, 0], [-8.2, -2.45, 0], [-8.2, 2.45, 0], [-14, 2.45, 0]], 'rgba(43, 108, 134, 0.24)');

    // Center circle tint
    worldArc(proj, 0, 0, 1.8, 0, Math.PI * 2, 36, null, 0, 'rgba(217, 83, 47, 0.18)');

    // Dim unused left half-court gently once zoomed into played right half-court
    if (state.cam.zoomU > 0.02) {
      poly(proj, [[-14, -7.5, 0], [0, -7.5, 0], [0, 7.5, 0], [-14, 7.5, 0]], `rgba(38, 48, 62, ${0.18 * state.cam.zoomU})`);
    }
    ctx.restore();

    // 5. Crisp Court Lines
    const lw = Math.max(1.3, s * 0.055);
    const lineCol = 'rgba(255, 252, 245, 0.92)';

    // Outer boundary
    poly(proj, [[-14, -7.5, 0], [14, -7.5, 0], [14, 7.5, 0], [-14, 7.5, 0]], null, lineCol, lw * 1.15);
    // Center line (highlighted subtly as half-court boundary!)
    worldLine(proj, 0, -7.5, 0, 0, 7.5, 0, '#FFFFFF', lw * 1.35);
    // Center circle
    worldArc(proj, 0, 0, 1.8, 0, Math.PI * 2, 40, lineCol, lw);

    // Right half-court key, FT circle, 3pt arc
    poly(proj, [[8.2, -2.45, 0], [14, -2.45, 0], [14, 2.45, 0], [8.2, 2.45, 0]], null, lineCol, lw);
    worldArc(proj, 8.2, 0, 1.8, Math.PI * 0.5, Math.PI * 1.5, 24, lineCol, lw);
    worldArc(proj, 8.2, 0, 1.8, -Math.PI * 0.5, Math.PI * 0.5, 18, lineCol, lw * 0.85, null, [4, 4]);
    // 3-point arc right
    const r3 = 6.25;
    const cornerY = 6.2;
    const aMax = Math.asin(cornerY / r3);
    worldArc(proj, 12.425, 0, r3, Math.PI - aMax, Math.PI + aMax, 36, lineCol, lw);
    const arcEndX = 12.425 - Math.cos(aMax) * r3;
    worldLine(proj, arcEndX, -cornerY, 0, 14, -cornerY, 0, lineCol, lw);
    worldLine(proj, arcEndX, cornerY, 0, 14, cornerY, 0, lineCol, lw);

    // Left half-court key, FT circle, 3pt arc (for full-court intro)
    poly(proj, [[-14, -2.45, 0], [-8.2, -2.45, 0], [-8.2, 2.45, 0], [-14, 2.45, 0]], null, 'rgba(255,252,245,0.75)', lw * 0.9);
    worldArc(proj, -8.2, 0, 1.8, -Math.PI * 0.5, Math.PI * 0.5, 22, 'rgba(255,252,245,0.75)', lw * 0.9);
    worldArc(proj, -12.425, 0, r3, -aMax, aMax, 30, 'rgba(255,252,245,0.75)', lw * 0.9);
    worldLine(proj, -arcEndX, -cornerY, 0, -14, -cornerY, 0, 'rgba(255,252,245,0.75)', lw * 0.9);
    worldLine(proj, -arcEndX, cornerY, 0, -14, cornerY, 0, 'rgba(255,252,245,0.75)', lw * 0.9);

    // Subtle "YARI SAHA" indicator right on center line during intro zoom
    if (state.t < 3.4) {
      const a = state.t < 2.6 ? clamp((state.t - 0.5) / 0.5, 0, 1) : clamp((3.4 - state.t) / 0.8, 0, 1);
      if (a > 0.02 && !window.VIDEO_KAPLAMA) {
        const mid = proj.project(0.8, 6.2, 0.02);
        ctx.save();
        ctx.globalAlpha = a * 0.9;
        ctx.font = `800 ${Math.max(10, s * 0.36)}px system-ui, sans-serif`;
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = 'rgba(31, 36, 33, 0.55)';
        ctx.lineWidth = 3;
        ctx.textAlign = 'left';
        ctx.strokeText(T('yariSaha'), mid.x, mid.y);
        ctx.fillText(T('yariSaha'), mid.x, mid.y);
        ctx.restore();
      }
    }

    // 3-step floor markers (Rule 2)
    for (let i = 0; i < state.stepRings.length; i++) {
      const sr = state.stepRings[i];
      ctx.save();
      ctx.globalAlpha = sr.alpha;
      worldArc(proj, sr.x, sr.y, 0.44, 0, Math.PI * 2, 20, '#E0483E', 2.2, 'rgba(255, 244, 214, 0.72)');
      const pt = proj.project(sr.x, sr.y, 0.02);
      ctx.font = `800 ${Math.max(10, s * 0.38)}px system-ui, sans-serif`;
      ctx.fillStyle = '#B82E24';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sr.n, pt.x, pt.y);
      ctx.restore();
    }

    // Winner spotlight ring on floor
    if (state.t >= 26.0) {
      const u = clamp((state.t - 26.0) / 0.45, 0, 1);
      const wP = state.players[4];
      const pulse = 1 + Math.sin(state.t * 8) * 0.06;
      ctx.save();
      ctx.globalAlpha = u * 0.85;
      worldArc(proj, wP.x, wP.y, 1.05 * pulse, 0, Math.PI * 2, 28, '#F59E0B', 2.8, 'rgba(254, 240, 138, 0.34)');
      worldArc(proj, wP.x, wP.y, 0.68 * pulse, 0, Math.PI * 2, 24, '#FFFFFF', 1.6);
      ctx.restore();
    }
  }

  function drawHoop(proj, side) {
    // side = +1 (right played half-court) or -1 (left intro half-court)
    const s = proj.scale;
    const basePostX = side * 14.55;
    const boardX = side * 12.85;
    const rimX = side * 12.42;

    // Ground shadow of hoop
    ctx.save();
    worldArc(proj, rimX, 0, 0.48, 0, Math.PI * 2, 16, null, 0, 'rgba(35, 28, 22, 0.14)');
    ctx.restore();

    // Base pad & stanchion post
    poly(proj, [
      [basePostX - 0.35, -0.45, 0], [basePostX + 0.35, -0.45, 0],
      [basePostX + 0.35, 0.45, 0], [basePostX - 0.35, 0.45, 0]
    ], '#2A4365', '#1A2D47', 1.2);
    worldLine(proj, basePostX, 0, 0.1, basePostX, 0, 3.45, '#334155', Math.max(3, s * 0.16));
    worldLine(proj, basePostX, 0, 3.45, boardX, 0, 3.35, '#475569', Math.max(2.6, s * 0.13));
    worldLine(proj, basePostX, 0, 2.75, boardX, 0, 3.08, '#64748B', Math.max(1.6, s * 0.08));

    // Backboard
    poly(proj, [
      [boardX, -0.92, 2.92], [boardX, 0.92, 2.92],
      [boardX, 0.92, 3.98], [boardX, -0.92, 3.98]
    ], 'rgba(255, 255, 255, 0.86)', '#334155', 2);
    // Shooter's inner red square
    poly(proj, [
      [boardX - side * 0.02, -0.30, 3.05], [boardX - side * 0.02, 0.30, 3.05],
      [boardX - side * 0.02, 0.30, 3.52], [boardX - side * 0.02, -0.30, 3.52]
    ], null, '#E0483E', 1.6);

    // Net (crisp white crisscross lines)
    const rimR = 0.25;
    const netBottomR = 0.15;
    for (let i = 0; i < 7; i++) {
      const a0 = (i / 7) * Math.PI * 2;
      const a1 = ((i + 0.5) / 7) * Math.PI * 2;
      worldLine(
        proj,
        rimX + Math.cos(a0) * rimR, Math.sin(a0) * rimR, 3.05,
        rimX + Math.cos(a1) * netBottomR, Math.sin(a1) * netBottomR, 2.58,
        'rgba(255,255,255,0.85)', 1.1
      );
    }

    // Orange Rim
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const p = proj.project(rimX + Math.cos(a) * rimR, Math.sin(a) * rimR, 3.05);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = Math.max(2.2, s * 0.09);
    ctx.stroke();
    ctx.restore();
  }

  // Draw a 3D-shaded spotted mushroom cap at screen position (cx, cy)
  function drawMushroomCap(cx, cy, s, bandColor, scaleMult, tilt = 0, alpha = 1) {
    if (scaleMult <= 0.02 || alpha <= 0.02) return;
    const r = s * 0.34 * scaleMult;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.rotate(tilt);

    // Collar / stem band in player's jersey color!
    ctx.beginPath();
    ctx.ellipse(0, r * 0.16, r * 0.66, r * 0.26, 0, 0, Math.PI * 2);
    ctx.fillStyle = bandColor;
    ctx.fill();
    ctx.lineWidth = Math.max(1.2, s * 0.045);
    ctx.strokeStyle = '#2B221E';
    ctx.stroke();

    // Subtle underside gills shadow
    ctx.beginPath();
    ctx.ellipse(0, r * 0.04, r * 0.94, r * 0.30, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#F2E5C8';
    ctx.fill();
    ctx.strokeStyle = '#2B221E';
    ctx.lineWidth = Math.max(1.1, s * 0.04);
    ctx.stroke();

    // Plump 3D-shaded red mushroom dome
    ctx.beginPath();
    ctx.moveTo(-r * 1.0, r * 0.02);
    ctx.bezierCurveTo(-r * 1.04, -r * 0.98, r * 1.04, -r * 0.98, r * 1.0, r * 0.02);
    ctx.quadraticCurveTo(0, r * 0.24, -r * 1.0, r * 0.02);
    ctx.closePath();

    const domeGrad = ctx.createRadialGradient(-r * 0.32, -r * 0.45, r * 0.08, 0, -r * 0.18, r * 1.12);
    domeGrad.addColorStop(0, '#FF6B57');
    domeGrad.addColorStop(0.5, '#DC3526');
    domeGrad.addColorStop(1, '#991E16');
    ctx.fillStyle = domeGrad;
    ctx.fill();
    ctx.lineWidth = Math.max(1.3, s * 0.05);
    ctx.strokeStyle = '#2B221E';
    ctx.stroke();

    // Creamy-white spots with subtle 3D foreshortening
    ctx.fillStyle = '#FFF9EE';
    const spots = [
      [-0.44, -0.34, 0.21, 0.15, -0.35],
      [ 0.10, -0.52, 0.20, 0.14,  0.10],
      [ 0.54, -0.26, 0.17, 0.13,  0.40],
      [-0.08, -0.14, 0.16, 0.12, -0.10]
    ];
    for (let i = 0; i < spots.length; i++) {
      const [sx, sy, rx, ry, rot] = spots[i];
      ctx.beginPath();
      ctx.ellipse(sx * r, sy * r, rx * r, ry * r, rot, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glossy soft specular highlight
    ctx.beginPath();
    ctx.ellipse(-r * 0.38, -r * 0.54, r * 0.20, r * 0.08, -0.45, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
    ctx.fill();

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
      // wavy / crop / side / buzz / messy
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
    const s = proj.scale;
    const outline = Math.max(1.2, s * 0.048);

    // 1. Ground shadow (always on floor z=0)
    const gPt = proj.project(p.x, p.y, 0);
    const shScale = clamp(1 - p.z * 0.35, 0.52, 1);
    const shW = s * lerp(0.36, 0.44, p.sitProgress) * shScale;
    const shH = s * lerp(0.18, 0.23, p.sitProgress) * shScale;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(gPt.x, gPt.y, shW, shH, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(38, 28, 20, ${0.24 * shScale})`;
    ctx.fill();
    ctx.restore();

    // Base projected position (with jump z)
    const base = proj.project(p.x, p.y, p.z);
    // Horizontal facing sign in screen space
    const fDirX = Math.cos(p.faceAngle) * COS_Y + Math.sin(p.faceAngle) * SIN_Y;
    const faceSign = fDirX >= 0 ? 1 : -1;

    const sit = p.sitProgress;
    const runAmp = sit < 0.25 ? clamp(p.speed / 3.2, 0, 1) : 0;
    const swing = Math.sin(p.runPhase) * runAmp;
    const bob = sit < 0.25 ? Math.abs(Math.sin(p.runPhase)) * runAmp * s * 0.065 : 0;

    // Slight body lean when reaching or lunging
    let leanX = 0;
    if (p.reach && p.reach.active) {
      const rPt = proj.project(p.reach.tx, p.reach.ty, 0.5);
      leanX = clamp((rPt.x - base.x) * 0.16, -s * 0.16, s * 0.16) * p.reach.amount;
    } else if (p.lunging) {
      leanX = faceSign * s * 0.18;
    }

    const hipY = base.y - lerp(s * 0.46, s * 0.14, sit) - bob;
    const shoulderY = hipY - lerp(s * 0.40, s * 0.35, sit);
    const headY = shoulderY - s * 0.24;
    const bodyX = base.x + leanX;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 2. LEGS (Standing swing vs Seated cross-legged!)
    if (sit < 0.55) {
      // Standing / crouching legs
      const stride = swing * s * 0.22;
      const liftL = Math.max(0, Math.cos(p.runPhase)) * runAmp * s * 0.08;
      const liftR = Math.max(0, -Math.cos(p.runPhase)) * runAmp * s * 0.08;
      const crouchSpread = sit * s * 0.14;

      const legs = [
        { hx: bodyX - s * 0.08, fx: bodyX - s * 0.09 - stride - crouchSpread, fy: base.y - liftL },
        { hx: bodyX + s * 0.08, fx: bodyX + s * 0.09 + stride + crouchSpread, fy: base.y - liftR }
      ];
      for (let i = 0; i < 2; i++) {
        const lg = legs[i];
        // Leg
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
        // Jersey stripe on sneaker
        ctx.beginPath();
        ctx.arc(lg.fx + faceSign * s * 0.06, lg.fy - s * 0.04, s * 0.032, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
    } else {
      // Seated cross-legged on gym floor!
      const kneeY = base.y - s * 0.07;
      // Left & right bent legs forming cross-legged oval
      ctx.fillStyle = p.shorts;
      ctx.strokeStyle = '#261E1A';
      ctx.lineWidth = outline;
      ctx.beginPath();
      ctx.ellipse(bodyX, base.y - s * 0.08, s * 0.28, s * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tucked sneakers peeking out on left & right
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(bodyX + side * s * 0.24, kneeY + s * 0.02, s * 0.095, s * 0.052, side * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = '#261E1A';
        ctx.lineWidth = outline;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(bodyX + side * s * 0.25, kneeY + s * 0.01, s * 0.03, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
    }

    // 3. BACK ARM
    const drawArm = (sx, sy, ex, ey) => {
      ctx.strokeStyle = '#261E1A';
      ctx.lineWidth = s * 0.105 + outline * 1.4;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = p.skin;
      ctx.lineWidth = s * 0.09;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      // Hand dot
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

    if (sit >= 0.55) {
      // Resting hands near knees
      lArmX = bodyX - s * 0.22;
      lArmY = base.y - s * 0.14;
      rArmX = bodyX + s * 0.22;
      rArmY = base.y - s * 0.14;
    }

    // Special arm poses
    if (p.celebrating) {
      const wave = Math.sin(t * 14) * s * 0.06;
      lArmX = bodyX - s * 0.28; lArmY = shoulderY - s * 0.28 + wave;
      rArmX = bodyX + s * 0.28; rArmY = shoulderY - s * 0.28 - wave;
    } else if (p.clapping) {
      const cl = Math.abs(Math.sin(t * 11 + p.id)) * s * 0.08;
      lArmX = bodyX - s * 0.08 - cl; lArmY = shoulderY + s * 0.16;
      rArmX = bodyX + s * 0.08 + cl; rArmY = shoulderY + s * 0.16;
    } else if (p.lunging) {
      lArmX = bodyX + faceSign * s * 0.36; lArmY = shoulderY - s * 0.22;
      rArmX = bodyX + faceSign * s * 0.42; rArmY = shoulderY - s * 0.14;
    } else if (p.z > 0.15 && p.capPopT >= 0) {
      // Jumping up joyfully from mushroom!
      lArmX = bodyX - s * 0.30; lArmY = shoulderY - s * 0.25;
      rArmX = bodyX + s * 0.30; rArmY = shoulderY - s * 0.25;
    } else if (p.throwAnim && p.throwAnim.active) {
      const thPt = proj.project(p.throwAnim.tx, p.throwAnim.ty, 0.5);
      const dx = thPt.x - bodyX;
      const dy = thPt.y - shoulderY;
      const d = Math.hypot(dx, dy) || 1;
      const ux = dx / d, uy = dy / d;
      if (p.throwAnim.phase < 0) {
        // Wind-up arm back
        rArmX = bodyX - ux * s * 0.26;
        rArmY = shoulderY - s * 0.16;
      } else {
        // Follow-through arm forward
        rArmX = bodyX + ux * s * 0.36;
        rArmY = shoulderY + uy * s * 0.26;
      }
    } else if (p.holdingBall) {
      rArmX = bodyX + faceSign * s * 0.22;
      rArmY = shoulderY + s * 0.12;
      lArmX = bodyX + faceSign * s * 0.08;
      lArmY = shoulderY + s * 0.16;
    }

    // Mushroom reaching out arm to tag or scoop ball!
    if (p.reach && p.reach.active) {
      const rPt = proj.project(p.reach.tx, p.reach.ty, 0.58);
      const reachEndX = lerp(bodyX + s * 0.20, rPt.x, p.reach.amount * 0.92);
      const reachEndY = lerp(shoulderY + s * 0.18, rPt.y, p.reach.amount * 0.92);
      if (rPt.x >= bodyX) {
        rArmX = reachEndX; rArmY = reachEndY;
      } else {
        lArmX = reachEndX; lArmY = reachEndY;
      }
    }

    // Draw back arm first
    drawArm(bodyX - s * 0.15, shoulderY + s * 0.06, lArmX, lArmY);

    // 4. SHORTS & TORSO JERSEY
    if (sit < 0.55) {
      // Athletic shorts
      ctx.beginPath();
      ctx.roundRect(bodyX - s * 0.175, hipY - s * 0.06, s * 0.35, s * 0.15, s * 0.05);
      ctx.fillStyle = p.shorts;
      ctx.fill();
      ctx.lineWidth = outline;
      ctx.strokeStyle = '#261E1A';
      ctx.stroke();
    }

    // Jersey body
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
    ctx.lineWidth = Math.max(1.2, s * 0.04);
    ctx.stroke();

    // Crisp Jersey Number
    ctx.font = `900 ${Math.max(9, s * 0.24)}px system-ui, sans-serif`;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(25, 20, 18, 0.45)';
    ctx.lineWidth = 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const numY = shoulderY + torsoH * 0.55;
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

    // Eyes (facing direction)
    const eyeOff = faceSign * hr * 0.22;
    ctx.fillStyle = '#1E1A18';
    ctx.beginPath();
    ctx.arc(bodyX + eyeOff - hr * 0.24, headY + hr * 0.04, Math.max(1.2, hr * 0.13), 0, Math.PI * 2);
    ctx.arc(bodyX + eyeOff + hr * 0.24, headY + hr * 0.04, Math.max(1.2, hr * 0.13), 0, Math.PI * 2);
    ctx.fill();

    // Subtle cheek blush
    ctx.fillStyle = 'rgba(230, 95, 85, 0.22)';
    ctx.beginPath();
    ctx.ellipse(bodyX + eyeOff - hr * 0.36, headY + hr * 0.24, hr * 0.16, hr * 0.09, 0, 0, Math.PI * 2);
    ctx.ellipse(bodyX + eyeOff + hr * 0.36, headY + hr * 0.24, hr * 0.16, hr * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hair (hidden under full mushroom cap if capScale > 0.85, still visible underneath rim)
    drawHair(bodyX, headY, hr, p.hair, p.hairStyle);

    // 7. MUSHROOM CAP (when seated as mushroom OR popping off!)
    if (p.capScale > 0.01) {
      drawMushroomCap(bodyX, headY - hr * 0.78, s, p.color, p.capScale, 0, 1);
    } else if (p.capPopT >= 0 && p.capPopT < 1) {
      const lift = easeOutCubic(p.capPopT) * s * 0.95;
      const alpha = 1 - easeInOutQuad(p.capPopT);
      drawMushroomCap(bodyX + (p.id % 2 === 0 ? 1 : -1) * p.capPopT * s * 0.18, headY - hr * 0.78 - lift, s, p.color, 1 - p.capPopT * 0.15, p.capPopT * 0.5, alpha);
    }

    ctx.restore();
  }

  function drawTeacher(proj, teacher, t) {
    const s = proj.scale;
    const outline = Math.max(1.2, s * 0.048);
    const base = proj.project(teacher.x, teacher.y, 0);

    // Shadow
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(base.x, base.y, s * 0.42, s * 0.20, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(38, 28, 20, 0.22)';
    ctx.fill();

    const hipY = base.y - s * 0.56;
    const shoulderY = hipY - s * 0.48;
    const headY = shoulderY - s * 0.26;
    ctx.lineCap = 'round';

    // Tracksuit pants legs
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

    // White zipper & whistle lanyard
    ctx.beginPath();
    ctx.moveTo(base.x, shoulderY + s * 0.02);
    ctx.lineTo(base.x, hipY);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Whistle lanyard
    ctx.beginPath();
    ctx.moveTo(base.x - s * 0.08, shoulderY + s * 0.03);
    ctx.lineTo(base.x, shoulderY + s * 0.24);
    ctx.lineTo(base.x + s * 0.08, shoulderY + s * 0.03);
    ctx.strokeStyle = '#F6C445';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Arms (tossing ball or clapping)
    let rArmX = base.x + s * 0.25, rArmY = shoulderY + s * 0.34;
    let lArmX = base.x - s * 0.25, lArmY = shoulderY + s * 0.34;
    if (teacher.tossProgress >= 0) {
      const u = teacher.tossProgress;
      rArmX = base.x + s * lerp(0.18, 0.34, Math.sin(u * Math.PI));
      rArmY = shoulderY + s * lerp(0.24, -0.18, Math.sin(u * Math.PI));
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

    // Subtle "Öğretmen" label below feet during opening
    if (t < 4.5 && !window.VIDEO_KAPLAMA) {
      const alpha = t < 3.5 ? 0.9 : clamp((4.5 - t) / 1.0, 0, 1) * 0.9;
      ctx.globalAlpha = alpha;
      ctx.font = `700 ${Math.max(10, s * 0.28)}px system-ui, sans-serif`;
      ctx.fillStyle = '#2D6167';
      ctx.textAlign = 'center';
      ctx.fillText(T('ogretmenB'), base.x, base.y + s * 0.34);
    }
    ctx.restore();
  }

  function drawBallShadow(proj, ball) {
    const s = proj.scale;
    const gPt = proj.project(ball.x, ball.y, 0);
    const hFactor = clamp(1 - ball.z * 0.24, 0.36, 1);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(gPt.x, gPt.y, s * 0.17 * hFactor, s * 0.095 * hFactor, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(30, 22, 16, ${0.30 * hFactor})`;
    ctx.fill();
    ctx.restore();
  }

  function drawBall(proj, ball, trail) {
    const s = proj.scale;
    const r = Math.max(4.5, s * 0.145);

    // Motion trail for flying ball
    if (trail.length > 0) {
      ctx.save();
      for (let i = trail.length - 1; i >= 0; i--) {
        const tp = proj.project(trail[i].x, trail[i].y, trail[i].z);
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, r * (0.45 + 0.45 * trail[i].a), 0, Math.PI * 2);
        ctx.fillStyle = ball.pass
          ? `rgba(20, 184, 166, ${0.26 * trail[i].a})`
          : `rgba(255, 183, 3, ${0.30 * trail[i].a})`;
        ctx.fill();
      }
      ctx.restore();
    }

    // Foam ball body
    const pt = proj.project(ball.x, ball.y, ball.z);
    ctx.save();
    const grad = ctx.createRadialGradient(pt.x - r * 0.32, pt.y - r * 0.34, r * 0.1, pt.x, pt.y, r);
    grad.addColorStop(0, '#FFF099');
    grad.addColorStop(0.45, '#FFB703');
    grad.addColorStop(1, '#E07A00');
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = Math.max(1.2, s * 0.045);
    ctx.strokeStyle = '#3B2314';
    ctx.stroke();
    ctx.restore();
  }

  function drawSparks(proj, sparks) {
    const s = proj.scale;
    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i];
      const pt = proj.project(sp.x, sp.y, sp.z);
      const u = sp.u;
      const alpha = 1 - easeInOutQuad(u);
      const rad = s * (0.20 + easeOutCubic(u) * 0.55);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pt.x, pt.y);

      // Expanding ring
      ctx.beginPath();
      ctx.arc(0, 0, rad * 0.88, 0, Math.PI * 2);
      ctx.strokeStyle = sp.kind === 'tag' ? '#10B981' : '#EF4444';
      ctx.lineWidth = Math.max(1.5, (1 - u) * 3.5);
      ctx.stroke();

      // Comic starburst spikes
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
      ctx.fillStyle = sp.kind === 'tag' ? '#A7F3D0' : '#FDE047';
      ctx.fill();
      ctx.strokeStyle = sp.kind === 'tag' ? '#047857' : '#DC2626';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.restore();
    }
  }

  function drawComicBadge(proj, badge, canvasW, canvasH) {
    if (!badge || badge.alpha <= 0.01) return;
    const pt = proj.project(badge.x, badge.y, badge.z);

    const palettes = {
      gold:    { bg: '#FEF08A', fg: '#713F12', border: '#261E1A', tail: true },
      action:  { bg: '#FFFBEB', fg: '#B45309', border: '#261E1A', tail: true },
      hit:     { bg: '#FEE2E2', fg: '#B91C1C', border: '#261E1A', tail: true },
      tag:     { bg: '#FCE7F3', fg: '#9D174D', border: '#261E1A', tail: true },
      free:    { bg: '#D1FAE5', fg: '#065F46', border: '#261E1A', tail: true },
      pass:    { bg: '#CCFBF1', fg: '#115E59', border: '#261E1A', tail: true },
      pass5:   { bg: '#FEF08A', fg: '#92400E', border: '#261E1A', tail: true },
      freeBig: { bg: '#DCFCE7', fg: '#166534', border: '#261E1A', tail: false },
      win:     { bg: '#FEF08A', fg: '#9A3412', border: '#261E1A', tail: true }
    };
    const pal = palettes[badge.style] || palettes.gold;

    const fontSize = Math.round(clamp(canvasW * 0.023, 13, 21));
    ctx.save();
    ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
    const tw = ctx.measureText(badge.text).width;
    const padX = fontSize * 0.78;
    const padY = fontSize * 0.44;
    const bw = tw + padX * 2;
    const bh = fontSize + padY * 2;

    // Clamp cleanly inside canvas so badge never clips off screen
    const bx = clamp(pt.x, bw * 0.5 + 12, canvasW - bw * 0.5 - 12);
    const by = clamp(pt.y, bh * 0.5 + 12, canvasH - bh * 0.5 - 16);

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

    // Small comic pointer tail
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

    // Text
    ctx.fillStyle = pal.fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badge.text, 0, 1);

    ctx.restore();
  }

  // Deterministic celebratory confetti (pure function of t!)
  function drawVictoryConfetti(proj, state) {
    if (state.t < 26.0) return;
    const dt = state.t - 26.0;
    const wP = state.players[4];
    const origin = proj.project(wP.x, wP.y, 1.5);
    const colors = ['#E0483E', '#2877DF', '#1F9B66', '#F59E0B', '#8B5CF6', '#EC4899'];

    ctx.save();
    for (let i = 0; i < 28; i++) {
      const seed = i * 2.39996;
      const angle = -Math.PI * 0.5 + Math.sin(seed * 3.1) * 1.15;
      const speed = 55 + (i % 7) * 18;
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

    // Warm cream comic intertitle card
    ctx.fillStyle = '#F7F1E3';
    ctx.fillRect(0, 0, w, h);

    // Subtle halftone-style diagonal accent bands
    ctx.fillStyle = 'rgba(217, 83, 47, 0.07)';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.65); ctx.lineTo(w, h * 0.25); ctx.lineTo(w, h * 0.48); ctx.lineTo(0, h * 0.88);
    ctx.closePath();
    ctx.fill();

    // Framed comic pill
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
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (w <= 0 || h <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Clean warm background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, window.VIDEO_KAPLAMA ? '#FFF6EA' : '#F5F0E6');
    bgGrad.addColorStop(1, window.VIDEO_KAPLAMA ? '#F3E6D3' : '#E8E0D1');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const state = computeState(t);
    const proj = createProjector(w, h, state.cam);

    // 1. Gym walls, parquet court & floor markings
    drawGymEnvironment(proj, state);

    // 2. Ball shadow always on court surface beneath players/ball
    drawBallShadow(proj, state.ball);

    // 3. Depth-sorted 3D entities (largest depth = furthest away, drawn first!)
    const drawables = [];

    // Left hoop (visible during full-court intro)
    if (state.cam.zoomU < 0.96) {
      drawables.push({
        depth: proj.depthOf(-13.2, 0),
        draw: () => drawHoop(proj, -1)
      });
    }
    // Right hoop (main played half-court)
    drawables.push({
      depth: proj.depthOf(13.2, 0),
      draw: () => drawHoop(proj, 1)
    });

    // Teacher
    drawables.push({
      depth: proj.depthOf(state.teacher.x, state.teacher.y),
      draw: () => drawTeacher(proj, state.teacher, state.t)
    });

    // 9 Players
    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      drawables.push({
        depth: proj.depthOf(p.x, p.y),
        draw: () => drawChild(proj, p, state.t)
      });
    }

    // Foam Ball (slightly nudged toward viewer when held so it's always crisp in front of torso)
    const ballDepthBias = state.ball.state === 'held' ? -0.18 : 0;
    drawables.push({
      depth: proj.depthOf(state.ball.x, state.ball.y) + ballDepthBias,
      draw: () => drawBall(proj, state.ball, state.ballTrail)
    });

    // Sort back-to-front (descending depth)
    drawables.sort((a, b) => b.depth - a.depth);
    for (let i = 0; i < drawables.length; i++) {
      drawables[i].draw();
    }

    // 4. Effects above characters: impact sparks, confetti, single active comic badge
    drawSparks(proj, state.sparks);
    drawVictoryConfetti(proj, state);
    if (!window.VIDEO_KAPLAMA) drawComicBadge(proj, state.badge, w, h);

    // 5. "Bir süre sonra..." intertitle overlay
    drawTransitionCard(state.transitionAlpha, w, h);

    // Video kamerası için: rozet ve topun ekran konumu (sitede kullanılmıyor)
    const bd = state.badge && state.badge.alpha > 0.01 ? state.badge : null;
    state.odak = {
      rozet: bd ? proj.project(bd.x, bd.y, 0).x * dpr : null,
      rozetBilgi: bd ? (() => { const q = proj.project(bd.x, bd.y, bd.z); return { x: q.x * dpr, y: q.y * dpr, metin: bd.text, stil: bd.style, alfa: bd.alpha, olcek: bd.scale }; })() : null,
      toplar: state.ball ? [[proj.project(state.ball.x, state.ball.y, 0).x * dpr, state.ball.state]] : []
    };

    // 6. Sync lightweight DOM UI
    return state;
  }

  
  return { DURATION, RULES, render: renderFrame, rate: getDramaticRate };
})();
