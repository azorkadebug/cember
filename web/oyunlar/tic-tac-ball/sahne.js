// Tic-Tac-Ball sahnesi: izometrik 2.5D salon, iki paralel parkur ve ortak XOX ızgarası. Çizim: Gemini 4 Neon (2026-12-11), Çember sayfasına uyarlandı.
// Zamanın saf fonksiyonu: TicTacSahne.render(t) kareyi çizer ve durumu döndürür.
window.TicTacSahne = (() => {
  'use strict';
  const T = k => Dil.t(k);


  // =========================================================================
  // 1. CONSTANTS & RULES
  // =========================================================================
  const DURATION = 30.0;

  const COLORS = {
    turkuaz: '#0B9E9E',
    turkuazDark: '#077373',
    turkuazLight: '#3CCACA',
    bordo: '#9B1D42',
    bordoDark: '#6E112D',
    bordoLight: '#CF466D',
    orange: '#F2741F',
    orangeDark: '#C4530C',
    orangeLight: '#FFA652',
    ball: '#F7C948',
    ballShade: '#D99E1E',
    wallCream: '#F4EDE0',
    wallShade: '#E8DEC9',
    woodBase: '#DAB076',
    woodLight: '#E3BC85',
    woodDark: '#CCA063',
    woodBorder: '#B9884B',
    stripeTeal: '#0B9E9E',
    stripeOrange: '#F07B22',
    lineWhite: 'rgba(255, 255, 255, 0.88)',
    courtLine: 'rgba(255, 255, 255, 0.34)',
    teacherSuit: '#2E3E56',
    teacherTrim: '#DDE5F0',
    hairGrey: '#C8CDD3'
  };

  const RULES = [
    {
      jumpT: 0.4
    },
    {
      jumpT: 2.2
    },
    {
      jumpT: 3.35
    },
    {
      jumpT: 5.5
    },
    {
      jumpT: 7.3
    },
    {
      jumpT: 8.2
    },
    {
      jumpT: 24.9
    }
  ];

  // World geometry (compact unified layout):
  // Two straight parallel tracks along +wx:
  //   QUEUE -> HURDLE -> SLALOM (4 discs) -> SHOOTING CORRIDOR (10m x 4m ratio) -> PICKUP STACK
  // Shared 3x3 XOX grid centered ahead of both tracks; throwers strictly outside each corridor.
  const GYM = {
    xMin: -5.5,
    xMax: 27.5,
    yMin: -5.6,
    yMax: 8.6,
    wallH: 5.8,
    turkuazY: -2.35,
    bordoY: 2.35,
    startX: 3.05,
    hurdleX: 4.55,
    slalomXs: [6.05, 7.05, 8.05, 9.05],
    corrX1: 10.00,
    corrX2: 16.25,
    corrHalfW: 1.25,
    pickupX: 17.35,
    gridCenterX: 20.65,
    gridCenterY: 0.0,
    gridCellSize: 1.15,
    ballRingX: 13.10,
    ballRingOffset: 4.68
  };

  function getGridCellPos(cellIdx) {
    const col = cellIdx % 3;
    const row = Math.floor(cellIdx / 3);
    return {
      wx: GYM.gridCenterX + (col - 1) * GYM.gridCellSize,
      wy: GYM.gridCenterY + (row - 1) * GYM.gridCellSize
    };
  }

  // Diverse original school-kid appearances (no copyrighted characters)
  const KID_STYLES = {
    turkuaz: [
      { num: 1, skin: '#F1C7A5', hair: '#3B281E', hairStyle: 'short', shorts: '#1E2D3B' },
      { num: 2, skin: '#D9A178', hair: '#231915', hairStyle: 'ponytail', shorts: '#1E2D3B' },
      { num: 3, skin: '#F5D2B5', hair: '#7A4B2A', hairStyle: 'bob', shorts: '#1E2D3B' },
      { num: 4, skin: '#B57B56', hair: '#1B1715', hairStyle: 'curly', shorts: '#1E2D3B' },
      { num: 5, skin: '#EBC09B', hair: '#5A3A22', hairStyle: 'short', shorts: '#1E2D3B' },
      { num: 6, skin: '#DFAC85', hair: '#2D2018', hairStyle: 'ponytail', shorts: '#1E2D3B' },
      { num: 7, skin: '#F0C5A2', hair: '#6A4226', hairStyle: 'short', shorts: '#1E2D3B' }
    ],
    bordo: [
      { num: 1, skin: '#EBC19E', hair: '#2C2018', hairStyle: 'bob', shorts: '#2A2330' },
      { num: 2, skin: '#C88D66', hair: '#1D1715', hairStyle: 'short', shorts: '#2A2330' },
      { num: 3, skin: '#F4CEAE', hair: '#8A522C', hairStyle: 'ponytail', shorts: '#2A2330' },
      { num: 4, skin: '#E3B28B', hair: '#3A281E', hairStyle: 'curly', shorts: '#2A2330' },
      { num: 5, skin: '#F2C9A8', hair: '#2A1E17', hairStyle: 'short', shorts: '#2A2330' },
      { num: 6, skin: '#CFA07A', hair: '#1E1815', hairStyle: 'short', shorts: '#2A2330' },
      { num: 7, skin: '#F0C5A0', hair: '#5C3921', hairStyle: 'bob', shorts: '#2A2330' }
    ]
  };

  // =========================================================================
  // 2. MATH, INTERPOLATION & ISOMETRIC PROJECTION
  // =========================================================================
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(t) {
    const c = clamp(t, 0, 1);
    return c * c * (3 - 2 * c);
  }

  // Balanced 2.5D isometric view: parallel tracks read cleanly left-to-right without clipping
  const ISO_XX = 0.96;
  const ISO_XY = 0.14;
  const ISO_YX = -0.26;
  const ISO_YY = 0.62;
  const ISO_ZY = -1.00;

  function worldToIso(wx, wy, wz) {
    return {
      x: wx * ISO_XX + wy * ISO_YX,
      y: wx * ISO_XY + wy * ISO_YY + (wz || 0) * ISO_ZY
    };
  }

  function project(wx, wy, wz, cam, vw, vh) {
    const iso = worldToIso(wx, wy, wz || 0);
    // Frames both parallel tracks + 3x3 grid across ~90% of canvas width with large readable figures
    const baseScale = Math.min(vw / 25.8, vh / 14.5) * cam.zoom;
    return {
      x: vw * 0.50 + (iso.x - cam.cx) * baseScale,
      y: vh * 0.56 + (iso.y - cam.cy) * baseScale,
      scale: baseScale
    };
  }

  // Smooth Catmull-Rom spline over array of [wx, wy] points with uniform segment timing
  function evalSpline(pts, uRaw) {
    const n = pts.length;
    if (n === 1) return { wx: pts[0][0], wy: pts[0][1], vx: 1, vy: 0 };
    const u = clamp(uRaw, 0, 1);
    const segFloat = u * (n - 1);
    const i = Math.min(Math.floor(segFloat), n - 2);
    const s = segFloat - i;

    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(n - 1, i + 2)];

    const s2 = s * s;
    const s3 = s2 * s;

    const wx = 0.5 * (
      (2 * p1[0]) +
      (-p0[0] + p2[0]) * s +
      (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * s2 +
      (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * s3
    );
    const wy = 0.5 * (
      (2 * p1[1]) +
      (-p0[1] + p2[1]) * s +
      (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * s2 +
      (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * s3
    );

    const vx = 0.5 * (
      (-p0[0] + p2[0]) +
      2 * (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * s +
      3 * (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * s2
    );
    const vy = 0.5 * (
      (-p0[1] + p2[1]) +
      2 * (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * s +
      3 * (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * s2
    );

    return { wx, wy, vx, vy };
  }

  // =========================================================================
  // 3. DRAMATIC RATE & CAMERA
  // =========================================================================
  function getDramaticRate(t) {
    // Gentle ~0.5s slow-motion dips at 3 critical moments:
    // 1) T1 narrowly dodging the first throw (~6.05s)
    // 2) B2 getting hit in the shooting corridor (~15.15s)
    // 3) T3 snapping the winning diagonal 3rd disc (~25.00s)
    const moments = [
      { center: 6.08, halfW: 0.28, depth: 0.42 },
      { center: 15.15, halfW: 0.30, depth: 0.48 },
      { center: 25.02, halfW: 0.30, depth: 0.45 }
    ];
    let rate = 1.0;
    for (let i = 0; i < moments.length; i++) {
      const m = moments[i];
      const d = Math.abs(t - m.center);
      if (d < m.halfW) {
        const u = d / m.halfW;
        const bell = 0.5 * (1 + Math.cos(Math.PI * u));
        rate = Math.min(rate, 1.0 - m.depth * bell);
      }
    }
    return rate;
  }

  function getCamera(t) {
    // Tight, steady framing of the entire game layout (~90% width, zero edge clipping)
    // with very gentle scenario-following drift so both tracks & grid remain readable at all times.
    const keys = [
      { t: 0.0,  cx: 10.20, cy: 0.72, zoom: 1.00 },
      { t: 2.5,  cx: 10.08, cy: 0.72, zoom: 1.005 },
      { t: 6.2,  cx: 10.22, cy: 0.76, zoom: 1.01 },
      { t: 8.8,  cx: 10.34, cy: 0.80, zoom: 1.01 },
      { t: 11.5, cx: 10.12, cy: 0.74, zoom: 1.00 },
      { t: 15.1, cx: 10.22, cy: 0.82, zoom: 1.012 },
      { t: 18.0, cx: 10.26, cy: 0.78, zoom: 1.005 },
      { t: 21.0, cx: 10.14, cy: 0.74, zoom: 1.00 },
      { t: 25.0, cx: 10.36, cy: 0.80, zoom: 1.015 },
      { t: 27.5, cx: 10.32, cy: 0.76, zoom: 1.01 },
      { t: 30.0, cx: 10.20, cy: 0.72, zoom: 1.00 }
    ];

    if (t <= keys[0].t) return { cx: keys[0].cx, cy: keys[0].cy, zoom: keys[0].zoom };
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i];
      const b = keys[i + 1];
      if (t <= b.t) {
        const u = smoothstep((t - a.t) / (b.t - a.t));
        return {
          cx: lerp(a.cx, b.cx, u),
          cy: lerp(a.cy, b.cy, u),
          zoom: lerp(a.zoom, b.zoom, u)
        };
      }
    }
    const last = keys[keys.length - 1];
    return { cx: last.cx, cy: last.cy, zoom: last.zoom };
  }

  // =========================================================================
  // 4. SIMULATION — computeState(t)
  // =========================================================================

  // Run schedules (predefined exact scenario):
  // Turkuaz: T1 -> cell 4 (center), T2 -> cell 0 (top-left), T3 -> cell 8 (bottom-right) => WIN!
  // Bordo:   B1 -> cell 1 (top-center), B2 -> HIT in corridor (no disc), B3 -> cell 2 (top-right)
  const RUN_PLAN = {
    turkuaz: [
      { runnerIdx: 0, startT: 1.60, scale: 0.96, hit: false, cellIdx: 4, discSlot: 4, celebrateAtGrid: false },
      { runnerIdx: 1, startT: 10.10, scale: 0.96, hit: false, cellIdx: 0, discSlot: 3, celebrateAtGrid: false },
      { runnerIdx: 2, startT: 18.60, scale: 0.90, hit: false, cellIdx: 8, discSlot: 2, celebrateAtGrid: true }
    ],
    bordo: [
      { runnerIdx: 0, startT: 1.65, scale: 1.00, hit: false, cellIdx: 1, discSlot: 4, celebrateAtGrid: false },
      { runnerIdx: 1, startT: 10.50, scale: 0.98, hit: true,  hitAtLocal: 4.745, cellIdx: -1, discSlot: -1, celebrateAtGrid: false },
      { runnerIdx: 2, startT: 17.20, scale: 0.95, hit: false, cellIdx: 2, discSlot: 3, celebrateAtGrid: false }
    ]
  };

  // Helper: evaluate key moments of a full or hit run
  function getRunMilestones(run) {
    const s = run.scale;
    const t0 = run.startT;
    if (run.hit) {
      const hitT = t0 + run.hitAtLocal * s; // ~15.15s
      const recoverT = hitT + 0.45;
      const handoffT = recoverT + 1.60;     // ~17.20s
      const settledT = handoffT + 0.95;
      return {
        startT: t0,
        hurdleStart: t0 + 0.60 * s,
        hurdleEnd: t0 + 1.12 * s,
        slalomOutEnd: t0 + 2.22 * s,
        slalomBackEnd: t0 + 3.32 * s,
        corrStart: t0 + 3.95 * s,
        hitT,
        recoverT,
        pickT: Infinity,
        placeT: Infinity,
        handoffT,
        settledT
      };
    }
    return {
      startT: t0,
      hurdleStart: t0 + 0.60 * s,
      hurdleEnd: t0 + 1.12 * s,
      slalomOutEnd: t0 + 2.22 * s,
      slalomBackEnd: t0 + 3.32 * s,
      corrStart: t0 + 3.95 * s,
      corrEnd: t0 + 5.65 * s,
      pickStart: t0 + 5.95 * s,
      pickT: t0 + 6.10 * s,
      pickEnd: t0 + 6.25 * s,
      placeStart: t0 + 6.95 * s,
      placeT: t0 + 7.11 * s,
      placeEnd: t0 + 7.30 * s,
      handoffT: t0 + 8.85 * s,
      settledT: t0 + 9.75 * s
    };
  }

  // Queue slot positions lined up behind each track start in track direction (slot 0 = front, slot 4 = back)
  function getQueueSlotPos(team, slotIndex) {
    const trackY = team === 'turkuaz' ? GYM.turkuazY : GYM.bordoY;
    return {
      wx: 2.65 - slotIndex * 0.80,
      wy: trackY
    };
  }

  // Compute one runner's exact continuous pose at time t
  function evalRunnerPose(t, team, runnerIdx) {
    const trackY = team === 'turkuaz' ? GYM.turkuazY : GYM.bordoY;
    const sideSign = team === 'turkuaz' ? -1 : 1; // -1 toward top/back, +1 toward front
    const runs = RUN_PLAN[team];
    const myRun = runs.find(r => r.runnerIdx === runnerIdx) || null;
    const myM = myRun ? getRunMilestones(myRun) : null;

    // Count how many runs of this team have already started before t, to smoothly shift queue slots
    let shifts = 0;
    for (let i = 0; i < runs.length; i++) {
      const r = runs[i];
      if (t > r.startT) {
        shifts += smoothstep((t - r.startT) / 0.85);
      }
    }

    // Case 1: Runner has NOT started their own run yet (or never runs, i.e. #4 & #5)
    if (!myRun || t < myRun.startT) {
      const slot = Math.max(0, runnerIdx - shifts);
      const pos = getQueueSlotPos(team, slot);
      const moving = shifts - Math.floor(shifts) > 0.02 && shifts - Math.floor(shifts) < 0.98;
      const isWinnerQueue = team === 'turkuaz' && t >= 25.05;
      const cheerBounce = isWinnerQueue
        ? Math.abs(Math.sin((t - 25.05) * 9.5 + runnerIdx * 1.1)) * 0.24
        : 0;
      const idlePhase = t * 3.4 + runnerIdx * 1.7 + (team === 'bordo' ? 2.1 : 0);
      return {
        team,
        runnerIdx,
        style: KID_STYLES[team][runnerIdx],
        wx: pos.wx,
        wy: pos.wy,
        wz: cheerBounce,
        facingX: 1,
        facingY: 0,
        stridePhase: moving ? t * 11.5 : 0,
        speed: moving ? 0.55 : 0,
        lean: 0,
        bend: 0,
        pose: isWinnerQueue ? 'cheer' : (moving ? 'run' : 'idle'),
        idlePhase,
        holdingDisc: false,
        holdingBall: false
      };
    }

    // Case 2: Runner finished their run and returned to the back of the queue (except T3 who celebrates at grid)
    if (!myRun.celebrateAtGrid && t >= myM.settledT) {
      // Which slot are they in after settling?
      // When run k settles, k+1 runs have started (shifts ~= k+1).
      // Base slot at settling is 4, then as later teammates start, they step forward too!
      let postShifts = 0;
      for (let i = 0; i < runs.length; i++) {
        if (runs[i].startT > myM.handoffT + 0.1 && t > runs[i].startT) {
          postShifts += smoothstep((t - runs[i].startT) / 0.85);
        }
      }
      const slot = clamp(4 - postShifts, 0, 4);
      const pos = getQueueSlotPos(team, slot);
      const isWinnerQueue = team === 'turkuaz' && t >= 25.05;
      const cheerBounce = isWinnerQueue
        ? Math.abs(Math.sin((t - 25.05) * 9.5 + runnerIdx * 1.1)) * 0.24
        : 0;
      const idlePhase = t * 3.4 + runnerIdx * 1.7;
      return {
        team,
        runnerIdx,
        style: KID_STYLES[team][runnerIdx],
        wx: pos.wx,
        wy: pos.wy,
        wz: cheerBounce,
        facingX: 1,
        facingY: 0,
        stridePhase: 0,
        speed: 0,
        lean: 0,
        bend: 0,
        pose: isWinnerQueue ? 'cheer' : 'idle',
        idlePhase,
        holdingDisc: false,
        holdingBall: false
      };
    }

    // Case 3: ACTIVE ON COURSE (straight along trackY: hurdle -> slalom -> corridor -> pickup -> grid)
    const m = myM;
    const retY = sideSign * 0.52; // dedicated central return lane on each team's half (no crossing)
    let wx = 2.65, wy = trackY, wz = 0;
    let vx = 1, vy = 0;
    let lean = 0, bend = 0;
    let pose = 'run';
    let speed = 1.0;
    let holdingDisc = false;

    // 3a. Approach hurdle
    if (t < m.hurdleStart) {
      const u = (t - m.startT) / (m.hurdleStart - m.startT);
      wx = lerp(2.65, 3.95, u);
      wy = trackY;
      vx = 1; vy = 0;
    }
    // 3b. Jump over hurdle
    else if (t < m.hurdleEnd) {
      const u = (t - m.hurdleStart) / (m.hurdleEnd - m.hurdleStart);
      wx = lerp(3.95, 5.15, u);
      wy = trackY;
      wz = 0.96 * Math.sin(u * Math.PI);
      vx = 1; vy = 0;
      pose = 'jump';
    }
    // 3c. Slalom OUT (4 orange flat coupelles at wx = 6.05, 7.05, 8.05, 9.05)
    else if (t < m.slalomOutEnd) {
      const u = (t - m.hurdleEnd) / (m.slalomOutEnd - m.hurdleEnd);
      const pts = [
        [5.15, trackY],
        [6.05, trackY + 0.62],
        [7.05, trackY - 0.62],
        [8.05, trackY + 0.62],
        [9.05, trackY - 0.62],
        [9.55, trackY]
      ];
      const sp = evalSpline(pts, u);
      wx = sp.wx; wy = sp.wy; vx = sp.vx; vy = sp.vy;
      lean = clamp(vy * 0.08, -0.34, 0.34);
      pose = 'slalom';
    }
    // 3d. Slalom BACK (same 4 coupelles in reverse!)
    else if (t < m.slalomBackEnd) {
      const u = (t - m.slalomOutEnd) / (m.slalomBackEnd - m.slalomOutEnd);
      const pts = [
        [9.55, trackY],
        [9.05, trackY + 0.62],
        [8.05, trackY - 0.62],
        [7.05, trackY + 0.62],
        [6.05, trackY - 0.62],
        [5.55, trackY]
      ];
      const sp = evalSpline(pts, u);
      wx = sp.wx; wy = sp.wy; vx = sp.vx; vy = sp.vy;
      lean = clamp(-vy * 0.08, -0.34, 0.34);
      pose = 'slalom';
    }
    // 3e. Stay inside own track lane and sprint directly into aligned Shooting Corridor
    else if (t < m.corrStart) {
      const u = (t - m.slalomBackEnd) / (m.corrStart - m.slalomBackEnd);
      const pts = [
        [5.55, trackY],
        [6.20, trackY - sideSign * 0.88],
        [8.10, trackY - sideSign * 0.88],
        [9.55, trackY - sideSign * 0.40],
        [10.10, trackY]
      ];
      const sp = evalSpline(pts, u);
      wx = sp.wx; wy = sp.wy; vx = sp.vx; vy = sp.vy;
      lean = clamp(vy * 0.04, -0.2, 0.2);
    }
    // 3f-HIT BRANCH (Bordo #2 gets hit inside corridor!)
    else if (myRun.hit) {
      if (t < m.hitT) {
        const u = (t - m.corrStart) / (m.hitT - m.corrStart);
        wx = lerp(10.10, 13.15, u);
        wy = trackY + Math.sin(u * Math.PI) * 0.22;
        vx = 1; vy = 0;
      } else if (t < m.recoverT) {
        const u = (t - m.hitT) / (m.recoverT - m.hitT);
        wx = lerp(13.15, 12.82, smoothstep(u));
        wy = lerp(trackY, trackY - 0.30, smoothstep(u));
        wz = Math.sin(clamp(u * 2.2, 0, 1) * Math.PI) * 0.18;
        vx = -0.6; vy = -0.8;
        pose = 'hit';
        speed = 0;
      } else if (t < m.handoffT) {
        const u = (t - m.recoverT) / (m.handoffT - m.recoverT);
        const pts = [
          [12.82, trackY - 0.30],
          [11.20, retY + 0.25],
          [7.40, retY],
          [4.30, retY + 0.25],
          [3.05, trackY - sideSign * 0.72]
        ];
        const sp = evalSpline(pts, u);
        wx = sp.wx; wy = sp.wy; vx = sp.vx; vy = sp.vy;
        speed = 0.92;
      } else {
        // Curve neatly behind queue to slot 4 without clipping left edge
        const u = (t - m.handoffT) / (m.settledT - m.handoffT);
        const backSlot = getQueueSlotPos(team, 4);
        const pts = [
          [3.05, trackY - sideSign * 0.72],
          [1.00, trackY - sideSign * 0.92],
          [backSlot.wx - 0.32, trackY - sideSign * 0.62],
          [backSlot.wx, backSlot.wy]
        ];
        const sp = evalSpline(pts, u);
        wx = sp.wx; wy = sp.wy; vx = sp.vx; vy = sp.vy;
        speed = 0.75;
      }
    }
    // 3f-NORMAL BRANCH (full course to pickup -> grid -> return)
    else {
      const targetCell = getGridCellPos(myRun.cellIdx);
      const gridStandX = targetCell.wx - 0.54;
      const gridStandY = targetCell.wy + sideSign * 0.16;

      if (t < m.corrEnd) {
        const u = (t - m.corrStart) / (m.corrEnd - m.corrStart);
        wx = lerp(10.10, GYM.corrX2, u);
        // Subtle evasive weave inside the corridor
        wy = trackY + sideSign * 0.30 * Math.sin(u * Math.PI * 1.35);
        vx = 1;
        vy = sideSign * 0.16 * Math.cos(u * Math.PI * 1.35);
        speed = 1.15;
      } else if (t < m.pickStart) {
        const u = (t - m.corrEnd) / (m.pickStart - m.corrEnd);
        wx = lerp(GYM.corrX2, GYM.pickupX - 0.44, smoothstep(u));
        wy = lerp(trackY + sideSign * 0.30 * Math.sin(Math.PI * 1.35), trackY, smoothstep(u));
        vx = 1; vy = 0;
        speed = 0.85;
      } else if (t < m.pickEnd) {
        const u = (t - m.pickStart) / (m.pickEnd - m.pickStart);
        wx = GYM.pickupX - 0.44;
        wy = trackY;
        vx = 1; vy = 0;
        bend = Math.sin(u * Math.PI);
        pose = 'bend';
        speed = 0;
        holdingDisc = t >= m.pickT;
      } else if (t < m.placeStart) {
        const u = (t - m.pickEnd) / (m.placeStart - m.pickEnd);
        const pts = [
          [GYM.pickupX - 0.44, trackY],
          [18.65, trackY * 0.48],
          [gridStandX, gridStandY]
        ];
        const sp = evalSpline(pts, smoothstep(u));
        wx = sp.wx; wy = sp.wy; vx = sp.vx; vy = sp.vy;
        holdingDisc = true;
        speed = 1.0;
      } else if (t < m.placeEnd) {
        const u = (t - m.placeStart) / (m.placeEnd - m.placeStart);
        wx = gridStandX;
        wy = gridStandY;
        vx = targetCell.wx - gridStandX;
        vy = targetCell.wy - gridStandY;
        bend = Math.sin(u * Math.PI);
        pose = 'bend';
        speed = 0;
        holdingDisc = t < m.placeT;
      } else if (myRun.celebrateAtGrid) {
        // Turkuaz #3 won the round right at cell 8! Celebrate with victory jumps!
        const dtWin = t - m.placeEnd;
        const stepBack = smoothstep(dtWin / 0.6);
        wx = lerp(gridStandX, gridStandX - 0.48, stepBack);
        wy = lerp(gridStandY, gridStandY + 0.38, stepBack);
        vx = -0.35; vy = 0.9;
        wz = Math.abs(Math.sin(dtWin * 9.0)) * 0.30;
        pose = 'cheer';
        speed = 0;
      } else if (t < m.handoffT) {
        // For Bordo #3, round ends at 25.9s -> smoothly slow down & stop in sports-like pause
        let effT = t;
        let stoppedForWhistle = false;
        if (team === 'bordo' && runnerIdx === 2 && t > 25.85) {
          effT = 25.85 + (1 - Math.exp(-(t - 25.85) * 2.2)) * 0.45;
          stoppedForWhistle = t > 26.2;
        }
        const u = clamp((effT - m.placeEnd) / (m.handoffT - m.placeEnd), 0, 1);
        const pts = [
          [gridStandX, gridStandY],
          [17.6, retY],
          [11.4, retY],
          [5.2, retY],
          [3.05, trackY - sideSign * 0.72]
        ];
        const sp = evalSpline(pts, u);
        wx = sp.wx; wy = sp.wy; vx = sp.vx; vy = sp.vy;
        if (stoppedForWhistle) {
          pose = 'idle';
          speed = 0;
          vx = 1; vy = -0.2;
        } else {
          speed = 1.05;
        }
      } else {
        // Curve neatly behind queue into slot 4 without clipping left edge
        const u = (t - m.handoffT) / (m.settledT - m.handoffT);
        const backSlot = getQueueSlotPos(team, 4);
        const pts = [
          [3.05, trackY - sideSign * 0.72],
          [1.00, trackY - sideSign * 0.92],
          [backSlot.wx - 0.32, trackY - sideSign * 0.62],
          [backSlot.wx, backSlot.wy]
        ];
        const sp = evalSpline(pts, u);
        wx = sp.wx; wy = sp.wy; vx = sp.vx; vy = sp.vy;
        speed = 0.75;
      }
    }

    const vLen = Math.hypot(vx, vy) || 1;
    return {
      team,
      runnerIdx,
      style: KID_STYLES[team][runnerIdx],
      wx,
      wy,
      wz,
      facingX: vx / vLen,
      facingY: vy / vLen,
      stridePhase: (t - myRun.startT) * 14.5 * (speed > 0 ? 1 : 0),
      speed,
      lean,
      bend,
      pose,
      idlePhase: t * 3.5 + runnerIdx,
      holdingDisc,
      holdingBall: false
    };
  }

  // Opponent throwers stand strictly OUTSIDE each corridor (opposite team vest) and patrol along it
  //   bordoThrower: wears Bordo vest, outside Turkuaz corridor (wy = -4.22 < -3.60)
  //   turkuazThrower: wears Turkuaz vest, outside Bordo corridor (wy = +4.22 > +3.60)
  const THROW_EVENTS = {
    bordoThrower: [
      // Throw 1: misses just behind T1 -> "Iskaladı!"
      { ballIdx: 0, trackStartT: 4.85, throwX: 12.60, windT: 5.25, releaseT: 5.55, hitFloorT: 6.10, type: 'miss', targetX: 12.25, targetY: -2.35, restX: 12.10, restY: -0.92, restT: 7.20 },
      // Throw 2: misses behind T2
      { ballIdx: 1, trackStartT: 13.35, throwX: 12.85, windT: 13.80, releaseT: 14.10, hitFloorT: 14.66, type: 'miss', targetX: 12.45, targetY: -2.35, restX: 12.35, restY: -0.90, restT: 15.75 },
      // Throw 3: misses behind T3
      { ballIdx: 2, trackStartT: 21.65, throwX: 13.05, windT: 22.10, releaseT: 22.40, hitFloorT: 22.95, type: 'miss', targetX: 12.70, targetY: -2.35, restX: 12.62, restY: -0.88, restT: 24.05 }
    ],
    turkuazThrower: [
      // Throw 1: misses B1
      { ballIdx: 0, trackStartT: 5.20, throwX: 13.15, windT: 5.65, releaseT: 5.95, hitFloorT: 6.52, type: 'miss', targetX: 12.85, targetY: 2.35, restX: 12.78, restY: 0.92, restT: 7.60 },
      // Throw 2: HITS B2 below knee at t = 15.15s! Ball rebounds cleanly back outside corridor line
      { ballIdx: 1, trackStartT: 13.90, throwX: 13.35, windT: 14.35, releaseT: 14.65, hitFloorT: 15.15, type: 'hit', targetX: 13.15, targetY: 2.35, reboundX: 13.95, reboundY: 3.98, bounceEndT: 16.18, pickupT: 16.62 },
      // Throw 3: reuses retrieved Ball 1 and misses B3
      { ballIdx: 1, trackStartT: 20.50, throwX: 13.10, windT: 20.95, releaseT: 21.25, hitFloorT: 21.82, type: 'miss', targetX: 12.80, targetY: 2.35, restX: 12.72, restY: 0.90, restT: 22.90 }
    ]
  };

  function evalThrowerSystem(t, key) {
    const isBordoThrower = key === 'bordoThrower';
    const team = isBordoThrower ? 'bordo' : 'turkuaz';
    const outerSign = isBordoThrower ? -1 : 1; // -1 for back outer edge, +1 for front outer edge
    const baseThrowerX = GYM.ballRingX;
    const baseThrowerY = outerSign * 4.22; // strictly outside corridor edge (|3.60|)
    const facingY = -outerSign;
    const ringX = GYM.ballRingX;
    const ringY = outerSign * GYM.ballRingOffset;
    const events = THROW_EVENTS[key];

    const thrower = {
      team,
      role: 'thrower',
      style: KID_STYLES[team][5],
      wx: baseThrowerX,
      wy: baseThrowerY,
      wz: 0,
      facingX: -0.15,
      facingY,
      stridePhase: 0,
      speed: 0,
      lean: 0,
      bend: 0,
      pose: 'ready',
      throwProgress: 0,
      holdingBall: true,
      idlePhase: t * 3.1 + (isBordoThrower ? 0.5 : 2.0)
    };

    // Conserved foam balls: Bordo thrower uses 3 balls (0 in hand, 1 & 2 in ring); Turkuaz uses 2 (0 in hand, 1 in ring + reused after rebound)
    const ballCount = isBordoThrower ? 3 : 2;
    const balls = [];
    for (let bi = 0; bi < ballCount; bi++) {
      const slotOffset = ballCount === 3 ? (bi - 1.5) * 0.34 : 0;
      balls.push({
        id: `${key}_ball_${bi}`,
        wx: ringX + slotOffset,
        wy: ringY,
        wz: 0.16,
        visible: true,
        airborne: false,
        impactPulse: 0,
        impactX: 0,
        impactY: 0,
        impactZ: 0.38,
        spin: 0
      });
    }

    // Track thrower movement, throws, pickups, and every ball's conserved trajectory
    // Reload windows when thrower grabs next spare ball from their outside ring
    const reloads = isBordoThrower
      ? [
          { ballIdx: 1, jogStartT: 6.45, pickStartT: 7.05, pickT: 7.28, pickEndT: 7.50, fromX: events[0].throwX },
          { ballIdx: 2, jogStartT: 15.05, pickStartT: 15.65, pickT: 15.88, pickEndT: 16.10, fromX: events[1].throwX }
        ]
      : [
          { ballIdx: 1, jogStartT: 6.90, pickStartT: 7.45, pickT: 7.68, pickEndT: 7.90, fromX: events[0].throwX }
        ];

    // Determine which ball the thrower is currently holding (or -1 if empty-handed)
    let heldBallIdx = 0;
    if (isBordoThrower) {
      if (t >= events[2].releaseT) heldBallIdx = -1;
      else if (t >= reloads[1].pickT) heldBallIdx = 2;
      else if (t >= events[1].releaseT) heldBallIdx = -1;
      else if (t >= reloads[0].pickT) heldBallIdx = 1;
      else if (t >= events[0].releaseT) heldBallIdx = -1;
      else heldBallIdx = 0;
    } else {
      if (t >= events[2].releaseT) heldBallIdx = -1;
      else if (t >= events[1].bounceEndT + 0.22) heldBallIdx = 1; // retrieved rebound outside line!
      else if (t >= events[1].releaseT) heldBallIdx = -1;
      else if (t >= reloads[0].pickT) heldBallIdx = 1;
      else if (t >= events[0].releaseT) heldBallIdx = -1;
      else heldBallIdx = 0;
    }

    // Smooth thrower horizontal patrol along the outside of the corridor (never crosses |wy|=3.60)
    // Default subtle ready stance patrolling slightly with idle motion
    thrower.wx = baseThrowerX + Math.sin(t * 0.9 + (isBordoThrower ? 0 : 1.7)) * 0.35;
    thrower.wy = baseThrowerY;
    thrower.holdingBall = heldBallIdx >= 0;

    // Override thrower motion during active track/throw, reload, or hit-rebound retrieval
    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      const followEnd = ev.type === 'hit' ? ev.pickupT + 0.45 : ev.hitFloorT + 0.35;
      if (t >= ev.trackStartT && t <= followEnd) {
        if (t < ev.windT) {
          const u = smoothstep((t - ev.trackStartT) / (ev.windT - ev.trackStartT));
          thrower.wx = lerp(baseThrowerX, ev.throwX, u);
          thrower.wy = baseThrowerY;
          if (u > 0.05 && u < 0.95) {
            thrower.pose = 'run';
            thrower.speed = 0.7;
            thrower.stridePhase = t * 12.0;
            thrower.facingX = ev.throwX >= baseThrowerX ? 0.7 : -0.7;
          }
        } else if (t < ev.releaseT) {
          const u = (t - ev.windT) / (ev.releaseT - ev.windT);
          thrower.wx = ev.throwX;
          thrower.wy = baseThrowerY;
          thrower.pose = 'throw';
          thrower.throwProgress = u * 0.5;
        } else if (t < ev.hitFloorT) {
          const u = (t - ev.releaseT) / (ev.hitFloorT - ev.releaseT);
          thrower.wx = ev.throwX;
          thrower.wy = baseThrowerY;
          thrower.pose = u < 0.55 ? 'throw' : 'ready';
          thrower.throwProgress = 0.5 + Math.min(u / 0.55, 1) * 0.5;
        } else if (ev.type === 'hit') {
          if (t < ev.bounceEndT) {
            const moveU = smoothstep(clamp((t - (ev.hitFloorT + 0.18)) / 0.85, 0, 1));
            thrower.wx = lerp(ev.throwX, ev.reboundX, moveU);
            thrower.wy = lerp(baseThrowerY, outerSign * 4.30, moveU);
            if (moveU > 0.05 && moveU < 0.95) {
              thrower.pose = 'run';
              thrower.speed = 0.8;
              thrower.stridePhase = t * 12.5;
              thrower.facingX = 0.8;
            }
          } else if (t < ev.pickupT) {
            const u = (t - ev.bounceEndT) / (ev.pickupT - ev.bounceEndT);
            thrower.wx = ev.reboundX;
            thrower.wy = outerSign * 4.30;
            thrower.bend = Math.sin(u * Math.PI);
            thrower.pose = 'bend';
          } else {
            const u = smoothstep((t - ev.pickupT) / 0.45);
            thrower.wx = lerp(ev.reboundX, baseThrowerX, u);
            thrower.wy = lerp(outerSign * 4.30, baseThrowerY, u);
            if (u > 0.05 && u < 0.95) {
              thrower.pose = 'run';
              thrower.speed = 0.7;
              thrower.stridePhase = t * 12.0;
              thrower.facingX = -0.8;
            }
          }
        } else {
          thrower.wx = ev.throwX;
          thrower.wy = baseThrowerY;
        }
        break;
      }
    }

    // Handle reload from outside ball ring
    for (let r = 0; r < reloads.length; r++) {
      const rl = reloads[r];
      if (t >= rl.jogStartT && t <= rl.pickEndT) {
        if (t < rl.pickStartT) {
          const u = smoothstep((t - rl.jogStartT) / (rl.pickStartT - rl.jogStartT));
          thrower.wx = lerp(rl.fromX, ringX, u);
          thrower.wy = lerp(baseThrowerY, outerSign * 4.44, u);
          if (u > 0.05 && u < 0.95) {
            thrower.pose = 'run';
            thrower.speed = 0.65;
            thrower.stridePhase = t * 11.5;
            thrower.facingX = ringX >= rl.fromX ? 0.7 : -0.7;
          }
        } else {
          const u = (t - rl.pickStartT) / (rl.pickEndT - rl.pickStartT);
          thrower.wx = ringX;
          thrower.wy = lerp(outerSign * 4.44, baseThrowerY, clamp((u - 0.55) / 0.45, 0, 1));
          thrower.bend = Math.sin(u * Math.PI);
          thrower.pose = 'bend';
        }
      }
    }

    // Victory celebration for Turkuaz thrower
    if (team === 'turkuaz' && t >= 25.05) {
      thrower.pose = 'cheer';
      thrower.wz = Math.abs(Math.sin((t - 25.05) * 8.5)) * 0.24;
    }

    // Update each ball's exact position based on throw/reload/held state
    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      const b = balls[ev.ballIdx];
      // For Turkuaz ball 1, Throw 2 happens before Throw 3 — only apply the latest started event for that ball
      if (t < ev.windT) continue;

      if (t < ev.releaseT) {
        const u = (t - ev.windT) / (ev.releaseT - ev.windT);
        b.wx = thrower.wx + 0.20 * (1 - u);
        b.wy = thrower.wy - facingY * (0.28 * Math.sin(u * Math.PI));
        b.wz = 1.12 + 0.16 * u;
        b.airborne = true;
      } else if (t < ev.hitFloorT) {
        const u = (t - ev.releaseT) / (ev.hitFloorT - ev.releaseT);
        const startX = ev.throwX - 0.10;
        const startY = baseThrowerY + facingY * 0.28;
        const startZ = 1.12;
        const endZ = ev.type === 'hit' ? 0.38 : 0.16;
        b.wx = lerp(startX, ev.targetX, u);
        b.wy = lerp(startY, ev.targetY, u);
        b.wz = lerp(startZ, endZ, u) + 0.44 * Math.sin(u * Math.PI);
        b.spin = u * 12;
        b.airborne = true;
      } else if (ev.type === 'hit') {
        const dtHit = t - ev.hitFloorT;
        if (dtHit < 0.44) {
          b.impactPulse = 1 - dtHit / 0.44;
          b.impactX = ev.targetX;
          b.impactY = ev.targetY;
          b.impactZ = 0.38;
        }
        if (t < ev.bounceEndT) {
          const u = (t - ev.hitFloorT) / (ev.bounceEndT - ev.hitFloorT);
          const easeOut = 1 - Math.pow(1 - u, 1.7);
          b.wx = lerp(ev.targetX, ev.reboundX, easeOut);
          b.wy = lerp(ev.targetY, ev.reboundY, easeOut);
          if (u < 0.52) {
            const bu = u / 0.52;
            b.wz = lerp(0.38, 0.16, bu) + 0.36 * Math.sin(bu * Math.PI);
          } else if (u < 0.82) {
            const bu = (u - 0.52) / 0.30;
            b.wz = 0.16 + 0.14 * Math.sin(bu * Math.PI);
          } else {
            b.wz = 0.16;
          }
          b.spin = 12 + u * 10;
          b.airborne = b.wz > 0.20;
        } else if (t < ev.pickupT) {
          const u = (t - ev.bounceEndT) / (ev.pickupT - ev.bounceEndT);
          if (u < 0.5) {
            b.wx = ev.reboundX;
            b.wy = ev.reboundY;
            b.wz = 0.16;
            b.airborne = false;
          } else {
            b.wx = thrower.wx;
            b.wy = thrower.wy + facingY * 0.24;
            b.wz = lerp(0.16, 1.06, (u - 0.5) * 2);
            b.airborne = true;
          }
        }
      } else {
        // MISS: bounces across corridor and rolls gently to rest
        if (t < ev.restT) {
          const u = (t - ev.hitFloorT) / (ev.restT - ev.hitFloorT);
          const ease = 1 - Math.pow(1 - u, 1.65);
          b.wx = lerp(ev.targetX, ev.restX, ease);
          b.wy = lerp(ev.targetY, ev.restY, ease);
          if (u < 0.42) {
            const bu = u / 0.42;
            b.wz = 0.16 + 0.34 * Math.sin(bu * Math.PI);
          } else if (u < 0.72) {
            const bu = (u - 0.42) / 0.30;
            b.wz = 0.16 + 0.13 * Math.sin(bu * Math.PI);
          } else {
            b.wz = 0.16;
          }
          b.spin = 12 + u * 12;
          b.airborne = b.wz > 0.20;
        } else {
          b.wx = ev.restX;
          b.wy = ev.restY;
          b.wz = 0.16;
          b.airborne = false;
        }
      }
    }

    // If thrower is holding a ball (and not mid wind-up or mid-pickup lift), attach it cleanly to hand
    if (heldBallIdx >= 0) {
      const activeEv = events.find(ev => ev.ballIdx === heldBallIdx && t >= ev.windT && t < ev.releaseT);
      const activePickup = events.find(ev => ev.type === 'hit' && ev.ballIdx === heldBallIdx && t >= ev.bounceEndT && t < ev.pickupT);
      const activeReload = reloads.find(rl => rl.ballIdx === heldBallIdx && t >= rl.pickT && t < rl.pickEndT);
      if (!activeEv && !activePickup) {
        const hb = balls[heldBallIdx];
        if (activeReload) {
          const ru = smoothstep((t - activeReload.pickT) / (activeReload.pickEndT - activeReload.pickT));
          hb.wx = thrower.wx - 0.08;
          hb.wy = lerp(ringY, thrower.wy + facingY * 0.26, ru);
          hb.wz = lerp(0.16, 1.06, ru);
          hb.airborne = true;
        } else {
          hb.wx = thrower.wx - 0.10;
          hb.wy = thrower.wy + facingY * 0.26;
          hb.wz = 1.06 + thrower.wz;
          hb.airborne = true;
        }
      }
    }

    return { thrower, balls };
  }

  function computeState(t) {
    const tc = clamp(t, 0, DURATION);
    const camera = getCamera(tc);

    // 1. Evaluate all 10 runners
    const runners = [];
    for (let i = 0; i < 5; i++) {
      runners.push(evalRunnerPose(tc, 'turkuaz', i));
    }
    for (let i = 0; i < 5; i++) {
      runners.push(evalRunnerPose(tc, 'bordo', i));
    }

    // 2. Evaluate opponent throwers and conserved foam balls (no center clutter)
    const bordoSys = evalThrowerSystem(tc, 'bordoThrower');
    const turkuazSys = evalThrowerSystem(tc, 'turkuazThrower');
    const throwers = [bordoSys.thrower, turkuazSys.thrower];
    const helpers = [];
    const balls = [...bordoSys.balls, ...turkuazSys.balls];

    // 3. Evaluate all 10 discs (strictly conserved: either in stack, in a runner's hand, or on the 3x3 grid!)
    const discs = [];
    const grid = new Array(9).fill(null);
    let turkuazOnGrid = 0;
    let bordoOnGrid = 0;
    let turkuazStack = 0;
    let bordoStack = 0;
    const tikRipples = [];

    ['turkuaz', 'bordo'].forEach(team => {
      const trackY = team === 'turkuaz' ? GYM.turkuazY : GYM.bordoY;
      const runs = RUN_PLAN[team];

      for (let slot = 0; slot < 5; slot++) {
        // Check if this disc slot is assigned to any non-hit run
        const assignedRun = runs.find(r => !r.hit && r.discSlot === slot) || null;
        if (!assignedRun) {
          // Stays in stack
          discs.push({
            id: team + '_' + slot,
            team,
            state: 'stack',
            wx: GYM.pickupX,
            wy: trackY,
            wz: 0.03 + slot * 0.052
          });
          if (team === 'turkuaz') turkuazStack++; else bordoStack++;
          continue;
        }

        const m = getRunMilestones(assignedRun);
        if (tc < m.pickT) {
          discs.push({
            id: team + '_' + slot,
            team,
            state: 'stack',
            wx: GYM.pickupX,
            wy: trackY,
            wz: 0.03 + slot * 0.052
          });
          if (team === 'turkuaz') turkuazStack++; else bordoStack++;
        } else if (tc < m.placeT) {
          // Carried smoothly in runner's hand
          const runner = runners.find(r => r.team === team && r.runnerIdx === assignedRun.runnerIdx);
          const handOffset = 0.28;
          const handZ = runner.pose === 'bend' ? lerp(0.86, 0.16, runner.bend) : 0.88;
          discs.push({
            id: team + '_' + slot,
            team,
            state: 'hand',
            wx: runner.wx + runner.facingX * handOffset,
            wy: runner.wy + runner.facingY * handOffset,
            wz: runner.wz + handZ
          });
        } else {
          // Placed on the 3x3 XOX grid!
          const cellPos = getGridCellPos(assignedRun.cellIdx);
          const dtPlace = tc - m.placeT;
          const settleBounce = dtPlace < 0.22 ? Math.sin((dtPlace / 0.22) * Math.PI) * 0.06 : 0;
          discs.push({
            id: team + '_' + slot,
            team,
            state: 'grid',
            cellIdx: assignedRun.cellIdx,
            wx: cellPos.wx,
            wy: cellPos.wy,
            wz: 0.035 + settleBounce
          });
          grid[assignedRun.cellIdx] = team;
          if (team === 'turkuaz') turkuazOnGrid++; else bordoOnGrid++;

          if (dtPlace >= 0 && dtPlace < 0.65) {
            tikRipples.push({
              wx: cellPos.wx,
              wy: cellPos.wy,
              team,
              u: dtPlace / 0.65
            });
          }
        }
      }
    });

    // 4. Winning diagonal progress (cells 0 - 4 - 8, starts at T3 placeT = 25.00s)
    const t3M = getRunMilestones(RUN_PLAN.turkuaz[2]);
    const winStartT = t3M.placeT;
    const winProgress = tc >= winStartT ? clamp((tc - winStartT) / 0.75, 0, 1) : 0;
    const winCells = tc >= winStartT ? [0, 4, 8] : [];

    // 5. Grey-haired PE Teacher standing right beside the 3x3 grid
    const blowingStart = tc >= 1.15 && tc <= 1.95;
    const blowingEnd = tc >= 25.85 && tc <= 28.10;
    const teacher = {
      wx: 20.80,
      wy: -3.35,
      wz: 0,
      facingX: -0.25,
      facingY: 0.96,
      whistling: blowingStart || blowingEnd,
      whistlePhase: blowingStart ? (tc - 1.15) : (blowingEnd ? (tc - 25.85) : 0),
      armRaised: blowingStart || blowingEnd || tc >= 25.85
    };

    // 6. Single non-overlapping comic label (exact 8 labels from brief)
    let label = null;
    const t1 = runners[0];
    const b2 = runners[6];
    const c4 = getGridCellPos(4);

    if (tc >= 1.15 && tc <= 2.10) {
      label = { text: T('basla'), wx: 3.1, wy: 0.0, wz: 2.25, bg: '#FFF7E6', border: '#F07B22', fg: '#B84A00', u: (tc - 1.15) / 0.95 };
    } else if (tc >= 2.20 && tc <= 3.05) {
      label = { text: T('hop'), wx: t1.wx, wy: t1.wy, wz: t1.wz + 2.15, bg: '#E6F7F7', border: COLORS.turkuaz, fg: COLORS.turkuazDark, u: (tc - 2.20) / 0.85 };
    } else if (tc >= 3.30 && tc <= 4.45) {
      label = { text: T('slalomB'), wx: t1.wx, wy: t1.wy, wz: 2.20, bg: '#FFF4E8', border: COLORS.orange, fg: COLORS.orangeDark, u: (tc - 3.30) / 1.15 };
    } else if (tc >= 6.08 && tc <= 7.08) {
      label = { text: T('iskaladi'), wx: 12.8, wy: -2.4, wz: 2.10, bg: '#FFF9E2', border: '#D49400', fg: '#8C5E00', u: (tc - 6.08) / 1.00 };
    } else if (tc >= 7.25 && tc <= 8.15) {
      label = { text: T('pulB'), wx: GYM.pickupX, wy: GYM.turkuazY, wz: 2.15, bg: '#E6F7F7', border: COLORS.turkuaz, fg: COLORS.turkuazDark, u: (tc - 7.25) / 0.90 };
    } else if (tc >= 15.10 && tc <= 16.35) {
      label = { text: T('vuruldu'), wx: b2.wx, wy: b2.wy, wz: 2.20, bg: '#FDECEF', border: COLORS.bordo, fg: COLORS.bordoDark, u: (tc - 15.10) / 1.25 };
    } else if (tc >= 25.00 && tc <= 26.20) {
      label = { text: T('uclu'), wx: c4.wx, wy: c4.wy, wz: 2.15, bg: '#E4FAFA', border: COLORS.turkuaz, fg: COLORS.turkuazDark, u: (tc - 25.00) / 1.20 };
    } else if (tc >= 26.40 && tc <= 29.85) {
      label = { text: T('kazandi'), wx: 20.1, wy: -1.6, wz: 2.55, bg: '#0B9E9E', border: '#066666', fg: '#FFFFFF', u: (tc - 26.40) / 3.45 };
    }

    // 7. Current active rule index (0..6) and Turkish status line (`text = '...'`)
    let ruleIdx = 0;
    let text = T('dn')[0];

    if (tc < 1.15) {
      ruleIdx = 0;
      text = T('dn')[0];
    } else if (tc < 2.15) {
      ruleIdx = 0;
      text = T('dn')[1];
    } else if (tc < 3.15) {
      ruleIdx = 1;
      text = T('dn')[2];
    } else if (tc < 5.20) {
      ruleIdx = 2;
      text = T('dn')[3];
    } else if (tc < 7.20) {
      ruleIdx = 3;
      text = T('dn')[4];
    } else if (tc < 8.05) {
      ruleIdx = 4;
      text = T('dn')[5];
    } else if (tc < 10.35) {
      ruleIdx = 5;
      text = T('dn')[6];
    } else if (tc < 11.75) {
      ruleIdx = 1;
      text = T('dn')[7];
    } else if (tc < 13.85) {
      ruleIdx = 2;
      text = T('dn')[8];
    } else if (tc < 15.05) {
      ruleIdx = 3;
      text = T('dn')[9];
    } else if (tc < 16.50) {
      ruleIdx = 4;
      text = T('dn')[10];
    } else if (tc < 18.80) {
      ruleIdx = 5;
      text = T('dn')[11];
    } else if (tc < 20.05) {
      ruleIdx = 1;
      text = T('dn')[12];
    } else if (tc < 21.95) {
      ruleIdx = 2;
      text = T('dn')[13];
    } else if (tc < 23.45) {
      ruleIdx = 3;
      text = T('dn')[14];
    } else if (tc < 24.98) {
      ruleIdx = 5;
      text = T('dn')[15];
    } else if (tc < 26.35) {
      ruleIdx = 6;
      text = T('dn')[16];
    } else {
      ruleIdx = 6;
      text = T('dn')[17];
    }

    return {
      t: tc,
      camera,
      runners,
      throwers,
      helpers,
      balls,
      discs,
      grid,
      turkuazOnGrid,
      bordoOnGrid,
      turkuazStack,
      bordoStack,
      tikRipples,
      winProgress,
      winCells,
      teacher,
      label,
      ruleIdx,
      statusText: text
    };
  }

  // =========================================================================
  // 5. GYM ENVIRONMENT & FLOOR RENDERERS
  // =========================================================================
  function polyPath(ctx, pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
  }

  function drawIsoQuad(ctx, p0, p1, p2, p3, cam, vw, vh) {
    const a = project(p0[0], p0[1], p0[2] || 0, cam, vw, vh);
    const b = project(p1[0], p1[1], p1[2] || 0, cam, vw, vh);
    const c = project(p2[0], p2[1], p2[2] || 0, cam, vw, vh);
    const d = project(p3[0], p3[1], p3[2] || 0, cam, vw, vh);
    polyPath(ctx, [a, b, c, d]);
  }

  function drawIsoEllipse(ctx, wx, wy, wz, rx, ry, cam, vw, vh) {
    const segs = 24;
    ctx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const ang = (i / segs) * Math.PI * 2;
      const p = project(wx + Math.cos(ang) * rx, wy + Math.sin(ang) * ry, wz, cam, vw, vh);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
  }

  function drawGymBackdrop(ctx, cam, vw, vh) {
    // Warm sunlit indoor gym fill (full-bleed framing focused on the game layout)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, vh);
    bgGrad.addColorStop(0, '#EFE7D6');
    bgGrad.addColorStop(1, '#DECBA8');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, vw, vh);

    const { xMin, xMax, yMin, yMax, wallH } = GYM;

    // 1. Back gym wall (wy = yMin, wx = xMin..xMax) spanning across top of frame
    drawIsoQuad(ctx, [xMin, yMin, 0], [xMax, yMin, 0], [xMax, yMin, wallH], [xMin, yMin, wallH], cam, vw, vh);
    ctx.fillStyle = COLORS.wallCream;
    ctx.fill();

    // 2. Iconic school gym baseboard + Turquoise & Orange wall stripes
    const stripes = [
      { z0: 0.0, z1: 0.28, color: '#B38452' },
      { z0: 1.55, z1: 2.05, color: COLORS.stripeTeal },
      { z0: 2.05, z1: 2.28, color: COLORS.stripeOrange }
    ];
    stripes.forEach(s => {
      drawIsoQuad(ctx, [xMin, yMin, s.z0], [xMax, yMin, s.z0], [xMax, yMin, s.z1], [xMin, yMin, s.z1], cam, vw, vh);
      ctx.fillStyle = s.color;
      ctx.globalAlpha = 0.94;
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    // 3. Clerestory daylight gym windows along back wall
    for (let wx = -2.0; wx <= 24.0; wx += 4.6) {
      drawIsoQuad(ctx, [wx, yMin + 0.02, 2.85], [wx + 3.2, yMin + 0.02, 2.85], [wx + 3.2, yMin + 0.02, 4.65], [wx, yMin + 0.02, 4.65], cam, vw, vh);
      ctx.fillStyle = '#D9EDF5';
      ctx.fill();
      ctx.strokeStyle = '#C7BAA4';
      ctx.lineWidth = 2;
      ctx.stroke();

      const mBot = project(wx + 1.6, yMin + 0.02, 2.85, cam, vw, vh);
      const mTop = project(wx + 1.6, yMin + 0.02, 4.65, cam, vw, vh);
      ctx.beginPath();
      ctx.moveTo(mBot.x, mBot.y);
      ctx.lineTo(mTop.x, mTop.y);
      ctx.stroke();

      const g1 = project(wx + 0.35, yMin + 0.02, 4.35, cam, vw, vh);
      const g2 = project(wx + 1.25, yMin + 0.02, 3.25, cam, vw, vh);
      ctx.strokeStyle = 'rgba(255,255,255,0.58)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(g1.x, g1.y);
      ctx.lineTo(g2.x, g2.y);
      ctx.stroke();
    }

    // 4. Subtle wall-mounted basketball hoop high on back wall (gym context)
    drawBasketballHoop(ctx, 10.6, yMin + 0.05, 'yWall', cam, vw, vh);

    // 5. Warm wooden gym parquet filling the entire floor area cleanly
    drawIsoQuad(ctx, [xMin, yMin, 0], [xMax, yMin, 0], [xMax, yMax, 0], [xMin, yMax, 0], cam, vw, vh);
    ctx.fillStyle = COLORS.woodBase;
    ctx.fill();

    // Warm parquet plank strips along wx
    const plankStep = 0.95;
    let stripIdx = 0;
    for (let wy = yMin; wy < yMax - 0.01; wy += plankStep) {
      const wyNext = Math.min(yMax, wy + plankStep);
      drawIsoQuad(ctx, [xMin, wy, 0], [xMax, wy, 0], [xMax, wyNext, 0], [xMin, wyNext, 0], cam, vw, vh);
      ctx.fillStyle = stripIdx % 3 === 0 ? COLORS.woodLight : (stripIdx % 3 === 1 ? COLORS.woodBase : COLORS.woodDark);
      ctx.globalAlpha = 0.56;
      ctx.fill();
      ctx.globalAlpha = 1;

      const pA = project(xMin, wy, 0, cam, vw, vh);
      const pB = project(xMax, wy, 0, cam, vw, vh);
      ctx.strokeStyle = 'rgba(130, 88, 42, 0.13)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pB.x, pB.y);
      ctx.stroke();
      stripIdx++;
    }

    // Soft daylight sunbeams from clerestory windows onto parquet
    for (let wx = -2.0; wx <= 24.0; wx += 4.6) {
      drawIsoQuad(ctx, [wx + 0.2, yMin + 0.4, 0], [wx + 3.1, yMin + 0.4, 0], [wx + 2.4, yMin + 3.6, 0], [wx - 0.5, yMin + 3.6, 0], cam, vw, vh);
      ctx.fillStyle = 'rgba(255, 250, 232, 0.12)';
      ctx.fill();
    }

    // Subtle gym boundary perimeter line (keeps corridors clean and uncluttered)
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = Math.max(1.2, 0.05 * project(0, 0, 0, cam, vw, vh).scale);
    drawIsoQuad(ctx, [-2.2, -5.05, 0], [24.2, -5.05, 0], [24.2, 5.25, 0], [-2.2, 5.25, 0], cam, vw, vh);
    ctx.stroke();
    ctx.restore();
  }

  function drawBasketballHoop(ctx, wx, wy, mount, cam, vw, vh) {
    const zBase = 3.05;
    if (mount === 'xWall') {
      // Mounted on wx = xMin wall, facing +wx
      // Bracket
      const b1 = project(wx, wy, zBase + 0.45, cam, vw, vh);
      const b2 = project(wx + 0.55, wy, zBase + 0.45, cam, vw, vh);
      ctx.strokeStyle = '#6C7A89';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(b1.x, b1.y); ctx.lineTo(b2.x, b2.y); ctx.stroke();

      // Backboard
      drawIsoQuad(ctx, [wx + 0.55, wy - 0.95, zBase], [wx + 0.55, wy + 0.95, zBase], [wx + 0.55, wy + 0.95, zBase + 1.15], [wx + 0.55, wy - 0.95, zBase + 1.15], cam, vw, vh);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#4A5568';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Inner target square
      drawIsoQuad(ctx, [wx + 0.57, wy - 0.34, zBase + 0.16], [wx + 0.57, wy + 0.34, zBase + 0.16], [wx + 0.57, wy + 0.34, zBase + 0.64], [wx + 0.57, wy - 0.34, zBase + 0.64], cam, vw, vh);
      ctx.strokeStyle = COLORS.orange;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Rim + Net
      const rimX = wx + 0.95;
      const rimZ = zBase + 0.18;
      drawIsoEllipse(ctx, rimX, wy, rimZ, 0.30, 0.30, cam, vw, vh);
      ctx.strokeStyle = '#E04F1D';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      const nL = project(rimX, wy - 0.25, rimZ, cam, vw, vh);
      const nR = project(rimX, wy + 0.25, rimZ, cam, vw, vh);
      const nBL = project(rimX, wy - 0.14, rimZ - 0.48, cam, vw, vh);
      const nBR = project(rimX, wy + 0.14, rimZ - 0.48, cam, vw, vh);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(nL.x, nL.y); ctx.lineTo(nBL.x, nBL.y);
      ctx.moveTo(nR.x, nR.y); ctx.lineTo(nBR.x, nBR.y);
      ctx.moveTo(nL.x, nL.y); ctx.lineTo(nBR.x, nBR.y);
      ctx.moveTo(nR.x, nR.y); ctx.lineTo(nBL.x, nBL.y);
      ctx.stroke();
    } else {
      // Mounted on wy = yMin wall, facing +wy
      const b1 = project(wx, wy, zBase + 0.45, cam, vw, vh);
      const b2 = project(wx, wy + 0.55, zBase + 0.45, cam, vw, vh);
      ctx.strokeStyle = '#6C7A89';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(b1.x, b1.y); ctx.lineTo(b2.x, b2.y); ctx.stroke();

      drawIsoQuad(ctx, [wx - 0.95, wy + 0.55, zBase], [wx + 0.95, wy + 0.55, zBase], [wx + 0.95, wy + 0.55, zBase + 1.15], [wx - 0.95, wy + 0.55, zBase + 1.15], cam, vw, vh);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#4A5568';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      drawIsoQuad(ctx, [wx - 0.34, wy + 0.57, zBase + 0.16], [wx + 0.34, wy + 0.57, zBase + 0.16], [wx + 0.34, wy + 0.57, zBase + 0.64], [wx - 0.34, wy + 0.57, zBase + 0.64], cam, vw, vh);
      ctx.strokeStyle = COLORS.orange;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const rimY = wy + 0.95;
      const rimZ = zBase + 0.18;
      drawIsoEllipse(ctx, wx, rimY, rimZ, 0.30, 0.30, cam, vw, vh);
      ctx.strokeStyle = '#E04F1D';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      const nL = project(wx - 0.25, rimY, rimZ, cam, vw, vh);
      const nR = project(wx + 0.25, rimY, rimZ, cam, vw, vh);
      const nBL = project(wx - 0.14, rimY, rimZ - 0.48, cam, vw, vh);
      const nBR = project(wx + 0.14, rimY, rimZ - 0.48, cam, vw, vh);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(nL.x, nL.y); ctx.lineTo(nBL.x, nBL.y);
      ctx.moveTo(nR.x, nR.y); ctx.lineTo(nBR.x, nBR.y);
      ctx.moveTo(nL.x, nL.y); ctx.lineTo(nBR.x, nBR.y);
      ctx.moveTo(nR.x, nR.y); ctx.lineTo(nBL.x, nBL.y);
      ctx.stroke();
    }
  }

  function drawBench(ctx, wx, wy, len, cam, vw, vh) {
    const w = 0.55, h = 0.48;
    // Shadow
    drawIsoQuad(ctx, [wx - 0.08, wy + 0.08, 0], [wx + len + 0.08, wy + 0.08, 0], [wx + len + 0.08, wy + w + 0.18, 0], [wx - 0.08, wy + w + 0.18, 0], cam, vw, vh);
    ctx.fillStyle = 'rgba(65, 42, 18, 0.20)';
    ctx.fill();

    // Metal legs
    ctx.strokeStyle = '#53606E';
    ctx.lineWidth = 2.5;
    [wx + 0.35, wx + len - 0.35].forEach(lx => {
      const a = project(lx, wy + 0.1, 0, cam, vw, vh);
      const b = project(lx, wy + 0.1, h, cam, vw, vh);
      const c = project(lx, wy + w - 0.1, 0, cam, vw, vh);
      const d = project(lx, wy + w - 0.1, h, cam, vw, vh);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y);
      ctx.stroke();
    });

    // Bench front edge
    drawIsoQuad(ctx, [wx, wy + w, h - 0.09], [wx + len, wy + w, h - 0.09], [wx + len, wy + w, h], [wx, wy + w, h], cam, vw, vh);
    ctx.fillStyle = '#9F6D39';
    ctx.fill();

    // Bench wooden seat top
    drawIsoQuad(ctx, [wx, wy, h], [wx + len, wy, h], [wx + len, wy + w, h], [wx, wy + w, h], cam, vw, vh);
    ctx.fillStyle = '#C99254';
    ctx.fill();
    ctx.strokeStyle = '#926332';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function drawTrackMarkingsAndGrid(ctx, state, cam, vw, vh) {
    const scale = project(0, 0, 0, cam, vw, vh).scale;

    // 1. Two Parallel Straight Unified Tracks:
    //    QUEUE -> START -> HURDLE -> SLALOM (4 discs) -> ALIGNED SHOOTING CORRIDOR -> PICKUP STACK
    [
      {
        team: 'turkuaz',
        y: GYM.turkuazY,
        color: COLORS.turkuaz,
        oppColor: COLORS.bordo,
        laneTint: 'rgba(11, 158, 158, 0.08)',
        corrTint: 'rgba(11, 158, 158, 0.16)',
        outerSign: -1,
        outerY: GYM.turkuazY - GYM.corrHalfW
      },
      {
        team: 'bordo',
        y: GYM.bordoY,
        color: COLORS.bordo,
        oppColor: COLORS.turkuaz,
        laneTint: 'rgba(155, 29, 66, 0.075)',
        corrTint: 'rgba(155, 29, 66, 0.15)',
        outerSign: 1,
        outerY: GYM.bordoY + GYM.corrHalfW
      }
    ].forEach(tr => {
      const y1 = tr.y - GYM.corrHalfW;
      const y2 = tr.y + GYM.corrHalfW;

      // Unified straight track strip from queue back (-1.0) all the way through pickup (18.15)
      drawIsoQuad(ctx, [-1.0, y1, 0.002], [18.15, y1, 0.002], [18.15, y2, 0.002], [-1.0, y2, 0.002], cam, vw, vh);
      ctx.fillStyle = tr.laneTint;
      ctx.fill();

      // Clean white side rails connecting start -> hurdle -> slalom -> corridor seamlessly
      [y1, y2].forEach(edgeY => {
        const r1 = project(GYM.startX, edgeY, 0.004, cam, vw, vh);
        const r2 = project(GYM.corrX1, edgeY, 0.004, cam, vw, vh);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = Math.max(1.5, 0.055 * scale);
        ctx.beginPath();
        ctx.moveTo(r1.x, r1.y);
        ctx.lineTo(r2.x, r2.y);
        ctx.stroke();
      });

      // Subtle queue slot dots showing straight waiting lineup behind start line
      for (let q = 0; q < 5; q++) {
        const qp = getQueueSlotPos(tr.team, q);
        drawIsoEllipse(ctx, qp.wx, qp.wy, 0.003, 0.22, 0.22, cam, vw, vh);
        ctx.fillStyle = tr.team === 'turkuaz' ? 'rgba(11, 158, 158, 0.14)' : 'rgba(155, 29, 66, 0.13)';
        ctx.fill();
      }

      // Crisp team-colored start line tape
      const s1 = project(GYM.startX, y1, 0.005, cam, vw, vh);
      const s2 = project(GYM.startX, y2, 0.005, cam, vw, vh);
      ctx.strokeStyle = tr.color;
      ctx.lineWidth = Math.max(3, 0.11 * scale);
      ctx.beginPath();
      ctx.moveTo(s1.x, s1.y);
      ctx.lineTo(s2.x, s2.y);
      ctx.stroke();

      // Subtle dashed slalom centerline guide aligned straight through the 4 orange coupelles
      const g1 = project(5.45, tr.y, 0.004, cam, vw, vh);
      const g2 = project(9.65, tr.y, 0.004, cam, vw, vh);
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = 'rgba(242, 116, 31, 0.42)';
      ctx.lineWidth = Math.max(1.6, 0.055 * scale);
      ctx.beginPath();
      ctx.moveTo(g1.x, g1.y);
      ctx.lineTo(g2.x, g2.y);
      ctx.stroke();
      ctx.restore();

      // Shooting Corridor (directly continuing the track in exact alignment)
      drawIsoQuad(ctx, [GYM.corrX1, y1, 0.004], [GYM.corrX2, y1, 0.004], [GYM.corrX2, y2, 0.004], [GYM.corrX1, y2, 0.004], cam, vw, vh);
      ctx.fillStyle = tr.corrTint;
      ctx.fill();
      ctx.strokeStyle = COLORS.lineWhite;
      ctx.lineWidth = Math.max(2.4, 0.085 * scale);
      ctx.stroke();

      // Outer Thrower Movement Strip (strictly outside corridor line, never entered)
      const stripOuterY = tr.outerY + tr.outerSign * 0.92;
      drawIsoQuad(
        ctx,
        [GYM.corrX1, tr.outerY, 0.003],
        [GYM.corrX2, tr.outerY, 0.003],
        [GYM.corrX2, stripOuterY, 0.003],
        [GYM.corrX1, stripOuterY, 0.003],
        cam, vw, vh
      );
      ctx.fillStyle = tr.team === 'turkuaz' ? 'rgba(155, 29, 66, 0.07)' : 'rgba(11, 158, 158, 0.08)';
      ctx.fill();

      // Highlighted Outer "No-Entry Thrower Line" in opponent thrower's team color
      const o1 = project(GYM.corrX1, tr.outerY, 0.006, cam, vw, vh);
      const o2 = project(GYM.corrX2, tr.outerY, 0.006, cam, vw, vh);
      ctx.strokeStyle = tr.oppColor;
      ctx.lineWidth = Math.max(3, 0.11 * scale);
      ctx.beginPath();
      ctx.moveTo(o1.x, o1.y);
      ctx.lineTo(o2.x, o2.y);
      ctx.stroke();

      // Small floor ring for thrower's spare foam balls outside the corridor
      drawIsoEllipse(ctx, GYM.ballRingX, tr.outerSign * GYM.ballRingOffset, 0.005, 0.42, 0.34, cam, vw, vh);
      ctx.strokeStyle = tr.oppColor;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = Math.max(1.8, 0.055 * scale);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Pickup Zone circle right at the end of the corridor (Toplama Alanı)
      drawIsoEllipse(ctx, GYM.pickupX, tr.y, 0.006, 0.66, 0.66, cam, vw, vh);
      ctx.fillStyle = tr.corrTint;
      ctx.fill();
      ctx.strokeStyle = tr.color;
      ctx.lineWidth = Math.max(2.4, 0.085 * scale);
      ctx.stroke();
    });

    // 2. Shared 3×3 XOX Grid (centered ahead of both tracks)
    const halfG = GYM.gridCellSize * 1.5;
    const gx0 = GYM.gridCenterX - halfG;
    const gx1 = GYM.gridCenterX + halfG;
    const gy0 = GYM.gridCenterY - halfG;
    const gy1 = GYM.gridCenterY + halfG;

    // Bright clean mat backing so the 3x3 grid pops clearly on parquet
    drawIsoQuad(ctx, [gx0 - 0.14, gy0 - 0.14, 0.004], [gx1 + 0.14, gy0 - 0.14, 0.004], [gx1 + 0.14, gy1 + 0.14, 0.004], [gx0 - 0.14, gy1 + 0.14, 0.004], cam, vw, vh);
    ctx.fillStyle = 'rgba(255, 253, 247, 0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(42, 52, 62, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Individual cells (with glowing highlight for winning cells 0, 4, 8!)
    const pulse = 0.5 + 0.5 * Math.sin(state.t * 7.5);
    for (let idx = 0; idx < 9; idx++) {
      const cPos = getGridCellPos(idx);
      const hs = GYM.gridCellSize * 0.5;
      const isWinCell = state.winCells.includes(idx);

      drawIsoQuad(
        ctx,
        [cPos.wx - hs + 0.04, cPos.wy - hs + 0.04, 0.006],
        [cPos.wx + hs - 0.04, cPos.wy - hs + 0.04, 0.006],
        [cPos.wx + hs - 0.04, cPos.wy + hs - 0.04, 0.006],
        [cPos.wx - hs + 0.04, cPos.wy + hs - 0.04, 0.006],
        cam, vw, vh
      );
      if (isWinCell) {
        ctx.fillStyle = `rgba(11, 200, 195, ${0.30 + 0.26 * pulse})`;
        ctx.fill();
      } else if (state.grid[idx] === 'turkuaz') {
        ctx.fillStyle = 'rgba(11, 158, 158, 0.15)';
        ctx.fill();
      } else if (state.grid[idx] === 'bordo') {
        ctx.fillStyle = 'rgba(155, 29, 66, 0.15)';
        ctx.fill();
      }
    }

    // Crisp 3x3 tape grid lines
    ctx.strokeStyle = '#24303B';
    ctx.lineWidth = Math.max(2.6, 0.095 * scale);
    drawIsoQuad(ctx, [gx0, gy0, 0.008], [gx1, gy0, 0.008], [gx1, gy1, 0.008], [gx0, gy1, 0.008], cam, vw, vh);
    ctx.stroke();

    for (let k = 1; k <= 2; k++) {
      const lx = gx0 + k * GYM.gridCellSize;
      const ly = gy0 + k * GYM.gridCellSize;
      const a1 = project(lx, gy0, 0.008, cam, vw, vh);
      const a2 = project(lx, gy1, 0.008, cam, vw, vh);
      ctx.beginPath(); ctx.moveTo(a1.x, a1.y); ctx.lineTo(a2.x, a2.y); ctx.stroke();

      const b1 = project(gx0, ly, 0.008, cam, vw, vh);
      const b2 = project(gx1, ly, 0.008, cam, vw, vh);
      ctx.beginPath(); ctx.moveTo(b1.x, b1.y); ctx.lineTo(b2.x, b2.y); ctx.stroke();
    }

    // "Tık" placement ripples on grid
    state.tikRipples.forEach(rp => {
      const rad = 0.30 + rp.u * 0.45;
      drawIsoEllipse(ctx, rp.wx, rp.wy, 0.02, rad, rad, cam, vw, vh);
      ctx.strokeStyle = rp.team === 'turkuaz'
        ? `rgba(11, 158, 158, ${(1 - rp.u) * 0.88})`
        : `rgba(155, 29, 66, ${(1 - rp.u) * 0.88})`;
      ctx.lineWidth = Math.max(2.4, (1 - rp.u) * 5.0);
      ctx.stroke();
    });
  }

  function drawWinningDiagonalLine(ctx, state, cam, vw, vh) {
    if (state.winProgress <= 0) return;
    const p0 = getGridCellPos(0);
    const p8 = getGridCellPos(8);
    const ex = lerp(p0.wx, p8.wx, smoothstep(state.winProgress));
    const ey = lerp(p0.wy, p8.wy, smoothstep(state.winProgress));
    const a = project(p0.wx, p0.wy, 0.14, cam, vw, vh);
    const b = project(ex, ey, 0.14, cam, vw, vh);
    const scale = a.scale;
    const glow = 0.7 + 0.3 * Math.sin(state.t * 8.0);

    ctx.save();
    ctx.lineCap = 'round';
    // Outer turquoise glow
    ctx.strokeStyle = `rgba(32, 232, 224, ${0.42 * glow})`;
    ctx.lineWidth = Math.max(10, 0.42 * scale);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();

    // Inner bright bar
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(4, 0.15 * scale);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.restore();
  }

  // =========================================================================
  // 6. 3D ENTITY RENDERERS & renderFrame(t)
  // =========================================================================
  function drawHurdle(ctx, wx, wy, cam, vw, vh) {
    const hw = 0.82;
    const h = 0.58;
    const scale = project(wx, wy, 0, cam, vw, vh).scale;

    // Ground shadow
    drawIsoQuad(ctx, [wx - 0.12, wy - hw, 0], [wx + 0.28, wy - hw, 0], [wx + 0.28, wy + hw, 0], [wx - 0.12, wy + hw, 0], cam, vw, vh);
    ctx.fillStyle = 'rgba(50, 32, 14, 0.22)';
    ctx.fill();

    // Feet & uprights
    [-hw, hw].forEach(dy => {
      const f1 = project(wx - 0.26, wy + dy, 0.02, cam, vw, vh);
      const f2 = project(wx + 0.26, wy + dy, 0.02, cam, vw, vh);
      ctx.strokeStyle = '#ECEFF2';
      ctx.lineWidth = Math.max(4, 0.13 * scale);
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(f1.x, f1.y); ctx.lineTo(f2.x, f2.y); ctx.stroke();

      const bot = project(wx, wy + dy, 0.02, cam, vw, vh);
      const top = project(wx, wy + dy, h, cam, vw, vh);
      ctx.strokeStyle = COLORS.orangeDark;
      ctx.lineWidth = Math.max(3.6, 0.115 * scale);
      ctx.beginPath(); ctx.moveTo(bot.x, bot.y); ctx.lineTo(top.x, top.y); ctx.stroke();
    });

    // Bold orange top bar with safety white bands
    const barA = project(wx, wy - hw, h, cam, vw, vh);
    const barB = project(wx, wy + hw, h, cam, vw, vh);
    ctx.strokeStyle = COLORS.orangeDark;
    ctx.lineWidth = Math.max(6.5, 0.21 * scale);
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(barA.x, barA.y); ctx.lineTo(barB.x, barB.y); ctx.stroke();

    ctx.strokeStyle = COLORS.orange;
    ctx.lineWidth = Math.max(5.2, 0.165 * scale);
    ctx.beginPath(); ctx.moveTo(barA.x, barA.y); ctx.lineTo(barB.x, barB.y); ctx.stroke();

    // Two crisp white stripes on crossbar
    [0.28, 0.72].forEach(u => {
      const p1 = project(wx, lerp(wy - hw, wy + hw, u - 0.07), h, cam, vw, vh);
      const p2 = project(wx, lerp(wy - hw, wy + hw, u + 0.07), h, cam, vw, vh);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(4.2, 0.145 * scale);
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    });
  }

  function drawCoupelle(ctx, wx, wy, cam, vw, vh) {
    // Larger crisp flat orange training disc / coupelle on floor
    drawIsoEllipse(ctx, wx + 0.04, wy + 0.05, 0.0, 0.30, 0.30, cam, vw, vh);
    ctx.fillStyle = 'rgba(50, 32, 14, 0.24)';
    ctx.fill();

    // Outer rim
    drawIsoEllipse(ctx, wx, wy, 0.015, 0.29, 0.29, cam, vw, vh);
    ctx.fillStyle = COLORS.orangeDark;
    ctx.fill();

    // Top dome bevel
    drawIsoEllipse(ctx, wx, wy, 0.075, 0.25, 0.25, cam, vw, vh);
    ctx.fillStyle = COLORS.orange;
    ctx.fill();

    // Highlight ring
    drawIsoEllipse(ctx, wx, wy, 0.08, 0.16, 0.16, cam, vw, vh);
    ctx.strokeStyle = COLORS.orangeLight;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Center hole
    drawIsoEllipse(ctx, wx, wy, 0.085, 0.075, 0.075, cam, vw, vh);
    ctx.fillStyle = '#9E430B';
    ctx.fill();
  }

  function drawTeamDisc(ctx, disc, state, cam, vw, vh) {
    const isTurkuaz = disc.team === 'turkuaz';
    const baseCol = isTurkuaz ? COLORS.turkuaz : COLORS.bordo;
    const darkCol = isTurkuaz ? COLORS.turkuazDark : COLORS.bordoDark;
    const lightCol = isTurkuaz ? COLORS.turkuazLight : COLORS.bordoLight;
    const r = disc.state === 'grid' ? 0.42 : 0.34;

    // Ground shadow (only when on floor or stack)
    if (disc.state !== 'hand') {
      drawIsoEllipse(ctx, disc.wx + 0.04, disc.wy + 0.05, 0.004, r * 1.04, r * 1.04, cam, vw, vh);
      ctx.fillStyle = 'rgba(35, 25, 16, 0.22)';
      ctx.fill();
    }

    // Winning glow halo on winning cells
    if (disc.state === 'grid' && state.winCells.includes(disc.cellIdx)) {
      const pulse = 0.65 + 0.35 * Math.sin(state.t * 8.0);
      drawIsoEllipse(ctx, disc.wx, disc.wy, disc.wz + 0.02, r * 1.32, r * 1.32, cam, vw, vh);
      ctx.fillStyle = `rgba(36, 232, 224, ${0.38 * pulse})`;
      ctx.fill();
    }

    // Disc thickness base
    drawIsoEllipse(ctx, disc.wx, disc.wy, disc.wz, r, r, cam, vw, vh);
    ctx.fillStyle = darkCol;
    ctx.fill();

    // Disc top face
    drawIsoEllipse(ctx, disc.wx, disc.wy, disc.wz + 0.07, r * 0.96, r * 0.96, cam, vw, vh);
    ctx.fillStyle = baseCol;
    ctx.fill();

    // Inner bevel ring
    drawIsoEllipse(ctx, disc.wx, disc.wy, disc.wz + 0.078, r * 0.64, r * 0.64, cam, vw, vh);
    ctx.strokeStyle = lightCol;
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // Center dimple
    drawIsoEllipse(ctx, disc.wx, disc.wy, disc.wz + 0.082, r * 0.19, r * 0.19, cam, vw, vh);
    ctx.fillStyle = darkCol;
    ctx.fill();
  }

  function drawFoamBall(ctx, ball, cam, vw, vh) {
    if (!ball.visible) return;
    // Ground shadow strictly at wz = 0 directly beneath ball
    const shScale = clamp(1 - ball.wz * 0.22, 0.44, 1.0);
    drawIsoEllipse(ctx, ball.wx, ball.wy, 0.005, 0.25 * shScale, 0.25 * shScale, cam, vw, vh);
    ctx.fillStyle = `rgba(30, 22, 12, ${0.28 * shScale})`;
    ctx.fill();

    // Larger bright yellow foam ball sphere
    const p = project(ball.wx, ball.wy, ball.wz, cam, vw, vh);
    const rad = Math.max(6.5, 0.23 * p.scale);
    const grad = ctx.createRadialGradient(p.x - rad * 0.32, p.y - rad * 0.34, rad * 0.1, p.x, p.y, rad);
    grad.addColorStop(0, '#FFF4B0');
    grad.addColorStop(0.55, COLORS.ball);
    grad.addColorStop(1, COLORS.ballShade);

    ctx.beginPath();
    ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 96, 10, 0.58)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Impact starburst on lower-leg hit!
    if (ball.impactPulse > 0.01) {
      const ip = project(ball.impactX, ball.impactY, ball.impactZ, cam, vw, vh);
      const u = 1 - ball.impactPulse;
      const rOuter = (0.36 + u * 0.65) * ip.scale;
      const rInner = rOuter * 0.52;
      ctx.save();
      ctx.globalAlpha = ball.impactPulse;
      ctx.strokeStyle = '#E63946';
      ctx.fillStyle = '#FFE066';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      const spikes = 8;
      for (let i = 0; i < spikes * 2; i++) {
        const ang = (i / (spikes * 2)) * Math.PI * 2 + 0.2;
        const rr = i % 2 === 0 ? rOuter : rInner;
        const sx = ip.x + Math.cos(ang) * rr;
        const sy = ip.y + Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Expressive full-body school kid (~11% canvas height) with clear face, hair, jersey number, and articulated limbs
  function drawKid(ctx, kid, cam, vw, vh) {
    const pBase = project(kid.wx, kid.wy, kid.wz || 0, cam, vw, vh);
    const s = pBase.scale;
    const isTurkuaz = kid.team === 'turkuaz';
    const vestCol = isTurkuaz ? COLORS.turkuaz : COLORS.bordo;
    const vestDark = isTurkuaz ? COLORS.turkuazDark : COLORS.bordoDark;
    const vestLight = isTurkuaz ? COLORS.turkuazLight : COLORS.bordoLight;

    // 1. Ground shadow at wz = 0 (stays on floor when jumping!)
    const jumpFactor = clamp(1 - (kid.wz || 0) * 0.34, 0.45, 1.0);
    drawIsoEllipse(ctx, kid.wx, kid.wy, 0.005, 0.40 * jumpFactor, 0.30 * jumpFactor, cam, vw, vh);
    ctx.fillStyle = `rgba(38, 26, 14, ${0.26 * jumpFactor})`;
    ctx.fill();

    // Determine screen-space facing direction (+1 right, -1 left)
    const dirIso = worldToIso(kid.facingX, kid.facingY, 0);
    const faceSign = dirIso.x >= -0.05 ? 1 : -1;

    // Compute animation angles
    let stride = 0;
    let bodyBounce = 0;
    let torsoTilt = (kid.lean || 0) * 0.55;
    let bendDrop = (kid.bend || 0) * 0.26;
    let leftArmAng = 0.26;
    let rightArmAng = -0.26;
    let leftLegAng = 0;
    let rightLegAng = 0;
    let kneeTuck = 0;

    if (kid.pose === 'run' || kid.pose === 'slalom') {
      stride = Math.sin(kid.stridePhase || 0);
      bodyBounce = Math.abs(Math.cos(kid.stridePhase || 0)) * 0.07;
      leftLegAng = stride * 0.78;
      rightLegAng = -stride * 0.78;
      leftArmAng = -stride * 0.85;
      rightArmAng = stride * 0.85;
      torsoTilt += faceSign * 0.15;
    } else if (kid.pose === 'jump') {
      leftLegAng = 0.72;
      rightLegAng = -0.62;
      kneeTuck = 0.18;
      leftArmAng = -1.20;
      rightArmAng = -0.88;
      torsoTilt += faceSign * 0.22;
    } else if (kid.pose === 'bend') {
      leftLegAng = 0.20;
      rightLegAng = -0.20;
      torsoTilt += faceSign * (0.58 * (kid.bend || 0.8));
      leftArmAng = faceSign * 0.88 * (kid.bend || 0.8);
      rightArmAng = faceSign * 1.08 * (kid.bend || 0.8);
    } else if (kid.pose === 'hit') {
      leftLegAng = -0.34;
      rightLegAng = 0.38;
      leftArmAng = -1.42;
      rightArmAng = 1.42;
      torsoTilt = -faceSign * 0.28;
    } else if (kid.pose === 'throw') {
      const tp = kid.throwProgress || 0;
      const swing = lerp(-1.55, 1.25, smoothstep(tp));
      rightArmAng = faceSign * swing;
      leftArmAng = -faceSign * 0.62;
      torsoTilt = faceSign * lerp(-0.20, 0.28, tp);
      leftLegAng = 0.28;
      rightLegAng = -0.28;
    } else if (kid.pose === 'cheer') {
      const wave = Math.sin((kid.idlePhase || 0) * 3.2);
      leftArmAng = -2.50 + wave * 0.28;
      rightArmAng = 2.50 - wave * 0.28;
      leftLegAng = 0.18;
      rightLegAng = -0.18;
    } else {
      const sway = Math.sin(kid.idlePhase || 0);
      bodyBounce = Math.max(0, sway) * 0.03;
      leftArmAng = 0.26 + sway * 0.16;
      rightArmAng = -0.26 - sway * 0.16;
    }

    ctx.save();
    ctx.translate(pBase.x, pBase.y - bodyBounce * s);

    // Enlarged clear child proportions (~1.66 world units => ~62px on 540px canvas, ~11.4% height)
    const hipY = -(0.68 - bendDrop) * s;
    const headR = 0.225 * s;
    const legLen = 0.66 * s;
    const armLen = 0.47 * s;

    function drawLeg(ang, isBack) {
      const hipX = (isBack ? -0.06 : 0.06) * s * faceSign;
      const kx = hipX + Math.sin(ang) * (legLen * 0.52);
      const ky = hipY + Math.cos(ang) * (legLen * 0.52) - kneeTuck * s;
      const fx = kx + Math.sin(ang * 0.72 - 0.18 * faceSign) * (legLen * 0.48);
      const fy = Math.min(0, ky + Math.cos(ang * 0.72) * (legLen * 0.48));

      // Leg (skin)
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = isBack ? '#C99672' : kid.style.skin;
      ctx.lineWidth = Math.max(3.6, 0.115 * s);
      ctx.beginPath();
      ctx.moveTo(hipX, hipY);
      ctx.lineTo(kx, ky);
      ctx.lineTo(fx, fy);
      ctx.stroke();

      // White athletic sock near ankle
      ctx.strokeStyle = isBack ? '#E2E7EC' : '#FFFFFF';
      ctx.lineWidth = Math.max(3.8, 0.118 * s);
      ctx.beginPath();
      ctx.moveTo(lerp(kx, fx, 0.58), lerp(ky, fy, 0.58));
      ctx.lineTo(fx, fy);
      ctx.stroke();

      // Crisp sneaker with team accent
      ctx.fillStyle = isBack ? '#D8DFE6' : '#FFFFFF';
      ctx.strokeStyle = '#2F3B47';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(fx + faceSign * 0.06 * s, fy, 0.13 * s, 0.062 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Team trim dot on sneaker
      ctx.fillStyle = vestCol;
      ctx.beginPath();
      ctx.ellipse(fx + faceSign * 0.05 * s, fy - 0.01 * s, 0.055 * s, 0.025 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawArm(ang, isBack) {
      const sx = Math.sin(torsoTilt) * (0.50 * s) + (isBack ? -0.11 : 0.11) * s * faceSign;
      const sy = hipY - Math.cos(torsoTilt) * (0.48 * s);
      const ex = sx + Math.sin(ang) * (armLen * 0.54);
      const ey = sy + Math.cos(ang) * (armLen * 0.54);
      const hx = ex + Math.sin(ang * 1.15 + faceSign * 0.26) * (armLen * 0.48);
      const hy = ey + Math.cos(ang * 1.15) * (armLen * 0.48);

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = isBack ? '#CFA07E' : kid.style.skin;
      ctx.lineWidth = Math.max(3.0, 0.095 * s);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.lineTo(hx, hy);
      ctx.stroke();

      // Rounded hand
      ctx.fillStyle = isBack ? '#CFA07E' : kid.style.skin;
      ctx.beginPath();
      ctx.arc(hx, hy, Math.max(2.0, 0.056 * s), 0, Math.PI * 2);
      ctx.fill();

      // Crisp white t-shirt sleeve cap
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(4.0, 0.125 * s);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(lerp(sx, ex, 0.44), lerp(sy, ey, 0.44));
      ctx.stroke();
    }

    // Back arm & back leg
    drawArm(leftArmAng, true);
    drawLeg(leftLegAng, true);

    // Shorts
    ctx.fillStyle = kid.style.shorts;
    ctx.beginPath();
    ctx.ellipse(0, hipY + 0.04 * s, 0.19 * s, 0.135 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Front leg
    drawLeg(rightLegAng, false);

    // Torso (tilted) + Team Vest + Crisp Jersey Number + Expressive Head
    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(torsoTilt);

    // White undershirt collar & base
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(-0.195 * s, -0.55 * s, 0.39 * s, 0.55 * s, 0.11 * s);
    ctx.fill();

    // Team-colored pinnie/vest
    ctx.fillStyle = vestCol;
    ctx.strokeStyle = vestDark;
    ctx.lineWidth = Math.max(1.3, 0.036 * s);
    ctx.beginPath();
    ctx.roundRect(-0.185 * s, -0.52 * s, 0.37 * s, 0.51 * s, 0.085 * s);
    ctx.fill();
    ctx.stroke();

    // Subtle shoulder highlight stripe on vest
    ctx.strokeStyle = vestLight;
    ctx.lineWidth = Math.max(1.0, 0.025 * s);
    ctx.beginPath();
    ctx.moveTo(-0.13 * s, -0.49 * s);
    ctx.lineTo(0.13 * s, -0.49 * s);
    ctx.stroke();

    // Bold, super-legible jersey number on vest
    if (kid.style.num !== undefined && s > 10) {
      ctx.font = `900 ${Math.max(10, Math.round(0.275 * s))}px -apple-system, BlinkMacSystemFont, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.32)';
      ctx.lineWidth = Math.max(1.6, 0.05 * s);
      ctx.strokeText(String(kid.style.num), 0, -0.25 * s);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(String(kid.style.num), 0, -0.25 * s);
    }

    // Neck
    ctx.fillStyle = kid.style.skin;
    ctx.fillRect(-0.055 * s, -0.60 * s, 0.11 * s, 0.08 * s);

    // Head
    const headY = -0.75 * s;
    ctx.fillStyle = kid.style.skin;
    ctx.strokeStyle = 'rgba(72, 46, 26, 0.32)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hairstyles (varied expressive kid hairstyles)
    ctx.fillStyle = kid.style.hair;
    if (kid.style.hairStyle === 'ponytail') {
      ctx.beginPath();
      ctx.arc(0, headY - 0.035 * s, headR * 1.05, Math.PI * 0.92, Math.PI * 2.10);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-faceSign * headR * 1.04, headY - 0.02 * s, headR * 0.44, headR * 0.68, faceSign * 0.35, 0, Math.PI * 2);
      ctx.fill();
      // Hair tie in team color
      ctx.fillStyle = vestLight;
      ctx.beginPath();
      ctx.arc(-faceSign * headR * 0.85, headY - 0.08 * s, headR * 0.18, 0, Math.PI * 2);
      ctx.fill();
    } else if (kid.style.hairStyle === 'bob') {
      ctx.beginPath();
      ctx.arc(0, headY - 0.025 * s, headR * 1.08, Math.PI * 0.76, Math.PI * 2.24);
      ctx.fill();
    } else if (kid.style.hairStyle === 'curly') {
      for (let c = -2; c <= 2; c++) {
        ctx.beginPath();
        ctx.arc(c * 0.072 * s, headY - headR * 0.78 + Math.abs(c) * 0.025 * s, headR * 0.44, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.beginPath();
      ctx.arc(0, headY - 0.04 * s, headR * 1.05, Math.PI * 0.96, Math.PI * 2.06);
      ctx.fill();
      // Front tuft
      ctx.beginPath();
      ctx.ellipse(faceSign * 0.07 * s, headY - headR * 0.82, headR * 0.42, headR * 0.24, -faceSign * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Expressive face (two eyes, subtle cheek, pose-reactive mouth)
    const eyeNearX = faceSign * 0.095 * s;
    const eyeFarX = -faceSign * 0.015 * s;
    const eyeY = headY + 0.015 * s;
    const eyeR = Math.max(1.4, 0.032 * s);

    ctx.fillStyle = '#1F2933';
    ctx.beginPath();
    ctx.arc(eyeNearX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.arc(eyeFarX, eyeY, eyeR * 0.92, 0, Math.PI * 2);
    ctx.fill();

    // Tiny eye glint for liveliness
    if (s > 22) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(eyeNearX + faceSign * 0.01 * s, eyeY - 0.01 * s, eyeR * 0.36, 0, Math.PI * 2);
      ctx.arc(eyeFarX + faceSign * 0.01 * s, eyeY - 0.01 * s, eyeR * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rosy cheek
    ctx.fillStyle = 'rgba(235, 110, 105, 0.32)';
    ctx.beginPath();
    ctx.ellipse(faceSign * 0.115 * s, headY + 0.068 * s, 0.042 * s, 0.024 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mouth based on pose
    const mouthX = faceSign * 0.045 * s;
    const mouthY = headY + 0.095 * s;
    if (kid.pose === 'hit') {
      // Surprised 'O' mouth
      ctx.fillStyle = '#9E2A2B';
      ctx.beginPath();
      ctx.ellipse(mouthX, mouthY, 0.038 * s, 0.048 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (kid.pose === 'cheer') {
      // Big joyful open grin
      ctx.fillStyle = '#B83338';
      ctx.beginPath();
      ctx.arc(mouthX, mouthY - 0.01 * s, 0.055 * s, 0.05 * Math.PI, 0.95 * Math.PI);
      ctx.closePath();
      ctx.fill();
    } else {
      // Friendly athletic smile
      ctx.strokeStyle = '#6B3E2E';
      ctx.lineWidth = Math.max(1.2, 0.028 * s);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(mouthX, mouthY - 0.015 * s, 0.048 * s, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
    }

    ctx.restore();

    // Front arm drawn in front of torso
    drawArm(rightArmAng, false);

    ctx.restore();
  }

  // Grey-haired PE teacher in tracksuit with whistle & clipboard standing right beside the 3x3 grid
  function drawTeacher(ctx, teacher, cam, vw, vh) {
    const pBase = project(teacher.wx, teacher.wy, 0, cam, vw, vh);
    const s = pBase.scale;

    // Ground shadow
    drawIsoEllipse(ctx, teacher.wx, teacher.wy, 0.005, 0.48, 0.36, cam, vw, vh);
    ctx.fillStyle = 'rgba(38, 26, 14, 0.28)';
    ctx.fill();

    ctx.save();
    ctx.translate(pBase.x, pBase.y);

    // Tall adult proportions (~2.02 world units => ~75px on 540px canvas)
    const hipY = -0.88 * s;
    const headR = 0.235 * s;

    // Tracksuit pants (legs)
    ctx.strokeStyle = COLORS.teacherSuit;
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(5.0, 0.165 * s);
    ctx.beginPath();
    ctx.moveTo(-0.10 * s, hipY); ctx.lineTo(-0.12 * s, -0.06 * s);
    ctx.moveTo(0.10 * s, hipY); ctx.lineTo(0.13 * s, -0.06 * s);
    ctx.stroke();

    // Crisp white side stripe on tracksuit pants
    ctx.strokeStyle = COLORS.teacherTrim;
    ctx.lineWidth = Math.max(1.4, 0.032 * s);
    ctx.beginPath();
    ctx.moveTo(-0.16 * s, hipY + 0.05 * s); ctx.lineTo(-0.17 * s, -0.09 * s);
    ctx.stroke();

    // Sneakers
    ctx.fillStyle = '#F2F4F7';
    ctx.strokeStyle = '#334150';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(-0.12 * s, -0.02 * s, 0.145 * s, 0.065 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(0.15 * s, -0.02 * s, 0.145 * s, 0.065 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tracksuit jacket torso
    ctx.fillStyle = COLORS.teacherSuit;
    ctx.strokeStyle = '#1D293A';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-0.25 * s, hipY - 0.68 * s, 0.50 * s, 0.70 * s, 0.12 * s);
    ctx.fill();
    ctx.stroke();

    // Collar & zipper accent
    ctx.strokeStyle = COLORS.teacherTrim;
    ctx.lineWidth = Math.max(1.5, 0.038 * s);
    ctx.beginPath();
    ctx.moveTo(0, hipY - 0.66 * s);
    ctx.lineTo(0, hipY - 0.03 * s);
    ctx.stroke();

    // Red whistle lanyard around neck
    ctx.strokeStyle = '#E63946';
    ctx.lineWidth = Math.max(1.5, 0.032 * s);
    ctx.beginPath();
    ctx.moveTo(-0.10 * s, hipY - 0.66 * s);
    ctx.lineTo(0.02 * s, hipY - 0.40 * s);
    ctx.lineTo(0.10 * s, hipY - 0.66 * s);
    ctx.stroke();

    // Left arm holding clipboard
    ctx.strokeStyle = COLORS.teacherSuit;
    ctx.lineWidth = Math.max(4.4, 0.135 * s);
    ctx.beginPath();
    ctx.moveTo(-0.22 * s, hipY - 0.58 * s);
    ctx.lineTo(-0.35 * s, hipY - 0.28 * s);
    ctx.lineTo(-0.21 * s, hipY - 0.18 * s);
    ctx.stroke();

    // Brown clipboard with white score sheet
    ctx.fillStyle = '#B87D4B';
    ctx.fillRect(-0.29 * s, hipY - 0.31 * s, 0.19 * s, 0.23 * s);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-0.26 * s, hipY - 0.27 * s, 0.13 * s, 0.16 * s);

    // Head
    const headY = hipY - 0.89 * s;
    ctx.fillStyle = '#E8BE9A';
    ctx.strokeStyle = 'rgba(72, 46, 26, 0.30)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Grey-white hair (kır saç)
    ctx.fillStyle = COLORS.hairGrey;
    ctx.beginPath();
    ctx.arc(0, headY - 0.045 * s, headR * 1.06, Math.PI * 0.90, Math.PI * 2.10);
    ctx.fill();
    ctx.fillStyle = '#EEF1F4';
    ctx.beginPath();
    ctx.arc(-0.06 * s, headY - 0.13 * s, headR * 0.54, Math.PI, Math.PI * 2);
    ctx.fill();

    // Eyes & eyebrows
    ctx.fillStyle = '#1F2933';
    ctx.beginPath();
    ctx.arc(-0.065 * s, headY + 0.015 * s, Math.max(1.5, 0.028 * s), 0, Math.PI * 2);
    ctx.arc(0.075 * s, headY + 0.015 * s, Math.max(1.5, 0.028 * s), 0, Math.PI * 2);
    ctx.fill();

    // Friendly smile (or pursed lips on whistle)
    if (!teacher.whistling) {
      ctx.strokeStyle = '#6B3E2E';
      ctx.lineWidth = Math.max(1.2, 0.026 * s);
      ctx.beginPath();
      ctx.arc(0.005 * s, headY + 0.08 * s, 0.055 * s, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
    }

    // Right arm (raises whistle to mouth when blowing!)
    ctx.strokeStyle = COLORS.teacherSuit;
    ctx.lineWidth = Math.max(4.4, 0.135 * s);
    ctx.beginPath();
    ctx.moveTo(0.22 * s, hipY - 0.58 * s);
    if (teacher.whistling) {
      ctx.lineTo(0.32 * s, hipY - 0.68 * s);
      ctx.lineTo(0.02 * s, headY + 0.11 * s);
    } else if (teacher.armRaised) {
      ctx.lineTo(0.40 * s, hipY - 0.78 * s);
      ctx.lineTo(0.48 * s, hipY - 1.06 * s);
    } else {
      ctx.lineTo(0.32 * s, hipY - 0.28 * s);
      ctx.lineTo(0.25 * s, hipY - 0.06 * s);
    }
    ctx.stroke();

    // Silver whistle
    const wX = teacher.whistling ? -0.05 * s : 0.02 * s;
    const wY = teacher.whistling ? headY + 0.11 * s : hipY - 0.40 * s;
    ctx.fillStyle = '#E1E7EE';
    ctx.strokeStyle = '#4E5B68';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(wX, wY, Math.max(3.2, 0.065 * s), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Animated bright whistle sound waves radiating left toward the grid & tracks!
    if (teacher.whistling) {
      for (let w = 0; w < 3; w++) {
        const wu = (teacher.whistlePhase * 2.2 + w * 0.33) % 1;
        const wr = (0.18 + wu * 0.72) * s;
        ctx.strokeStyle = `rgba(240, 123, 34, ${(1 - wu) * 0.95})`;
        ctx.lineWidth = Math.max(2.2, (1 - wu) * 3.8);
        ctx.beginPath();
        ctx.arc(wX - 0.06 * s, wY, wr, Math.PI - 0.62, Math.PI + 0.62);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  // Crisp comic-book action label (single label at a time, clamped to viewport)
  function drawComicLabel(ctx, label, cam, vw, vh) {
    if (!label) return;
    const p = project(label.wx, label.wy, label.wz, cam, vw, vh);
    // Smooth pop-in & gentle fade-out
    const popIn = smoothstep(clamp(label.u / 0.14, 0, 1));
    const fadeOut = 1 - smoothstep(clamp((label.u - 0.84) / 0.16, 0, 1));
    const alpha = popIn * fadeOut;
    if (alpha <= 0.01) return;

    const popScale = 0.78 + 0.22 * popIn + 0.06 * Math.sin(popIn * Math.PI);
    const fontSize = clamp(Math.round(vw * 0.019), 13, 21);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `800 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    const padX = fontSize * 0.85;
    const padY = fontSize * 0.45;
    const tw = ctx.measureText(label.text).width;
    const bw = tw + padX * 2;
    const bh = fontSize + padY * 2;

    const cx = clamp(p.x, bw * 0.5 + 14, vw - bw * 0.5 - 14);
    const cy = clamp(p.y - bh * 0.5, bh * 0.5 + 12, vh - bh * 0.5 - 18);

    ctx.translate(cx, cy);
    ctx.scale(popScale, popScale);

    // Drop shadow
    ctx.fillStyle = 'rgba(25, 32, 42, 0.18)';
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5 + 3, -bh * 0.5 + 4, bw, bh, 12);
    ctx.fill();

    // Comic pill box
    ctx.fillStyle = label.bg;
    ctx.strokeStyle = label.border;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, 12);
    ctx.fill();
    ctx.stroke();

    // Small pointer notch at bottom
    ctx.fillStyle = label.bg;
    ctx.beginPath();
    ctx.moveTo(-7, bh * 0.5 - 1);
    ctx.lineTo(0, bh * 0.5 + 8);
    ctx.lineTo(7, bh * 0.5 - 1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = label.border;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-7, bh * 0.5);
    ctx.lineTo(0, bh * 0.5 + 8);
    ctx.lineTo(7, bh * 0.5);
    ctx.stroke();

    // Text
    ctx.fillStyle = label.fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label.text, 0, 1);
    ctx.restore();
  }

  // Main pure-function-of-time frame renderer
  let canvas, ctx, cssW = 960, cssH = 540;

  function renderFrame(t) {
    // Tuvali sayfadaki #stage'e bağla, ekrandaki boyutuna ve piksel yoğunluğuna uydur
    if (!canvas) { canvas = document.getElementById('stage'); ctx = canvas.getContext('2d'); }
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      cssW = Math.max(300, Math.round(rect.width)); cssH = Math.max(180, Math.round(rect.height));
      const tw = Math.round(cssW * dpr), th = Math.round(cssH * dpr);
      if (canvas.width !== tw || canvas.height !== th) { canvas.width = tw; canvas.height = th; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const state = computeState(t);
    const cam = state.camera;
    const vw = cssW;
    const vh = cssH;

    // 1. Gym room, walls, windows, hoops, benches, wood parquet
    drawGymBackdrop(ctx, cam, vw, vh);

    // 2. Floor markings, corridors, pickup circles, 3x3 XOX grid
    drawTrackMarkingsAndGrid(ctx, state, cam, vw, vh);

    // 3. Collect all 3D entities for accurate Painter's Algorithm depth sorting (larger ground screenY = in front)
    const drawables = [];
    const groundY = (wx, wy) => project(wx, wy, 0, cam, vw, vh).y;

    // Hurdles
    [GYM.turkuazY, GYM.bordoY].forEach(ty => {
      drawables.push({
        sortY: groundY(GYM.hurdleX, ty),
        draw: () => drawHurdle(ctx, GYM.hurdleX, ty, cam, vw, vh)
      });
    });

    // 4 Slalom coupelles per track
    [GYM.turkuazY, GYM.bordoY].forEach(ty => {
      GYM.slalomXs.forEach(sx => {
        drawables.push({
          sortY: groundY(sx, ty) - 4,
          draw: () => drawCoupelle(ctx, sx, ty, cam, vw, vh)
        });
      });
    });

    // Team discs (stack, held, grid)
    state.discs.forEach(d => {
      const bonus = d.state === 'hand' ? 12 : (d.state === 'stack' ? d.wz * 20 : -2);
      drawables.push({
        sortY: groundY(d.wx, d.wy) + bonus,
        draw: () => drawTeamDisc(ctx, d, state, cam, vw, vh)
      });
    });

    // Runners (with clean jump-over-hurdle sort boost so airborne jumper never clips behind crossbar)
    state.runners.forEach(r => {
      const nearHurdleJump = Math.abs(r.wx - GYM.hurdleX) < 0.72 && r.wz > 0.14;
      drawables.push({
        sortY: groundY(r.wx, r.wy) + (nearHurdleJump ? 24 : 0),
        draw: () => drawKid(ctx, r, cam, vw, vh)
      });
    });

    // Opponent throwers (strictly outside each corridor)
    state.throwers.forEach(th => {
      drawables.push({
        sortY: groundY(th.wx, th.wy),
        draw: () => drawKid(ctx, th, cam, vw, vh)
      });
    });
    state.helpers.forEach(hp => {
      drawables.push({
        sortY: groundY(hp.wx, hp.wy),
        draw: () => drawKid(ctx, hp, cam, vw, vh)
      });
    });

    // Grey-haired PE teacher beside 3x3 grid
    drawables.push({
      sortY: groundY(state.teacher.wx, state.teacher.wy),
      draw: () => drawTeacher(ctx, state.teacher, cam, vw, vh)
    });

    // Foam balls
    state.balls.forEach(b => {
      drawables.push({
        sortY: groundY(b.wx, b.wy) + (b.airborne ? 14 : -1),
        draw: () => drawFoamBall(ctx, b, cam, vw, vh)
      });
    });

    drawables.sort((a, b) => a.sortY - b.sortY);
    for (let i = 0; i < drawables.length; i++) {
      drawables[i].draw();
    }

    // 4. Winning glowing diagonal bar drawn cleanly over placed discs
    drawWinningDiagonalLine(ctx, state, cam, vw, vh);

    // 5. Single comic action label on top
    drawComicLabel(ctx, state.label, cam, vw, vh);

    return state;
  }

  // =========================================================================

  return { DURATION, RULES, render: renderFrame, rate: getDramaticRate };
})();
